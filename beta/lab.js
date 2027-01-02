// Free creator tools that run fully inside the browser (nothing is uploaded):
// #thumb Bangla text on a thumbnail, #resize many photos to one size, #srt subtitle fixer and maker (speech part in asr.js, the only one that sends sound out, to Google), #n8n ready workflow files.
(function(){
  var RT={};                                                     // hash view id -> open/close functions
  var $=function(i){return document.getElementById(i)};
  function bn(n){return String(n).replace(/[0-9]/g,function(d){return '০১২৩৪৫৬৭৮৯'[d]})}
  function en(s){return String(s).replace(/[০-৯]/g,function(d){return '০১২৩৪৫৬৭৮৯'.indexOf(d)})}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  var tt; function toast(m){var t=$('toast');t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('show')},2600)}
  function store(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
  function read(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
  var IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  function down(blob,name){ var a=document.createElement('a'), u=URL.createObjectURL(blob); a.href=u; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){URL.revokeObjectURL(u)},60000) }
  // iPhone home-screen apps can't download a blob link, so the share sheet (Save Image / Save to Files) is used there
  function save(blob,name){ var f; try{ f=new File([blob],name,{type:blob.type}) }catch(e){}
    if(IOS&&f&&navigator.canShare&&navigator.canShare({files:[f]})) navigator.share({files:[f]}).catch(function(e){ if(!e||e.name!=='AbortError') down(blob,name) });
    else { down(blob,name); toast('সেভ হচ্ছে: '+name) } }
  function copyT(t){ function old(){ var a=document.createElement('textarea'); a.value=t; a.style.cssText='position:fixed;opacity:0'; document.body.appendChild(a); a.select(); var ok=false; try{ok=document.execCommand('copy')}catch(e){} a.remove(); return ok?Promise.resolve():Promise.reject() }
    return navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(t).catch(old):old() }
  function loadImg(file){ return new Promise(function(res,rej){ var u=URL.createObjectURL(file), i=new Image();
      i.onload=function(){ URL.revokeObjectURL(u); i.naturalWidth?res(i):rej() }; i.onerror=function(){ URL.revokeObjectURL(u); rej() }; i.src=u }) }
  function mk(w,h){ var c=document.createElement('canvas'); c.width=Math.max(1,Math.round(w)); c.height=Math.max(1,Math.round(h)); return c }
  function shrink(img,max){ var w=img.naturalWidth||img.width, h=img.naturalHeight||img.height, k=Math.min(1,max/Math.max(w,h)), c=mk(w*k,h*k); c.getContext('2d').drawImage(img,0,0,c.width,c.height); return c }
  function toBlob(c,type,q){ return new Promise(function(res,rej){ c.toBlob(function(b){ b?res(b):rej(new Error('blob')) },type,q) }) }
  function chips(name,list,cur){ return '<div class="lbch">'+list.map(function(x){return '<button type="button" class="chip'+(x[0]===cur?' on':'')+'" data-'+name+'="'+esc(x[0])+'"'+(x[2]?' style="'+x[2]+'"':'')+'>'+x[1]+'</button>'}).join('')+'</div>' }
  var IMGERR='এই ছবিটা খোলা গেল না। JPG বা PNG দিন (iPhone-এর HEIC ছবি অনেক ফোনে খোলে না)।';

  var css=document.createElement('style'); css.textContent=
    '.lb{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:14px;margin:10px 0}.lb h2{font-size:17px;margin:0 0 8px}.lb .two,.lb .wide{margin-top:10px}.lb .two>*{width:100%}'+
    '.lb button:disabled{opacity:1;box-shadow:none}.lb .copy{justify-content:center}.lbch{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}.lbch .chip{min-height:40px}'+
    '.lb label.f{display:block;font-size:16px;color:var(--muted);margin:10px 0 0}.lb textarea,.lb input[type=text],.lb input[type=number]{width:100%;font:inherit;font-size:17px;color:var(--text);background:var(--panel2);border:2px solid rgba(24,119,242,.4);border-radius:12px;padding:9px 11px;outline:none;margin-top:4px}'+
    '.lb textarea{resize:vertical}.lb textarea:focus,.lb input:focus{border-color:var(--yellow)}.lb input[type=range]{width:100%;height:32px;accent-color:var(--yellow);margin:0}.lb input[type=color]{width:100%;height:44px;border:1px solid var(--line);border-radius:12px;background:var(--panel);padding:4px}'+
    '.lbfile{position:relative;overflow:hidden;display:flex!important;align-items:center;justify-content:center;text-align:center;cursor:pointer}.lbfile input{position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer;font-size:0}.lbfile:focus-within{outline:2px solid var(--cyan);outline-offset:2px}'+
    '.tcw{position:sticky;top:0;z-index:4;background:var(--bg1);padding:8px 0;margin:0 -2px}#tC{display:block;margin:0 auto;max-width:100%;max-height:46vh;border-radius:12px;touch-action:none;box-shadow:0 1px 4px rgba(0,0,0,.25);cursor:grab}'+
    '.tmini{display:flex;gap:12px;align-items:center}.tmini canvas{width:120px;border-radius:6px;flex:none}.tmini p{margin:0}.three{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:8px}.three .ghost{padding:9px 4px}'+
    '.rzg{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}.rzc{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:8px;font-size:14px;color:var(--muted)}.rzc canvas{display:block;width:100%;border-radius:8px;background:#e4e6eb;touch-action:pan-y;cursor:grab}'+
    '.rzc p{margin:6px 0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rzc div{display:flex;gap:6px}.rzc .ghost{flex:1;padding:6px 4px;font-size:14px}.rzc em{font-style:normal;color:var(--err);display:block}'+
    '.src{display:grid;grid-template-columns:auto minmax(0,1fr);gap:2px 10px;width:100%;text-align:left;font:inherit;color:var(--text);background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:9px 12px;margin:6px 0;cursor:pointer}.src small{color:var(--muted);font-size:14px}.src span{grid-column:1/-1;white-space:pre-wrap;overflow-wrap:anywhere}'+
    '.src.now{border-color:var(--green);box-shadow:inset 4px 0 0 var(--green)}.src .bad,.bad{color:var(--err)}.src .bad{text-align:right}.sed{border:2px solid var(--yellow)!important}.svw{position:sticky;top:0;z-index:4;background:#000;border-radius:14px;overflow:hidden;margin:10px 0}.svw video{display:block;width:100%;max-height:38vh}'+
    '.svw p{position:absolute;left:0;right:0;bottom:46px;margin:0;text-align:center;color:#fff;font-size:17px;text-shadow:0 0 4px #000,0 0 4px #000;white-space:pre-wrap;pointer-events:none;padding:0 10px}'+
    '.nwf{background:var(--panel);border:1px solid var(--line);border-radius:16px;margin:10px 0}.nwf summary{list-style:none;cursor:pointer;padding:14px;display:grid;grid-template-columns:34px minmax(0,1fr);gap:4px 8px}.nwf summary::-webkit-details-marker{display:none}.nwf summary i{font-style:normal;font-size:28px;line-height:1.1}.nwf summary span{grid-column:2;color:var(--muted);font-size:16px}.nwb{padding:0 14px 14px}.nwb h3{font-size:16px;margin:12px 0 4px}.nwb ol,.nwb ul{margin:0;padding-left:22px}.nwb li{margin:5px 0;overflow-wrap:anywhere}';
  document.head.appendChild(css);

  // ================= #thumb =================
  RT.vThumb=(function(){
    var root=$('thumbBox'), SK='pm_thumb', SIZES={'16:9':[1280,720],'9:16':[1080,1920],'1:1':[1080,1080],'4:5':[1080,1350]};
    var FONTS=[['HS','হিন্দ শিলিগুড়ি'],['PM Baloo','বালু দা'],['PM Anek','অনেক বাংলা'],['PM Serif','নোটো সেরিফ'],['PM Galada','গলাদা'],['PM Atma','আত্মা']];
    var FILES={'PM Baloo':'baloo','PM Anek':'anek','PM Serif':'serif','PM Galada':'galada','PM Atma':'atma'};
    var LOOKS=[['yb','হলুদ + কালো',{c:'#ffe600',o:'#000000',ow:14,box:''}],['wr','সাদা + লাল',{c:'#ffffff',o:'#d90429',ow:14,box:''}],['wb','সাদা + কালো',{c:'#ffffff',o:'#000000',ow:12,box:''}],['rb','লাল বক্স',{c:'#ffffff',o:'#000000',ow:0,box:'#e41e3f'}],['bb','নীল বক্স',{c:'#ffffff',o:'#000000',ow:0,box:'#1877f2'}],['yx','হলুদ বক্স',{c:'#111111',o:'#000000',ow:0,box:'#ffd60a'}]];
    var S, IM={}, sel=0, hist=[], last='', C, X, boxes=[], drag=null, ptr={}, raf=0, ready=false;
    function fresh(){ return {size:'16:9',bg:'#1b2a49',img:0,z:1,ox:.5,oy:.5,dark:0,n:1,L:[{id:1,k:'t',t:'এখানে আপনার লেখা',x:.5,y:.72,s:.15,c:'#ffe600',o:'#000000',ow:14,box:'',f:'HS',r:0}]} }
    function cur(){ for(var i=0;i<S.L.length;i++) if(S.L[i].id===sel) return S.L[i]; return null }
    function commit(){ var j=JSON.stringify(S); if(j===last) return; hist.push(last); if(hist.length>40) hist.shift(); last=j; var u=$('tUndo'); if(u) u.disabled=false;
      persist() }
    function persist(){ var k=JSON.parse(last); k.img=0; k.L=k.L.filter(function(l){return l.k==='t'}); store(SK,k) }
    function undo(){ if(!hist.length) return; last=hist.pop(); S=JSON.parse(last); persist(); if(!cur()) sel=0; size(); ui() }
    function lines(l,px,W){ X.font='800 '+px+'px "'+l.f+'","HS",sans-serif'; var out=[], max=W*.94-(l.box?px*.5:0);
      String(l.t).split('\n').forEach(function(p){ var ln=''; p.split(/\s+/).forEach(function(w){ var t=ln?ln+' '+w:w; if(ln&&X.measureText(t).width>max){ out.push(ln); ln=w } else ln=t }); out.push(ln) });
      return out }
    function draw(clean){ var W=C.width, H=C.height, m=Math.min(W,H); boxes=[];
      X.setTransform(1,0,0,1,0,0); X.fillStyle=S.bg; X.fillRect(0,0,W,H);
      var g=IM[S.img]; if(g){ var k=Math.max(W/g.width,H/g.height)*S.z, w=g.width*k, h=g.height*k; X.drawImage(g,(W-w)*S.ox,(H-h)*S.oy,w,h) }
      if(S.dark){ X.fillStyle='rgba(0,0,0,'+S.dark+')'; X.fillRect(0,0,W,H) }
      S.L.forEach(function(l){ var w,h; X.save(); X.translate(l.x*W,l.y*H); X.rotate(l.r*Math.PI/180);
        if(l.k==='i'){ var q=IM[l.im]; if(!q){ X.restore(); return } w=m*l.s*2; h=w*q.height/q.width; X.drawImage(q,-w/2,-h/2,w,h) }
        else { var px=m*l.s, ls=lines(l,px,W), lh=px*1.28; w=0; ls.forEach(function(s){w=Math.max(w,X.measureText(s).width)}); h=lh*ls.length;
          X.textAlign='center'; X.textBaseline='alphabetic'; X.lineJoin='round';
          if(l.box){ w+=px*.5; h+=px*.12; X.fillStyle=l.box; var r=px*.16; X.beginPath(); X.moveTo(-w/2+r,-h/2); X.arcTo(w/2,-h/2,w/2,h/2,r); X.arcTo(w/2,h/2,-w/2,h/2,r); X.arcTo(-w/2,h/2,-w/2,-h/2,r); X.arcTo(-w/2,-h/2,w/2,-h/2,r); X.closePath(); X.fill() }
          ls.forEach(function(s,i){ var y=(i-(ls.length-1)/2)*lh+px*.33;
            if(l.ow){ X.strokeStyle=l.o; X.lineWidth=px*l.ow/50; X.strokeText(s,0,y) } X.fillStyle=l.c; X.fillText(s,0,y) }) }
        if(!clean&&l.id===sel){ X.strokeStyle='#1877f2'; X.lineWidth=m*.005; X.setLineDash([m*.02,m*.012]); X.strokeRect(-w/2-m*.012,-h/2-m*.012,w+m*.024,h+m*.024) }
        X.restore(); boxes.push({id:l.id,x:l.x*W,y:l.y*H,w:w,h:h,r:l.r*Math.PI/180}) }) }
    function paint(){ cancelAnimationFrame(raf); raf=requestAnimationFrame(function(){ var q=$('tMini'); if(!q||!C.isConnected) return; draw(true); q.width=240; q.height=240*C.height/C.width; q.getContext('2d').drawImage(C,0,0,q.width,q.height); draw() }) }
    function size(){ var z=SIZES[S.size]; C.width=z[0]; C.height=z[1]; paint() }
    function hit(p){ for(var i=boxes.length-1;i>=0;i--){ var b=boxes[i], dx=p.x-b.x, dy=p.y-b.y, c=Math.cos(-b.r), s=Math.sin(-b.r), pad=C.width*.02; if(Math.abs(dx*c-dy*s)<b.w/2+pad&&Math.abs(dx*s+dy*c)<b.h/2+pad) return b.id } return 0 }
    function at(e){ var r=C.getBoundingClientRect(); return {x:(e.clientX-r.left)*C.width/r.width,y:(e.clientY-r.top)*C.height/r.height} }
    function gap(){ var k=Object.keys(ptr); return k.length>1?Math.hypot(ptr[k[0]].x-ptr[k[1]].x,ptr[k[0]].y-ptr[k[1]].y):0 }
    function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
    function bind(){
      C.addEventListener('pointerdown',function(e){ var p=at(e); ptr[e.pointerId]=p; try{C.setPointerCapture(e.pointerId)}catch(x){}
        if(Object.keys(ptr).length===2){ var l=cur(); drag={pinch:gap(),s:l?l.s:S.z,l:l}; return }
        var h=hit(p); if(h!==sel){ sel=h; ui(); paint() } var c=cur(); drag={p:p,l:c,x:c?c.x:S.ox,y:c?c.y:S.oy} });
      C.addEventListener('pointermove',function(e){ if(!ptr[e.pointerId]||!drag) return; var p=at(e); ptr[e.pointerId]=p;
        if(drag.pinch){ var k=gap()/drag.pinch; if(drag.l) drag.l.s=clamp(drag.s*k,.03,.6); else S.z=clamp(drag.s*k,1,4) }
        else if(drag.l){ drag.l.x=clamp(drag.x+(p.x-drag.p.x)/C.width,0,1); drag.l.y=clamp(drag.y+(p.y-drag.p.y)/C.height,0,1); if(Math.abs(drag.l.x-.5)<.012) drag.l.x=.5 }
        else { var g=IM[S.img]; if(!g) return; var f=Math.max(C.width/g.width,C.height/g.height)*S.z, w=g.width*f-C.width, h=g.height*f-C.height;
          if(w>1) S.ox=clamp(drag.x-(p.x-drag.p.x)/w,0,1); if(h>1) S.oy=clamp(drag.y-(p.y-drag.p.y)/h,0,1) }
        paint() });
      function up(e){ if(!ptr[e.pointerId]) return; delete ptr[e.pointerId]; var was=drag&&drag.pinch; drag=null; commit(); if(was) ui() }
      C.addEventListener('pointerup',up); C.addEventListener('pointercancel',up) }
    function rng(id,l,a,b,st,v){ return '<label class="f">'+l+'<input type="range" id="'+id+'" min="'+a+'" max="'+b+'" step="'+st+'" value="'+v+'"></label>' }
    function ui(){ var l=cur(), h='';
      if(l){ h='<h2>'+(l.k==='t'?'✏️ লেখা বদলান':'🖼️ বসানো ছবি')+'</h2>';
        if(l.k==='t') h+='<textarea id="tT" rows="2" aria-label="লেখা">'+esc(l.t)+'</textarea>'+chips('look',LOOKS.map(function(x){return [x[0],x[1],'background:'+(x[2].box||'#444')+';color:'+x[2].c]}),'')+
          '<label class="f">ফন্ট</label>'+chips('font',FONTS.map(function(x){return [x[0],x[1],"font-family:'"+x[0]+"','HS'"]}),l.f);
        h+=rng('tS','বড়-ছোট',.03,.6,.005,l.s)+rng('tR','কাত করা',-30,30,1,l.r);
        if(l.k==='t') h+=rng('tO','বর্ডার মোটা',0,30,1,l.ow)+'<div class="three"><label class="f">লেখার রং<input type="color" id="tCc" value="'+l.c+'"></label><label class="f">বর্ডারের রং<input type="color" id="tOc" value="'+l.o+'"></label><label class="f">বক্সের রং<input type="color" id="tBc" value="'+(l.box||'#e41e3f')+'"></label></div>'+(l.box?'<button class="ghost wide" type="button" data-a="nobox">বক্স সরান</button>':'');
        h+='<div class="three"><button class="ghost" type="button" data-a="dup">কপি</button><button class="ghost" type="button" data-a="top">ওপরে আনুন</button><button class="ghost" type="button" data-a="del">মুছুন</button></div>' }
      else { h='<h2>🖼️ পেছনের ছবি</h2><p class="note">ছবির ওপরের লেখায় চাপলে সেটা বদলাতে পারবেন।</p>'+(IM[S.img]?rng('tZ','ছবি বড় করা',1,4,.02,S.z):'')+rng('tD','পেছনটা অন্ধকার করা',0,.8,.02,S.dark)+'<label class="f">পেছনের রং (ছবি না থাকলে)<input type="color" id="tBg" value="'+S.bg+'"></label>'+(IM[S.img]?'<button class="ghost wide" type="button" data-a="noimg">পেছনের ছবি সরান</button>':'') }
      $('tEd').innerHTML=h; $('tUndo').disabled=!hist.length;
      Array.prototype.forEach.call(root.querySelectorAll('[data-size]'),function(b){b.classList.toggle('on',b.getAttribute('data-size')===S.size)}) }
    function add(o){ var b={id:++S.n,x:.5,y:.35,s:.12,r:0}; for(var k in o) b[k]=o[k]; S.L.push(b); sel=b.id; commit(); ui(); paint() }
    function init(){ S=read(SK); if(!S||!SIZES[S.size]||!Array.isArray(S.L)) S=fresh(); S.img=0; last=JSON.stringify(S); sel=S.L.length?S.L[S.L.length-1].id:0;
      root.innerHTML='<div class="lb">'+chips('size',[['16:9','ইউটিউব ১৬:৯'],['9:16','রিল ৯:১৬'],['1:1','পোস্ট ১:১'],['4:5','ফিড ৪:৫']],S.size)+'<div class="two"><label class="copy lbfile">📷 ছবি দিন<input type="file" accept="image/*" id="tF"></label><button class="copy alt" type="button" data-a="txt">＋ লেখা</button></div></div>'+
        '<div class="tcw"><canvas id="tC"></canvas></div><p class="note">লেখা আঙুলে টেনে সরান, দুই আঙুলে বড়-ছোট করুন।</p>'+
        '<div class="lb" id="tEd"></div><div class="two"><label class="ghost lbfile">＋ লোগো বা ছবি<input type="file" accept="image/*" id="tLg"></label><button class="ghost" type="button" data-a="undo" id="tUndo" disabled>↩ আগের অবস্থা</button></div>'+
        '<div class="lb tmini"><canvas id="tMini"></canvas><p class="note">ফোনের তালিকায় এত ছোট দেখাবে। এখানে লেখা পড়া না গেলে লেখা কমান বা বড় করুন।</p></div>'+
        '<div class="lb"><button class="copy wide" type="button" data-a="jpg" style="margin-top:0">⬇️ থাম্বনেইল সেভ করুন (JPG)</button><button class="ghost wide" type="button" data-a="png">PNG সেভ (ফাইল বড়, মান সবচেয়ে ভালো)</button><button class="ghost wide" type="button" data-a="new">নতুন করে শুরু</button><p class="note">ছবি কোথাও আপলোড হয় না, সব কাজ এই ফোনেই হয়। পাতা বন্ধ করলে লেখা থেকে যাবে, ছবি আবার দিতে হবে।</p></div>';
      C=$('tC'); X=C.getContext('2d'); size(); ui(); bind();
      if(window.FontFace) Object.keys(FILES).forEach(function(n){ var f=new FontFace(n,'url(fonts/'+FILES[n]+'.woff2)',{weight:'400 800'}); f.load().then(function(){ document.fonts.add(f); paint() },function(){}) });
      if(document.fonts&&document.fonts.load) document.fonts.load('800 40px HS','ক').then(paint,paint);
      root.addEventListener('change',function(e){ var t=e.target;
        if(t.type==='file'){ var f=t.files[0], bg=t.id==='tF'; t.value=''; if(!f) return;
          loadImg(f).then(function(i){ var id=Date.now(); IM[id]=shrink(i,bg?2400:1000); if(bg){ S.img=id; S.z=1; S.ox=S.oy=.5; commit(); ui(); paint() } else add({k:'i',im:id,x:.12,y:.14,s:.1}) },function(){ toast(IMGERR) }); return }
        commit() });
      root.addEventListener('input',function(e){ var l=cur(), v=e.target.value;
        switch(e.target.id){ case 'tT':l.t=v;break; case 'tS':l.s=+v;break; case 'tR':l.r=+v;break; case 'tO':l.ow=+v;break; case 'tCc':l.c=v;break; case 'tOc':l.o=v;break; case 'tBc':l.box=v;break; case 'tZ':S.z=+v;break; case 'tD':S.dark=+v;break; case 'tBg':S.bg=v;break; default:return } paint() });
      root.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; var l=cur(), d=b.dataset;
        if(d.size){ S.size=d.size; size() }
        else if(d.look){ LOOKS.forEach(function(x){ if(x[0]===d.look) for(var k in x[2]) l[k]=x[2][k] }) }
        else if(d.font) l.f=d.font;
        else switch(d.a){
          case 'txt': add({k:'t',t:'নতুন লেখা',c:'#ffffff',o:'#000000',ow:12,box:'',f:'HS'}); return;
          case 'dup': var o=JSON.parse(JSON.stringify(l)); delete o.id; o.y=Math.min(1,o.y+.1); add(o); return;
          case 'top': S.L=S.L.filter(function(x){return x!==l}).concat(l); break;
          case 'del': S.L=S.L.filter(function(x){return x!==l}); sel=0; break;
          case 'nobox': l.box=''; break; case 'noimg': S.img=0; break;
          case 'undo': undo(); return;
          case 'new': S=fresh(); sel=1; size(); break;
          case 'jpg': case 'png': draw(true); var p=d.a==='png'; toBlob(C,p?'image/png':'image/jpeg',.93).then(function(x){ save(x,'thumbnail-'+S.size.replace(':','x')+(p?'.png':'.jpg')) },function(){ toast('সেভ হলো না, আবার চাপুন') }); paint(); return;
          default: return }
        commit(); ui(); paint() }) }
    return {open:function(){ if(!ready){ ready=true; init() } else paint() }} })();

  // ================= #resize =================
  RT.vResize=(function(){
    var root=$('resizeBox'), MAX=40, ready=false, IT=[], busy=false, n=0, run=0;
    var SZ=[['16:9','ইউটিউব ১৬:৯',1280,720],['9:16','রিল ৯:১৬',1080,1920],['1:1','পোস্ট ১:১',1080,1080],['4:5','ফিড ৪:৫',1080,1350],['cover','ফেসবুক কভার',1640,624],['own','নিজের মাপ'],['same','মাপ একই, শুধু MB কমাও']];
    var O={size:'16:9',mode:'crop',q:'.85',w:1200,h:628}, sv=read('pm_resize'); if(sv) for(var k in O) if(sv[k]) O[k]=sv[k];
    function dim(it){ if(O.size==='same'){ var k=Math.min(1,4000/Math.max(it.w,it.h)); return [Math.round(it.w*k),Math.round(it.h*k)] } if(O.size==='own') return [O.w,O.h]; for(var i=0;i<SZ.length;i++) if(SZ[i][0]===O.size) return [SZ[i][2],SZ[i][3]] }
    function render(img,it,W,H){ var c=mk(W,H), x=c.getContext('2d'), w=img.naturalWidth||img.width, h=img.naturalHeight||img.height; W=c.width; H=c.height; x.imageSmoothingQuality='high'; x.fillStyle='#fff'; x.fillRect(0,0,W,H);
      var a=Math.max(W/w,H/h), f=Math.min(W/w,H/h);
      if(O.mode==='crop'||O.size==='same'){ x.drawImage(img,(W-w*a)*it.fx,(H-h*a)*it.fy,w*a,h*a); return c }
      if(O.mode==='blur'){ var s=mk(Math.max(8,W/40),Math.max(8,H/40)), b=Math.max(s.width/w,s.height/h); s.getContext('2d').drawImage(img,(s.width-w*b)/2,(s.height-h*b)/2,w*b,h*b); x.drawImage(s,0,0,W,H); x.fillStyle='rgba(0,0,0,.25)'; x.fillRect(0,0,W,H) }
      x.drawImage(img,(W-w*f)/2,(H-h*f)/2,w*f,h*f); return c }
    function thumb(it){ var c=$('rzc'+it.id); if(!c) return; var d=dim(it), k=300/Math.max(d[0],d[1]), r=render(it.th,it,d[0]*k,d[1]*k); c.width=r.width; c.height=r.height; c.getContext('2d').drawImage(r,0,0);
      var up=Math.max(d[0]/it.w,d[1]/it.h); c.parentNode.querySelector('em').textContent=up>1.6&&O.mode==='crop'?'ছোট ছবি, ঝাপসা হতে পারে':'' }
    function list(){ $('rzL').innerHTML=IT.map(function(it){return '<div class="rzc"><canvas id="rzc'+it.id+'" data-i="'+it.id+'"></canvas><p>'+esc(it.name)+'</p><em></em><div><button class="ghost" type="button" data-one="'+it.id+'">⬇️ সেভ</button><button class="ghost" type="button" data-x="'+it.id+'" aria-label="সরান">✕</button></div></div>'}).join(''); IT.forEach(thumb); foot() }
    function foot(t){ var z=$('rzZip'); z.disabled=busy||!IT.length; z.textContent=t||(IT.length?'⬇️ '+bn(IT.length)+'টা ছবি একসাথে সেভ (ZIP)':'আগে ছবি দিন'); $('rzClr').hidden=!IT.length||busy; $('rzHint').hidden=!IT.length||O.mode!=='crop'||O.size==='same' }
    function opts(){ $('rzO').innerHTML='<h2>১. কোন মাপ</h2>'+chips('size',SZ,O.size).replace(/ style="\d+"/g,'')+(O.size==='own'?'<div class="two"><label class="f">চওড়া (px)<input type="number" id="rzW" inputmode="numeric" min="16" max="4000" value="'+O.w+'"></label><label class="f">লম্বা (px)<input type="number" id="rzH" inputmode="numeric" min="16" max="4000" value="'+O.h+'"></label></div>':'')+
        (O.size==='same'?'':'<h2 style="margin-top:12px">২. ছবি না মিললে</h2>'+chips('mode',[['crop','কেটে ভরাট'],['blur','পুরো ছবি, পাশে ঝাপসা'],['white','পুরো ছবি, পাশে সাদা']],O.mode))+
        '<h2 style="margin-top:12px">'+(O.size==='same'?'২':'৩')+'. মান</h2>'+chips('q',[['.93','সেরা (ফাইল বড়)'],['.85','ভালো'],['.7','ছোট ফাইল']],O.q) }
    function add(fs){ fs=Array.prototype.slice.call(fs); var left=MAX-IT.length, bad=0, my=run; if(fs.length>left) toast('একবারে সর্বোচ্চ '+bn(MAX)+'টা ছবি'); fs=fs.slice(0,Math.max(0,left)); busy=true; var i=0;
      fs.reduce(function(p,f){ return p.then(function(){ foot('ছবি আনা হচ্ছে… '+bn(++i)+'/'+bn(fs.length)); return loadImg(f).then(function(g){ if(my===run) IT.push({id:++n,f:f,name:f.name||'photo-'+n+'.jpg',w:g.naturalWidth,h:g.naturalHeight,th:shrink(g,400),fx:.5,fy:.5}) },function(){bad++}) }) },Promise.resolve()).then(function(){ busy=false; list(); if(bad) toast(bn(bad)+'টা ছবি খোলা যায়নি। JPG বা PNG দিন।') }) }
    function make(it){ return loadImg(it.f).then(function(g){ var d=dim(it), c=render(g,it,d[0],d[1]); return toBlob(c,'image/jpeg',+O.q).then(function(b){ c.width=c.height=1; return b }) }) }
    function fname(it){ var d=dim(it); return (it.name.replace(/\.[^.]+$/,'').replace(/[\\\/:*?"<>|\x00-\x1f]/g,'_').slice(0,80)||'photo')+'-'+d[0]+'x'+d[1]+'.jpg' }
    var TB; function crc(u){ if(!TB){ TB=new Uint32Array(256); for(var i=0;i<256;i++){ var c=i; for(var j=0;j<8;j++) c=c&1?0xEDB88320^(c>>>1):c>>>1; TB[i]=c>>>0 } } var r=0xFFFFFFFF; for(var k=0;k<u.length;k++) r=TB[(r^u[k])&255]^(r>>>8); return (r^0xFFFFFFFF)>>>0 }
    // stored (uncompressed) zip: JPGs do not shrink further
    function zip(files){ var out=[], cd=[], off=0, te=new TextEncoder(), D=new Date(), tm=D.getHours()<<11|D.getMinutes()<<5|D.getSeconds()>>1, dt=(D.getFullYear()-1980)<<9|(D.getMonth()+1)<<5|D.getDate();
      files.forEach(function(f){ var nm=te.encode(f.name); function head(c){ var h=new DataView(new ArrayBuffer(c?46:30)), o=c?2:0; h.setUint32(0,c?0x02014b50:0x04034b50,true); if(c) h.setUint16(4,20,true); h.setUint16(4+o,20,true); h.setUint16(6+o,0x800,true); h.setUint16(10+o,tm,true); h.setUint16(12+o,dt,true); h.setUint32(14+o,f.crc,true); h.setUint32(18+o,f.blob.size,true); h.setUint32(22+o,f.blob.size,true); h.setUint16(26+o,nm.length,true); if(c) h.setUint32(42,off,true); return h.buffer }
        cd.push(head(true),nm); out.push(head(false),nm,f.blob); off+=30+nm.length+f.blob.size });
      var cs=cd.reduce(function(s,x){return s+x.byteLength},0), e=new DataView(new ArrayBuffer(22)); e.setUint32(0,0x06054b50,true); e.setUint16(8,files.length,true); e.setUint16(10,files.length,true); e.setUint32(12,cs,true); e.setUint32(16,off,true);
      return new Blob(out.concat(cd,[e.buffer]),{type:'application/zip'}) }
    var zipped=null;
    function all(){ if(zipped){ save(zipped,'photos-'+IT.length+'.zip'); return } busy=true; var fs=[], used={}, bad=0, i=0;
      IT.reduce(function(p,it){ return p.then(function(){ foot('বানানো হচ্ছে… '+bn(++i)+'/'+bn(IT.length)); return make(it) }).then(function(b){ return b.arrayBuffer().then(function(a){ var nm=fname(it), k=1; while(used[nm]) nm=fname(it).replace(/\.jpg$/,'-'+(++k)+'.jpg'); used[nm]=1; fs.push({name:nm,blob:b,crc:crc(new Uint8Array(a))}) }) }).catch(function(){bad++}) },Promise.resolve())
      .then(function(){ busy=false; if(bad) toast(bn(bad)+'টা ছবি বানানো যায়নি'); if(!fs.length){ foot(); return } zipped=zip(fs); var mb=bn((zipped.size/1048576).toFixed(1));
        // sharing needs a fresh tap on iPhone, so the ready file waits for a second press there
        if(IOS) foot('✓ তৈরি, সেভ করতে চাপুন ('+mb+' MB)'); else { foot('⬇️ আবার সেভ ('+mb+' MB)'); save(zipped,'photos-'+IT.length+'.zip') } }) }
    function ch(){ zipped=null; store('pm_resize',O); IT.forEach(thumb); foot() }
    function init(){ root.innerHTML='<div class="lb" id="rzO"></div><label class="copy wide lbfile">📷 ছবি বাছুন (একসাথে অনেকগুলো)<input type="file" accept="image/*" multiple id="rzF"></label><p class="note" id="rzHint" hidden>মুখ বা লেখা কেটে গেলে ছবির ওপর আঙুল টেনে ঠিক জায়গা বাছুন।</p><div class="rzg" id="rzL" style="margin-top:12px"></div><div class="lb"><button class="copy wide" type="button" id="rzZip" disabled style="margin-top:0"></button><button class="ghost wide" type="button" id="rzClr" hidden>সব ছবি সরান</button><p class="note">ছবি কোথাও আপলোড হয় না। সেভ করা ছবি থেকে লোকেশনের তথ্যও মুছে যায়।</p></div>'; opts(); foot();
      root.addEventListener('change',function(e){ if(e.target.id==='rzF'&&e.target.files.length){ zipped=null; var f=Array.prototype.slice.call(e.target.files); e.target.value=''; add(f) }
        if(e.target.id==='rzW'||e.target.id==='rzH'){ var v=Math.max(16,Math.min(4000,Math.round(+e.target.value)||1080)); e.target.value=v; O[e.target.id==='rzW'?'w':'h']=v; ch() } });
      root.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b||busy) return; var d=b.dataset;
        if(d.size){O.size=d.size;opts();ch()} else if(d.mode){O.mode=d.mode;opts();ch()} else if(d.q){O.q=d.q;opts();ch()}
        else if(b.id==='rzZip') all(); else if(b.id==='rzClr'){ run++; IT=[]; zipped=null; list() }
        else if(d.x){ IT=IT.filter(function(x){return x.id!=d.x}); zipped=null; list() }
        else if(d.one){ var it=IT.filter(function(x){return x.id==d.one})[0]; b.disabled=true; make(it).then(function(x){ save(x,fname(it)) },function(){ toast('সেভ হলো না, আবার চাপুন') }).then(function(){b.disabled=false}) } });
      var g=null, L=$('rzL');
      L.addEventListener('pointerdown',function(e){ if(!e.target.dataset.i||busy||O.mode!=='crop'||O.size==='same') return; var it=IT.filter(function(x){return x.id==e.target.dataset.i})[0], r=e.target.getBoundingClientRect(), d=dim(it), a=Math.max(d[0]/it.w,d[1]/it.h), k=r.width/d[0]; g={it:it,x:e.clientX,y:e.clientY,fx:it.fx,fy:it.fy,w:(it.w*a-d[0])*k,h:(it.h*a-d[1])*k}; e.target.style.touchAction=g.h>4?'none':'pan-y'; try{e.target.setPointerCapture(e.pointerId)}catch(x){} });
      L.addEventListener('pointermove',function(e){ if(!g) return; if(g.w>1) g.it.fx=Math.max(0,Math.min(1,g.fx-(e.clientX-g.x)/g.w)); if(g.h>1) g.it.fy=Math.max(0,Math.min(1,g.fy-(e.clientY-g.y)/g.h)); zipped=null; thumb(g.it) });
      ['pointerup','pointercancel'].forEach(function(t){ L.addEventListener(t,function(){ if(g){ g=null; foot() } }) }) }
    return {open:function(){ if(!ready){ ready=true; init() } }} })();

  // ================= #srt =================
  RT.vSrt=(function(){
    var root=$('srtBox'), SK='pm_srt', Q=[], hist=[], sel=-1, shown=100, ready=false, name='subtitle', tag='bn_IN', V=null, vurl='', now=-1;
    var TIME='(?:(\\d{1,3}):)?(\\d{1,2}):(\\d{1,2})(?:[,.](\\d{1,3}))?', LINE=new RegExp('^\\s*'+TIME+'\\s*-+>\\s*'+TIME);
    function ms(a,i){ return ((+a[i]||0)*3600+(+a[i+1])*60+(+a[i+2]))*1000+(a[i+3]?+(a[i+3]+'00').slice(0,3):0) }
    function pad(n,l){return ('000'+n).slice(-l)}
    function fmt(t,sep){ t=Math.max(0,Math.round(t)); return pad(Math.floor(t/3600000),2)+':'+pad(Math.floor(t/60000)%60,2)+':'+pad(Math.floor(t/1000)%60,2)+sep+pad(t%1000,3) }
    function short(t){ var s=fmt(t,'.'); return s.slice(0,3)==='00:'?s.slice(3,-1):s.slice(0,-1) }
    function parseT(s){ var m=new RegExp('^'+TIME+'$').exec(en(s).trim()); return m?ms(m,1):null }
    function parse(txt){ var L=txt.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').split('\n'), at=[], out=[], vtt=/^\s*WEBVTT/.test(txt);
      L.forEach(function(l,i){ var m=LINE.exec(en(l)); if(m) at.push([i,ms(m,1),ms(m,5)]) });
      at.forEach(function(a,k){ var end=k+1<at.length?at[k+1][0]:L.length, b=L.slice(a[0]+1,end);
        if(k+1<at.length&&b.length&&/^\s*[\d০-৯]+\s*$/.test(b[b.length-1])&&(b.length<2||!b[b.length-2].trim()||vtt)) b.pop();
        if(vtt){ var z=b.findIndex(function(x){return !x.trim()}); if(z>-1) b=b.slice(0,z) }
        out.push({s:a[1],e:a[2],t:b.map(function(x){return x.trim()}).filter(Boolean).join('\n')}) });
      return out }
    // a plain script has no times: guess them from length so the user only has to adjust
    function guess(txt){ var t=0, out=[]; txt.replace(/\r/g,'').split('\n').forEach(function(p){ (p.match(/[^।?!]+[।?!]*/g)||[]).forEach(function(s){ s=s.replace(/\s+/g,' ').trim(); if(!s) return;
        var w=s.split(' '), c=''; function push(){ if(!c) return; var d=Math.max(1000,c.length*75); out.push({s:t,e:t+d-60,t:c}); t+=d; c='' } w.forEach(function(x){ if(c&&(c+' '+x).length>55) push(); c=c?c+' '+x:x }); push() }) }); return out }
    function keep(){ hist.push(JSON.stringify(Q)); if(hist.length>40) hist.shift() }
    function persist(){ store(SK,{name:name,q:Q,tag:tag}) }
    function prob(i){ var c=Q[i], n=Q[i+1], d=c.e-c.s; if(!c.t.trim()) return 'লেখা ফাঁকা'; if(d<=0) return 'শেষ সময় ভুল'; if(n&&n.s<c.s) return 'ক্রম উল্টো'; if(n&&c.e>n.s) return 'পরেরটার সাথে মিশেছে'; if(d<600) return 'খুব কম সময়'; if(c.t.length/(d/1000)>22) return 'পড়ার সময় কম'; if(d>9000) return 'অনেকক্ষণ থাকে'; return '' }
    function row(i){ var c=Q[i], p=prob(i);
      if(i===sel) return '<div class="lb sed" id="sE"><div class="two" style="margin-top:0"><label class="f" style="margin:0">শুরু<input type="text" id="sS" inputmode="decimal" value="'+fmt(c.s,'.')+'"></label><label class="f" style="margin:0">শেষ<input type="text" id="sEn" inputmode="decimal" value="'+fmt(c.e,'.')+'"></label></div>'+
        (V?'<div class="two"><button class="ghost" type="button" data-a="ns">এখন শুরু</button><button class="ghost" type="button" data-a="ne">এখন শেষ</button></div>':'')+'<label class="f">লেখা<textarea id="sT" rows="2">'+esc(c.t)+'</textarea></label><p class="note bad" id="sP">'+esc(p)+'</p>'+
        '<div class="three"><button class="ghost" type="button" data-a="split">দুই ভাগ</button><button class="ghost" type="button" data-a="join"'+(i+1<Q.length?'':' disabled')+'>পরেরটা জোড়া</button><button class="ghost" type="button" data-a="del">মুছুন</button></div><div class="two"><button class="ghost" type="button" data-a="ins">নিচে নতুন লাইন</button><button class="copy" type="button" data-a="ok">✓ ঠিক আছে</button></div></div>';
      return '<button type="button" class="src'+(i===now?' now':'')+'" data-i="'+i+'"><small>'+bn(i+1)+' · '+short(c.s)+' → '+short(c.e)+'</small><small class="bad">'+p+'</small><span>'+esc(c.t)+'</span></button>' }
    function list(){ var h=''; if(sel>=shown) shown=sel+50; for(var i=0;i<Math.min(shown,Q.length);i++) h+=row(i); if(Q.length>shown) h+='<button class="ghost wide" type="button" data-a="more">আরও দেখান ('+bn(Q.length-shown)+'টা বাকি)</button>'; $('sL').innerHTML=h; sum() }
    function sum(){ var b=0; for(var i=0;i<Q.length;i++) if(prob(i)) b++; $('sSum').innerHTML=bn(Q.length)+'টা লাইন। '+(b?'<span class="bad">'+bn(b)+'টায় সমস্যা।</span>':'কোনো সমস্যা নেই ✓'); $('sFix').disabled=!b; $('sUndo').disabled=!hist.length }
    function act(fn){ keep(); fn(); persist(); list() }
    function fix(){ Q=Q.filter(function(c){return c.t.trim()}); Q.sort(function(a,b){return a.s-b.s});
      Q.forEach(function(c,i){ var n=Q[i+1], room=n?n.s:Infinity, need=Math.max(1000,c.t.length/18*1000); if(c.e<=c.s||c.e-c.s<need) c.e=Math.max(c.e,c.s+need); if(c.e-c.s>9000) c.e=c.s+Math.min(9000,Math.max(7000,need)); if(c.e>room) c.e=Math.max(c.s+1,room-20) }) }
    function start(q,nm,tg){ if(!q.length){ toast('এখানে কোনো সাবটাইটেল পাওয়া গেল না'); return } Q=q; name=nm||'subtitle'; tag=tg||'bn_IN'; hist=[]; sel=-1; shown=100; persist(); edit() }
    function decode(buf){ var u=new Uint8Array(buf); return new TextDecoder(u[0]===255&&u[1]===254?'utf-16le':u[0]===254&&u[1]===255?'utf-16be':'utf-8').decode(buf) }
    function out(vtt){ var T=Q.filter(function(c){return c.t.trim()&&c.e>c.s}).sort(function(a,b){return a.s-b.s}); return (vtt?'WEBVTT\n\n':'')+T.map(function(c,i){ return (vtt?'':(i+1)+'\n')+fmt(c.s,vtt?'.':',')+' --> '+fmt(c.e,vtt?'.':',')+'\n'+c.t.trim().replace(/\n{2,}/g,'\n')+'\n' }).join('\n') }
    function home(){ dropV(); root.innerHTML='<div id="sAu"></div><div class="lb"><h2>📝 SRT আগে থেকেই আছে?</h2><label class="copy wide lbfile" style="margin-top:0">📂 SRT বা VTT ফাইল দিন<input type="file" id="sF" accept=".srt,.vtt,.txt,text/plain,text/vtt,application/x-subrip"></label><label class="f">অথবা এখানে পেস্ট করুন<textarea id="sP0" rows="7" placeholder="সাবটাইটেল পেস্ট করুন। শুধু স্ক্রিপ্ট দিলেও হবে, তখন সময় আন্দাজে বসবে।"></textarea></label><button class="copy alt wide" type="button" data-a="paste">শুরু করুন</button>'+(Q.length?'<button class="ghost wide" type="button" data-a="back">আগের কাজে ফিরুন ('+bn(Q.length)+'টা লাইন)</button>':'')+'<p class="note">CapCut বা অন্য অ্যাপ থেকে SRT ফাইল নামিয়ে এখানে বাংলা বানান আর সময় ঠিক করুন। এই SRT ফাইল কোথাও আপলোড হয় না।</p></div>'; au() }
    // ---- speech to subtitles ----
    var OK='pm_srt_ai', opt=Object.assign({lang:'bn-BD',size:'42',vocab:''},read(OK)), job=null, run=null, step='';
    var AERR={nokey:'এটা key মনে হচ্ছে না। পুরোটা কপি করে আবার পেস্ট করুন।',key:'key-টা কাজ করছে না। নতুন key বানিয়ে বসান।',store:'এই ব্রাউজারে key সেভ হচ্ছে না। Chrome বা Safari-তে খুলুন।',limit:'আজকের বা এই মিনিটের ফ্রি সীমা শেষ। একটু পরে আবার চাপুন, যতটুকু হয়েছে সেখান থেকে চলবে।',place:'আপনার এলাকা থেকে Google এই ফ্রি সুবিধা দিচ্ছে না। VPN চালু থাকলে বন্ধ করে দেখুন।',busy:'Google-এর সার্ভার এখন ব্যস্ত। একটু পরে আবার চাপুন।',bad:'Google এই অডিও নিতে পারেনি। অন্য ফাইল দিয়ে দেখুন।',block:'Google এই অডিওর লেখা দিতে চায়নি।',net:'ইন্টারনেট কেটে গেছে। নেট দেখে আবার চাপুন, যতটুকু হয়েছে সেখান থেকে চলবে।',
      big:'ফাইলটা ৩০০ MB-র বেশি। শুধু অডিওটা MP3 করে দিন।',long:'ফাইলটা ১ ঘণ্টার বেশি লম্বা। ভাগ করে দিন।',open:'এই ফাইল থেকে শব্দ বের করা গেল না। MP3 বা M4A করে দিন।',none:'এই ফাইলে কোনো কথা শোনা যায়নি।'};
    function au(err){ var b=$('sAu'); if(!b) return; var A=window.__ASR; if(!A){ b.innerHTML=''; return }
      var h='<div class="lb"><h2>🎙️ অডিও বা ভিডিও থেকে SRT বানান</h2>';
      if(run) h+='<p style="margin:0 0 8px" id="sSt" role="status">'+step+'</p><p class="note">শেষ হওয়া পর্যন্ত অ্যাপ খোলা রাখুন।</p><button class="ghost wide" type="button" data-a="astop">থামান</button>';
      else if(!A.hasKey()) h+='<p style="margin:0">ফ্রি। শুরুতে একবার Google-এর ফ্রি key বসাতে হয়, কার্ড লাগে না।</p><a class="copy wide" style="display:flex;text-decoration:none;box-sizing:border-box" href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">🔑 ফ্রি key নিতে Google খুলুন</a><p class="note">Gmail দিয়ে ঢুকে <b>Create API key</b> চাপুন, key কপি করে এখানে পেস্ট করুন। কাউকে এই key দেবেন না।</p><label class="f">key এখানে পেস্ট করুন<input type="text" id="sK" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="কপি করা key"></label><button class="copy alt wide" type="button" data-a="akey">✓ key বসান</button>';
      else h+=(job?'<p style="margin:0 0 8px;overflow-wrap:anywhere">📄 '+esc(job.file.name)+'</p><button class="copy wide" type="button" data-a="ago" style="margin-top:0">✨ SRT বানান</button>':'')+
        '<label class="'+(job?'ghost':'copy')+' wide lbfile"'+(job?'':' style="margin-top:0"')+'>'+(job?'অন্য ফাইল দিন':'🎙️ অডিও বা ভিডিও দিন')+'<input type="file" id="sAf" accept="audio/*,video/*,.mp3,.m4a,.wav,.ogg,.opus,.mp4,.mov,.webm"></label>'+
        '<p class="note">কোন ভাষায় কথা?</p>'+chips('al',[['bn-BD','বাংলা'],['en-US','English'],['hi-IN','हिन्दी'],['','মেশানো / নিজে বুঝুক']],opt.lang)+'<p class="note">প্রতি লাইন কত বড়?</p>'+chips('az',[['22','ছোট (রিল)'],['42','মাঝারি'],['70','বড়']],opt.size)+
        '<label class="f">নাম বা কঠিন শব্দ (না দিলেও চলে)<input type="text" id="sVo" maxlength="600" placeholder="যেমন: মারুফ, CapCut, রিচ" value="'+esc(opt.vocab)+'"></label>';
      h+='<p class="note bad" id="sAe" role="alert">'+(err?AERR[err]||AERR.busy:'')+'</p>'+(A.hasKey()&&!run?'<p class="note">একবারে ১ ঘণ্টা পর্যন্ত। ভিডিও দিলে শুধু শব্দটুকু Google-এ যায়। ফ্রি ব্যবহারে Google সেটা দেখতে ও কাজে লাগাতে পারে, তাই গোপন কথার অডিও দেবেন না।</p>':'')+(err==='key'&&A.hasKey()?'<button class="ghost wide" type="button" data-a="anew">নতুন key বসান</button>':'');
      b.innerHTML=h+'</div>' }
    function say(t){ step=t; var e=$('sSt'); if(e) e.textContent=t }
    function make(){ var A=window.__ASR, me=new AbortController(), J=job, lock=null, tg={'en-US':'en_US','hi-IN':'hi_IN'}[opt.lang], size=+opt.size||42; run=me; step='⏳ ফাইল থেকে শব্দ বের করছি…'; au();
      try{ if(navigator.wakeLock) navigator.wakeLock.request('screen').then(function(l){ if(run===me) lock=l; else l.release() }).catch(function(){}) }catch(e){}
      A.run(J,{lang:opt.lang,vocab:opt.vocab.split(/[,،\n]/).map(function(x){return x.trim()}).filter(Boolean).slice(0,100)},me.signal,function(i,n){ say(i>=n?'✓ হয়ে গেছে':'✍️ শুনে লিখছি… '+(n>1?bn(n)+' ভাগের '+bn(i+1)+' নম্বর':'একটু সময় লাগবে')) }).then(function(ws){ run=null; job=null;
          start(A.lines(ws,size),J.file.name.replace(/\.[^.]+$/,''),tg); useV(J.file); toast(ws.guess?'SRT হয়েছে, তবে সময় আন্দাজে বসেছে। মিলিয়ে নিন':'SRT রেডি ✓ বানান একবার দেখে নিন') },
        function(e){ run=null; if(!e||!e.why) console.error(e); var w=e&&e.why||'busy'; au(w==='stop'?'':w) }).then(function(){ if(lock) lock.release().catch(function(){}) }) }
    function useV(f){ dropV(); vurl=URL.createObjectURL(f); $('sV').innerHTML='<div class="svw"><video playsinline controls></video><p id="sCap"></p></div>'; V=$('sV').querySelector('video'); V.src=vurl; V.addEventListener('timeupdate',tick); V.addEventListener('error',function(){ if(V) toast('এই ভিডিও ফোনের ব্রাউজারে চলে না, MP4 দিন') }); list(); window.scrollTo(0,0) }
    function dropV(){ if(V){ V.pause(); V.removeAttribute('src'); V=null } if(vurl){ URL.revokeObjectURL(vurl); vurl='' } now=-1 }
    function edit(){ root.innerHTML='<div id="sV"></div>'+(window.__ASR?'<button class="ghost wide" type="button" data-a="home">🎙️ নতুন অডিও বা ভিডিও থেকে SRT বানান</button>':'')+'<div class="lb"><p style="margin:0 0 4px" id="sSum"></p><div class="two"><button class="copy" type="button" data-a="fix" id="sFix">🛠️ নিজে ঠিক করো</button><button class="ghost" type="button" data-a="undo" id="sUndo">↩ আগের অবস্থা</button></div><label class="ghost wide lbfile">🎬 ভিডিও দিয়ে মিলিয়ে দেখুন<input type="file" id="sVf" accept="video/*,audio/*"></label></div>'+
        '<details class="lb"><summary>⏱️ সব লাইনের সময় একসাথে সরান</summary><label class="f">কত সেকেন্ড<input type="number" id="sSh" step="0.1" inputmode="decimal" value="0.5"></label><div class="two"><button class="ghost" type="button" data-a="early">← আগে আনুন</button><button class="ghost" type="button" data-a="late">পরে নিন →</button></div><p class="note">শুরুতে মেলে কিন্তু শেষে মেলে না? শেষ লাইনটা আসলে কখন শুরু হয় লিখুন, মাঝের সব সেই মাপে ঠিক হবে।</p><label class="f">শেষ লাইনের ঠিক সময়<input type="text" id="sLast" placeholder="যেমন 02:35.5"></label><button class="ghost wide" type="button" data-a="stretch">শেষ পর্যন্ত মিলিয়ে দিন</button></details>'+
        '<details class="lb"><summary>🔁 একটা শব্দ সব জায়গায় বদলান</summary><label class="f">যা আছে<input type="text" id="sA"></label><label class="f">যা হবে<input type="text" id="sB"></label><button class="ghost wide" type="button" data-a="rep">সব জায়গায় বদলান</button></details>'+
        '<div id="sL"></div><div class="lb"><button class="copy wide" type="button" data-a="srt" style="margin-top:0">⬇️ SRT সেভ করুন</button><div class="two"><button class="ghost" type="button" data-a="vtt">VTT সেভ</button><button class="ghost" type="button" data-a="copy">SRT কপি</button></div><button class="ghost wide" type="button" data-a="text">📄 সময় ছাড়া শুধু লেখা কপি</button><a class="ghost wide" style="display:flex;align-items:center;justify-content:center;box-sizing:border-box" href="#yt">▶️ ইউটিউব টাইটেল ও চ্যাপ্টার বানান</a><button class="ghost wide" type="button" data-a="home">অন্য ফাইল খুলুন</button><p class="note">ফাইলের নামের শেষে bn_IN থাকে, যাতে ফেসবুক ভাষাটা বাংলা বোঝে। ইংরেজি হলে en_US, হিন্দি হলে hi_IN।</p></div>'; list() }
    function tick(){ if(!V) return; var t=V.currentTime*1000, k=-1; for(var i=0;i<Q.length;i++) if(t>=Q[i].s&&t<Q[i].e){k=i;break} var p=$('sCap'); if(p) p.textContent=k>-1?Q[k].t:''; if(k===now) return;
      var a=root.querySelector('.src.now'); if(a) a.classList.remove('now'); now=k; var b=root.querySelector('.src[data-i="'+k+'"]'); if(b) b.classList.add('now') }
    function openRow(i){ sel=i; if(V) V.currentTime=Q[i].s/1000+.01; list(); var e=$('sE'); if(e){ var r=e.getBoundingClientRect(); if(r.top<0||r.bottom>innerHeight-90) e.scrollIntoView({block:'center'}) } }
    function init(){ var s=read(SK); if(s&&Array.isArray(s.q)&&s.q.length&&s.q.every(function(c){return c&&isFinite(c.s)&&isFinite(c.e)&&typeof c.t==='string'})){ Q=s.q; name=s.name||name; tag=/^(en_US|hi_IN)$/.test(s.tag)?s.tag:'bn_IN'; edit() } else home();
      root.addEventListener('change',function(e){ var t=e.target, f=t.files&&t.files[0];
        if(t.id==='sF'&&f){ if(run){ toast('আগে SRT বানানো শেষ হোক বা থামান'); return } if(f.size>5e6){ toast('ফাইলটা বেশি বড়, সাবটাইটেল ফাইল দিন'); return } f.arrayBuffer().then(function(b){ var x=decode(b), q=parse(x); start(q.length?q:guess(x),f.name.replace(/\.[^.]+$/,'')) },function(){ toast('ফাইল খোলা গেল না') }) }
        else if(t.id==='sVf'&&f){ useV(f); t.value='' }
        else if(t.id==='sAf'&&f){ job={file:f}; au() }
        else if(t.id==='sVo'){ opt.vocab=t.value.trim(); store(OK,opt); if(job&&job.done) job.done=[] }
        else if(t.id==='sS'||t.id==='sEn'){ var v=parseT(t.value), k=t.id==='sS'?'s':'e'; if(v===null){ t.value=fmt(Q[sel][k],'.'); toast('সময় এভাবে লিখুন: 00:12.5'); return } if(v===Q[sel][k]) return; keep(); Q[sel][k]=v; persist(); t.value=fmt(v,'.'); $('sP').textContent=prob(sel); sum() } });
      root.addEventListener('focusin',function(e){ if(e.target.id==='sT') e.target._h=JSON.stringify(Q) });
      root.addEventListener('input',function(e){ var t=e.target; if(t.id==='sT'&&Q[sel]){ if(t._h){ hist.push(t._h); t._h='' } Q[sel].t=t.value; persist(); $('sP').textContent=prob(sel); sum() } });
      root.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return;
        if(b.dataset.al!==undefined||b.dataset.az){ if(b.dataset.az) opt.size=b.dataset.az; else { opt.lang=b.dataset.al; if(job&&job.done) job.done=[] } store(OK,opt); au(); return }
        if(b.dataset.i){ openRow(+b.dataset.i); return } var c=Q[sel];
        switch(b.dataset.a){
          case 'paste': if(run){ toast('আগে SRT বানানো শেষ হোক বা থামান'); return } var x=$('sP0').value; if(!x.trim()){ toast('আগে সাবটাইটেল পেস্ট করুন'); return } var q=parse(x), g=!q.length; start(g?guess(x):q); if(g) toast('সময় আন্দাজে বসেছে, মিলিয়ে নিন'); break;
          case 'akey': var ke=$('sAe'); b.disabled=true; ke.textContent=''; window.__ASR.checkKey($('sK').value).then(function(){ au(); toast('key বসেছে ✓') },function(z){ b.disabled=false; if($('sAe')) $('sAe').textContent=AERR[z.why]||AERR.busy }); break;
          case 'anew': try{localStorage.removeItem('pm_ai_key')}catch(z){} au(); break;
          case 'ago': make(); break; case 'astop': if(run) run.abort(); break;
          case 'text': copyT(Q.map(function(z){return z.t.trim()}).filter(Boolean).join(' ')).then(function(){ toast('লেখা কপি হয়েছে ✓') },function(){ toast('কপি হলো না') }); break;
          case 'back': if(run){ toast('আগে SRT বানানো শেষ হোক বা থামান'); return } edit(); break; case 'home': home(); break; case 'more': shown+=200; list(); break; case 'ok': sel=-1; list(); break;
          case 'fix': sel=-1; act(fix); toast('ঠিক করা হয়েছে'); break;
          case 'undo': if(hist.length){ Q=JSON.parse(hist.pop()); sel=-1; persist(); list() } break;
          case 'early': case 'late': var s=Math.abs(+$('sSh').value||0)*1000; if(!s) return; if(b.dataset.a==='early') s=-Math.min(s,Math.max(0,Math.min.apply(null,Q.map(function(z){return z.s})))); act(function(){ Q.forEach(function(z){ z.s+=s; z.e+=s }) }); toast('সব লাইন সরানো হয়েছে'); break;
          case 'stretch': var t=parseT($('sLast').value), a=Q[0].s, z=Q[Q.length-1].s; if(t===null||t<=a||z<=a){ toast('সময় এভাবে লিখুন: 02:35.5'); return } var r=(t-a)/(z-a); act(function(){ Q.forEach(function(y){ y.s=Math.round(a+(y.s-a)*r); y.e=Math.round(a+(y.e-a)*r) }) }); toast('মিলিয়ে দেওয়া হয়েছে'); break;
          case 'rep': var A=$('sA').value, B=$('sB').value, n=0; if(!A) return; Q.forEach(function(y){ n+=y.t.split(A).length-1 }); if(!n){ toast('শব্দটা পাওয়া যায়নি'); return } act(function(){ Q.forEach(function(y){ y.t=y.t.split(A).join(B) }) }); toast(bn(n)+' জায়গায় বদলেছে'); break;
          case 'ns': act(function(){ c.s=Math.round(V.currentTime*1000) }); break; case 'ne': act(function(){ c.e=Math.round(V.currentTime*1000) }); break;
          case 'del': act(function(){ Q.splice(sel,1); sel=-1 }); break;
          case 'ins': act(function(){ var nx=Q[sel+1], s1=c.e+20; Q.splice(sel+1,0,{s:s1,e:nx&&nx.s>s1?Math.min(nx.s-20,s1+2000):s1+2000,t:''}); sel++ }); break;
          case 'join': act(function(){ var d=Q.splice(sel+1,1)[0]; c.t=(c.t+' '+d.t).trim(); c.e=Math.max(c.e,d.e) }); break;
          case 'split': var w=c.t.trim().split(/\s+/); if(w.length<2){ toast('ভাগ করতে অন্তত দুইটা শব্দ লাগবে'); return } var h=Math.ceil(w.length/2), one=w.slice(0,h).join(' '), two=w.slice(h).join(' '), mid=Math.round(c.s+(c.e-c.s)*one.length/(one.length+two.length)); act(function(){ Q.splice(sel+1,0,{s:mid,e:c.e,t:two}); c.t=one; c.e=mid }); break;
          case 'srt': case 'vtt': var vt=b.dataset.a==='vtt'; save(new Blob([out(vt)],{type:vt?'text/vtt':'application/x-subrip'}),name.replace(/\.(bn_IN|en_US|hi_IN)$/,'').replace(/[\\\/:*?"<>|]/g,'_')+(vt?'.vtt':'.'+tag+'.srt')); break;
          case 'copy': copyT(out(false)).then(function(){ toast('কপি হয়েছে ✓') },function(){ toast('কপি হলো না, SRT সেভ করুন') }); break } }) }
    window.__SRT={parse:parse,decode:decode,ERR:AERR}; // shared with yt.js
    return {open:function(){ if(!ready){ ready=true; init() } },close:function(){ if(V) V.pause() }} })();

  // ================= #n8n =================
  RT.vN8n=(function(){
    var root=$('n8nBox'), D=null, busy=false, cat='all', VK='pm_n8n', VAL=read(VK)||{};
    var F={'আপনার_CHAT_ID':['টেলিগ্রাম Chat ID','যেমন 123456789',/^-?\d+$/],'আপনার_PAGE_ID':['ফেসবুক Page ID','শুধু সংখ্যা',/^\d+$/],'আপনার_শিটের_লিংক':['গুগল শিটের লিংক','https://docs.google.com/spreadsheets/…',/^https:\/\/docs\.google\.com\//],'আপনার_CHANNEL_ID':['ইউটিউব Channel ID','UC দিয়ে শুরু',/^UC[\w-]+$/],'আপনার_ফোল্ডারের_লিংক':['ড্রাইভ ফোল্ডারের লিংক','https://drive.google.com/drive/folders/…',/^https:\/\/drive\.google\.com\//],'@আপনার_চ্যানেল':['টেলিগ্রাম চ্যানেল','যেমন @amarchannel',/^(@\w+|-\d+)$/],'https://আপনার-সাইট.com/feed':['সাইটের RSS লিংক','https://…/feed',/^https?:\/\/\S+$/]};
    function keys(t){ var j=JSON.stringify(t.wf.nodes.filter(function(n){return !/stickyNote$/.test(n.type)})); return Object.keys(F).filter(function(k){return j.indexOf(k)>-1}) }
    function build(t){ var ks=keys(t), wf=JSON.parse(JSON.stringify(t.wf)); function sub(v){ if(typeof v==='string'){ ks.forEach(function(k){ var x=(VAL[k]||'').trim(); if(x&&F[k][2].test(x)) v=v.split(k).join(x) }); return v } if(v&&typeof v==='object') for(var i in v) v[i]=sub(v[i]); return v }
      wf.nodes.forEach(function(n){ if(!/stickyNote$/.test(n.type)) sub(n.parameters) }); return JSON.stringify(wf,null,2) }
    function li(a){return a.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')}
    function draw(){ root.innerHTML='<details class="lb"><summary><b>প্রথমবার? n8n-এ ফাইল বসানোর নিয়ম</b></summary><div class="nwb" style="padding:0"><ol>'+li(['n8n খুলুন: n8n.io-তে অ্যাকাউন্ট, অথবা নিজের কম্পিউটারে চালানো n8n','নিচ থেকে একটা ফাইল নামান, অথবা "কোড কপি" চাপুন','n8n-এ নতুন workflow খুলে ওপরের ⋯ মেনু থেকে Import from File দিন। কপি করলে খালি জায়গায় Ctrl+V চাপুন','লাল চিহ্ন থাকা node খুলে নিজের Credential দিন','Execute workflow চেপে দেখুন, ঠিক হলে চালু করুন (Publish বা Active)'])+'</ol><p class="note">পাসওয়ার্ড, টোকেন বা API key এখানে লিখবেন না, শুধু n8n-এর Credential-এ দেবেন।</p></div></details>'+
        chips('cat',[['all','সব']].concat(D.cats.map(function(c){return [c[0],c[1]+' '+c[2]]})),cat)+'<div>'+D.items.map(function(t){ return '<details class="nwf"'+(cat!=='all'&&t.cat!==cat?' hidden':'')+'><summary><i>'+t.i+'</i><b>'+esc(t.n)+'</b><span>'+esc(t.d)+'</span></summary><div class="nwb lb" style="border:0;margin:0;padding-top:0"><h3>যা লাগবে</h3><ul>'+li(t.need)+'</ul><h3>নিজের তথ্য (চাইলে এখানেই বসিয়ে নিন)</h3>'+keys(t).map(function(k){return '<label class="f">'+F[k][0]+'<input type="text" data-k="'+esc(k)+'" placeholder="'+esc(F[k][1])+'" value="'+esc(VAL[k]||'')+'" autocapitalize="off" autocomplete="off" spellcheck="false"></label>'}).join('')+
        '<div class="two"><button class="copy" type="button" data-dl="'+t.id+'">⬇️ ফাইল নামান</button><button class="ghost" type="button" data-cp="'+t.id+'">কোড কপি</button></div><h3>ধাপে ধাপে</h3><ol>'+li(t.s)+'</ol>'+(t.w?'<p class="note"><b>খেয়াল রাখুন:</b> '+esc(t.w)+'</p>':'')+'</div></details>' }).join('')+'</div>' }
    function load(){ if(D||busy) return; busy=true; root.innerHTML='<div class="empty">⏳ আনা হচ্ছে…</div>'; fetch('n8n.json',{cache:'no-cache'}).then(function(r){ if(!r.ok) throw 0; return r.json() }).then(function(d){ D=d; draw() }).catch(function(){ root.innerHTML='<div class="empty">ইন্টারনেট পাওয়া যায়নি। নেট চালু করে আবার খুলুন।</div>' }).then(function(){busy=false}) }
    function bad(t){ return keys(t).filter(function(k){ var x=(VAL[k]||'').trim(); return x&&!F[k][2].test(x) }) }
    root.addEventListener('change',function(e){ var k=e.target.dataset.k; if(!k) return; VAL[k]=e.target.value.trim(); store(VK,VAL); Array.prototype.forEach.call(root.querySelectorAll('[data-k]'),function(i){ if(i.dataset.k===k) i.value=VAL[k] }); if(VAL[k]&&!F[k][2].test(VAL[k])) toast(F[k][0]+' ঠিক হয়নি, আবার দেখুন') });
    root.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; if(b.dataset.cat){ cat=b.dataset.cat; draw(); return }
      var id=b.dataset.dl||b.dataset.cp, t=D&&D.items.filter(function(x){return x.id===id})[0]; if(!t) return; var w=bad(t); if(w.length){ toast(F[w[0]][0]+' ঠিক হয়নি, আবার দেখুন'); return }
      if(b.dataset.dl) save(new Blob([build(t)],{type:'application/json'}),'n8n-'+t.id+'.json'); else copyT(build(t)).then(function(){ toast('কপি হয়েছে, n8n-এ Ctrl+V চাপুন') },function(){ toast('কপি হলো না, ফাইল নামান') }) });
    return {open:load} })();

  var on=null;
  function route(){ var id=({'#thumb':'vThumb','#resize':'vResize','#srt':'vSrt','#n8n':'vN8n'})[location.hash]; if(on&&on!==id&&RT[on].close) RT[on].close(); on=id; if(id) RT[id].open() }
  window.addEventListener('hashchange',route); route();
})();
