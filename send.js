// One tap from a command to the AI app. The command is copied first, then the chosen AI opens with the text already in its message box.
// The person still presses Send there: these links only fill the box. Long commands do not fit in a link, so those are only copied.
(function(){
  var K='pm_run_ai', MAX=6000; // MAX = longest encoded text put in a link
  var AI={
    muse:{n:'Muse',i:'🟣',home:'https://muse.ai/',q:'https://muse.ai/?prompt=',d:'পোস্ট, শিডিউল, পেজের কাজ'},
    claude:{n:'Claude',i:'🟠',home:'https://claude.ai/new',q:'https://claude.ai/new?q=',d:'স্ক্রিপ্ট, লেখা, ভিডিওর কাজ'},
    gpt:{n:'ChatGPT',i:'🟢',home:'https://chatgpt.com/',q:'https://chatgpt.com/?q=',d:'লেখা আর ছবি'}
  };
  function saved(){ var v=null; try{v=localStorage.getItem(K)}catch(e){} return AI[v]?v:null }
  function cur(){ return AI[saved()||'muse'] }
  function label(){ return '🚀 '+cur().n+'-এ চালান' }
  function toast(m){ var t=document.getElementById('toast'); if(!t) return; t.textContent=m; t.classList.add('show'); clearTimeout(toast.t); toast.t=setTimeout(function(){t.classList.remove('show')},5000) }
  // must finish before the other app opens, so the old synchronous copy goes first
  function copyNow(t){ var ta=document.createElement('textarea'), ok=false; ta.value=t; ta.setAttribute('readonly',''); ta.style.cssText='position:fixed;top:0;opacity:0;font-size:16px';
    document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0,t.length); try{ok=document.execCommand('copy')}catch(e){} ta.remove();
    if(!ok&&navigator.clipboard) try{ navigator.clipboard.writeText(t).catch(function(){}) ; ok=true }catch(e){}
    return ok }
  function go(text){ var a=cur(), e; try{e=encodeURIComponent(text)}catch(x){e=null}
    var fits=e!==null&&e.length<=MAX, ok=copyNow(text), l=document.createElement('a');
    l.href=fits?a.q+e:a.home; l.target='_blank'; l.rel='noopener noreferrer'; document.body.appendChild(l); l.click(); l.remove();
    toast(fits?a.n+' খুলছে। লেখা বসে গেলে পাঠান চাপুন, না বসলে পেস্ট করুন।':(ok?'কমান্ডটা লম্বা, তাই কপি করা আছে। '+a.n+'-এ পেস্ট করে পাঠান।':'কমান্ডটা লম্বা। ফিরে এসে 📋 কপি করুন চাপুন, তারপর পেস্ট করুন।')) }

  var sh=null, wait=null, back=null;
  function sheet(){ if(sh) return sh;
    sh=document.createElement('div'); sh.className='psheet rsheet'; sh.hidden=true; sh.setAttribute('role','dialog'); sh.setAttribute('aria-modal','true'); sh.setAttribute('aria-label','কোন এআই-তে চালাবেন');
    sh.innerHTML='<div class="pbox"><div class="dhead"><h3>কোন এআই-তে চালাবেন?</h3><button type="button" class="dx" aria-label="বন্ধ করুন">×</button></div>'+
      Object.keys(AI).map(function(k){return '<button type="button" class="rai" data-ai="'+k+'"><i>'+AI[k].i+'</i><span><b>'+AI[k].n+'</b>'+AI[k].d+'</span></button>'}).join('')+
      '<p class="pnote">একবার বাছলে মনে থাকবে, পরে ▾ চেপে বদলানো যাবে। এআই খুললে কমান্ড লেখা থাকবে, আপনি শুধু <b>পাঠান</b> চাপবেন। লেখা না দেখলে ঘরে চেপে ধরে <b>Paste</b> দিন, কমান্ড কপি করাই আছে।</p></div>';
    document.body.appendChild(sh);
    sh.addEventListener('click',function(e){ var b=e.target.closest('[data-ai]');
      if(b){ try{localStorage.setItem(K,b.getAttribute('data-ai'))}catch(x){} var t=wait; close(); paint(); if(t!==null) go(t); else toast('এখন থেকে '+cur().n+'-এ চলবে ✓'); return }
      if(e.target===sh||e.target.closest('.dx')) close() });
    document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&!sh.hidden) close() });
    return sh }
  function open(text){ sheet(); wait=text; back=document.activeElement; var s=saved();
    [].forEach.call(sh.querySelectorAll('.rai'),function(b){ b.classList.toggle('on',b.getAttribute('data-ai')===s) });
    sh.hidden=false; sh.querySelector('.rai').focus({preventScroll:true}) }
  function close(){ sh.hidden=true; wait=null; if(back&&back.focus) back.focus({preventScroll:true}) }
  function paint(){ [].forEach.call(document.querySelectorAll('.runb'),function(b){ b.textContent=label() }) }

  // attr: the same data attribute the copy button beside it uses, so the page's own click handler finds the command
  window.__runBtn=function(attr){ return '<span class="runs"><button class="runb" type="button" data-run="1" '+attr+'>'+label()+'</button><button class="runx" type="button" aria-label="কোন এআই-তে চলবে, বদলান">▾</button></span>' };
  window.__run=function(text){ if(saved()) go(text); else open(text) };
  document.addEventListener('click',function(e){ if(e.target.closest&&e.target.closest('.runx')) open(null) });

  var st=document.createElement('style');
  st.textContent='.runs{display:inline-flex;max-width:100%}.runb,.runx{font:inherit;border:0;background:var(--okb);color:#fff;font-weight:700;min-height:44px;cursor:pointer}.runb{font-size:17px;padding:10px 14px;border-radius:12px 0 0 12px}.runx{font-size:17px;width:44px;border-radius:0 12px 12px 0;border-left:1px solid rgba(255,255,255,.45)}'+
    '.runb,.runx{background:rgba(20,100,214,.12);color:var(--yellow)}.runx{border-left:1px solid var(--line)}.ffoot{flex-wrap:wrap}.ffoot .runs{flex:1 0 100%}.ffoot .runb{flex:1}.magic.min .card .runs{display:none}.ipr~.runs{margin:8px 0 0}'+
    '.rsheet{z-index:90}.rai{display:flex;align-items:center;gap:12px;width:100%;font:inherit;text-align:left;color:var(--text);background:var(--bg1);border:2px solid transparent;border-radius:14px;padding:10px 12px;margin:8px 0;min-height:56px;cursor:pointer}.rai.on{border-color:var(--yellow)}.rai i{font-style:normal;font-size:20px}.rai span{font-size:15px;color:var(--muted);line-height:1.4}.rai b{display:block;font-size:17px;color:var(--text)}.rsheet .pnote{margin:10px 0 0}';
  document.head.appendChild(st);
})();
