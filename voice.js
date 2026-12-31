// Voice recorder (#voice): record a script line by line, redo only the bad lines, join everything into one WAV.
// Runs fully inside the browser. Audio stays in this phone's IndexedDB and is never uploaded.
(function(){
  var root=document.getElementById('voiceBox'), view=document.getElementById('vVoice'); if(!root||!view) return;
  var SK='pm_voice', RATE=44100, GAP=0.3, LIMIT=600;
  var S={text:'',lines:[],trim:true}, cur=0, editing=true, REC=null, opening=false, inited=false, pend=0, out=null, player=null, building=false, askNew=false, runId=0;
  var $=function(q){return root.querySelector(q)};
  function bn(n){return String(n).replace(/[0-9]/g,function(d){return '০১২৩৪৫৬৭৮৯'[d]})}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function mmss(s){s=Math.max(0,Math.round(s));return bn(Math.floor(s/60)+':'+('0'+s%60).slice(-2))}
  var tt; function toast(m){var t=document.getElementById('toast');t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('show')},2600)}
  function save(){try{localStorage.setItem(SK,JSON.stringify(S))}catch(e){}}

  // ---- storage ----
  var dbp=null;
  function db(){ if(!dbp) dbp=new Promise(function(res,rej){ var r=indexedDB.open('pm-voice',1);
      r.onupgradeneeded=function(){r.result.createObjectStore('takes')}; r.onsuccess=function(){res(r.result)}; r.onerror=function(){dbp=null;rej(r.error)} }); return dbp }
  function tx(mode,fn){ return db().then(function(d){ return new Promise(function(res,rej){ var t=d.transaction('takes',mode), q=fn(t.objectStore('takes'));
      t.oncomplete=function(){res(q&&q.result)}; t.onerror=t.onabort=function(){rej(t.error)} }) }) }
  function get(k){return tx('readonly',function(s){return s.get(k)})}
  // new take in, previous take kept once so a worse retake can be undone
  function put(id,v){ return get(id).then(function(old){ return tx('readwrite',function(s){ if(old) s.put(old,id+':old'); s.put(v,id) }).then(function(){return !!old}) }) }
  function swap(id){ return Promise.all([get(id),get(id+':old')]).then(function(a){ if(!a[1]) return null;
      return tx('readwrite',function(s){ s.put(a[1],id); if(a[0]) s.put(a[0],id+':old') }).then(function(){return a[1]}) }) }
  function prune(){ var ok={}; S.lines.forEach(function(l){ok[l.id]=1;ok[l.id+':old']=1});
    return tx('readwrite',function(s){ var q=s.getAllKeys(); q.onsuccess=function(){ q.result.forEach(function(k){ if(!ok[k]) s.delete(k) }) }; return q }) }

  // ---- script -> lines ----
  function split(text){ var outL=[];
    text.replace(/\r/g,'').split('\n').forEach(function(p){ p=p.replace(/\s+/g,' ').trim(); if(!p) return;
      var first=true; (p.match(/[^।?!]+[।?!]*["'”’)\]]*|[।?!]+/g)||[p]).forEach(function(s){ s=s.trim(); if(!s) return;
        var last=outL.length-1;
        if(!first&&(outL[last].length<18||!/[^\s।?!"'”’)\]]/.test(s))) outL[last]+=' '+s; else outL.push(s); first=false }) });
    return outL }
  function setLines(text){ var old=S.lines.slice(), n=Date.now().toString(36), k=0;
    S.text=text; S.lines=split(text).map(function(t){ for(var i=0;i<old.length;i++) if(old[i].t===t) return old.splice(i,1)[0]; return {id:n+'-'+(k++),t:t} });
    out=null; save(); prune().catch(function(){}) }

  // ---- audio helpers ----
  function decode(buf){ return new Promise(function(res,rej){ var C=window.OfflineAudioContext||window.webkitOfflineAudioContext, c=new C(1,RATE,RATE);
      var p=c.decodeAudioData(buf.slice(0),res,rej); if(p&&p.catch) p.catch(rej) }) }
  function mono(b){ var a=b.getChannelData(0); if(b.numberOfChannels<2) return a; var c=b.getChannelData(1), o=new Float32Array(a.length); for(var i=0;i<a.length;i++) o[i]=(a[i]+c[i])/2; return o }
  function peak(a){ var m=0; for(var i=0;i<a.length;i++){ var v=a[i]<0?-a[i]:a[i]; if(v>m) m=v } return m }
  function trimmed(a){ var w=Math.round(RATE/100), n=Math.floor(a.length/w), th=Math.max(0.004,peak(a)*0.04), f=-1, l=-1;
    for(var i=0;i<n;i++){ var s=0; for(var j=i*w;j<(i+1)*w;j++) s+=a[j]*a[j]; if(Math.sqrt(s/w)>th){ if(f<0) f=i; l=i } }
    if(f<0) return a; return a.subarray(Math.max(0,(f-12)*w),Math.min(a.length,(l+22)*w)) }
  function pcm(a){ var o=new Int16Array(a.length); for(var i=0;i<a.length;i++){ var v=Math.max(-1,Math.min(1,a[i])); o[i]=v<0?v*32768:v*32767 } return o }
  function wav(parts){ var len=parts.reduce(function(n,p){return n+p.length*2},0), h=new DataView(new ArrayBuffer(44));
    function s(o,t){for(var i=0;i<t.length;i++)h.setUint8(o+i,t.charCodeAt(i))}
    s(0,'RIFF');h.setUint32(4,36+len,true);s(8,'WAVEfmt ');h.setUint32(16,16,true);h.setUint16(20,1,true);h.setUint16(22,1,true);h.setUint32(24,RATE,true);h.setUint32(28,RATE*2,true);h.setUint16(32,2,true);h.setUint16(34,16,true);s(36,'data');h.setUint32(40,len,true);
    return new Blob([h.buffer].concat(parts),{type:'audio/wav'}) }

  // ---- microphone ----
  var stream=null, actx=null, an=null, raf=0, lock=null;
  function mic(){ if(stream&&stream.getAudioTracks()[0].readyState==='live') return Promise.resolve(stream);
    return navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:true,autoGainControl:true}}).then(function(s){ stream=s;
      s.getAudioTracks()[0].addEventListener('ended',function(){ if(stream===s) endRec(true) });
      try{ var A=window.AudioContext||window.webkitAudioContext; actx=new A(); an=actx.createAnalyser(); an.fftSize=1024; actx.createMediaStreamSource(s).connect(an) }catch(e){an=null}
      return s }) }
  function micOff(){ if(stream){ var s=stream; stream=null; s.getTracks().forEach(function(t){t.stop()}) } if(actx){try{actx.close()}catch(e){} actx=null} an=null; if(lock){try{lock.release()}catch(e){} lock=null} }
  function micErr(e){ var n=e&&e.name;
    return n==='NotAllowedError'||n==='SecurityError'?'মাইক্রোফোনের অনুমতি নেই। ঠিকানার পাশের চিহ্নে চাপুন, Permissions থেকে Microphone চালু করুন, তারপর আবার চাপুন। ফেসবুক বা মেসেঞ্জারের ভেতর থেকে খুললে আগে Chrome বা Safari-তে খুলুন।'
      :n==='NotFoundError'?'এই ফোনে মাইক্রোফোন পাওয়া গেল না।':n==='NotReadableError'?'অন্য অ্যাপ মাইক্রোফোন ব্যবহার করছে। সেটা বন্ধ করে আবার চাপুন।':'রেকর্ড শুরু হলো না। আবার চাপুন।' }
  function warn(m){ var w=$('#vcErr'); if(w){w.textContent=m||'';w.hidden=!m} }

  function begin(i){ if(REC||opening||building) return; opening=true; stopPlay(); warn(''); var my=++runId;
    if(!window.MediaRecorder||!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){ opening=false; warn('এই ব্রাউজারে রেকর্ড চলে না। লিংকটা Chrome বা Safari-তে খুলুন।'); return }
    mic().then(function(s){ opening=false;
      if(my!==runId||view.hidden||document.hidden){ micOff(); return }
      var r=new MediaRecorder(s,{audioBitsPerSecond:128000}), ch=[], me={r:r,line:S.lines[i],t0:Date.now(),drop:false};
      r.ondataavailable=function(e){ if(e.data&&e.data.size) ch.push(e.data) };
      r.onstop=function(){ if(!me.drop) keep(me.line,new Blob(ch,{type:r.mimeType||'audio/mp4'})) };
      cur=i; REC=me; r.start(); 
      if(navigator.wakeLock&&!lock) navigator.wakeLock.request('screen').then(function(l){ if(REC) lock=l; else l.release() }).catch(function(){});
      studio(); list(); scrollStudio(); tick() }).catch(function(e){ opening=false; micOff(); studio(); warn(micErr(e)) }) }
  // stop the running take; it is saved unless drop is set
  function endRec(off,drop){ runId++; var m=REC; REC=null; cancelAnimationFrame(raf);
    if(m){ m.drop=!!drop; try{ if(m.r.state!=='inactive') m.r.stop() }catch(e){} }
    if(off) micOff(); if(m&&off){ studio(); list() } }
  function keep(line,blob){ pend++; out=null;
    blob.arrayBuffer().then(function(buf){ return decode(buf).then(function(b){ var a=mono(b);
        if(b.duration<0.4){ toast('খুব ছোট হয়েছে, আবার রেকর্ড করুন'); return }
        return put(line.id,{buf:buf,type:blob.type,dur:b.duration,quiet:peak(a)<0.05}).then(function(had){ line.dur=b.duration; line.quiet=peak(a)<0.05; line.old=had; save() }) }) })
    .catch(function(){ toast('রেকর্ড সেভ হলো না। ফোনে জায়গা আছে কি না দেখুন।') })
    .then(function(){ pend--; if(!REC) studio(); list() }) }
  function tick(){ if(!REC) return; var t=$('#vcTime'), b=$('#vcLvl');
    if(t) t.textContent=mmss((Date.now()-REC.t0)/1000);
    if(b&&an){ var d=new Uint8Array(an.fftSize), m=0; an.getByteTimeDomainData(d); for(var i=0;i<d.length;i++) m=Math.max(m,Math.abs(d[i]-128)); b.style.width=Math.min(100,m/128*160)+'%' }
    raf=requestAnimationFrame(tick) }
  function nextEmpty(i){ for(var j=i+1;j<S.lines.length;j++) if(!S.lines[j].dur) return j; return -1 }

  // ---- playback ----
  function stopPlay(){ if(player){ player.pause(); URL.revokeObjectURL(player.src); player=null } var a=$('#vcAll'); if(a) a.pause() }
  function play(i){ stopPlay(); micOff(); get(S.lines[i].id).then(function(v){ if(!v||REC) return; player=new Audio(URL.createObjectURL(new Blob([v.buf],{type:v.type}))); return player.play() }).catch(function(){ toast('চালানো গেল না, আবার চাপুন') }) }

  // ---- join ----
  function build(){ if(building||REC||pend) return; building=true; stopPlay(); foot(); var parts=[], n=0, ls=S.lines.filter(function(l){return l.dur});
    ls.reduce(function(p,l){ return p.then(function(){ return get(l.id) }).then(function(v){ if(!v) throw new Error('missing'); return decode(v.buf) }).then(function(b){ var a=mono(b); if(S.trim) a=trimmed(a);
        if(n++) parts.push(new Int16Array(Math.round(RATE*GAP))); parts.push(pcm(a)); var f=$('#vcBuild'); if(f) f.textContent='জোড়া দিচ্ছি… '+bn(n)+'/'+bn(ls.length) }) },Promise.resolve())
    .then(function(){ var d=new Date(), blob=wav(parts), name='voice-'+d.getFullYear()+('0'+(d.getMonth()+1)).slice(-2)+('0'+d.getDate()).slice(-2)+'.wav';
      out={blob:blob,url:URL.createObjectURL(blob),name:name,dur:(blob.size-44)/2/RATE} },function(){ toast('জোড়া দেওয়া গেল না। আবার চেষ্টা করুন।') })
    .then(function(){ building=false; foot(); studio() }) }

  // ---- screens ----
  function draw(){ stopPlay();
    if(editing||!S.lines.length){ editing=true;
      root.innerHTML='<div class="vcp"><label class="vcl" for="vcText">আপনার স্ক্রিপ্ট</label><textarea id="vcText" rows="9" placeholder="স্ক্রিপ্ট এখানে পেস্ট করুন। দাঁড়ি (।), ? বা ! পেলে নিজেই আলাদা লাইনে ভাগ হবে।">'+esc(S.text)+'</textarea>'+
        '<button class="copy wide" type="button" data-a="split">লাইনে ভাগ করে শুরু করুন</button>'+(S.lines.length?'<button class="ghost wide" type="button" data-a="back">ফিরে যান</button>':'')+
        '<p class="note">লেখা একই থাকলে সেই লাইনের আগের রেকর্ড থেকে যাবে। রেকর্ড শুধু এই ফোনে থাকে, কোথাও আপলোড হয় না।</p></div>'; return }
    root.innerHTML='<div class="vcp vcs" id="vcStudio"></div><p class="vcerr" id="vcErr" role="alert" hidden></p><div id="vcList"></div><div class="vcp" id="vcFoot"></div>'+
      '<div class="row vcb"><button class="ghost" type="button" data-a="edit">✏️ স্ক্রিপ্ট বদলান</button><button class="ghost" type="button" data-a="new">🗑️ নতুন শুরু</button></div>';
    if(cur>=S.lines.length) cur=0; studio(); list() }
  function scrollStudio(){ var s=$('#vcStudio'); if(s&&s.getBoundingClientRect().top<0) s.scrollIntoView({block:'start'}) }
  function studio(){ var b=$('#vcStudio'); if(!b) return; var l=S.lines[cur], h='<div class="vch"><span>লাইন '+bn(cur+1)+' / '+bn(S.lines.length)+'</span>';
    if(REC){ var nx=nextEmpty(cur);
      b.classList.add('on'); b.innerHTML=h+'<span class="vcr">● <b id="vcTime">০:০০</b></span></div><p class="vct">'+esc(l.t)+'</p><div class="vcm"><i id="vcLvl"></i></div>'+
        (nx>-1?'<button class="copy wide" type="button" data-a="next">⏭ পরের লাইন</button>':'')+
        '<div class="two"><button class="ghost" type="button" data-a="stop">⏹ থামুন</button><button class="ghost" type="button" data-a="drop">✕ বাতিল</button></div>'; return }
    b.classList.remove('on');
    b.innerHTML=h+'<span>'+(l.dur?'✓ '+mmss(l.dur):'')+'</span></div><p class="vct">'+esc(l.t)+'</p>'+(l.dur&&l.quiet?'<p class="vcq">আওয়াজ খুব আস্তে এসেছে। ফোন মুখের কাছে এনে আবার নিন।</p>':'')+
      (l.dur?'<div class="two"><button class="copy" type="button" data-a="play">▶ শুনুন</button><button class="copy alt" type="button" data-a="rec">🔁 আবার নিন</button></div>'+(l.old?'<button class="ghost wide" type="button" data-a="undo">↩ আগেরটা ফেরত আনুন</button>':'')
        :'<button class="copy wide" type="button" data-a="rec">🎙️ রেকর্ড শুরু</button>')+
      '<div class="two vcn"><button class="ghost" type="button" data-a="prev"'+(cur?'':' disabled')+'>‹ আগের</button><button class="ghost" type="button" data-a="fwd"'+(cur<S.lines.length-1?'':' disabled')+'>পরের ›</button></div>' }
  function list(){ var b=$('#vcList'); if(!b) return;
    b.innerHTML=S.lines.map(function(l,i){ return '<button type="button" class="vcrow'+(i===cur?' on':'')+(l.dur?' ok':'')+'" data-i="'+i+'"><b>'+bn(i+1)+'</b><span>'+esc(l.t)+'</span><em>'+(l.dur?(l.quiet?'⚠️ ':'✓ ')+mmss(l.dur):'বাকি')+'</em></button>' }).join(''); foot() }
  function foot(){ var b=$('#vcFoot'); if(!b) return; var dn=S.lines.filter(function(l){return l.dur}), left=S.lines.length-dn.length, sum=dn.reduce(function(a,l){return a+l.dur},0), share=false;
    if(out) try{ share=!!(navigator.canShare&&navigator.canShare({files:[new File([out.blob],out.name,{type:'audio/wav'})]})) }catch(e){}
    b.innerHTML='<div class="vch"><span>'+bn(dn.length)+' / '+bn(S.lines.length)+' লাইন হয়েছে</span><span>মোট '+mmss(sum)+'</span></div>'+
      (sum>LIMIT?'<p class="vcq">১০ মিনিট পার হয়েছে। স্ক্রিপ্ট দুই ভাগ করে নিলে ভালো।</p>':'')+
      '<label class="vck"><input type="checkbox" id="vcTrim"'+(S.trim?' checked':'')+'> প্রতি লাইনের শুরু আর শেষের ফাঁকা অংশ কেটে দাও</label>'+
      (out?'<audio id="vcAll" controls src="'+out.url+'"></audio><a class="copy wide vcd" href="'+out.url+'" download="'+out.name+'">⬇ নামান ('+mmss(out.dur)+', WAV)</a>'+(share?'<button class="ghost wide" type="button" data-a="share">📤 শেয়ার করুন</button>':'')
        :'<button class="copy wide" type="button" id="vcBuild" data-a="build"'+(dn.length&&!REC&&!pend&&!building?'':' disabled')+'>'+(building?'জোড়া দিচ্ছি…':'সব জোড়া দিয়ে এক ফাইল')+'</button>'+(dn.length&&left?'<p class="note">'+bn(left)+'টা লাইন বাকি। এখন জোড়া দিলে সেগুলো বাদ যাবে।</p>':'')) }

  root.addEventListener('change',function(e){ if(e.target.id==='vcTrim'){ S.trim=e.target.checked; out=null; save(); foot() } });
  root.addEventListener('click',function(e){ var r=e.target.closest('[data-i]'), b=e.target.closest('[data-a]');
    if(r){ if(REC){ toast('আগে রেকর্ড থামান'); return } stopPlay(); cur=+r.getAttribute('data-i'); warn(''); studio(); list(); $('#vcStudio').scrollIntoView({block:'nearest'}); return }
    if(!b||building) return; var a=b.getAttribute('data-a');
    if(a!=='new') askNew=false;
    if(a==='split'){ var t=$('#vcText').value; if(!split(t).length){ toast('আগে স্ক্রিপ্ট লিখুন'); return } setLines(t); var f=S.lines.findIndex(function(l){return !l.dur}); cur=f<0?0:f; editing=false; draw(); window.scrollTo(0,0);
      if(navigator.storage&&navigator.storage.persist) navigator.storage.persist().catch(function(){}) }
    else if(a==='back'){ editing=false; draw() }
    else if(a==='edit'||a==='new'){ if(REC||opening||pend){ toast('আগে রেকর্ড থামান'); return }
      if(a==='new'&&!askNew){ askNew=true; b.textContent='সব রেকর্ড মুছবে, আবার চাপুন'; return }
      if(a==='new'){ askNew=false; setLines(''); cur=0 } micOff(); editing=true; draw() }
    else if(a==='rec') begin(cur);
    else if(a==='next'){ var n=nextEmpty(cur); if(REC&&n>-1){ endRec(false); begin(n) } }
    else if(a==='stop') endRec(true);
    else if(a==='drop') endRec(true,true);
    else if(a==='play') play(cur);
    else if(a==='undo'){ var l=S.lines[cur]; if(pend) return; stopPlay(); pend++; swap(l.id).then(function(v){ if(v){ l.dur=v.dur; l.quiet=v.quiet; out=null; save(); toast('আগেরটা ফেরত এসেছে') } },function(){ toast('ফেরত আনা গেল না') }).then(function(){ pend--; studio(); list() }) }
    else if(a==='prev'||a==='fwd'){ stopPlay(); cur=Math.max(0,Math.min(S.lines.length-1,cur+(a==='prev'?-1:1))); warn(''); studio(); list() }
    else if(a==='build') build();
    else if(a==='share') navigator.share({files:[new File([out.blob],out.name,{type:'audio/wav'})]}).catch(function(){}) });
  // text typed but not split yet should survive leaving the page
  root.addEventListener('input',function(e){ if(e.target.id==='vcText'){ S.text=e.target.value; save() } });
  function leave(){ if(REC||opening) endRec(true); else micOff(); stopPlay() }
  document.addEventListener('visibilitychange',function(){ if(document.hidden&&!view.hidden&&(REC||stream)) { if(REC) toast('রেকর্ড থেমে গেছে, এ পর্যন্ত সেভ হয়েছে'); leave() } });

  function init(){ inited=true; try{ var o=JSON.parse(localStorage.getItem(SK)||'null'); if(o&&o.lines) S=o }catch(e){}
    editing=!S.lines.length;
    // trust only takes that really exist in storage
    tx('readonly',function(s){return s.getAllKeys()}).then(function(k){ var h={}; k.forEach(function(x){h[x]=1}); S.lines.forEach(function(l){ if(!h[l.id]) l.dur=0; l.old=!!h[l.id+':old'] }) },function(){ S.lines.forEach(function(l){l.dur=0;l.old=false}) })
    .then(function(){ var f=S.lines.findIndex(function(l){return !l.dur}); cur=f<0?0:f; draw() }) }
  window.__voiceRoute=function(v){ if(v==='vVoice'){ if(!inited) init() } else if(inited) leave() };
  if(!view.hidden) window.__voiceRoute('vVoice');
})();
