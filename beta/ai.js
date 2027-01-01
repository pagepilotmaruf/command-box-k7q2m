// Own AI chat (#ai). It costs the app owner nothing: each student puts in their own free Gemini API key,
// and the browser talks straight to Google. The key and the chats stay on this phone (localStorage), never on our server.
// Free tier checked Jan 1 2027 (aistudio.google.com/docs/pricing): text and picture reading are free, making pictures is not.
(function(){
  var box=document.getElementById('aiBox'), M=window.__MK; if(!box||!M) return;
  var KK='pm_ai_key', CK='pm_ai_chats', MK='pm_ai_mode', API='https://generativelanguage.googleapis.com/v1beta/';
  // tried in order: a model that is used up, busy or retired hands over to the next one
  var FAST=['gemini-3.5-flash-lite','gemini-3.1-flash-lite','gemini-flash-lite-latest'], BEST=['gemini-3.8-flash','gemini-3.6-flash'];
  var esc=M.esc, toast=M.toast, MAXC=20, MAXM=60, SEND=16, MAXP=3;
  var key='', chats=[], cur=null, pics=[], busy=null, rec=null;
  function $(i){ return document.getElementById(i) }
  function get(k){ try{return localStorage.getItem(k)}catch(e){return null} }
  function put(k,v){ try{ if(v===null) localStorage.removeItem(k); else localStorage.setItem(k,v); return true }catch(e){ return false } }
  function load(){ key=get(KK)||''; var c=null; try{c=JSON.parse(get(CK)||'[]')}catch(e){} chats=Array.isArray(c)?c.filter(function(x){return x&&Array.isArray(x.m)}):[] }
  // pictures (im) live only in memory: they would fill the phone's small storage
  function store(){ chats=chats.slice(0,MAXC); put(CK,JSON.stringify(chats,function(k,v){return k==='im'?undefined:v})) }
  function mode(){ return get(MK)==='best'?'best':'fast' }

  var ERR={key:'key-টা কাজ করছে না। নিচে <b>key বদলান</b> চেপে নতুন key বসান।',
    limit:'ফ্রি সীমা শেষ। এক মিনিট পরে আবার পাঠান। তখনও না হলে আজকের সীমা শেষ, দুপুর ২টার দিকে আবার চালু হবে।',
    place:'আপনার এলাকা থেকে Google এই ফ্রি সুবিধা দিচ্ছে না। VPN চালু থাকলে বন্ধ করে দেখুন।',
    busy:'Google-এর সার্ভার এখন ব্যস্ত। একটু পরে আবার পাঠান।', block:'এই প্রশ্নের উত্তর এআই দিতে চায়নি। অন্যভাবে লিখে দেখুন।',
    net:'ইন্টারনেট পাওয়া যাচ্ছে না। নেট দেখে আবার পাঠান।', empty:'উত্তর আসেনি। আবার পাঠান।'};

  function system(){ return ['You are a friendly AI assistant inside a course app for Bangladeshi page and channel owners, mostly beginners on phones.',
    'Reply in '+M.lang()+' unless the student writes in another language or asks for one. If they type Bangla in English letters, reply in Bangla script. Simple words, short answers, steps as a numbered list. No tables.',
    'You can write scripts, hooks, titles, captions, prompts and plans, and read pictures and screenshots the student sends.',
    'You cannot make pictures, voice or video, post anything, open links or search the web. Never pretend you did. For those, write a ready prompt or command the student can run in Muse, Claude or ChatGPT.',
    'Put every text the student will copy (script, caption, prompt) alone in a ``` block, without other talk inside it.',
    'If you are not sure or it may have changed recently, say so. No promises about income. Never ask for passwords, codes, NID or bank details; if they appear, tell the student not to share them.',
    'Today is '+M.iso(new Date())+'.'+(M.page()?' The student\'s page: '+M.page()+'.':'')].join('\n') }
  function body(c){ var ms=c.m.filter(function(x){return x.r!=='e'}).slice(-SEND); while(ms.length&&ms[0].r!=='u') ms.shift();
    return {systemInstruction:{parts:[{text:system()}]},generationConfig:{maxOutputTokens:8192},
      contents:ms.map(function(x){ var p=(x.im||[]).map(function(d){return {inlineData:{mimeType:'image/jpeg',data:d}}});
        if(x.n&&!x.im) p.push({text:'(A picture was sent here earlier. It is no longer available; ask for it again if you need it.)'});
        if(x.x) p.push({text:x.x}); return {role:x.r==='u'?'user':'model',parts:p} })} }
  function why(status,j){ var s=JSON.stringify(j||'');
    if(/API_KEY_INVALID|API key|ACCESS_TOKEN_TYPE/i.test(s)||status===401||status===403) return 'key';
    if(/location is not supported/i.test(s)) return 'place';
    if(status===429) return 'limit';
    return status===404||status>=500?'busy':'empty' }

  // one model; onText gets the whole text so far. Rejects with {why, got}
  function call(model,data,signal,onText){ var text='', end='';
    return fetch(API+'models/'+model+':streamGenerateContent?alt=sse',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify(data),signal:signal}).then(function(r){
      if(!r.ok) return r.text().then(function(t){ var j=t; try{j=JSON.parse(t)}catch(e){} throw {why:why(r.status,j)} });
      var buf='';
      function eat(last){ var ls=buf.split(/\r?\n/); buf=last?'':ls.pop();
        ls.forEach(function(l){ if(l.slice(0,5)!=='data:') return; var j; try{j=JSON.parse(l.slice(5))}catch(e){return}
          if(j.error) throw {why:why(j.error.code,j)};
          if(j.promptFeedback&&j.promptFeedback.blockReason) throw {why:'block'};
          var c=(j.candidates||[])[0]; if(!c) return; if(c.finishReason) end=c.finishReason;
          var add=((c.content||{}).parts||[]).filter(function(p){return p.text&&!p.thought}).map(function(p){return p.text}).join('');
          if(add){ text+=add; onText(text) } }) }
      if(!r.body||!r.body.getReader) return r.text().then(function(t){ buf=t; eat(true) });
      var rd=r.body.getReader(), td=new TextDecoder();
      return (function next(){ return rd.read().then(function(o){ if(o.done){ buf+=td.decode(); eat(true); return } buf+=td.decode(o.value,{stream:true}); eat(); return next() }) })()
    }).then(function(){ if(!text) throw {why:end&&end!=='STOP'&&end!=='MAX_TOKENS'?'block':'empty'}; return {text:text,cut:end==='MAX_TOKENS'} },
      function(e){ throw {why:e&&e.why||(e&&e.name==='AbortError'?'stop':'net'),got:text} }) }
  function ask(data,signal,onText){ var best=mode()==='best', list=best?BEST.concat(FAST):FAST, i=0, limit=false;
    function go(){ return call(list[i],data,signal,onText).then(function(o){ o.down=best&&i>=BEST.length; return o },function(e){
      if(e.why==='limit') limit=true;
      if(!e.got&&(e.why==='limit'||e.why==='busy')){ if(++i<list.length) return go(); if(limit) e.why='limit' }
      throw e }) }
    return go() }

  function inline(t){ return esc(t).replace(/\*\*([^*\n]+)\*\*/g,'<b>$1</b>').replace(/`([^`\n]+)`/g,'$1').replace(/^#{1,6}\s+(.+)$/gm,'<b>$1</b>').replace(/^(\s*)[*-]\s+/gm,'$1• ')
      .replace(/https?:\/\/[^\s<>()]+/g,function(u){ var m=u.match(/^(.*?)((?:&quot;|&#39;|[.,;:!?।*])*)$/); return '<a href="'+m[1]+'" target="_blank" rel="noopener noreferrer">'+m[1]+'</a>'+m[2] }).replace(/\n/g,'<br>') }
  function fmt(t,live){ var ps=String(t).split('```'); return ps.map(function(p,i){
      if(!(i%2)) return inline(p.replace(/^\n+|\n+$/g,''));
      p=p.replace(/^[a-zA-Z]*\n/,'').replace(/\n$/,'');
      return '<pre>'+esc(p)+'</pre>'+(live&&i===ps.length-1?'':'<div class="aib"><button type="button" data-ai="cp">📋 কপি</button><button type="button" data-ai="run">🚀 অন্য এআই-তে চালান</button></div>') }).join('') }
  function bub(x,i){ var h;
    if(x.r==='u') h=(x.im?'<div class="aip">'+x.im.map(function(d){return '<img alt="আপনার ছবি" src="data:image/jpeg;base64,'+d+'">'}).join('')+'</div>':x.n?'<div class="ain">📷 '+M.bn(x.n)+'টা ছবি</div>':'')+esc(x.x).replace(/\n/g,'<br>');
    else if(x.r==='e') h=ERR[x.x]||ERR.empty;
    else h=fmt(x.x)+(x.k?'<div class="ain">'+x.k+'</div>':'')+'<div class="aib q"><button type="button" data-ai="all" data-i="'+i+'">📋 পুরোটা কপি</button></div>';
    return '<div class="msg '+(x.r==='u'?'u':x.r==='e'?'e':'b')+'">'+h+'</div>' }

  var SUG=['আমার পেজের জন্য ৫টা ভিডিও আইডিয়া দাও','৩০ সেকেন্ডের একটা রিলের স্ক্রিপ্ট লেখো','এই ছবিতে কী ভুল আছে বলো','একটা পোস্টের ক্যাপশন আর হ্যাশট্যাগ দাও'];
  var SAFE='<p class="aiw">⚠️ NID, পাসওয়ার্ড, ব্যাংকের তথ্য বা কারো ব্যক্তিগত ছবি দেবেন না। ফ্রি ব্যবহারে Google আপনার লেখা আর ছবি দেখতে ও কাজে লাগাতে পারে।</p>';

  function setup(){ box.innerHTML='<section class="panel"><h2 class="aih">একবার ফ্রি key বসান</h2><p class="ait">key মানে Google-এর দেওয়া একটা কোড। এটা বসালেই চ্যাট চালু, টাকা লাগে না।</p>'+
      '<ol class="ais"><li>নিচের বাটন চেপে Google-এ যান, আপনার Gmail দিয়ে ঢুকুন। শর্ত দেখালে মেনে নিন।</li><li><b>Create API key</b> চাপুন। প্রজেক্ট চাইলে একটা বেছে নিন বা নতুন বানান।</li><li>key-টা কপি করে এখানে ফিরে এসে নিচের ঘরে পেস্ট করুন।</li></ol>'+
      '<a class="copy wide aig" href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">🔑 ফ্রি key নিতে Google খুলুন</a>'+
      '<form id="aiKF" autocomplete="off"><label>key এখানে পেস্ট করুন<input id="aiK" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="কপি করা key"></label><div class="mke" id="aiKE" role="alert"></div><button class="copy wide" type="submit" id="aiKB">✓ চ্যাট চালু করুন</button></form>'+
      (key?'<button class="ghost aic" type="button" data-ai="back">পুরোনো key-ই থাক</button>':'')+'</section>'+
      '<section class="panel"><h2 class="aih">জেনে রাখুন</h2><ul class="ail"><li><b>কার্ড লাগে না।</b> Google-এ কার্ড বা বিল যোগ করবেন না, করলে টাকা কাটতে পারে।</li><li><b>দিনে সীমা আছে।</b> দ্রুত মডেলে দিনে প্রায় ৫০০টা, সেরা মডেলে প্রায় ২০টা প্রশ্ন। Google এটা বদলাতে পারে।</li><li><b>key শুধু এই ফোনে থাকে।</b> কাউকে দেবেন না, স্ক্রিনশটেও না।</li><li>Google-এর নিয়মে বয়স ১৮ বা বেশি হতে হবে।</li><li>এই চ্যাট লেখে আর ছবি বোঝে। ছবি বা ভিডিও বানায় না, পোস্টও করে না।</li></ul>'+SAFE+'</section>' }

  function main(){ var SR=window.SpeechRecognition||window.webkitSpeechRecognition, b=mode()==='best';
    box.innerHTML='<div class="aitop"><button class="ghost" type="button" data-ai="new">＋ নতুন চ্যাট</button><button class="ghost" type="button" data-ai="list" id="aiLB" aria-expanded="false" aria-controls="aiL">আগের চ্যাট</button></div><div id="aiL" hidden></div>'+
      '<div id="aiS"></div><div class="chatlog" id="aiG" aria-live="polite"></div>'+
      '<form class="botbar aibar" id="aiF" autocomplete="off"><div id="aiP" class="aip"></div><textarea id="aiQ" rows="1" maxlength="12000" placeholder="যা জানতে চান লিখুন…" aria-label="আপনার কথা"></textarea>'+
      '<div class="air"><button class="ghost" type="button" data-ai="pic" aria-label="ছবি দিন">📷</button>'+(SR?'<button class="ghost" type="button" data-ai="mic" id="aiM" aria-label="বলে লিখুন" aria-pressed="false">🎤</button>':'')+
      '<select id="aiO" aria-label="কোন মডেল"><option value="fast"'+(b?'':' selected')+'>⚡ দ্রুত</option><option value="best"'+(b?' selected':'')+'>🧠 সেরা</option></select><button class="copy" type="submit" id="aiB">পাঠান</button></div>'+
      '<input type="file" id="aiI" accept="image/*" multiple hidden></form>'+
      '<div class="aim"><button type="button" data-ai="key">key বদলান</button><button type="button" data-ai="rmkey">key মুছুন</button><button type="button" data-ai="rmall">সব চ্যাট মুছুন</button></div>'+SAFE;
    log(); thumbs() }
  function log(){ var ms=cur?cur.m:[]; $('aiG').innerHTML=ms.map(bub).join('');
    $('aiS').innerHTML=ms.length?'':'<p class="ait">লিখুন, বলুন বা ছবি দিন। যেমন:</p><div class="sugg">'+SUG.map(function(s){return '<button type="button" data-ai="sug">'+esc(s)+'</button>'}).join('')+'</div>' }
  function thumbs(){ $('aiP').innerHTML=pics.map(function(d,i){return '<span><img alt="বাছাই করা ছবি" src="data:image/jpeg;base64,'+d+'"><button type="button" data-ai="rmp" data-i="'+i+'" aria-label="ছবি বাদ দিন">×</button></span>'}).join('') }
  function list(){ $('aiL').innerHTML=chats.length?chats.map(function(c){return '<div class="aio"><button type="button" data-ai="open" data-i="'+esc(c.id)+'">'+esc(c.t)+'</button><button type="button" data-ai="del" data-i="'+esc(c.id)+'" aria-label="এই চ্যাট মুছুন">×</button></div>'}).join(''):'<p class="ait">আগের কোনো চ্যাট নেই।</p>' }
  function shut(){ $('aiL').hidden=true; $('aiLB').setAttribute('aria-expanded','false') }
  function low(){ return window.innerHeight+window.scrollY>document.documentElement.scrollHeight-160 }
  function down(){ window.scrollTo(0,document.documentElement.scrollHeight) }
  function grow(){ var q=$('aiQ'); q.style.height=''; q.style.height=Math.min(q.scrollHeight+4,140)+'px' }

  function small(f){ return new Promise(function(ok,no){ var u=URL.createObjectURL(f), im=new Image();
    im.onload=function(){ URL.revokeObjectURL(u); var k=Math.min(1,1400/Math.max(im.width,im.height)), c=document.createElement('canvas'); c.width=Math.max(1,Math.round(im.width*k)); c.height=Math.max(1,Math.round(im.height*k));
      var x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.drawImage(im,0,0,c.width,c.height); ok(c.toDataURL('image/jpeg',.82).split(',')[1]) };
    im.onerror=function(){ URL.revokeObjectURL(u); no() }; im.src=u }) }
  function addPics(fs){ fs=[].filter.call(fs,function(f){return /^image\//.test(f.type)}); if(!fs.length) return;
    if(fs.length>MAXP-pics.length) toast('একবারে '+M.bn(MAXP)+'টা পর্যন্ত ছবি দেওয়া যায়');
    fs=fs.slice(0,MAXP-pics.length);
    Promise.all(fs.map(function(f){ return small(f).catch(function(){ toast('ছবিটা খোলা গেল না, অন্য ছবি দিন'); return null }) })).then(function(r){ pics=pics.concat(r.filter(Boolean)).slice(0,MAXP); if($('aiP')) thumbs() }) }

  function send(){ if(busy){ busy.abort(); return } var q=$('aiQ'), t=q.value.trim(); if(!t&&!pics.length) return; if(rec) rec.stop();
    if(!cur) cur={id:Date.now().toString(36),t:'',m:[]};
    cur.m=cur.m.filter(function(x){return x.r!=='e'});
    // a question whose answer failed is replaced by the new try, so it is not sent twice
    if(cur.m.length&&cur.m[cur.m.length-1].r==='u') cur.m.pop();
    var u={r:'u',x:t||'এই ছবিটা দেখে বলো এতে কী আছে।'}; if(pics.length){ u.im=pics; u.n=pics.length }
    cur.m.push(u); cur.m=cur.m.slice(-MAXM); if(!cur.t) cur.t=u.x.replace(/\s+/g,' ').slice(0,60);
    var c=cur; chats=[c].concat(chats.filter(function(x){return x!==c})); store();
    pics=[]; q.value=''; grow(); thumbs(); shut(); log();
    var w=document.createElement('div'); w.className='msg b typing'; w.textContent='ভাবছি'; $('aiG').appendChild(w); down();
    busy=new AbortController(); var me=busy; $('aiB').textContent='⏹ থামান';
    ask(body(c),busy.signal,function(txt){ var s=low(); w.classList.remove('typing'); w.innerHTML=fmt(txt,true); if(s&&cur===c) down() }).then(function(o){
      c.m.push({r:'m',x:o.text,k:o.down?'সেরা মডেলের সীমা শেষ বা ব্যস্ত, তাই দ্রুত মডেল উত্তর দিয়েছে।':o.cut?'উত্তর লম্বা, তাই থেমে গেছে। বাকিটা পেতে লিখুন: বাকিটা লেখো':''})
    },function(e){ if(e.got) c.m.push({r:'m',x:e.got,k:e.why==='stop'?'আপনি থামিয়েছেন।':'মাঝপথে থেমে গেছে। বাকিটা পেতে লিখুন: বাকিটা লেখো'});
      else { if(e.why!=='stop') c.m.push({r:'e',x:e.why}); var z=$('aiQ'); if(z&&cur===c&&!z.value){ z.value=t; if(u.im&&!pics.length) pics=u.im; grow(); thumbs() } }
    }).then(function(){ busy=null; if(chats.indexOf(c)>=0&&get(KK)) store(); if(cur!==c||!$('aiG')) { if($('aiB')) $('aiB').textContent='পাঠান'; return } var s=low(); $('aiB').textContent='পাঠান'; log(); if(s) down() }) }

  function mic(){ var b=$('aiM'), q=$('aiQ'); if(rec){ rec.stop(); return }
    var SR=window.SpeechRecognition||window.webkitSpeechRecognition, r=new SR(), base=q.value?q.value.trim()+' ':''; r.lang='bn-BD'; r.interimResults=true;
    r.onresult=function(e){ var s=''; for(var i=0;i<e.results.length;i++) s+=e.results[i][0].transcript; q.value=base+s; grow() };
    r.onerror=function(e){ if(e.error==='not-allowed'||e.error==='service-not-allowed') toast('মাইকের অনুমতি দিন, তারপর আবার চাপুন'); else if(e.error!=='aborted') toast('শোনা যায়নি, আবার চাপুন') };
    r.onend=function(){ rec=null; b.textContent='🎤'; b.setAttribute('aria-pressed','false') };
    try{ r.start(); rec=r; b.textContent='⏹'; b.setAttribute('aria-pressed','true') }catch(e){ toast('এই ফোনে বলে লেখা চলছে না') } }

  function copy(t){ M.copyT(t).then(function(){toast('কপি হয়েছে ✓')},function(){toast('কপি হয়নি, আবার চেষ্টা করুন')}) }
  box.addEventListener('submit',function(e){ e.preventDefault(); if(e.target.id==='aiF'){ send(); return }
    var er=$('aiKE'), b=$('aiKB'), v=$('aiK').value.trim(), m=v.match(/AIza[\w-]{30,}|AQ\.[\w.-]{20,}/); v=m?m[0]:v; er.textContent='';
    if(!/^[\w.-]{20,}$/.test(v)){ er.textContent='এটা key মনে হচ্ছে না। পুরোটা কপি করে আবার পেস্ট করুন।'; return }
    b.disabled=true; b.textContent='দেখছি…';
    // asking for the model list proves the key works and uses up none of the daily questions
    fetch(API+'models?pageSize=1',{headers:{'x-goog-api-key':v}}).then(function(r){ if(r.ok) return ''; return r.text().then(function(t){return why(r.status,t)}) },function(){return 'net'}).then(function(w){
      if(!$('aiKB')) return; b.disabled=false; b.textContent='✓ চ্যাট চালু করুন';
      if(w&&w!=='limit'){ er.innerHTML=w==='key'?'Google এই key চিনতে পারেনি। নতুন key বানিয়ে আবার দিন।':ERR[w].replace('আবার পাঠান','আবার চাপুন'); return }
      key=v; if(!put(KK,v)) toast('এই ব্রাউজারে key সেভ থাকবে না'); main(); toast('চ্যাট চালু ✓') }) });
  box.addEventListener('click',function(e){ var b=e.target.closest('[data-ai]'); if(!b) return; var k=b.getAttribute('data-ai'), i=b.getAttribute('data-i');
    if(k==='cp') copy(b.parentNode.previousElementSibling.textContent);
    else if(k==='run') __run(b.parentNode.previousElementSibling.textContent);
    else if(k==='all') copy(cur.m[+i].x.replace(/```[a-zA-Z]*\n?/g,'').replace(/\*\*/g,'').trim());
    else if(k==='sug'){ $('aiQ').value=b.textContent; if(/ছবি/.test(b.textContent)&&!pics.length){ grow(); $('aiI').click() } else send() }
    else if(k==='pic') $('aiI').click();
    else if(k==='mic') mic();
    else if(k==='rmp'){ pics.splice(+i,1); thumbs() }
    else if(k==='new'){ if(busy) busy.abort(); cur=null; shut(); log(); $('aiQ').focus() }
    else if(k==='list'){ var o=$('aiL').hidden; if(o) list(); $('aiL').hidden=!o; $('aiLB').setAttribute('aria-expanded',String(o)) }
    else if(k==='open'){ if(busy) busy.abort(); cur=chats.filter(function(c){return c.id===i})[0]||null; shut(); log(); down() }
    else if(k==='del'){ if(!confirm('এই চ্যাট মুছবেন?')) return; if(cur&&cur.id===i){ if(busy) busy.abort(); cur=null; log() } chats=chats.filter(function(c){return c.id!==i}); store(); list() }
    else if(k==='key'){ if(busy) busy.abort(); setup(); window.scrollTo(0,0) }
    else if(k==='back') main();
    else if(k==='rmkey'){ if(!confirm('এই ফোন থেকে key মুছবেন? চ্যাট চালাতে আবার বসাতে হবে।')) return; if(busy) busy.abort(); key=''; put(KK,null); setup(); window.scrollTo(0,0) }
    else if(k==='rmall'){ if(!confirm('এই ফোনের সব চ্যাট মুছবেন?')) return; if(busy) busy.abort(); chats=[]; cur=null; put(CK,null); shut(); log() } });
  box.addEventListener('change',function(e){ if(e.target.id==='aiI'){ addPics(e.target.files); e.target.value='' } else if(e.target.id==='aiO') put(MK,e.target.value) });
  box.addEventListener('input',function(e){ if(e.target.id==='aiQ') grow() });
  box.addEventListener('paste',function(e){ if(e.target.id==='aiQ'&&e.clipboardData&&e.clipboardData.files.length){ e.preventDefault(); addPics(e.clipboardData.files) } });
  // on a computer Enter sends; on a phone Enter makes a new line
  box.addEventListener('keydown',function(e){ if(e.target.id==='aiQ'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&!busy&&window.matchMedia('(pointer:fine)').matches){ e.preventDefault(); send() } });

  var st=document.createElement('style');
  st.textContent='.aih{margin:0 0 6px;font-size:20px}.ait{margin:8px 0;font-size:16px;color:var(--muted)}.ais,.ail{margin:8px 0 14px;padding-left:24px;font-size:16px;line-height:1.6}.ais{list-style:bengali}.ais li,.ail li{margin:6px 0}'+
    '#aiBox .aig{display:flex;align-items:center;justify-content:center;text-decoration:none;margin-bottom:16px;box-sizing:border-box}#aiBox .aic{width:100%;margin-top:10px}.aiw{margin:12px 0 0;padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:var(--panel);font-size:16px;line-height:1.5}'+
    '.aitop{display:flex;gap:8px;margin-top:8px}.aitop .ghost{flex:1}.aio{display:flex;gap:6px;margin-top:6px}.aio button{font:inherit;font-size:16px;min-height:44px;border:1px solid var(--line);border-radius:12px;background:var(--panel);color:var(--text);cursor:pointer}.aio button:first-child{flex:1;min-width:0;text-align:left;padding:6px 12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.7}.aio button:last-child{width:44px}'+
    '.aibar{flex-direction:column;align-items:stretch}#aiBox .aibar textarea{flex:none;width:100%;box-sizing:border-box}.air{display:flex;gap:8px;align-items:center}#aiBox .air .ghost{flex:none;width:46px;min-height:46px;padding:0;margin:0;font-size:20px}#aiBox .air .copy{flex:none;min-width:88px;min-height:46px;margin:0}.air select{flex:1;min-width:0;min-height:46px;font:inherit;font-size:16px;color:var(--text);background:var(--panel2);border:1.5px solid var(--line);border-radius:12px;padding:0 8px}'+
    '.aip{display:flex;flex-wrap:wrap;gap:8px}.aip:empty{display:none}.aip img{width:72px;height:72px;object-fit:cover;border-radius:10px;display:block}.msg .aip{margin-bottom:6px}.msg .aip img{width:120px;height:120px}.aip span{position:relative}.aip span button{position:absolute;top:-6px;right:-6px;width:30px;height:30px;border:0;border-radius:50%;background:var(--btn);color:#fff;font-size:18px;line-height:1;cursor:pointer}'+
    '.ain{font-size:14px;color:var(--muted);margin-top:6px}.aib{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 8px}.aib button{font:inherit;font-size:14px;min-height:40px;padding:4px 12px;border:0;border-radius:10px;background:var(--btn);color:#fff;cursor:pointer}.aib.q{margin:8px 0 0}.aib.q button{background:var(--soft2);color:var(--text)}'+
    '.aim{display:flex;flex-wrap:wrap;gap:4px 16px;margin-top:8px}.aim button{font:inherit;font-size:16px;min-height:44px;padding:0;border:0;background:none;color:var(--muted);text-decoration:underline;cursor:pointer}#aiBox .msg a{color:var(--yellow);overflow-wrap:anywhere}#aiBox .msg{overflow-wrap:anywhere}';
  document.head.appendChild(st);
  // login and logout happen without a page load, and logout clears the saved key and chats
  function route(){ if(location.hash!=='#ai'){ if(rec) rec.stop(); return }
    if(box.firstChild&&key&&key===get(KK)) return;
    if(busy) busy.abort(); cur=null; pics=[]; load(); if(key) main(); else setup() }
  window.addEventListener('hashchange',route); route();
  window.__ai={body:body,system:system}; // used by tests
})();
