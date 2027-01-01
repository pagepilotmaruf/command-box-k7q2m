// Bottom bar: every home icon also sits in the bottom strip (slide sideways), and "সব" opens them all in a grid.
// The list is read from the home page icons, so a new icon added there shows up here by itself.
(function(){
  var nav=document.getElementById('tabs'), home=document.getElementById('vHome'); if(!nav||!home) return;
  var SHORT={'#how':'চালানোর নিয়ম','#retain':'দর্শক ল্যাব','#income':'১০০০ উপায়','#toon':'কার্টুন','#thumb':'থাম্বনেইল','#resize':'ছবির মাপ','#srt':'সাবটাইটেল','#n8n':'n8n ফাইল','#profile':'প্রোফাইল','#magic':'ম্যাজিক','#course':'কোর্স','#lib':'লাইব্রেরি','#img':'ছবি','#vid':'ভিডিও','#char':'চরিত্র','#skill':'স্কিল','#tools':'এআই টুল','#guide':'পেজ গাইড','#free':'মিউজিক','#earn':'আয়','#apps':'অ্যাপ','#auto':'অটোমেশন','#learn':'শেখা','#stock':'ছবি বিক্রি','#tgwa':'টেলিগ্রাম','#pages':'সেরা পেজ','#trend':'ট্রেন্ড','#play':'এআই ট্রাই','#api':'ফ্রি API','#acct':'আইডি উদ্ধার','#phone':'ফোন সেটিং'};
  var strip=document.createElement('div'); strip.className='tstrip';
  while(nav.firstChild) strip.appendChild(nav.firstChild);
  var seen={}, all=[];
  [].forEach.call(strip.querySelectorAll('a'),function(a){ var h=a.getAttribute('href'); seen[h]=1;
    all.push({h:h==='#'?'#home':h, i:a.querySelector('span').textContent, t:a.textContent.replace(a.querySelector('span').textContent,'').trim()}) });
  [].forEach.call(home.querySelectorAll('.hlaunch a[href^="#"]'),function(a){ var h=a.getAttribute('href'), ic=a.querySelector('i'); if(!ic||seen[h]) return; seen[h]=1;
    var i=ic.textContent, t=a.textContent.replace(i,'').trim(); all.push({h:h,i:i,t:t});
    var n=document.createElement('a'), s=document.createElement('span'); n.href=h; n.setAttribute('data-x','1'); n.setAttribute('aria-label',t); s.textContent=i;
    n.appendChild(s); n.appendChild(document.createTextNode(SHORT[h]||t)); strip.appendChild(n) });
  var btn=document.createElement('button'); btn.type='button'; btn.className='tall'; btn.setAttribute('aria-haspopup','dialog'); btn.setAttribute('aria-expanded','false');
  btn.innerHTML='<span>☰</span>সব'; nav.appendChild(strip); nav.appendChild(btn);

  var sh=document.createElement('div'); sh.className='psheet dsheet'; sh.hidden=true; sh.setAttribute('role','dialog'); sh.setAttribute('aria-modal','true'); sh.setAttribute('aria-label','সব অংশ');
  sh.innerHTML='<div class="pbox"><div class="dhead"><h3>সব অংশ, এক চাপে</h3><button type="button" class="dx" aria-label="বন্ধ করুন">×</button></div><div class="hlaunch dgrid"></div></div>';
  var grid=sh.querySelector('.dgrid');
  all.forEach(function(o){ var a=document.createElement('a'), i=document.createElement('i'); a.href=o.h; i.textContent=o.i; a.appendChild(i); a.appendChild(document.createTextNode(o.t)); grid.appendChild(a) });
  document.body.appendChild(sh);
  function show(on){ if(sh.hidden===!on) return; sh.hidden=!on; btn.setAttribute('aria-expanded',String(on)); document.body.style.overflow=on?'hidden':'';
    if(on){ grid.scrollTop=0; sh.querySelector('.dx').focus({preventScroll:true}) } }
  btn.addEventListener('click',function(){ show(true) });
  sh.addEventListener('click',function(e){ if(e.target===sh||e.target.closest('.dx')){ show(false); btn.focus({preventScroll:true}) } else if(e.target.closest('a')) show(false) });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&!sh.hidden){ show(false); btn.focus({preventScroll:true}) } });

  function mark(){ var h=location.hash||'#home', x=null;
    [].forEach.call(strip.querySelectorAll('a[data-x]'),function(a){ var on=a.getAttribute('href')===h; a.classList.toggle('on',on); if(on) x=a });
    if(x) [].forEach.call(strip.querySelectorAll('a[data-v]'),function(a){ a.classList.remove('on') });
    [].forEach.call(grid.querySelectorAll('a'),function(a){ a.classList.toggle('on',a.getAttribute('href')===h) });
    x=x||strip.querySelector('a.on'); if(x) strip.scrollLeft=x.offsetLeft-(strip.clientWidth-x.offsetWidth)/2 }
  // the page's own route() is added after login, so wait one tick to run after it
  window.addEventListener('hashchange',function(){ show(false); setTimeout(mark,0) });
  if(window.MutationObserver) new MutationObserver(function(){ setTimeout(mark,0) }).observe(nav,{attributes:true,attributeFilter:['hidden']});
  mark();
})();
