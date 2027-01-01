// Bottom bar: four fixed places plus "সব", which opens every tool in the same groups as the home page.
// The list is read from the home page groups (#hGroups), so a tool added there shows up here by itself.
(function(){
  var nav=document.getElementById('tabs'), home=document.getElementById('vHome'); if(!nav||!home) return;
  function ic(k){return '<svg class="ic" aria-hidden="true"><use href="#i-'+k+'"/></svg>'}
  var btn=document.createElement('button'); btn.type='button'; btn.className='tall'; btn.setAttribute('aria-haspopup','dialog'); btn.setAttribute('aria-expanded','false');
  btn.innerHTML='<span>'+ic('all')+'</span>সব'; nav.appendChild(btn);

  var sh=document.createElement('div'); sh.className='psheet dsheet'; sh.hidden=true; sh.setAttribute('role','dialog'); sh.setAttribute('aria-modal','true'); sh.setAttribute('aria-label','সব টুল');
  sh.innerHTML='<div class="pbox"><div class="dhead"><h3>সব টুল</h3><button type="button" class="dx" aria-label="বন্ধ করুন">×</button></div><div class="dgrid"></div></div>';
  var grid=sh.querySelector('.dgrid');
  [].forEach.call(home.querySelectorAll('#hGroups .grp'),function(g){
    var h=document.createElement('h4'), set=document.createElement('div'); h.innerHTML=ic(g.getAttribute('data-g')); h.appendChild(document.createTextNode(g.querySelector('summary b').textContent)); set.className='dset';
    [].forEach.call(g.querySelectorAll('.hlaunch a'),function(o){ var a=document.createElement('a'), k=o.getAttribute('href'); a.href=k; a.innerHTML=ic(k.slice(1)); a.appendChild(document.createTextNode(o.querySelector('b').textContent)); set.appendChild(a) });
    grid.appendChild(h); grid.appendChild(set) });
  document.body.appendChild(sh);
  function show(on){ if(sh.hidden===!on) return; sh.hidden=!on; btn.setAttribute('aria-expanded',String(on)); document.body.style.overflow=on?'hidden':'';
    if(on){ grid.scrollTop=0; sh.querySelector('.dx').focus({preventScroll:true}) } }
  btn.addEventListener('click',function(){ show(true) });
  sh.addEventListener('click',function(e){ if(e.target===sh||e.target.closest('.dx')){ show(false); btn.focus({preventScroll:true}) } else if(e.target.closest('a')) show(false) });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&!sh.hidden){ show(false); btn.focus({preventScroll:true}) } });

  function mark(){ var h=location.hash||'#home';
    [].forEach.call(grid.querySelectorAll('a'),function(a){ a.classList.toggle('on',a.getAttribute('href')===h) });
    btn.classList.toggle('on',!nav.querySelector('a.on')) }
  // the page's own route() is added after login, so wait one tick to run after it
  window.addEventListener('hashchange',function(){ show(false); setTimeout(mark,0) });
  if(window.MutationObserver) new MutationObserver(function(){ setTimeout(mark,0) }).observe(nav,{attributes:true,attributeFilter:['hidden']});
  mark();
})();
