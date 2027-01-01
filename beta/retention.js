// #retain: audience drop lab. The video plays next to its retention graph and every drop gets a likely reason.
// The graph comes from a screenshot (the line is traced), a CSV file, or a finger drawing.
// Picture and sound are measured inside the browser; nothing is uploaded.
(function(){
  'use strict';
  var root=document.getElementById('retainBox'); if(!root) return;
  var N=200, HK='pm_retain', min=Math.min, max=Math.max, abs=Math.abs, round=Math.round;
  function $(i){return document.getElementById(i)}
  function bn(n){return String(n).replace(/[0-9]/g,function(d){return '০১২৩৪৫৬৭৮৯'[d]})}
  function en(s){return String(s).replace(/[০-৯]/g,function(d){return '০১২৩৪৫৬৭৮৯'.indexOf(d)})}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function clamp(v,a,b){return max(a,min(b,v))}
  function median(a){ if(!a.length) return 0; a=a.slice().sort(function(x,y){return x-y}); return a[a.length>>1] }
  function clock(t){ t=max(0,round(t)); return bn((t/60|0)+':'+('0'+t%60).slice(-2)) }
  function mk(w,h){ var c=document.createElement('canvas'); c.width=max(1,round(w)); c.height=max(1,round(h)); return c }
  var tt; function toast(m){var t=$('toast');t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('show')},3200)}
  function hist(){ try{ var a=JSON.parse(localStorage.getItem(HK)); return Array.isArray(a)?a.filter(function(h){return h&&Array.isArray(h.p)&&h.p.length>1&&Array.isArray(h.r)}):[] }catch(e){ return [] } }
  function setHist(a){ try{ localStorage.setItem(HK,JSON.stringify(a)) }catch(e){} }

  // ================= state =================
  var ready=false, url='', file=null, V=null, name='', dur=0, demo=false, job=0;   // job: a new video cancels the old measuring
  var F=null;          // measured video: {v:[{t,d,l,c}], a:Float32Array dB per 0.1s | null, loud}
  var P=null, R=null;  // graph (N+1 points, percent) and result
  var S=null;          // screenshot being traced: {c,box,col,line}
  var stage='home', raf=0, saved=false;

  // ================= measuring the video =================
  function wait(el,ev,ms){ return new Promise(function(res,rej){ var t=setTimeout(function(){ off(); rej(new Error('timeout')) },ms);
      function ok(){ off(); res() } function bad(){ off(); rej(new Error('media')) } function off(){ clearTimeout(t); el.removeEventListener(ev,ok); el.removeEventListener('error',bad) }
      el.addEventListener(ev,ok); el.addEventListener('error',bad) }) }
  // recordings made by a browser often have no length written inside; jumping far ahead makes the browser find it
  function realDur(v){ if(isFinite(v.duration)&&v.duration>0) return Promise.resolve(v.duration);
    var p=wait(v,'durationchange',8000); v.currentTime=1e7; return p.then(function(){ var d=v.duration; v.currentTime=0; if(!isFinite(d)||d<=0) throw new Error('dur'); return d }) }
  function measure(my){
    var out={v:[],a:null,loud:-20,eyes:false}, v=document.createElement('video'); v.muted=true; v.playsInline=true; v.preload='auto'; v.setAttribute('playsinline','');
    v.style.cssText='position:fixed;width:2px;height:2px;opacity:0;pointer-events:none;left:0;top:0'; document.body.appendChild(v);
    var n=round(clamp(dur*2,40,240)), sm=mk(48,27), sx=sm.getContext('2d',{willReadFrequently:true}), prev=null, miss=0;
    function shot(i){ if(my!==job) throw new Error('old'); if(i>=n) return;
      var t=(i+.5)/n*dur, p=wait(v,'seeked',5000); v.currentTime=t;
      return p.then(function(){ var w=v.videoWidth, h=v.videoHeight, k=150/max(w,h), c=mk(w*k,h*k); c.getContext('2d').drawImage(v,0,0,c.width,c.height); sx.drawImage(c,0,0,48,27);
          var d=sx.getImageData(0,0,48,27).data, g=new Float32Array(48*27), l=0, df=0; for(var q=0;q<g.length;q++){ g[q]=d[q*4]*.3+d[q*4+1]*.59+d[q*4+2]*.11; l+=g[q]; if(prev) df+=abs(g[q]-prev[q]) }
          out.v.push({t:t,d:prev?df/g.length:0,l:l/g.length,c:c}); prev=g },
        function(){ if(++miss>3) throw new Error('seek') }).then(function(){ prog(i/n*.8); return shot(i+1) }) }
    v.src=url;
    var eyes=wait(v,'loadeddata',15000).then(function(){ return shot(0) }).then(function(){ out.eyes=out.v.length>5 });
    return eyes.catch(function(e){ if(e.message==='old') throw e; out.v=[] })
      .then(function(){ v.removeAttribute('src'); v.load(); v.remove(); prog(.85); return ears() },function(e){ v.removeAttribute('src'); v.remove(); throw e })
      .then(function(a){ if(my!==job) throw new Error('old'); if(a){ out.a=a.db; out.loud=a.loud } return out });
  }
  function ears(){ var O=window.OfflineAudioContext||window.webkitOfflineAudioContext; if(!O||file.size>250e6) return Promise.resolve(null);
    return file.arrayBuffer().then(function(b){ var c; try{ c=new O(1,8000,8000) }catch(e){ if(dur>300) return null; c=new O(1,44100,44100) }
      return new Promise(function(res,rej){ var p=c.decodeAudioData(b,res,rej); if(p&&p.catch) p.catch(rej) }) }).then(function(b){ if(!b) return null;
        var x=b.getChannelData(0), st=round(b.sampleRate/10), db=new Float32Array(Math.ceil(x.length/st)), loud=[];
        for(var i=0;i<db.length;i++){ var s=0, e=min(x.length,(i+1)*st); for(var j=i*st;j<e;j++) s+=x[j]*x[j]; db[i]=10*Math.log10(s/max(1,e-i*st)+1e-10); if(db[i]>-55) loud.push(db[i]) }
        return loud.length>5?{db:db,loud:median(loud)}:null }).catch(function(){ return null }) }
  function prog(k){ var b=$('rtPg'); if(b) b.style.width=round(k*100)+'%' }

  // ================= reading the graph =================
  function resample(xy){ // [[x 0..1, percent]] -> N+1 points
    xy.sort(function(a,b){return a[0]-b[0]}); var out=[], j=0;
    for(var i=0;i<=N;i++){ var x=i/N; while(j<xy.length-2&&xy[j+1][0]<x) j++; var a=xy[j], b=xy[min(j+1,xy.length-1)], k=b[0]>a[0]?clamp((x-a[0])/(b[0]-a[0]),0,1):0; out.push(clamp(a[1]+(b[1]-a[1])*k,0,400)) }
    return out }
  // the line's colour: the hue that is present in the most columns of the box
  function guessCol(d,w,b){ var seen={}, best=null;
    for(var x=b[0];x<b[2];x++) for(var y=b[1];y<b[3];y++){ var i=(y*w+x)*4, r=d[i], g=d[i+1], u=d[i+2], hi=max(r,g,u), lo=min(r,g,u), s=hi-lo; if(s<70||s/hi<.35) continue;
      var h=hi===r?((g-u)/s+6)%6:hi===g?(u-r)/s+2:(r-g)/s+4, k=round(h*3)%18, o=seen[k]||(seen[k]={cols:{},n:0,px:[]}); if(!o.cols[x]){ o.cols[x]=1; o.n++ } if(o.px.length<20000) o.px.push([s,r,g,u]) }
    for(var k in seen) if(!best||seen[k].n>best.n) best=seen[k];
    if(!best||best.n<(b[2]-b[0])*.4) return null;
    best.px.sort(function(p,q){return q[0]-p[0]}); var top=best.px.slice(0,max(1,best.px.length*.4|0)); return [1,2,3].map(function(z){ return median(top.map(function(p){return p[z]})) }) }
  function back(){ var w=S.c.width, h=S.c.height, a=[[],[],[]]; for(var i=0;i<1500;i++){ var x=(S.box[0]+(i*37%100)/100*(S.box[2]-S.box[0]))*w|0, y=(S.box[1]+(i*61%97)/97*(S.box[3]-S.box[1]))*h|0, k=(min(y,h-1)*w+min(x,w-1))*4; for(var z=0;z<3;z++) a[z].push(S.d[k+z]) } return a.map(median) }
  function trace(){ var c=S.c, w=c.width, h=c.height, d=S.d, b=[S.box[0]*w,S.box[1]*h,S.box[2]*w,S.box[3]*h].map(round); b[2]=max(b[2],b[0]+10); b[3]=max(b[3],b[1]+10); b[2]=min(b[2],w); b[3]=min(b[3],h);
    var col=S.pick||guessCol(d,w,b); S.line=null; S.col=col; if(!col) return;
    var pts=[], py=null, H=b[3]-b[1];
    for(var x=b[0];x<b[2];x++){ var runs=[], s=-1; for(var y=b[1];y<=b[3];y++){ var i=(y*w+x)*4, on=y<b[3]&&abs(d[i]-col[0])+abs(d[i+1]-col[1])+abs(d[i+2]-col[2])<90; if(on&&s<0) s=y; if(!on&&s>=0){ runs.push([s,y-1]); s=-1 } }
      if(!runs.length) continue;
      // follow the line: take the piece nearest to the last column; a very tall piece is a filled area, so its top edge is the line
      var r=runs[0]; if(py!==null) runs.forEach(function(q){ function far(z){ return py<z[0]?z[0]-py:py>z[1]?py-z[1]:0 } if(far(q)<far(r)) r=q });
      var yy=r[1]-r[0]>H*.3&&r[1]>b[3]-H*.1?r[0]:(r[0]+r[1])/2; py=yy; pts.push([x,yy]) }
    if(pts.length<(b[2]-b[0])*.5) return;
    S.line=pts; S.xy=pts.map(function(p){ return [(p[0]-b[0])/(b[2]-b[0]-1),S.lo+(b[3]-p[1])/H*(S.hi-S.lo)] }) }
  function parseCsv(txt){ function num(s){ s=en(s).trim().replace(/^"|"$/g,'').replace('%',''); var m=/^(?:(\d+):)?(\d+):(\d+(?:\.\d+)?)$/.exec(s); if(m) return (+m[1]||0)*3600+m[2]*60+ +m[3]; return s!==''&&isFinite(s)?+s:null }
    var rows=txt.replace(/^\uFEFF/,'').split(/\r?\n/).map(function(l){ return l.split(/[,;\t]/).map(num) }).filter(function(r){ return r.filter(function(v){return v!==null}).length>1 });
    if(rows.length<5) return null; var W=max.apply(null,rows.map(function(r){return r.length})), xs=-1, i;
    function colOk(c){ return rows.every(function(r){return r[c]!=null}) }
    for(i=0;i<W&&xs<0;i++) if(colOk(i)&&rows.every(function(r,k){return !k||r[i]>rows[k-1][i]})) xs=i;
    if(xs<0) return null; var ys=-1; for(i=0;i<W&&ys<0;i++) if(i!==xs&&colOk(i)) ys=i; if(ys<0) return null;
    var top=max.apply(null,rows.map(function(r){return r[ys]})), k=top<=3?100:1, a=rows[0][xs], z=rows[rows.length-1][xs]; if(top*k>400) return null;
    return resample(rows.map(function(r){ return [(r[xs]-a)/(z-a),r[ys]*k] })) }

  // ================= finding drops and their likely reasons =================
  var WHY={
    hook:['শুরুটা টানতে পারেনি','থাম্বনেইল আর টাইটেলে যা বলেছেন, প্রথম ২ সেকেন্ডেই সেই ফলটা দেখান। সালাম, পরিচয় বা লোগো পরে দিন।'],
    end:['শেষের দিকে এসে গেছে','শেষ কথা বা ধন্যবাদ শুরু হলেই মানুষ চলে যায়। "আজ এই পর্যন্ত" না বলে সেরা কথাটা শেষে রেখে হঠাৎ শেষ করুন।'],
    quiet:['আওয়াজ থেমে গেছে','চুপ অংশটা কেটে দুই কথা কাছাকাছি আনুন।'],
    low:['গলা হঠাৎ আস্তে','এই অংশের আওয়াজ বাকি ভিডিওর সমান করুন, না হলে আবার রেকর্ড করুন।'],
    still:['ছবি প্রায় নড়েনি','২-৩ সেকেন্ড পর পর কিছু বদলান: কাছে আনা, লেখা, উদাহরণের ছবি।'],
    same:['একই দৃশ্য অনেকক্ষণ','মাঝে অন্য অ্যাঙ্গেল বা প্রমাণের দৃশ্য ঢোকান।'],
    cut:['ঠিক এখানে দৃশ্য বদলেছে','নতুন অংশে যাওয়ার আগে এক লাইনে বলুন, সামনে কী আছে আর কেন দেখবে।'],
    dark:['ছবি অন্ধকার','আলো বাড়ান, না হলে এই অংশ বদলে দিন।'],
    none:['মাপে কারণ ধরা পড়েনি','ছবি আর আওয়াজ এখানে স্বাভাবিক। কথাটা শুনে দেখুন: একই কথা দুবার, লম্বা ভূমিকা, না কি বিষয় থেকে সরে গেছেন?']};
  function lens(test){ // how much of the video has this trait, so a trait that is everywhere is not blamed too easily
    var v=F.v, n=0; for(var i=0;i<v.length;i++) if(test(i)) n++; return v.length?n/v.length:0 }
  function runAt(t0,t1,ok){ // longest unbroken stretch of samples passing ok() that touches t0..t1
    var v=F.v, best=0, s=-1; for(var i=0;i<=v.length;i++){ var on=i<v.length&&ok(v[i],i); if(on&&s<0) s=i; if(!on&&s>=0){ var a=v[max(0,s-1)].t, b=v[i-1].t; if(b>=t0&&a<=t1) best=max(best,b-a); s=-1 } } return best }
  function why(t0,t1){ var o=[], hookT=dur>60?15:3, A=max(0,t0-1.5), B=t1;
    if(t0<hookT) o.push({k:'hook'}); if(t1>dur*.93) o.push({k:'end'});
    if(F&&F.a){ var a=F.a, i0=A*10|0, i1=min(a.length,Math.ceil(B*10)), thr=max(-50,F.loud-22), q=0, best=0, sum=0, n=0;
      for(var i=i0;i<i1;i++){ if(a[i]<thr){ q++; best=max(best,q) } else { q=0; sum+=a[i]; n++ } }
      if(best>=7) o.push({k:'quiet',x:bn((best/10).toFixed(1))+' সেকেন্ড'}); else if(n>5&&sum/n<F.loud-7) o.push({k:'low'}) }
    if(F&&F.eyes){ var st=runAt(A,B,function(s,i){return i&&s.d<1.1}), sa=runAt(A,B,function(s,i){return i&&s.d<13});
      if(st>=3.5) o.push({k:'still',x:bn(round(st))+' সেকেন্ড',all:lens(function(i){return F.v[i].d<1.1})>.6});
      else if(sa>=max(8,min(20,dur*.12))) o.push({k:'same',x:bn(round(sa))+' সেকেন্ড',all:lens(function(i){return F.v[i].d<13})>.9});
      var w=F.v.filter(function(s){return s.t>=A&&s.t<=B}); if(w.some(function(s){return s.d>22})&&!o.length) o.push({k:'cut'});
      if(w.length&&median(w.map(function(s){return s.l}))<24) o.push({k:'dark',all:lens(function(i){return F.v[i].l<24})>.6}) }
    if(!o.length) o.push({k:'none'}); return o }
  function analyse(){
    var q=P.map(function(v,i){ var a=P[max(0,i-1)], b=P[min(N,i+1)]; return i===0||i===N?v:(a+v+b)/3 }), dt=dur/N, w=clamp(round(max(1.5,dur*.025)/dt),3,30), loss=[], i;
    for(i=0;i+w<=N;i++) loss.push(q[i]-q[i+w]);
    var usual=max(0,median(loss)), used=[], D=[], U=[];
    function free(a,b){ return !used.some(function(u){return a<u[1]&&b>u[0]}) }
    loss.map(function(v,k){return [v,k]}).sort(function(a,b){return b[0]-a[0]}).forEach(function(c){ if(D.length>=5||c[0]<max(2,usual*1.6)) return; var a=c[1], b=a+w; if(!free(a,b)) return;
      // a window next to a chosen one is usually the same fall, so grow that one instead of listing it twice
      var near=D.filter(function(x){return abs(x.b-a)<=2||abs(x.a-b)<=2})[0]; used.push([a,b]); if(near){ if(max(near.b,b)-min(near.a,a)<=w*2){ near.a=min(near.a,a); near.b=max(near.b,b) } } else D.push({a:a,b:b,top:c[0]}) });
    loss.map(function(v,k){return [-v,k]}).sort(function(a,b){return b[0]-a[0]}).forEach(function(c){ if(U.length>=3||c[0]<2) return; var a=c[1], b=a+w; if(U.some(function(u){return a<u.b+w&&b>u.a-w})) return; U.push({a:a,b:b}) });
    D.sort(function(a,b){return a.a-b.a}); U.sort(function(a,b){return a.a-b.a});
    D.forEach(function(d){ d.t0=d.a*dt; d.t1=d.b*dt; d.loss=max(0,q[d.a]-q[d.b]); d.y=why(d.t0,d.t1); d.c=frameAt(d.t0) });
    U.forEach(function(u){ u.t0=u.a*dt; u.t1=u.b*dt; u.gain=q[u.b]-q[u.a] });
    var ht=dur>60?30:3, sum=0; P.forEach(function(v){sum+=v});
    var mid=D.filter(function(d){return d.t1<=dur*.93}), big=(mid.length?mid:D.slice()).sort(function(a,b){return b.top-a.top})[0]||null;
    R={D:D,U:U,ht:ht,hook:P[clamp(round(ht/dt),0,N)],avg:sum/(N+1),big:big} }
  function frameAt(t){ if(!F||!F.eyes) return null; return F.v.reduce(function(b,s){ return abs(s.t-t)<abs(b.t-t)?s:b }).c }

  // ================= drawing =================
  function at(t){ return P[clamp(round(t/dur*N),0,N)] }
  function paint(X,x,y,w,h,opt){ // graph used on the page and in the saved picture
    var top=max(100,Math.ceil(max.apply(null,P)/25)*25), f=opt.f; function gx(i){return x+i/N*w} function gy(v){return y+h-v/top*h}
    X.fillStyle='#fff'; X.fillRect(x,y,w,h); X.textBaseline='middle'; X.font='600 '+f+'px HS,sans-serif'; X.textAlign='left';
    if(opt.res) R.D.forEach(function(d){ X.fillStyle=d===R.big?'rgba(228,30,63,.26)':'rgba(228,30,63,.13)'; X.fillRect(gx(d.a),y,gx(d.b)-gx(d.a),h) });
    if(opt.res) R.U.forEach(function(d){ X.fillStyle='rgba(49,162,76,.16)'; X.fillRect(gx(d.a),y,gx(d.b)-gx(d.a),h) });
    X.lineWidth=1; for(var g=0;g<=top;g+=50){ X.strokeStyle='#dadde1'; X.beginPath(); X.moveTo(x,gy(g)); X.lineTo(x+w,gy(g)); X.stroke(); X.fillStyle='#65676b'; X.textAlign='right'; X.fillText(bn(g)+'%',x+w-3,gy(g)+(g===0?-f*.7:f*.7)) }
    if(opt.old&&opt.old.length){ X.setLineDash([f*.4,f*.4]); X.strokeStyle='#8a8d91'; X.lineWidth=f*.12; X.beginPath(); opt.old.forEach(function(v,i){ var px=x+i/(opt.old.length-1)*w; i?X.lineTo(px,gy(v)):X.moveTo(px,gy(v)) }); X.stroke(); X.setLineDash([]) }
    X.strokeStyle='#1877f2'; X.lineWidth=f*.22; X.lineJoin='round'; X.beginPath(); P.forEach(function(v,i){ i?X.lineTo(gx(i),gy(v)):X.moveTo(gx(i),gy(v)) }); X.stroke();
    if(opt.res){ X.textAlign='center'; R.D.forEach(function(d,i){ var cx=clamp((gx(d.a)+gx(d.b))/2,x+f*.8,x+w-f*.8), cy=max(y+f,gy(P[d.a])-f*1.1); X.fillStyle='#c4183a'; X.beginPath(); X.arc(cx,cy,f*.78,0,7); X.fill(); X.fillStyle='#fff'; X.fillText(bn(i+1),cx,cy+f*.08) }) }
    return {gx:gx,gy:gy} }
  function strip(X,x,y,w,h){ if(!F||!F.eyes) return; var c0=F.v[0].c, tw=h*c0.width/c0.height, n=clamp(round(w/tw),4,16); for(var i=0;i<n;i++){ var c=frameAt((i+.5)/n*dur), bw=w/n, k=max(bw/c.width,h/c.height), sw=bw/k, sh=h/k; X.drawImage(c,(c.width-sw)/2,(c.height-sh)/2,sw,sh,x+i*bw,y,bw,h) } }
  function wave(X,x,y,w,h){ if(!F||!F.a) return; X.fillStyle='#e7f0fd'; X.fillRect(x,y,w,h); var a=F.a, n=w|0, thr=max(-50,F.loud-22); for(var i=0;i<n;i++){ var j0=i/n*dur*10|0, j1=max(j0+1,(i+1)/n*dur*10|0), m=-100; for(var j=j0;j<j1&&j<a.length;j++) m=max(m,a[j]); var v=clamp((m+55)/50,.03,1)*h; X.fillStyle=m<thr?'#e41e3f':'#5b9bf5'; X.fillRect(x+i,y+(h-v)/2,1,v) } }
  var base=null, GM=null;
  function chart(){ var c=$('rtG'); if(!c||!P) return; var r=min(2,window.devicePixelRatio||1), w=c.clientWidth, H=264; if(!w) return; c.width=w*r; c.height=H*r; c.style.height=H+'px';
    base=mk(c.width,c.height); var X=base.getContext('2d'); X.scale(r,r); X.fillStyle='#fff'; X.fillRect(0,0,w,H); GM=paint(X,0,0,w,180,{f:12,res:!!R,old:oldAvg()}); strip(X,0,184,w,46); wave(X,0,234,w,30); head(true) }
  var lastT=-1;
  function head(force){ var c=$('rtG'); if(!c||!base||!V) return; var t=V.currentTime||0; if(!force&&abs(t-lastT)<.02) return; lastT=t; var X=c.getContext('2d'), k=c.width/c.clientWidth, px=t/dur*c.width; X.drawImage(base,0,0); X.fillStyle='#050505'; X.fillRect(px-k,0,2*k,c.height); X.beginPath(); X.arc(px,GM.gy(at(t))*k,5*k,0,7); X.fill();
    var a=$('rtNow'); if(a) a.innerHTML='<b>'+clock(t)+'</b> <span>এখানে আছে <b>'+bn(round(at(t)))+'%</b> দর্শক</span>';
    if(R) R.D.forEach(function(d,i){ var e=$('rtD'+i); if(e) e.classList.toggle('now',t>=d.t0-1&&t<=d.t1) }) }
  function loop(){ cancelAnimationFrame(raf); if(stage!=='result'||location.hash!=='#retain') return; head(); raf=requestAnimationFrame(loop) }
  function oldAvg(){ if(demo) return null; var a=hist().filter(function(h){return h.n!==name}); if(!a.length) return null; var n=a[0].p.length; a=a.filter(function(h){return h.p.length===n}); return a[0].p.map(function(_,i){ return a.reduce(function(s,h){return s+h.p[i]},0)/a.length }) }

  // ================= pages =================
  function vbox(){ return '<div class="svw rtv" id="rtVW"></div>' }
  function putV(){ var w=$('rtVW'); if(w&&V) w.appendChild(V) }
  function home(){ stage='home'; var h=hist();
    root.innerHTML='<div class="lb"><h2>১. ভিডিওটা দিন</h2><p class="note" style="margin-top:0">যে ভিডিওর গ্রাফ দেখতে চান, ঠিক সেই ভিডিও। ফোনের বাইরে কোথাও যাবে না।</p><label class="copy wide lbfile">🎬 ভিডিও বাছুন<input type="file" id="rtF" accept="video/*"></label><button class="ghost wide" type="button" data-a="demo">👀 আগে একটা উদাহরণ দেখি</button></div>'+
      '<details class="lb"><summary>গ্রাফের স্ক্রিনশট কোথায় পাব?</summary><ol class="rtl"><li><b>ইউটিউব:</b> YouTube Studio খুলে ভিডিওটায় যান, ভেতরের অ্যানালিটিক্স বা Insights থেকে Audience retention গ্রাফ বের করুন।</li><li><b>ফেসবুক, ইনস্টাগ্রাম, টিকটক:</b> ভিডিওর Insights বা Analytics খুলে retention লেখা গ্রাফ খুঁজুন। সব ভিডিওতে নাও থাকতে পারে।</li><li>গ্রাফটা পুরো দেখা যায়, এমন করে স্ক্রিনশট নিন।</li></ol></details>'+mine(h) }
  function mine(h){ if(!h.length) return ''; var c={}; h.forEach(function(x){ x.r.forEach(function(k){ if(k!=='none'&&WHY[k]) c[k]=(c[k]||0)+1 }) }); var top=Object.keys(c).sort(function(a,b){return c[b]-c[a]})[0];
    return '<div class="lb"><h2>📚 আপনার আগের ভিডিও</h2>'+(h.length>1&&top&&c[top]>1?'<div class="rttip"><b>আপনার বারবার হওয়া সমস্যা: '+WHY[top][0]+'</b><br>'+bn(h.length)+'টার মধ্যে '+bn(c[top])+'টা ভিডিওতে। '+WHY[top][1]+'</div>':'')+
      h.map(function(x,i){ return '<div class="rth"><div><b>'+esc(x.n)+'</b><span>শুরুতে ছিল '+bn(+x.h||0)+'% · গড়ে '+bn(+x.g||0)+'% · '+clock(+x.d||0)+'</span></div><button type="button" class="ghost" data-del="'+i+'" aria-label="মুছুন">🗑️</button></div>' }).join('')+'</div>' }
  function ask(){ stage='ask'; cancelAnimationFrame(raf); root.innerHTML=vbox()+'<div class="lb" id="rtW"><p style="margin:0">'+(F?'✓ ভিডিও মাপা শেষ':'⏳ ছবি আর আওয়াজ মাপছি, আপনি এর মধ্যে গ্রাফ দিন')+'</p>'+(F?'':'<div class="rtp"><i id="rtPg"></i></div>')+'</div>'+
      '<div class="lb"><h2>২. রিটেনশন গ্রাফ দিন</h2><label class="copy wide lbfile">📸 গ্রাফের স্ক্রিনশট<input type="file" id="rtS" accept="image/*"></label><div class="two"><button class="ghost" type="button" data-a="hand">✍️ আঙুলে এঁকে দিই</button><label class="ghost lbfile">📄 CSV ফাইল<input type="file" id="rtC" accept=".csv,.tsv,.txt,text/csv,text/plain"></label></div>'+(P?'<button class="ghost wide" type="button" data-a="show">আগের গ্রাফে ফিরে যান</button>':'')+'<button class="ghost wide" type="button" data-a="home">← অন্য ভিডিও</button></div>'; putV() }
  function shotPage(){ stage='shot'; root.innerHTML='<div class="lb"><h2>গ্রাফটা বাক্সে ধরুন</h2><p class="note" style="margin-top:0">নীল বাক্সের চার পাশ টেনে মেলান: <b>বামে শুরু, ডানে শেষ, নিচে ০%, উপরে সবচেয়ে উপরের দাগ।</b></p><canvas id="rtSC"></canvas><p id="rtSt" class="rtst"></p>'+
      '<div class="two"><label class="f">উপরের দাগে লেখা (%)<input type="number" id="rtHi" inputmode="numeric" value="'+S.hi+'"></label><label class="f">নিচের দাগে লেখা (%)<input type="number" id="rtLo" inputmode="numeric" value="'+S.lo+'"></label></div><p class="note">সবুজ দাগ আসল রেখার উপর না বসলে, ছবিতে আসল রেখাটায় একবার চাপ দিন।</p>'+
      '<button class="copy wide" type="button" data-a="shotok" id="rtOk">✓ মিলেছে, ফল দেখাও</button><button class="ghost wide" type="button" data-a="ask">← ফিরে যান</button></div>'; trace(); drawShot(); shotHands() }
  function drawShot(){ var c=$('rtSC'); if(!c) return; c.width=S.c.width; c.height=S.c.height; var X=c.getContext('2d'), w=c.width, h=c.height, b=S.box, k=w/max(1,c.clientWidth||340); X.drawImage(S.c,0,0);
    var x0=b[0]*w,y0=b[1]*h,x1=b[2]*w,y1=b[3]*h; X.fillStyle='rgba(0,0,0,.38)'; X.fillRect(0,0,w,y0); X.fillRect(0,y1,w,h-y1); X.fillRect(0,y0,x0,y1-y0); X.fillRect(x1,y0,w-x1,y1-y0);
    X.strokeStyle='#1877f2'; X.lineWidth=2*k; X.strokeRect(x0,y0,x1-x0,y1-y0);
    if(S.line){ X.strokeStyle='#00c853'; X.lineWidth=3*k; X.lineJoin='round'; X.beginPath(); S.line.forEach(function(p,i){ i?X.lineTo(p[0],p[1]):X.moveTo(p[0],p[1]) }); X.stroke() }
    X.fillStyle='#1877f2'; [[x0,(y0+y1)/2],[x1,(y0+y1)/2],[(x0+x1)/2,y0],[(x0+x1)/2,y1]].forEach(function(p){ X.beginPath(); X.arc(p[0],p[1],10*k,0,7); X.fill(); X.strokeStyle='#fff'; X.lineWidth=2*k; X.stroke() });
    $('rtSt').textContent=S.line?'✓ রেখা পাওয়া গেছে। সবুজ দাগটা মিলিয়ে দেখুন।':'রেখা পাওয়া যায়নি। বাক্সটা গ্রাফের উপর আনুন, না হলে রেখাটায় চাপ দিন।'; $('rtSt').classList.toggle('bad',!S.line); $('rtOk').disabled=!S.line }
  function shotHands(){ var c=$('rtSC'), g=null; function pt(e){ var r=c.getBoundingClientRect(); return [clamp((e.clientX-r.left)/r.width,0,1),clamp((e.clientY-r.top)/r.height,0,1),r] }
    c.addEventListener('pointerdown',function(e){ var p=pt(e), b=S.box, r=p[2], best=null, bd=30; // 30px finger reach
      var inX=p[0]>b[0]-.05&&p[0]<b[2]+.05, inY=p[1]>b[1]-.05&&p[1]<b[3]+.05;
      [0,1,2,3].forEach(function(i){ if(i%2?!inX:!inY) return; var d=abs(p[i%2]-b[i])*(i%2?r.height:r.width); if(d<bd){ bd=d; best=i } }); g={i:best,x:e.clientX,y:e.clientY,mv:false}; if(best!==null) e.preventDefault(); try{ c.setPointerCapture(e.pointerId) }catch(x){} });
    c.addEventListener('pointermove',function(e){ if(!g||g.i===null) return; if(!g.mv&&abs(e.clientX-g.x)+abs(e.clientY-g.y)<5) return; g.mv=true; var p=pt(e), i=g.i, b=S.box; b[i]=i<2?min(p[i%2],b[i+2]-.06):max(p[i%2],b[i-2]+.06); S.line=null; drawShot() });
    c.addEventListener('pointerup',function(e){ if(!g) return; if(g.mv) trace(); else if(g.i===null){ var p=pt(e), w=S.c.width, h=S.c.height, x=p[0]*w|0, y=p[1]*h|0, R0=max(4,w/70|0), best=null, bs=-1, bg=back(); // tap: the colour near the finger that differs most from the background becomes the line colour
          for(var yy=max(0,y-R0);yy<min(h,y+R0);yy++) for(var xx=max(0,x-R0);xx<min(w,x+R0);xx++){ var i=(yy*w+xx)*4, q=[S.d[i],S.d[i+1],S.d[i+2]], s=abs(q[0]-bg[0])+abs(q[1]-bg[1])+abs(q[2]-bg[2])+max.apply(null,q)-min.apply(null,q); if(s>bs){ bs=s; best=q } } S.pick=best; trace() } g=null; drawShot() });
    c.addEventListener('pointercancel',function(){ if(g&&g.mv){ trace(); drawShot() } g=null }) }
  function handPage(){ stage='hand'; if(!P){ P=[]; for(var i=0;i<=N;i++) P.push(100-65*Math.pow(i/N,.6)) } R=null;
    root.innerHTML='<div class="lb"><h2>গ্রাফটা আঙুলে আঁকুন</h2><p class="note" style="margin-top:0">আসল গ্রাফ দেখে বাম থেকে ডানে আঙুল টানুন। ভুল হলে ওই জায়গায় আবার টানুন।</p><canvas id="rtH"></canvas><p class="rtst" id="rtHt">বাম মাথা ভিডিওর শুরু, ডান মাথা শেষ ('+clock(dur)+')</p><button class="copy wide" type="button" data-a="show">✓ হয়েছে, ফল দেখাও</button><button class="ghost wide" type="button" data-a="ask">← ফিরে যান</button></div>';
    var c=$('rtH'), r=min(2,window.devicePixelRatio||1), w=c.clientWidth, last=null; c.width=w*r; c.height=240*r; var X=c.getContext('2d'); X.scale(r,r);
    function dr(){ paint(X,0,0,w,240,{f:12}) } dr();
    function put(e){ var b=c.getBoundingClientRect(), top=max(100,Math.ceil(max.apply(null,P)/25)*25), i=clamp(round((e.clientX-b.left)/b.width*N),0,N), v=clamp((1-(e.clientY-b.top)/b.height)*top,0,top); if(!last) last=[i,v]; var a=last[0], n=abs(i-a)||1; for(var k=0;k<=n;k++) P[a+round((i-a)*k/n)]=last[1]+(v-last[1])*k/n; last=[i,v]; dr(); $('rtHt').textContent=clock(i/N*dur)+' সময়ে '+bn(round(v))+'% দর্শক' }
    c.addEventListener('pointerdown',function(e){ e.preventDefault(); last=null; c._d=1; saved=false; try{ c.setPointerCapture(e.pointerId) }catch(x){} put(e) }); c.addEventListener('pointermove',function(e){ if(c._d) put(e) }); ['pointerup','pointercancel'].forEach(function(t){ c.addEventListener(t,function(){ c._d=0; last=null }) }) }
  function result(){
    if(!P||!dur) return; if(!F){ stage='wait'; root.innerHTML=vbox()+'<div class="lb"><h2>⏳ ছবি আর আওয়াজ মাপছি…</h2><div class="rtp"><i id="rtPg"></i></div><p class="note">লম্বা ভিডিওতে একটু সময় লাগে। এই পাতাটা খোলা রাখুন।</p></div>'; putV(); return }
    stage='result'; analyse(); var b=R.big;
    root.innerHTML=vbox()+'<div class="lb rtgb"><div id="rtNow"></div><canvas id="rtG" aria-label="রিটেনশন গ্রাফ"></canvas><p class="note">গ্রাফে আঙুল টানলে ভিডিও সেখানে যাবে। <span class="rk r"></span>মানুষ পালিয়েছে <span class="rk g"></span>আবার দেখেছে'+(oldAvg()?' <span class="rk o"></span>আপনার আগের ভিডিওর গড়':'')+(F.a?'<br>নিচের ঢেউ আওয়াজের, লাল মানে চুপ।':'')+'</p></div>'+(demo?'<div class="lb rttip">এটা বানানো উদাহরণ, আসল ভিডিওর তথ্য নয়।</div>':'')+
      '<div class="rts"><div><b>'+bn(round(R.hook))+'%</b><span>প্রথম '+bn(R.ht)+' সেকেন্ড পর ছিল</span></div><div><b>'+bn(round(R.avg))+'%</b><span>গড়ে দেখেছে</span></div><div><b>'+(b?clock(b.t0):'নেই')+'</b><span>সবচেয়ে বড় পতন</span></div></div>'+
      (F.eyes?'':'<div class="lb rttip">এই ভিডিওর ছবি মাপা গেল না, তাই দৃশ্যের কারণ দেখানো যাচ্ছে না।</div>')+(F.a?'':'<div class="lb rttip">এই ভিডিওর আওয়াজ মাপা গেল না (আওয়াজ নেই বা ফাইল বেশি বড়)।</div>')+
      '<h2 class="hsec">🚪 যেখানে মানুষ পালিয়েছে</h2>'+(R.D.length?R.D.map(function(d,i){ return '<div class="lb rtd" id="rtD'+i+'"><div class="rtt"><span class="no">'+bn(i+1)+'</span><div><b>'+clock(d.t0)+' থেকে '+clock(d.t1)+'</b><span>দর্শক কমেছে '+bn(round(d.loss))+' পয়েন্ট'+(d===b?' · সবচেয়ে বেশি':'')+'</span></div><i data-th="'+i+'"></i></div>'+
        d.y.map(function(y){ var w=WHY[y.k]; return '<p class="rty"><b>'+(y.k==='none'?'':'সম্ভাব্য কারণ: ')+w[0]+(y.x?' ('+y.x+')':'')+'</b><br>'+w[1]+(y.all?' <em>তবে প্রায় পুরো ভিডিওই এমন, তাই এটাই আসল কারণ না-ও হতে পারে।</em>':'')+'</p>' }).join('')+'<button class="ghost wide" type="button" data-go="'+i+'">▶ ঠিক আগের ৩ সেকেন্ড থেকে দেখুন</button></div>' }).join(''):'<div class="lb">হঠাৎ বড় কোনো পতন নেই। দর্শক সমানভাবে কমেছে ✓</div>')+
      (R.U.length?'<h2 class="hsec">🔁 যেখানে আবার দেখেছে</h2><div class="lb">'+R.U.map(function(u,i){ return '<button class="ghost wide" type="button" data-up="'+i+'">▶ '+clock(u.t0)+' থেকে '+clock(u.t1)+' (+'+bn(round(u.gain))+' পয়েন্ট)</button>' }).join('')+'<p class="note">হয় খুব ভালো লেগেছে, না হয় প্রথমবার বোঝেনি। এই অংশ আলাদা রিল করার মতো কি না দেখুন।</p></div>':'')+
      '<div class="lb"><button class="copy wide" style="margin-top:0" type="button" data-a="png">⬇️ রিপোর্টের ছবি সেভ করুন</button><div class="two"><button class="ghost" type="button" data-a="copy">📋 লেখা কপি</button><button class="ghost" type="button" data-a="keep"'+(demo||saved?' disabled':'')+'>'+(saved?'✓ জমা আছে':'📚 জমা রাখুন')+'</button></div><div class="two"><button class="ghost" type="button" data-a="ask">গ্রাফ বদলান</button><button class="ghost" type="button" data-a="home">অন্য ভিডিও</button></div><p class="note">কারণগুলো ছবি আর আওয়াজ মেপে করা আন্দাজ। কথার মান মাপা যায় না, তাই নিজে একবার দেখে নিন।</p></div>';
    putV(); R.D.forEach(function(d,i){ var e=root.querySelector('[data-th="'+i+'"]'); if(d.c&&e){ var k=mk(d.c.width,d.c.height); k.getContext('2d').drawImage(d.c,0,0); e.appendChild(k) } });
    var c=$('rtG'), dn=false; function sk(e){ var r=c.getBoundingClientRect(); V.currentTime=clamp((e.clientX-r.left)/r.width,0,.999)*dur; head(true) }
    c.addEventListener('pointerdown',function(e){ dn=true; V.pause(); try{ c.setPointerCapture(e.pointerId) }catch(x){} sk(e) }); c.addEventListener('pointermove',function(e){ if(dn) sk(e) }); ['pointerup','pointercancel'].forEach(function(t){ c.addEventListener(t,function(){dn=false}) });
    chart(); loop(); $('rtVW').scrollIntoView({block:'start'});
    if(document.fonts&&document.fonts.ready) document.fonts.ready.then(function(){ if(stage==='result') chart() }) }

  // ================= report =================
  function text(){ return 'ভিডিও: '+name+' ('+clock(dur)+')\nপ্রথম '+bn(R.ht)+' সেকেন্ড পর ছিল: '+bn(round(R.hook))+'%\nগড়ে দেখেছে: '+bn(round(R.avg))+'%\n\nযেখানে মানুষ পালিয়েছে:\n'+(R.D.map(function(d,i){ return bn(i+1)+'. '+clock(d.t0)+' থেকে '+clock(d.t1)+', কমেছে '+bn(round(d.loss))+' পয়েন্ট\n'+d.y.map(function(y){ return '   - '+WHY[y.k][0]+(y.x?' ('+y.x+')':'')+'। '+WHY[y.k][1] }).join('\n') }).join('\n')||'বড় পতন নেই') }
  function report(){ var D=R.D, W=1080, H=700+max(1,D.length)*150+70, c=mk(W,H), X=c.getContext('2d'), y; function T(s,x,yy,px,col,al,mw){ X.font='700 '+px+'px HS,sans-serif'; X.fillStyle=col; X.textAlign=al||'left'; X.textBaseline='alphabetic'; if(mw) while(s.length>4&&X.measureText(s).width>mw) s=s.replace(/…$/,'').slice(0,-1)+'…'; X.fillText(s,x,yy) }
    X.fillStyle='#f0f2f5'; X.fillRect(0,0,W,H); T('কোথায় দর্শক পালালো',50,84,52,'#0a4fb3'); T(name+' · '+clock(dur),50,130,28,'#65676b','left',980);
    [[bn(round(R.hook))+'%','প্রথম '+bn(R.ht)+' সেকেন্ড পর'],[bn(round(R.avg))+'%','গড়ে দেখেছে'],[R.big?clock(R.big.t0):'নেই','সবচেয়ে বড় পতন']].forEach(function(s,i){ var x=50+i*333; X.fillStyle='#fff'; X.fillRect(x,155,314,120); T(s[0],x+157,212,48,'#050505','center'); T(s[1],x+157,254,25,'#65676b','center') });
    paint(X,50,300,980,290,{f:24,res:true}); strip(X,50,594,980,70); y=690;
    if(!D.length) T('হঠাৎ বড় কোনো পতন নেই',60,y+70,34,'#1a7f37');
    D.forEach(function(d,i){ X.fillStyle='#fff'; X.fillRect(50,y,980,136); if(d.c){ var h=120, w=min(150,h*d.c.width/d.c.height), k=max(w/d.c.width,h/d.c.height); X.drawImage(d.c,(d.c.width-w/k)/2,(d.c.height-h/k)/2,w/k,h/k,62+(150-w)/2,y+8,w,h) }
      T(bn(i+1)+'. '+clock(d.t0)+' থেকে '+clock(d.t1)+'  ·  −'+bn(round(d.loss))+' পয়েন্ট',235,y+56,34,'#c4183a'); T(d.y.map(function(z){return WHY[z.k][0]+(z.x?' ('+z.x+')':'')}).join(', '),235,y+104,29,'#050505','left',775); y+=150 });
    T('Pagepilot Maruf',W/2,H-28,28,'#0a4fb3','center');
    c.toBlob(function(b){ b?save(b,'retention-report.png'):toast('ছবি বানানো গেল না, আবার চাপুন') },'image/png') }
  function down(b,n){ var a=document.createElement('a'), u=URL.createObjectURL(b); a.href=u; a.download=n; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){URL.revokeObjectURL(u)},60000) }
  function save(b,n){ var ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1), f; try{ f=new File([b],n,{type:b.type}) }catch(e){}
    if(ios&&f&&navigator.canShare&&navigator.canShare({files:[f]})) navigator.share({files:[f]}).catch(function(e){ if(!e||e.name!=='AbortError') down(b,n) }); else { down(b,n); toast('সেভ হচ্ছে: '+n) } }

  // ================= flow =================
  function dropV(){ job++; cancelAnimationFrame(raf); if(V){ V.pause(); V.removeAttribute('src'); V.load(); V=null } if(url){ URL.revokeObjectURL(url); url='' } F=P=R=S=null; file=null; dur=0; demo=false; saved=false; base=null }
  function open(f,isDemo){ dropV(); var my=job; file=f; demo=!!isDemo; name=isDemo?'উদাহরণ ভিডিও':(f.name||'ভিডিও').replace(/\.[^.]+$/,''); url=URL.createObjectURL(f);
    root.innerHTML='<div class="lb">⏳ ভিডিও খুলছে…</div>'; V=document.createElement('video'); V.controls=true; V.playsInline=true; V.setAttribute('playsinline',''); V.preload='auto'; V.src=url; var mine=V;
    return wait(mine,'loadedmetadata',20000).then(function(){ return realDur(mine) }).then(function(d){ if(my!==job) return; if(d<3) throw new Error('short'); if(!mine.videoWidth) throw new Error('media'); dur=d;
      measure(my).then(function(o){ if(my!==job) return; F=o; if(stage==='wait'||stage==='result') result(); else if($('rtW')) $('rtW').innerHTML='<p style="margin:0">✓ ভিডিও মাপা শেষ</p>' },function(){}); return true })
      .catch(function(e){ if(my!==job) return; dropV(); home(); toast(e.message==='short'?'ভিডিওটা বেশি ছোট, অন্তত ৩ সেকেন্ড লাগবে':'এই ভিডিও ফোনের ব্রাউজারে খোলে না, MP4 দিন') }) }
  var DEMO=[[0,100],[.05,91],[.1,85],[.2,80],[.3,77],[.34,75],[.42,50],[.47,46],[.6,43],[.66,41],[.7,47],[.74,45],[.9,40],[.95,37],[1,20]];
  function seek(t){ V.currentTime=max(0,t); var p=V.play(); if(p&&p.catch) p.catch(function(){}); var r=$('rtVW').getBoundingClientRect(); if(r.bottom<60||r.top>innerHeight-60) window.scrollTo(0,0) }
  function init(){
    var css=document.createElement('style'); css.textContent='.rtv{min-height:80px}.rtv video{max-height:34vh}#rtSC,#rtG,#rtH{display:block;width:100%;border-radius:10px;touch-action:none}#rtSC{max-width:520px;margin:0 auto}#rtH{height:240px;border:1px solid var(--line)}#rtG{height:264px;touch-action:pan-y;cursor:ew-resize}#rtNow{display:flex;justify-content:space-between;font-size:17px;margin-bottom:6px;min-height:26px}'+
      '.rtp{height:8px;border-radius:8px;background:var(--line);overflow:hidden;margin-top:8px}.rtp i{display:block;height:100%;width:0;background:var(--okb);transition:width .2s}.rtst{margin:8px 0 0;font-size:15px;font-weight:700;color:var(--okt)}.rtst.bad{color:var(--err)}.rtl{margin:8px 0 0;padding-left:22px}.rtl li{margin:6px 0}'+
      '.rk{display:inline-block;width:12px;height:12px;border-radius:3px;margin:0 4px 0 8px;vertical-align:-1px}.rk.r{background:rgba(228,30,63,.4)}.rk.g{background:rgba(49,162,76,.4)}.rk.o{height:3px;background:#8a8d91;vertical-align:4px}'+
      '.rts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:10px 0}.rts div{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:10px 6px;text-align:center}.rts b{display:block;font-size:20px;line-height:1.3}.rts span{font-size:13px;color:var(--muted);display:block;line-height:1.35}'+
      '.rtt{display:flex;gap:10px;align-items:center}.rtt>div{flex:1}.rtt>div span{display:block;font-size:15px;color:var(--err)}.rtt .no{flex:none;width:32px;height:32px;border-radius:50%;background:#c4183a;color:#fff;font-weight:700;display:flex;align-items:center;justify-content:center}.rtt i canvas{display:block;max-width:84px;max-height:72px;border-radius:8px}.rty{margin:10px 0 0;font-size:15px}.rty em{font-style:normal;color:var(--muted)}.rtd.now{border-color:var(--err);box-shadow:inset 4px 0 0 #c4183a}'+
      '.rttip{background:#fff8e1!important;border:1px solid #f0d58a;border-radius:12px;padding:10px 12px;font-size:15px;margin:8px 0}.rth{display:flex;gap:10px;align-items:center;border-top:1px solid var(--line);padding:10px 0}.rth>div{flex:1}.rth b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rth span{font-size:13px;color:var(--muted)}'; document.head.appendChild(css);
    home();
    root.addEventListener('change',function(e){ var t=e.target, f=t.files&&t.files[0];
      if(t.id==='rtF'&&f) open(f).then(function(ok){ if(ok) ask() });
      else if(t.id==='rtS'&&f){ var u=URL.createObjectURL(f), im=new Image(), my=job; im.onload=function(){ URL.revokeObjectURL(u); if(my!==job) return; var k=min(1,1000/im.naturalWidth,2200/im.naturalHeight), c=mk(im.naturalWidth*k,im.naturalHeight*k), X=c.getContext('2d',{willReadFrequently:true}); X.drawImage(im,0,0,c.width,c.height); var wide=c.width>c.height; S={c:c,d:X.getImageData(0,0,c.width,c.height).data,box:wide?[.05,.08,.95,.9]:[.05,.3,.93,.6],hi:100,lo:0,pick:null,line:null}; shotPage() };
        im.onerror=function(){ URL.revokeObjectURL(u); toast('এই ছবিটা খোলা গেল না। JPG বা PNG স্ক্রিনশট দিন।') }; im.src=u; t.value='' }
      else if(t.id==='rtC'&&f){ if(f.size>5e6){ toast('ফাইলটা বেশি বড়'); return } var j=job; f.text().then(function(x){ if(j!==job) return; var q=parseCsv(x); if(!q){ toast('এই ফাইলে সময় আর শতাংশের দুটো কলাম পাওয়া যায়নি'); return } P=q; saved=false; result() },function(){ toast('ফাইল খোলা গেল না') }); t.value='' }
      else if(t.id==='rtHi'||t.id==='rtLo'){ var v=parseFloat(t.value), hi=t.id==='rtHi'; if(!isFinite(v)||v<0||v>400||(hi?v<=S.lo:v>=S.hi)){ t.value=hi?S.hi:S.lo; toast('সংখ্যাটা ঠিক হয়নি'); return } S[hi?'hi':'lo']=v; trace(); drawShot() } });
    root.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b||b.disabled) return; var d=b.dataset;
      if(d.go){ seek(R.D[+d.go].t0-3); return } if(d.up){ seek(R.U[+d.up].t0-1); return }
      if(d.del){ if(!confirm('এই ভিডিওর হিসাব মুছবেন?')) return; var h=hist(); h.splice(+d.del,1); setHist(h); home(); return }
      switch(d.a){
        case 'home': dropV(); home(); window.scrollTo(0,0); break;
        case 'ask': V.pause(); demo?(dropV(),home()):ask(); window.scrollTo(0,0); break; case 'hand': handPage(); break; case 'show': result(); break;
        case 'shotok': if(S.line){ P=resample(S.xy); saved=false; result() } break;
        case 'demo': b.disabled=true; b.textContent='⏳ আনা হচ্ছে…'; fetch('ret-demo.mp4').then(function(r){ if(!r.ok) throw 0; return r.blob() }).then(function(x){ if(stage!=='home') return; return open(x,true).then(function(ok){ if(ok){ P=resample(DEMO.map(function(p){return p.slice()})); result() } }) }).catch(function(){ home(); toast('উদাহরণটা আনা গেল না, ইন্টারনেট দেখে আবার চাপুন') }); break;
        case 'png': document.fonts.load('700 30px HS','ক').then(report,report); break;
        case 'copy': (navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(text()):Promise.reject()).then(function(){ toast('কপি হয়েছে ✓') },function(){ toast('কপি হলো না, রিপোর্টের ছবি সেভ করুন') }); break;
        case 'keep': var a=hist().filter(function(x){return x.n!==name}), p=[], r={}; for(var i=0;i<=N;i+=5) p.push(round(P[i])); R.D.forEach(function(x){ x.y.forEach(function(y){ r[y.k]=1 }) }); a.unshift({n:name,d:round(dur),h:round(R.hook),g:round(R.avg),p:p,r:Object.keys(r)}); setHist(a.slice(0,20)); saved=true; b.disabled=true; b.textContent='✓ জমা আছে'; toast('জমা হলো। পরের ভিডিওর সাথে তুলনা দেখাবে।'); break } });
    window.addEventListener('resize',function(){ if(stage==='result') chart(); else if(stage==='shot') drawShot() });
    window.addEventListener('beforeunload',function(){ if(url) URL.revokeObjectURL(url) }) }
  function route(){ if(location.hash==='#retain'){ if(!ready){ ready=true; init() } else if(stage==='result'){ setTimeout(chart,0); loop() } } else if(V) V.pause() }
  window.addEventListener('hashchange',route); route();
})();
