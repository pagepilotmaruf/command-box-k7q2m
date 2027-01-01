// One command, whole video (#make): a short form becomes one master command (script, thumbnail, voice, video, schedule)
// that runs in the student's own AI agent, plus a checklist that can send only the unfinished steps again.
// The command is in English on purpose: Bangla letters take 9 times the room in a link, and a long link cannot be opened in one tap (see send.js).
(function(){
  var box=document.getElementById('makeBox'); if(!box) return;
  var K='pm_make', DAY=864e5, BN='০১২৩৪৫৬৭৮৯';
  var STEPS=[['script','স্ক্রিপ্ট'],['thumb','থাম্বনেইল'],['voice','ভয়েস'],['video','ভিডিও'],['sched','শিডিউল']], EN={script:'script',thumb:'thumbnail',voice:'voice',video:'video',sched:'schedule'};
  var PLAT=[['fb','Facebook'],['ig','Instagram'],['yt','YouTube'],['tt','TikTok']];
  var MON=['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'], MEN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var STYLE={cartoon:['কার্টুন গল্প','2D cartoon story, same characters in every scene'],motion:['লেখা আর গ্রাফিক নড়ে','motion graphics: moving Bangla text, icons and simple drawings'],clips:['এআই ভিডিও ক্লিপ','short AI video clips, one per scene'],screen:['স্ক্রিন দেখিয়ে শেখানো','screen tutorial: app screens with clicks and short labels']};
  function $(i){ return document.getElementById(i) }
  function bn(n){ return String(n).replace(/\d/g,function(d){return BN[d]}) }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]}) }
  function p2(n){ return ('0'+n).slice(-2) }
  function iso(d){ return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate()) }
  function toast(m){ var t=$('toast'); if(!t) return; t.textContent=m; t.classList.add('show'); clearTimeout(toast.t); toast.t=setTimeout(function(){t.classList.remove('show')},3500) }
  function copyT(t){ function old(){ var a=document.createElement('textarea'), ok=false; a.value=t; a.setAttribute('readonly',''); a.style.cssText='position:fixed;top:0;opacity:0;font-size:16px'; document.body.appendChild(a); a.select(); a.setSelectionRange(0,t.length); try{ok=document.execCommand('copy')}catch(e){} a.remove(); return ok?Promise.resolve():Promise.reject() }
    return navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(t).catch(old):old() }
  function late(v){ var a=v.d.split('-'); return v.done.length<STEPS.length&&new Date(+a[0],a[1]-1,+a[2],+v.t.slice(0,2),+v.t.slice(3,5))<Date.now() }
  function load(){ try{ var j=JSON.parse(localStorage.getItem(K)||'null'); return j&&Array.isArray(j.v)&&j.f?j:null }catch(e){ return null } }
  function store(){ try{localStorage.setItem(K,JSON.stringify(job))}catch(e){} }
  var job=load(), F=job?job.f:{n:1,tp:[],time:'20:00',gap:1,size:'9:16',len:'40',style:'cartoon',voice:'ai',ok:'ask',pl:['fb']};

  function clock(t){ var h=+t.slice(0,2), m=t.slice(3,5), w=h<4?'রাত':h<6?'ভোর':h<12?'সকাল':h<15?'দুপুর':h<18?'বিকাল':h<20?'সন্ধ্যা':'রাত'; return w+' '+bn(h%12||12)+(m==='00'?'টা':':'+bn(m)) }
  function slot(d,t){ var a=d.split('-'); return bn(+a[2])+' '+MON[a[1]-1]+', '+clock(t) }
  function slotEn(d,t){ var a=d.split('-'); return +a[2]+' '+MEN[a[1]-1]+' '+a[0]+' '+t }
  function zone(){ var o=-new Date().getTimezoneOffset(), z=''; try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){} return (z?z+' ':'')+'GMT'+(o<0?'-':'+')+p2(Math.floor(Math.abs(o)/60))+':'+p2(Math.abs(o)%60) }
  function prof(){ var d={}; try{d=JSON.parse(localStorage.getItem('pm_profile')||'{}')||{}}catch(e){} return d }

  function page(){ var d=prof(); return [['name',d.page],['niche',d.topic],['audience',d.aud],['tone',d.tone]].filter(function(x){return x[1]&&String(x[1]).trim()}).map(function(x){return x[0]+' '+String(x[1]).trim()}).join('; ') }
  function lang(){ var l=prof().lang; return l&&String(l).trim()||'Bangla, in Bangla script' }
  function names(pl){ return PLAT.filter(function(p){return pl.indexOf(p[0])>=0}).map(function(p){return p[1]}).join(', ') }
  function plats(name,pl){ return '<fieldset class="mkp"><legend>কোথায় যাবে</legend>'+PLAT.map(function(p){return '<label><input type="checkbox" name="'+name+'" value="'+p[0]+'"'+(pl.indexOf(p[0])>=0?' checked':'')+'><span>'+p[1]+'</span></label>'}).join('')+'</fieldset>' }
  function need(){ return '<ol>'+
      '<li>আপনার এআই-তে পেজ আর চ্যানেল জোড়া থাকতে হবে। <a href="#magic">ম্যাজিক কমান্ড</a>-এর ১ নম্বরটা চালালে সে ধাপে ধাপে জোড়া লাগিয়ে দেবে।</li>'+
      '<li>Claude দিয়ে শিডিউল করতে Metricool জোড়া লাগে। নিয়ম <a href="#course">কোর্সের পাঠ ৪</a>-এ।</li>'+
      '<li><a href="#profile">আমার পেজ প্রোফাইল</a> ভরে রাখুন, পেজের নাম আর বিষয় নিজে বসবে।</li>'+
      '<li>অ্যাপ কমান্ড বানায়, কাজ করে আপনার এআই। কোনো ধাপের টুল তার না থাকলে সে থেমে জানাবে।</li></ol>' }
  function copy(t){ copyT(t).then(function(){toast('কপি হয়েছে ✓ এবার এআই-তে পেস্ট করুন')},function(){toast('কপি হয়নি, আবার চেষ্টা করুন')}) }

  function command(){
    var f=job.f, own=f.voice==='own', left=job.v.some(function(v){return v.done.length}), L=[];
    L.push('You are my video automation agent. Do this whole job yourself, step by step. No routine questions. Talk to me in Bangla.');
    if(page()) L.push('MY PAGE: '+page());
    L.push('VIDEOS ('+zone()+'):');
    job.v.forEach(function(v,i){ if(v.done.length===STEPS.length) return;
      L.push((i+1)+') '+slotEn(v.d,v.t)+' | '+(v.tp||'pick a fresh trending topic for my page')+(v.done.length?' | ALREADY DONE: '+STEPS.filter(function(s){return v.done.indexOf(s[0])>=0}).map(function(s){return EN[s[0]]}).join(', '):'')) });
    if(left) L.push('This job was started before. Do only the steps that are not done. Never schedule the same video twice: check the planner first. If a finished file is not in this chat, ask me for it.');
    if(job.v.some(late)) L.push('Some times above have already passed. Ask me for a new time for those before scheduling.');
    L.push('FORMAT: '+(f.size==='16:9'?'16:9, 1920x1080':'9:16, 1080x1920')+', about '+(+f.len>=120?f.len/60+' minutes':f.len+' seconds')+'. STYLE: '+STYLE[f.style][1]+'. LANGUAGE: '+lang()+'. POST TO: '+names(f.pl)+'.');
    L.push('\nFor each video, in this order:');
    L.push('1. SCRIPT: 1 best title. Show the result in the first 2 seconds, then fast steps. True facts only, no income promises.');
    L.push('2. THUMBNAIL: clean graphic, 3 to 5 big words, no human face. Check the spelling.');
    L.push(own?'3. VOICE: I record it myself. Give me the voice script in short lines, then STOP and wait for my audio file.':'3. VOICE: make a natural AI voice from the script. Check the pronunciation and fix wrong words.');
    L.push('4. VIDEO: match scenes to the voice, add captions, no copyrighted music. Watch it once and fix mistakes.');
    L.push('5. SCHEDULE: write a separate caption and hashtags for each platform. Confirm it is my own page or channel. Schedule at the time above with my connected scheduler, Meta Business Suite or YouTube Studio. Then open the planner and check it is saved.');
    L.push('\n'+(f.ok==='auto'?'APPROVAL: you may schedule without asking me. Send me the report after that.':'APPROVAL: before step 5 show me the script, thumbnail and video, and wait until I say ok. Nothing goes live or gets scheduled before that.'));
    L.push('RULES: never ask for a password in chat. If a login or permission is needed, stop and tell me exactly what to tap. If you have no tool for a step, do not pretend: say which step, give me the file or text to use elsewhere, and go on with the rest.');
    L.push('END: a short table with each video, finished steps, platform, scheduled time and link. Start now.');
    return L.join('\n') }

  function opt(v,t,c){ return '<option value="'+v+'"'+(String(c)===String(v)?' selected':'')+'>'+t+'</option>' }
  function form(){
    var t=new Date(Date.now()+DAY), mx=new Date(Date.now()+14*DAY);
    box.innerHTML='<form class="panel" id="mkF" autocomplete="off">'+
      '<label>কয়টা ভিডিও<select id="mkN">'+[1,2,3,5,7].map(function(n){return opt(n,bn(n)+'টা',F.n)}).join('')+'</select></label><div id="mkT"></div>'+
      '<div class="two"><label>প্রথমটা কবে যাবে<input id="mkD" type="date" required min="'+iso(new Date())+'" max="'+iso(mx)+'" value="'+iso(t)+'"></label><label>কয়টায়<input id="mkH" type="time" required value="'+esc(F.time)+'"></label></div>'+
      '<label id="mkGL">পরেরগুলো<select id="mkG">'+opt(1,'রোজ একটা',F.gap)+opt(2,'এক দিন পরপর',F.gap)+'</select></label>'+
      plats('mkP',F.pl)+
      '<div class="two"><label>মাপ<select id="mkS">'+opt('9:16','রিল ৯:১৬',F.size)+opt('16:9','ইউটিউব ১৬:৯',F.size)+'</select></label><label>কত লম্বা<select id="mkL">'+[['30','৩০ সেকেন্ড'],['40','৪০ সেকেন্ড'],['60','৬০ সেকেন্ড'],['180','৩ মিনিট'],['300','৫ মিনিট']].map(function(o){return opt(o[0],o[1],F.len)}).join('')+'</select></label></div>'+
      '<label>কেমন ভিডিও<select id="mkY">'+Object.keys(STYLE).map(function(k){return opt(k,STYLE[k][0],F.style)}).join('')+'</select></label>'+
      '<label>ভয়েস<select id="mkV">'+opt('ai','এআই ভয়েস দেবে',F.voice)+opt('own','আমি নিজে ভয়েস দেব',F.voice)+'</select></label>'+
      '<label>শিডিউলের আগে<select id="mkO">'+opt('ask','আমাকে দেখাবে, ok বললে শিডিউল',F.ok)+opt('auto','না দেখিয়ে নিজেই শিডিউল করবে',F.ok)+'</select></label>'+
      '<div class="mke" id="mkE" role="alert"></div><button class="copy wide" type="submit">✨ এক কমান্ড বানান</button>'+
      (job?'<p class="note">নতুন কমান্ড বানালে নিচের তালিকাটা বদলে যাবে।</p>':'')+'</form><div id="mkOut"></div>'+
      '<details class="mkd"><summary>প্রথমবার? আগে একবার যা লাগবে</summary>'+need()+'</details>';
    topics(); draw() }
  function topics(){ var n=+$('mkN').value, h=''; [].forEach.call(box.querySelectorAll('.mktp'),function(x,i){F.tp[i]=x.value});
    for(var i=0;i<n;i++) h+='<label>'+(n>1?bn(i+1)+' নম্বর ভিডিওর ':'ভিডিওর ')+'টপিক<input class="mktp" type="text" maxlength="120" value="'+esc(F.tp[i]||'')+'" placeholder="খালি রাখলে এআই বাছবে"></label>';
    $('mkT').innerHTML=h; $('mkGL').hidden=n<2 }
  function done(){ return job.v.reduce(function(a,v){return a+v.done.length},0) }
  function draw(){ var o=$('mkOut'); if(!job){ o.innerHTML=''; return }
    var d=done(), all=job.v.length*STEPS.length, own=job.f.voice==='own';
    o.innerHTML='<section class="panel mko"><h2>'+(d===all?'সব কাজ শেষ 🎉':d?'বাকি কাজ চালান':'কমান্ড রেডি')+'</h2>'+
      (d===all?'<p>নতুন ভিডিওর জন্য ওপরের ঘর পূরণ করুন।</p>':'<p>'+(d?'যেটুকু হয়েছে সেটা বাদ দিয়ে এআই শুধু বাকিটা করবে।':'নিচের বাটন চাপুন, এআই খুললে <b>পাঠান</b> চাপুন। লেখা না দেখলে আগে <b>Paste</b> দিন।'+(job.f.ok==='ask'?' ভিডিও দেখে <b>ok</b> লিখলে শিডিউল হবে।':''))+'</p>'+
      '<div class="row">'+__runBtn('data-mk="run"')+'<button class="ghost" type="button" data-mk="copy">📋 কপি করুন</button></div>'+
      (own?'<p class="note">এআই ভয়েসের লেখা দিয়ে থামবে। <a href="#voice">ভয়েস রেকর্ডার</a>-এ রেকর্ড করে ফাইলটা তাকে দিন।</p>':'')+
      '<details class="mkd"><summary>কমান্ডটা দেখুন</summary><div class="ipr" lang="en">'+esc(command())+'</div><p class="note">কমান্ডটা ইংরেজিতে, যাতে এক চাপে খোলে। উত্তর আর ভিডিও আপনার ভাষাতেই হবে।</p></details>')+
      '<h3>কোনটা কত দূর</h3><p class="note" style="margin:0 0 8px">যে ধাপ শেষ, সেটায় চাপুন। এআই মাঝপথে থামলে ওপরের বাটন বাকিটুকু আবার চালাবে।</p>'+
      job.v.map(function(v,i){return '<div class="mkv"><b>'+bn(i+1)+'. '+(v.tp?esc(v.tp):'এআই টপিক বাছবে')+'</b><small>'+slot(v.d,v.t)+'</small><div class="mks">'+STEPS.map(function(s){var on=v.done.indexOf(s[0])>=0; return '<button type="button" data-mv="'+i+'" data-ms="'+s[0]+'" aria-pressed="'+on+'">'+(on?'✓ ':'')+s[1]+'</button>'}).join('')+'</div></div>'}).join('')+'</section>' }

  box.addEventListener('change',function(e){ if(e.target.id==='mkN') topics() });
  box.addEventListener('submit',function(e){ e.preventDefault(); var er=$('mkE'); er.textContent=''; topics();
    var n=+$('mkN').value, pl=[].map.call(box.querySelectorAll('[name=mkP]:checked'),function(x){return x.value}), d=$('mkD').value.split('-'), t=$('mkH').value;
    if(!pl.length){ er.textContent='কোথায় যাবে, অন্তত একটা বেছে নিন।'; return }
    if(new Date(+d[0],d[1]-1,+d[2],+t.slice(0,2),+t.slice(3,5))<Date.now()+36e5){ er.textContent='সময়টা এখন থেকে অন্তত ১ ঘণ্টা পরে দিন, বানাতে সময় লাগে।'; return }
    F={n:n,tp:F.tp.slice(0,n).map(function(x){return (x||'').replace(/\s+/g,' ').trim()}),time:t,gap:+$('mkG').value,size:$('mkS').value,len:$('mkL').value,style:$('mkY').value,voice:$('mkV').value,ok:$('mkO').value,pl:pl};
    job={f:F,v:F.tp.map(function(x,i){ return {tp:x,d:iso(new Date(+d[0],d[1]-1,+d[2]+i*F.gap)),t:t,done:[]} })};
    store(); draw(); $('mkOut').scrollIntoView({behavior:'smooth',block:'start'}) });
  box.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return;
    if(b.hasAttribute('data-ms')){ var v=job.v[+b.getAttribute('data-mv')], s=b.getAttribute('data-ms'), i=v.done.indexOf(s), y=box.querySelector('.mkv').getBoundingClientRect().top;
      if(i<0) v.done.push(s); else v.done.splice(i,1); store(); draw();
      window.scrollBy(0,box.querySelector('.mkv').getBoundingClientRect().top-y); // the text above changes height, keep the list still
      var f=box.querySelector('[data-mv="'+b.getAttribute('data-mv')+'"][data-ms="'+s+'"]'); if(f) f.focus({preventScroll:true}); return }
    var k=b.getAttribute('data-mk'); if(!k) return; try{ TR.copy('make:'+k,'এক কমান্ডে পুরো ভিডিও') }catch(x){}
    if(k==='run') __run(command());
    else copy(command()) });

  var st=document.createElement('style');
  st.textContent='.mkp{border:0;margin:0 0 12px;padding:0;display:flex;flex-wrap:wrap;gap:8px}.mkp legend{font-size:16px;color:var(--muted);padding:0 0 5px}.panel .mkp label{margin:0;position:relative}.panel .mkp input{position:absolute;opacity:0;width:100%;height:100%;margin:0;cursor:pointer}'+
    '.mkp span{display:flex;align-items:center;min-height:44px;padding:0 14px;border:1px solid var(--line);border-radius:999px;color:var(--text)}.mkp input:checked+span{background:var(--btn);color:#fff}.mkp input:focus-visible+span{outline:2px solid var(--yellow);outline-offset:2px}'+
    '.mke{color:var(--text);font-weight:700;font-size:16px}.mke:not(:empty){margin:0 0 12px;padding:10px 12px;border-radius:12px;border:1px solid var(--line);background:var(--bg1)}'+
    '.mko{margin-top:16px;scroll-margin-top:12px}.mko h2{margin:0;font-size:20px}.mko h3{margin:16px 0 0;font-size:17px}.mko p{margin:4px 0 12px;font-size:16px}.mko .runs{flex:1 1 100%}.mko .runb{flex:1}.mko .runb,.mko .runx{background:var(--btn);color:#fff}.mko .row .ghost{flex:1}'+
    '.mkd{margin-top:12px;font-size:16px}.mkd summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:700}.mkd summary:after{content:"▾";margin-left:8px;color:var(--muted)}.mkd ol{margin:0;padding-left:24px;list-style:bengali}.mkd li{margin:6px 0;line-height:1.5}'+
    '.mkv{border-top:1px solid var(--line);padding:12px 0}.mkv b{display:block;font-size:17px;overflow-wrap:anywhere}.mkv small{font-size:16px;color:var(--muted)}.mks{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.mks button{font:inherit;font-size:16px;min-height:44px;padding:0 12px;border:1px solid var(--line);border-radius:12px;background:var(--bg1);color:var(--text);cursor:pointer}.mks button[aria-pressed=true]{background:var(--okb);color:#fff}'+
    '#makeBox a{color:var(--yellow);font-weight:700}';
  document.head.appendChild(st);
  form();
  window.__MK={bn:bn,esc:esc,p2:p2,iso:iso,clock:clock,zone:zone,prof:prof,page:page,lang:lang,names:names,plats:plats,need:need,copy:copy,copyT:copyT,toast:toast,dayEn:function(d){return slotEn(d,'').trim()}}; // shared with pilot.js
  window.__makeCommand=command; // used by tests
})();
