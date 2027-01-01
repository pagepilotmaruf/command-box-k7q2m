// Autopilot page (#pilot): set the page up once, then get one finished post every day from the student's own AI agent.
// Two ways: one tap a day (works on any plan), or one command that makes the agent run it every day by itself.
// Shared helpers and styles come from make.js (window.__MK). Commands are in English to keep the link short (see make.js).
(function(){
  var box=document.getElementById('pilotBox'), M=window.__MK; if(!box||!M) return;
  var K='pm_pilot', bn=M.bn, esc=M.esc, iso=M.iso, NAME='PM Autopilot';
  var DAYS=['রবি','সোম','মঙ্গল','বুধ','বৃহ','শুক্র','শনি'];
  var KIND={pic:['ছবি পোস্ট','one picture post: a clean designed graphic with 3 to 6 big Bangla words, no human face, plus a caption'],
    reel:['ছোট ভিডিও','one vertical 9:16 reel of about 30 seconds: script, natural AI voice, captions on screen and a thumbnail, no copyrighted music. Show the result in the first 2 seconds'],
    text:['লেখা পোস্ট','one text post of 80 to 150 words: first line is a strong hook, short paragraphs, one question at the end']};
  function $(i){ return document.getElementById(i) }
  function load(){ try{ var j=JSON.parse(localStorage.getItem(K)||'null'); return j&&j.f&&Array.isArray(j.f.tp)&&Array.isArray(j.log)?j:null }catch(e){ return null } }
  function store(){ try{localStorage.setItem(K,JSON.stringify(S))}catch(e){} }
  var S=load();

  function today(){ return iso(new Date()) }
  function doneToday(){ return S.log.filter(function(x){return x.d===today()})[0] }
  // turn = how many days are really done, so a skipped day never skips a subject
  function turn(){ return S.n-(doneToday()?1:0) }
  function plan(t){ var f=S.f, k=f.kind==='mix'?(t%2?'reel':'pic'):f.kind; return {tp:f.tp[t%f.tp.length],k:k} }
  function prep(){ var h=(+S.f.post.slice(0,2)+21)%24; return M.p2(h)+S.f.post.slice(2) }
  function rules(f){ return ['Rules for the post: check what is trending for this subject today, pick one fresh angle, true facts only, no income promises. Write in '+M.lang()+'. Check the spelling in the picture. Use a separate caption and hashtags for each platform.',
    'POST TO: '+M.names(f.pl)+'. Confirm it is my own page or channel before you post.'] }
  function tail(){ return ['Never ask for a password in chat. If a login or permission is needed, stop and tell me exactly what to tap. If you have no tool for a step, do not pretend: say which step and give me the file or text.'] }
  function slot(f,day){ return 'TIME: schedule it for '+day+' '+f.post+' ('+M.zone()+'). If that time has passed or is less than 30 minutes away, publish it right '+(f.ok==='ask'?'after my ok.':'away.') }
  function daily(){ var f=S.f, p=plan(turn()), used=S.log.filter(function(x){return x.t&&x.d!==today()}).slice(-10).map(function(x){return x.t}), L=[];
    L.push('You are the autopilot of my page. Make and schedule today\'s post yourself, no routine questions. Talk to me in Bangla.');
    if(M.page()) L.push('MY PAGE: '+M.page());
    L.push('TODAY ('+M.dayEn(today())+'): subject "'+p.tp+'". Make '+KIND[p.k][1]+'.');
    L.push('Do not repeat an old topic. Look at my last 10 posts first.'+(used.length?' Already used: '+used.join('; ')+'.':''));
    L=L.concat(rules(f)); L.push(slot(f,'today'));
    L.push(f.ok==='ask'?'APPROVAL: show me the finished post and wait until I say ok. Nothing goes live or gets scheduled before that.':'APPROVAL: you may schedule without asking me. Then open the planner and check it is saved.');
    L=L.concat(tail()); L.push('END: one line with the topic, platform, time and link. Start now.');
    return L.join('\n') }
  function auto(){ var f=S.f, L=[];
    L.push('Create a recurring scheduled task named "'+NAME+'" that runs every day at '+prep()+' ('+M.zone()+'). If a task with this name exists, update it, do not make a second one. Talk to me in Bangla.');
    if(M.page()) L.push('MY PAGE: '+M.page());
    L.push('\nEVERY DAY THE TASK DOES THIS:');
    L.push('1. Take the next subject from this list, in turn: '+f.tp.map(function(t,i){return (i+1)+') '+t}).join(' ')+'.');
    L.push('2. Look at my last 10 posts and do not repeat a topic.');
    L.push('3. '+(f.kind==='mix'?'Alternate two kinds. First day: '+KIND.pic[1]+'. Next day: '+KIND.reel[1]:'Make '+KIND[f.kind][1])+'.');
    L.push('4. '+rules(f).join(' ')); L.push('5. '+slot(f,'the same day'));
    L.push('6. '+(f.ok==='ask'?'APPROVAL: send me the finished post and wait until I say ok. If I do not answer, do not post.':'You may schedule without asking me. Then check the planner and send me one line: topic, platform, time, link.'));
    L=L.concat(tail());
    L.push('\nFIRST: check that my page and channels are connected and tell me what is missing. If you cannot run tasks by yourself every day on my plan, say so clearly and stop. Then make the task, show me its name and time, and do one test post now, but only show it to me. Do not publish the test.');
    return L.join('\n') }
  function stop(){ return 'Stop my daily scheduled task named "'+NAME+'" now. Do not delete posts that are already scheduled, but list them for me. Confirm in Bangla when the task is off.' }
  var CMD={day:daily,auto:auto,stop:stop};

  function opt(v,t,c){ return '<option value="'+v+'"'+(c===v?' selected':'')+'>'+t+'</option>' }
  function form(){ var f=S?S.f:{tp:[],kind:'mix',post:'20:00',pl:['fb'],ok:'ask'}, h='', pt=M.prof().topic||'';
    for(var i=0;i<3;i++) h+='<label>'+(i?bn(i+1)+' নম্বর বিষয় (না দিলেও চলে)':'কী নিয়ে পোস্ট হবে')+'<input class="pltp" type="text" maxlength="80" value="'+esc(f.tp[i]||(!S&&!i?pt:''))+'" placeholder="'+['যেমন: সহজ রান্না','যেমন: বাজার টিপস','যেমন: রান্নাঘরের হ্যাক'][i]+'"></label>';
    return '<form class="panel" id="plF" autocomplete="off">'+h+
      '<label>রোজ কী বানাবে<select id="plK">'+opt('mix','এক দিন ছবি, এক দিন ভিডিও',f.kind)+Object.keys(KIND).map(function(k){return opt(k,KIND[k][0],f.kind)}).join('')+'</select></label>'+
      '<label>রোজ কয়টায় পোস্ট যাবে<input id="plH" type="time" required value="'+esc(f.post)+'"></label>'+
      M.plats('plP',f.pl)+
      '<label>পোস্টের আগে<select id="plO">'+opt('ask','আমাকে দেখাবে, ok বললে পোস্ট',f.ok)+opt('auto','না দেখিয়ে নিজেই পোস্ট করবে',f.ok)+'</select></label>'+
      '<div class="mke" id="plE" role="alert"></div><button class="copy wide" type="submit">'+(S?'✓ সেভ করুন':'✨ অটো পাইলট চালু করুন')+'</button></form>' }
  function runs(k){ return '<div class="row">'+__runBtn('data-pl="run" data-c="'+k+'"')+'<button class="ghost" type="button" data-pl="copy" data-c="'+k+'">📋 কপি করুন</button></div>' }
  function see(k){ return '<details class="mkd"><summary>কমান্ডটা দেখুন</summary><div class="ipr" lang="en">'+esc(CMD[k]())+'</div></details>' }
  function strip(){ var h='', d=new Date(); for(var i=6;i>=0;i--){ var x=new Date(d.getFullYear(),d.getMonth(),d.getDate()-i), on=S.log.some(function(l){return l.d===iso(x)});
      h+='<span class="'+(on?'on':'')+'"><small>'+DAYS[x.getDay()]+'</small>'+(on?'✓':bn(x.getDate()))+'</span>' } return '<div class="plw" role="img" aria-label="শেষ ৭ দিনে '+bn(S.log.filter(function(l){return l.d>=iso(new Date(d.getFullYear(),d.getMonth(),d.getDate()-6))}).length)+' দিন পোস্ট হয়েছে">'+h+'</div>' }
  function remind(){ var n=new Date(), h=prep(), a=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1,+h.slice(0,2),+h.slice(3,5)), f=function(x){return iso(x).replace(/-/g,'')+'T'+M.p2(x.getHours())+M.p2(x.getMinutes())+'00'}, tz=''; try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent('আজকের পোস্ট চালান')+'&details='+encodeURIComponent(location.href.split('#')[0]+'#pilot')+'&dates='+f(a)+'/'+f(new Date(+a+9e5))+'&recur='+encodeURIComponent('RRULE:FREQ=DAILY')+(tz?'&ctz='+encodeURIComponent(tz):'') }
  function dayCard(){ var t=doneToday(), p=plan(turn()), nx=plan(S.n);
    return (t?'<h2>আজকের পোস্ট হয়েছে ✓</h2><p>কাল: <b>'+esc(nx.tp)+'</b>, '+KIND[nx.k][0]+'</p><button class="ghost" type="button" data-pl="undo">ভুলে চেপেছি, ফেরান</button>'
      :'<h2>আজকের পোস্ট</h2><p><b>'+esc(p.tp)+'</b>, '+KIND[p.k][0]+'<br>যাবে '+M.clock(S.f.post)+'</p>'+runs('day')+
       '<div class="pld"><label>এআই কী টপিক নিলো? (না লিখলেও চলে)<input id="plT" type="text" maxlength="80" placeholder="লিখলে এটা আর আসবে না"></label><button class="ghost" type="button" data-pl="done">✓ আজকেরটা হয়েছে</button></div>'+see('day'))+
      '<h3>শেষ ৭ দিন</h3>'+strip()+
      '<p class="note">ভুলে না যেতে <a href="'+esc(remind())+'" target="_blank" rel="noopener">গুগল ক্যালেন্ডারে রোজের রিমাইন্ডার দিন</a>, '+M.clock(prep())+'।</p>' }
  function autoCard(){ return '<h2>একবার চালালেই হবে</h2><p>এআই রোজ '+M.clock(prep())+' কাজ শুরু করবে, পোস্ট যাবে '+M.clock(S.f.post)+'।'+(S.f.ok==='ask'?' রোজ তার দেখানো পোস্টে <b>ok</b> লিখবেন।':'')+'</p>'+runs('auto')+see('auto')+
      '<h3>কোন এআই-তে চলে</h3><ul class="pll"><li><b>Muse:</b> রোজের কাজ সেট করা যায়। ফ্রি প্ল্যানে কতটুকু চলবে, Muse নিজেই জানাবে।</li><li><b>ChatGPT:</b> ফ্রি প্ল্যানে ৩টা পর্যন্ত, দিনে একবার। ঠিক মিনিট ধরে চলে না।</li><li><b>Claude:</b> শুধু পেইড প্ল্যানে।</li></ul>'+
      '<p class="note">ফ্রি প্ল্যানে না চললে <b>রোজ এক চাপে</b> ব্যবহার করুন, কাজ একই। হিসাবটা জানুয়ারি ২০২৭-এর।</p>'+
      '<h3>বন্ধ করতে চাইলে</h3>'+'<div class="row"><button class="ghost" type="button" data-pl="run" data-c="stop">⏹ রোজের কাজ বন্ধ করান</button></div>' }
  function draw(){
    if(!S){ box.innerHTML=form(); return }
    var a=S.m==='auto';
    box.innerHTML='<div class="seg"><button type="button" data-pm="day" aria-pressed="'+!a+'" class="'+(a?'':'on')+'">রোজ এক চাপে</button><button type="button" data-pm="auto" aria-pressed="'+a+'" class="'+(a?'on':'')+'">নিজে নিজে চলবে</button></div>'+
      '<section class="panel mko">'+(a?autoCard():dayCard())+'</section>'+
      '<details class="mkd" id="plS"><summary>সেটিং বদলান</summary>'+form()+'</details>'+
      '<details class="mkd"><summary>প্রথমবার? আগে একবার যা লাগবে</summary>'+M.need()+'</details>' }

  box.addEventListener('submit',function(e){ e.preventDefault(); var er=$('plE'); er.textContent='';
    var tp=[].map.call(box.querySelectorAll('.pltp'),function(x){return x.value.replace(/\s+/g,' ').trim()}).filter(Boolean), pl=[].map.call(box.querySelectorAll('[name=plP]:checked'),function(x){return x.value});
    if(!tp.length){ er.textContent='অন্তত একটা বিষয় লিখুন।'; return }
    if(!pl.length){ er.textContent='কোথায় যাবে, অন্তত একটা বেছে নিন।'; return }
    var old=S, f={tp:tp,kind:$('plK').value,post:$('plH').value,pl:pl,ok:$('plO').value};
    S={f:f,log:old?old.log:[],n:old?old.n:0,m:old?old.m:'day'}; store(); draw(); box.scrollIntoView({behavior:'smooth',block:'start'});
    M.toast(old&&S.m==='auto'?'সেভ হয়েছে ✓ এআই-কে জানাতে কমান্ডটা আবার চালান':'সেভ হয়েছে ✓') });
  box.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return;
    if(b.hasAttribute('data-pm')){ S.m=b.getAttribute('data-pm'); store(); draw(); box.querySelector('[data-pm="'+S.m+'"]').focus({preventScroll:true}); return }
    var k=b.getAttribute('data-pl'); if(!k) return;
    if(k==='done'){ if(!doneToday()){ S.log.push({d:today(),t:$('plT').value.replace(/\s+/g,' ').trim()}); S.log=S.log.slice(-60); S.n++; store() } draw(); M.toast('দারুণ ✓ কাল আবার আসুন'); return }
    if(k==='undo'){ if(doneToday()){ S.log=S.log.filter(function(x){return x.d!==today()}); S.n=Math.max(0,S.n-1); store() } draw(); return }
    var c=b.getAttribute('data-c'); try{ TR.copy('pilot:'+c,'অটো পাইলট পেজ') }catch(x){}
    if(k==='run') __run(CMD[c]()); else M.copy(CMD[c]()) });
  // the app stays open for days on a phone: a new day needs a new card
  var shown=today();
  function fresh(){ if(S&&!box.contains(document.activeElement)&&shown!==today()){ shown=today(); draw() } }
  document.addEventListener('visibilitychange',fresh); window.addEventListener('hashchange',fresh);

  var st=document.createElement('style');
  st.textContent='.pld{margin-top:14px;padding-top:14px;border-top:1px solid var(--line)}.pld .ghost{width:100%}.pll{margin:6px 0 0;padding-left:22px;font-size:16px;line-height:1.5}.pll li{margin:6px 0}'+
    '.plw{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;margin-top:8px}.plw span{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:56px;border:1px solid var(--line);border-radius:12px;font-size:16px;color:var(--text);background:var(--bg1)}.plw small{font-size:14px;color:var(--muted)}.plw .on{background:var(--okb);color:#fff}.plw .on small{color:#fff}'+
    '#pilotBox a{color:var(--yellow);font-weight:700}';
  document.head.appendChild(st);
  draw();
  window.__pilot=CMD; // used by tests
})();
