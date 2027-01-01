// Home page: greeting, "continue" card (roadmap progress + last used tools) and the light/dark button.
(function(){
  var home=document.getElementById('vHome'), box=document.getElementById('hCont'); if(!home||!box) return;
  var K='pm_recent', root=document.documentElement;
  function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function put(k,v){try{localStorage.setItem(k,v)}catch(e){}}
  function json(k){try{return JSON.parse(get(k)||'null')}catch(e){return null}}
  function bn(n){return String(n).replace(/\d/g,function(d){return '০১২৩৪৫৬৭৮৯'[d]})}
  function ic(k){return '<svg class="ic" aria-hidden="true"><use href="#i-'+k+'"/></svg>'}
  var NAMES={}; [].forEach.call(home.querySelectorAll('.hlaunch a.trow'),function(a){ NAMES[a.getAttribute('href').slice(1)]=a.querySelector('b').textContent });
  function recent(){ var r=json(K); return Array.isArray(r)?r.filter(function(k){return Object.prototype.hasOwnProperty.call(NAMES,k)}):[] }
  function note(){ var k=location.hash.slice(1); if(!get('pm_tok')||k==='how'||!Object.prototype.hasOwnProperty.call(NAMES,k)) return;
    put(K,JSON.stringify([k].concat(recent().filter(function(x){return x!==k})).slice(0,4))) }
  function paint(){
    var n=(get('pm_name')||'').trim(), h=document.getElementById('hHi');
    h.textContent=n?'স্বাগতম, '+n:'স্বাগতম';
    var rd=json('pm_road'), done=rd&&Array.isArray(rd.done)?Math.min(rd.done.length,30):0, r=recent().filter(function(k){return k!=='road'}).slice(0,3), s;
    if(rd) s='<h2>চালিয়ে যান</h2><a class="cmain" href="#road"><i class="ci">'+ic('road')+'</i><span class="tx"><b>৩০ দিনের রোডম্যাপ</b><small>'+bn(done)+' / ৩০ দিন শেষ</small><span class="pbar"><i style="width:'+done/30*100+'%"></i></span></span>'+ic('right')+'</a>';
    else s='<h2>এখান থেকে শুরু করুন</h2><a class="cmain" href="#road"><i class="ci">'+ic('road')+'</i><span class="tx"><b>৩০ দিনের রোডম্যাপ</b><small>৫টা প্রশ্নের উত্তর দিন, কোন দিন কী করবেন সাজিয়ে দেব</small></span>'+ic('right')+'</a>';
    if(r.length) s+='<h2 style="padding-bottom:8px">শেষ যা খুলেছেন</h2><div class="crec">'+r.map(function(k){return '<a href="#'+k+'">'+ic(k)+NAMES[k]+'</a>'}).join('')+'</div>';
    box.innerHTML=s }
  window.addEventListener('hashchange',function(){ note(); paint() });
  // login, and the roadmap arriving from the server, happen without a page load
  var tabs=document.getElementById('tabs'); if(tabs&&window.MutationObserver) new MutationObserver(paint).observe(tabs,{attributes:true,attributeFilter:['hidden']});
  var rb=document.getElementById('roadbox'); if(rb&&window.MutationObserver) new MutationObserver(paint).observe(rb,{childList:true});
  note(); paint();

  // one group open at a time, also on browsers that do not know <details name>
  var gs=home.querySelectorAll('#hGroups .grp');
  [].forEach.call(gs,function(d){ d.addEventListener('toggle',function(){ if(d.open) [].forEach.call(gs,function(x){ if(x!==d) x.open=false }) }) });

  var b=document.getElementById('thm'), mt=document.querySelector('meta[name="theme-color"]');
  function theme(){ var d=root.getAttribute('data-theme')==='dark'; b.innerHTML=ic(d?'sun':'moon'); b.setAttribute('aria-label',d?'লাইট মোড':'ডার্ক মোড'); if(mt) mt.content=d?'#0f141b':'#f3f4f6' }
  b.addEventListener('click',function(){ var d=root.getAttribute('data-theme')!=='dark'; if(d) root.setAttribute('data-theme','dark'); else root.removeAttribute('data-theme'); put('pm_theme',d?'dark':'light'); theme() });
  theme();
})();
