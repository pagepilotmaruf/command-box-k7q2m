// Speech to subtitles for #srt. Costs the app owner nothing: it uses the student's own free Gemini key (the same one as #ai)
// and the browser sends the sound straight to Google. Picture never leaves the phone: a video's sound is taken out here first.
// Checked Jan 2 2027 (aistudio.google.com/docs/pricing and docs/models/gemini-transcribe-1): free tier, Bangla (bn-BD), word times.
(function(){
  var KK='pm_ai_key', API='https://generativelanguage.googleapis.com/v1beta/';
  // vocab: can this model take a word list together with word times? The older one refuses the two together.
  var MODELS=[{id:'gemini-transcribe-1',vocab:true},{id:'gemini-3.5-transcribe',vocab:false}];
  var RATE=16000, PART=180, MAXMIN=60, MAXMB=300;
  function getKey(){ try{return localStorage.getItem(KK)||''}catch(e){return ''} }
  function fail(w){ return {why:w} }
  function why(status,t){
    if(/API_KEY_INVALID|API key|ACCESS_TOKEN_TYPE/i.test(t)||status===401||status===403) return 'key';
    if(/location is not supported/i.test(t)) return 'place';
    return status===429?'limit':status===404||status>=500?'busy':'bad' }
  function checkKey(v){ var m=v.trim().match(/AIza[\w-]{30,}|AQ\.[\w.-]{20,}/); v=m?m[0]:v.trim(); if(!/^[\w.-]{20,}$/.test(v)) return Promise.reject(fail('nokey'));
    return fetch(API+'models?pageSize=1',{headers:{'x-goog-api-key':v}}).then(function(r){ return r.ok?'':r.text().then(function(t){return why(r.status,t)}) },function(){return 'net'}).then(function(w){
      if(w&&w!=='limit') throw fail(w); try{localStorage.setItem(KK,v)}catch(e){ throw fail('store') } }) }

  function length(file){ return new Promise(function(ok){ var v=document.createElement('video'), u=URL.createObjectURL(file), t=setTimeout(function(){end(0)},8000);
    function end(d){ clearTimeout(t); v.onloadedmetadata=v.onerror=null; v.removeAttribute('src'); URL.revokeObjectURL(u); ok(isFinite(d)?d:0) }
    v.preload='metadata'; v.onloadedmetadata=function(){end(v.duration)}; v.onerror=function(){end(0)}; v.src=u }) }
  // whole file to one 16 kHz channel
  function sound(file){ if(file.size>MAXMB*1e6) return Promise.reject(fail('big'));
    return length(file).then(function(d){ if(d>MAXMIN*60) throw fail('long'); return file.arrayBuffer() }).then(function(b){
      var C=window.OfflineAudioContext||window.webkitOfflineAudioContext, c=new C(1,1,RATE);
      return new Promise(function(ok,no){ var p=c.decodeAudioData(b,ok,no); if(p&&p.catch) p.catch(no) }) }).then(function(a){
      if(a.duration>MAXMIN*60) throw fail('long');
      var x=a.getChannelData(0), n=a.numberOfChannels; for(var k=1;k<n;k++){ var y=a.getChannelData(k); for(var i=0;i<x.length;i++) x[i]+=y[i] } if(n>1) for(i=0;i<x.length;i++) x[i]/=n;
      return {x:x,rate:a.sampleRate} },function(e){ throw e&&e.why?e:fail('open') }) }
  // cut near every 3 minutes, at the quietest spot so no word is split
  function cuts(x,rate){ var out=[], at=0, win=Math.round(rate*.2), step=Math.round(win/2);
    while(x.length-at>PART*1.25*rate){ var best=-1, low=Infinity; for(var i=at+Math.round((PART-20)*rate);i<at+(PART+20)*rate&&i+win<x.length;i+=step){ var s=0; for(var j=i;j<i+win;j+=4) s+=x[j]*x[j]; if(s<low){ low=s; best=i+step } }
      out.push([at,best]); at=best }
    out.push([at,x.length]); return out }
  function silent(x,a,b){ for(var i=a;i<b;i+=5) if(Math.abs(x[i])>.006) return false; return true }
  function wav(x,a,b,rate){ var n=b-a, v=new DataView(new ArrayBuffer(44+n*2)); function s(o,t){ for(var i=0;i<t.length;i++) v.setUint8(o+i,t.charCodeAt(i)) }
    s(0,'RIFF'); v.setUint32(4,36+n*2,true); s(8,'WAVEfmt '); v.setUint32(16,16,true); v.setUint16(20,1,true); v.setUint16(22,1,true); v.setUint32(24,rate,true); v.setUint32(28,rate*2,true); v.setUint16(32,2,true); v.setUint16(34,16,true); s(36,'data'); v.setUint32(40,n*2,true);
    for(var i=0;i<n;i++){ var q=Math.max(-1,Math.min(1,x[a+i])); v.setInt16(44+i*2,q*32767,true) } return new Blob([v],{type:'audio/wav'}) }
  function b64(blob){ return new Promise(function(ok,no){ var r=new FileReader(); r.onload=function(){ok(r.result.slice(r.result.indexOf(',')+1))}; r.onerror=no; r.readAsDataURL(blob) }) }

  function sec(s){ var n=parseFloat(s); return isFinite(n)?n:0 }
  // Google's answer to [{s,e,w}] in ms from the start of this part
  function words(j,dur){ var out=[], said='';
    (j.candidates||[]).forEach(function(c){ ((c.content||{}).parts||[]).forEach(function(p){ var t=p.audioTranscription; if(!t){ if(p.text) said+=' '+p.text; return }
      var ws=(t.words||[]).filter(function(w){return w.word&&w.word.trim()}), full=(t.text||'').trim().split(/\s+/);
      if(!ws.length){ if(t.text) said+=' '+t.text; return }
      // the sentence has the commas and full stops; the word list may not
      ws.forEach(function(w,i){ var s=sec(w.startOffset)*1000; out.push({s:s,e:Math.max(s+40,sec(w.endOffset)*1000),w:full.length===ws.length?full[i]:w.word.trim()}) }) }) });
    said=said.trim(); if(!out.length&&said){ var L=said.split(/\s+/), all=L.join('').length, t=0; L.forEach(function(w){ var d=dur*1000*w.length/all; out.push({s:t,e:t+d,w:w}); t+=d }); out.guess=true }
    return out }
  function wait(ms,sig){ return new Promise(function(ok,no){ var t=setTimeout(ok,ms); sig.addEventListener('abort',function(){ clearTimeout(t); no(fail('stop')) },{once:true}) }) }
  function one(data,dur,o,sig){ var m=0, tries=0, limit=false;
    function go(){ if(sig.aborted) return Promise.reject(fail('stop')); var M=MODELS[m], cfg={wordTimestamp:true}; if(o.lang) cfg.languageCodes=[o.lang]; if(M.vocab&&o.vocab.length) cfg.customVocabulary=o.vocab;
      return fetch(API+'models/'+M.id+':generateContent',{method:'POST',signal:sig,headers:{'Content-Type':'application/json','x-goog-api-key':getKey()},body:JSON.stringify({contents:[{role:'user',parts:[{inlineData:{mimeType:'audio/wav',data:data}}]}],generationConfig:{audioTranscriptionConfig:cfg}})}).then(function(r){
        return r.text().then(function(t){ if(!r.ok) throw fail(why(r.status,t)); var j; try{j=JSON.parse(t)}catch(e){ throw fail('busy') } if(j.promptFeedback&&j.promptFeedback.blockReason) throw fail('block'); return words(j,dur) }) }).catch(function(e){
        var w=e&&e.why||(sig.aborted?'stop':'net'); if(w==='limit') limit=true;
        if(w==='net'&&tries<2){ tries++; return wait(2000*tries,sig).then(go) }
        if((w==='limit'||w==='busy'||w==='bad')&&m+1<MODELS.length){ m++; return go() }
        throw fail(limit&&w!=='stop'&&w!=='net'?'limit':w) }) }
    return go() }

  // job keeps what is done, so trying again after a lost connection goes on from the same part
  function run(job,o,sig,onStep){ var P=Promise.resolve();
    if(!job.snd) P=sound(job.file).then(function(a){ if(sig.aborted) throw fail('stop'); job.snd=a; job.cuts=cuts(a.x,a.rate); job.done=[] });
    return P.then(function next(){ var i=job.done.length, n=job.cuts.length; onStep(i,n); if(i>=n){ var all=[]; job.done.forEach(function(d,k){ var off=job.cuts[k][0]/job.snd.rate*1000, stop=job.cuts[k][1]/job.snd.rate*1000; if(d.guess) all.guess=true; d.forEach(function(w){ var s=Math.min(w.s+off,stop-40); all.push({s:s,e:Math.min(w.e+off,stop),w:w.w}) }) });
        if(!all.length) throw fail('none'); return all }
      var a=job.cuts[i][0], b=job.cuts[i][1], x=job.snd.x, r=job.snd.rate;
      if(silent(x,a,b)){ job.done.push([]); return next() }
      return b64(wav(x,a,b,r)).then(function(d){ return one(d,(b-a)/r,o,sig) }).then(function(w){ job.done.push(w); return next() }) }) }

  // words to subtitle lines: break at a pause, a full stop or when the line is full (then at the longest small pause)
  function lines(ws,max){ var out=[], c=[];
    function len(a){ return a.reduce(function(n,w){return n+w.w.length+1},-1) }
    function push(a){ if(a.length) out.push({s:Math.round(a[0].s),e:Math.round(a[a.length-1].e),t:a.map(function(w){return w.w}).join(' ')}) }
    ws.forEach(function(w){ var l=c[c.length-1];
      if(l&&(w.s-l.e>600||/[।?!.]["'”’)]*$/.test(l.w))){ push(c); c=[] }
      c.push(w);
      if(c.length>1&&(len(c)>max||w.e-c[0].s>6500)){ var k=c.length-1, g=150; for(var i=Math.ceil(c.length/2);i<c.length;i++){ var d=c[i].s-c[i-1].e+(/[,;:]$/.test(c[i-1].w)?400:0); if(d>g){ g=d; k=i } } push(c.slice(0,k)); c=c.slice(k) } });
    push(c);
    out.forEach(function(q,i){ var n=out[i+1], end=Math.max(q.e+200,q.s+800,q.s+q.t.length/18*1000); q.e=Math.round(Math.max(q.s+40,Math.min(end,Math.max(q.e+700,q.s+800),n?n.s-20:Infinity))) });
    return out }
  window.__ASR={run:run,lines:lines,checkKey:checkKey,hasKey:function(){return !!getKey()},MAXMIN:MAXMIN};
})();
