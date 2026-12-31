// Premium lock: the tools in LOCK stay visible, but open only after the student's own unlock code.
// The server decides (cb_premium_get). Nothing is removed from the page; a locked page is only covered.
(function(){
  var LOCK={'#toon':['vToon','বাংলা কার্টুন মেকার'],'#kits':['vKits','ভিডিও কিট'],'#n8n':['vN8n','রেডি n8n ফাইল'],'#auto':['vAuto','অটোমেশন রেসিপি'],'#income':['vIncome','অনলাইন ইনকামের ১০০০ উপায়']};
  var SB='https://mwwfqppokywmzbluxzyz.supabase.co/rest/v1/rpc/', KEY='sb_publishable_lnhjEv9AytDIgqh4myl54w_CbvCczTZ', K='pm_prem';
  var PAGE='https://www.facebook.com/share/1QBzPJh9o7/', root=document.documentElement;
  function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function tok(){return get('pm_tok')||''}
  function rpc(fn,b){ return fetch(SB+fn,{method:'POST',headers:{'apikey':KEY,'Authorization':'Bearer '+KEY,'Content-Type':'application/json'},body:JSON.stringify(b)}).then(function(r){ if(!r.ok) throw 0; return r.json() }) }
  // the saved answer belongs to one login, so another student on the same phone never inherits it
  function saved(){ var v=(get(K)||'').split(':'); return v[0]&&v[0]===tok().slice(0,12)?v[1]:'' }
  // unknown (no answer yet, no internet) counts as open, so an old student is never shut out by a bad connection
  function set(open){ try{localStorage.setItem(K,tok().slice(0,12)+':'+(open?1:0))}catch(e){} paint() }
  function paint(){ root.classList.toggle('prem-off',!!tok()&&saved()==='0') }

  var css=[], hs=Object.keys(LOCK);
  css.push(hs.map(function(h){return '.prem-off a[href="'+h+'"]'}).join(',')+'{position:relative}');
  css.push(hs.map(function(h){return '.prem-off a[href="'+h+'"]::after'}).join(',')+'{content:"🔒";position:absolute;top:4px;right:6px;font-size:13px;line-height:1}');
  css.push(hs.map(function(h){return '.prem-off #'+LOCK[h][0]+'>:not(.pnav):not(.plock)'}).join(',')+'{display:none!important}');
  css.push('.plock{display:none;background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:22px 16px;margin:14px 0;text-align:center}.prem-off .plock{display:block}.plock .li{font-size:46px;line-height:1.1}.plock h2{margin:8px 0 4px;font-size:21px}.plock p{margin:6px 0;color:var(--muted);font-size:15.5px}.plock .lp{color:var(--text);font-weight:700;font-size:17px}.plock a.lb{display:flex;align-items:center;justify-content:center;min-height:48px;border-radius:12px;margin:10px 0 0;text-decoration:none;font-weight:700;font-size:16.5px;color:#fff;background:#12803f}.plock a.lf{background:#1565d8}.plock form{margin-top:18px;border-top:1px solid var(--line);padding-top:14px}.plock label{display:block;font-size:15.5px;margin-bottom:8px}.plock input{width:100%;box-sizing:border-box;font:inherit;font-size:20px;text-align:center;letter-spacing:3px;color:var(--text);background:var(--panel2);border:2px solid rgba(24,119,242,.55);border-radius:12px;padding:10px}.plock button{width:100%;min-height:48px;margin-top:10px;font:inherit;font-weight:700;font-size:16.5px;border:0;border-radius:12px;background:var(--yellow);color:#fff;cursor:pointer}.plock .le{min-height:22px;color:var(--red);font-size:15px;margin-top:8px}');
  var st=document.createElement('style'); st.textContent=css.join('\n'); document.head.appendChild(st);

  var ERR={bad:'কোডটা মিলছে না। আবার দেখে লিখুন।',wait:'অনেকবার ভুল হয়েছে। ১৫ মিনিট পরে আবার চেষ্টা করুন।',login:'আগে আবার লগইন করুন।',net:'ইন্টারনেট পাওয়া যাচ্ছে না। নেট দেখে আবার চাপুন।'};
  hs.forEach(function(h){ var v=document.getElementById(LOCK[h][0]); if(!v) return; var n=LOCK[h][1], d=document.createElement('div'); d.className='plock';
    d.innerHTML='<div class="li">🔒</div><h2>'+n+'</h2><p>এটা প্রিমিয়াম টুল। খুলতে আলাদা একটা কোড লাগে।</p><p class="lp">দাম জানতে হোয়াটসঅ্যাপে মেসেজ দিন</p>'+
      '<a class="lb" target="_blank" rel="noopener" href="https://wa.me/8801765797851?text='+encodeURIComponent('আসসালামু আলাইকুম, আমি অ্যাপের প্রিমিয়াম টুল "'+n+'" খুলতে চাই।')+'">WhatsApp: 01765797851</a>'+
      '<a class="lb lf" target="_blank" rel="noopener" href="'+PAGE+'">PagePilot MARUF পেজের ইনবক্স</a>'+
      '<form><label for="pl_'+v.id+'">কোড পেয়েছেন? এখানে লিখুন</label><input id="pl_'+v.id+'" inputmode="numeric" autocomplete="off" maxlength="12" placeholder="৬ অঙ্কের কোড"><button type="submit">তালা খুলুন</button><div class="le" role="alert"></div></form>';
    var nav=v.querySelector('.pnav'); v.insertBefore(d,nav?nav.nextSibling:v.firstChild);
    d.querySelector('form').addEventListener('submit',function(e){ e.preventDefault(); var i=d.querySelector('input'), b=d.querySelector('button'), er=d.querySelector('.le'); er.textContent='';
      if(!i.value.trim()){ er.textContent='কোডটা লিখুন।'; return }
      b.disabled=true; b.textContent='দেখছি…';
      function end(m){ b.disabled=false; b.textContent='তালা খুলুন'; er.textContent=m||'' }
      rpc('cb_premium_unlock',{p_token:tok(),p_code:i.value}).then(function(j){ if(!j||!j.ok){ end(ERR[j&&j.err]||ERR.bad); return }
        i.value=''; end(); set(true); window.dispatchEvent(new Event('hashchange')); window.scrollTo(0,0);
        var t=document.getElementById('toast'); if(t){ t.textContent='খুলে গেছে ✓ সব প্রিমিয়াম টুল এখন আপনার'; t.classList.add('show'); setTimeout(function(){t.classList.remove('show')},2600) }
      },function(){ end(ERR.net) }) }) });

  var last=0, seen='';
  function check(){ var t=tok(); if(!t){ paint(); return } if(t===seen&&Date.now()-last<60000) return; seen=t; last=Date.now();
    rpc('cb_premium_get',{p_token:t}).then(function(j){ if(j&&j.ok&&t===tok()) set(j.open) },function(){ last=0 }) }
  paint(); check();
  // login and logout happen without a page load; the bottom bar appears right after login
  var tabs=document.getElementById('tabs'); if(tabs&&window.MutationObserver) new MutationObserver(function(){paint();check()}).observe(tabs,{attributes:true,attributeFilter:['hidden']});
  window.addEventListener('hashchange',function(){paint();check()});
  document.addEventListener('visibilitychange',function(){ if(document.visibilityState==='visible') check() });
})();
