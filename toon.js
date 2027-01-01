// #toon: free Bangla cartoon maker. Story text in, moving cartoon video out.
// Everything is drawn on a canvas and recorded inside the browser; nothing is uploaded.
(function(){
  'use strict';
  var root=document.getElementById('toonBox'); if(!root) return;
  var PI=Math.PI, sin=Math.sin, cos=Math.cos, min=Math.min, max=Math.max, abs=Math.abs;
  function $(i){return document.getElementById(i)}
  function bn(n){return String(n).replace(/[0-9]/g,function(d){return '০১২৩৪৫৬৭৮৯'[d]})}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  var tt; function toast(m){var t=$('toast');t.textContent=m;t.classList.add('show');clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('show')},3200)}
  function clamp(v,a,b){return max(a,min(b,v))}
  function mix(a,b,k){return a+(b-a)*k}
  function ease(k){k=clamp(k,0,1);return k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2}
  function back(k){k=clamp(k,0,1);return 1+2.7*Math.pow(k-1,3)+1.7*Math.pow(k-1,2)}
  function key(p,xs,ys){ if(p<=xs[0]) return ys[0]; for(var i=1;i<xs.length;i++) if(p<=xs[i]) return mix(ys[i-1],ys[i],(p-xs[i-1])/(xs[i]-xs[i-1])); return ys[ys.length-1] }
  function rnd(s){ s=String(s); var h=2166136261; for(var i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619) } h^=h>>>15; h=Math.imul(h,2246822507); h^=h>>>13; h=Math.imul(h,3266489909); h^=h>>>16; return (h>>>0)/4294967296 }

  // ================= choices =================
  var PLACE=[['village','🏡 গ্রাম'],['river','🛶 নদীর পাড়'],['city','🏙️ শহর'],['room','🛋️ ঘর'],['school','🏫 স্কুল']];
  var TIME=[['day','☀️ দিন'],['sunset','🌇 বিকেল'],['night','🌙 রাত'],['storm','⛈️ ঝড়']];
  var SKYFX=[['','কিছু না'],['rain','🌧️ বৃষ্টি'],['leaves','🍂 ঝরা পাতা'],['fireflies','✨ জোনাকি']];
  var ACT=[['idle','দাঁড়িয়ে থাকা'],['wave','হাত নাড়া'],['point','আঙুল দেখানো'],['think','ভাবা'],['clap','হাততালি'],['jump','লাফানো'],['dance','নাচা'],['sad','মন খারাপ'],['shock','চমকে ওঠা'],['fall','আছাড় খাওয়া'],['walk','হাঁটার ভঙ্গি'],['run','দৌড়ের ভঙ্গি']];
  var MOOD=[['normal','স্বাভাবিক'],['happy','খুশি'],['laugh','হাসি'],['sad','দুঃখ'],['cry','কান্না'],['angry','রাগ'],['shock','ভয়/অবাক'],['love','ভালোবাসা'],['sleepy','ঘুম']];
  var SIGN=[['','কিছু না'],['sweat','ঘাম'],['anger','রাগের চিহ্ন'],['hearts','হার্ট'],['dizzy','মাথা ঘোরা'],['idea','বুদ্ধির বাতি'],['sleep','ঘুমের Z'],['question','প্রশ্ন ?'],['surprise','চমক !'],['gloom','হতাশা'],['notes','গানের সুর']];
  var MOVE=[['','আগে থেকেই আছে'],['in','হেঁটে আসে'],['runin','দৌড়ে আসে'],['out','শেষে চলে যায়']];
  var CAM=[['auto','যে কথা বলে তার দিকে'],['still','স্থির'],['in','আস্তে কাছে'],['pan','পাশে সরে']];
  var FX=[['','কিছু না'],['impact','ধাক্কা (ধপাস!)'],['focus','চমকের দাগ'],['speed','গতির দাগ'],['confetti','রঙিন কাগজ'],['money','টাকা ওড়া']];
  var CUT=[['iris','গোল হয়ে বন্ধ'],['slices','রঙিন ফালি'],['clouds','মেঘ'],['ink','কালির ফোঁটা'],['','সোজা বদল']];
  var LOOK={
    dada:['দাদা',{o:'panjabi',h:'cap',top:'#1f9e89',bot:'#efe6d2',skin:'#b97a4e',beard:'#eeeeee'}],
    ma:['মা',{o:'saree',h:'bun',top:'#d7263d',bot:'#ffc93c',skin:'#d39a6a'}],
    chele:['ছেলে',{o:'shirt',h:'short',top:'#ff9f1c',bot:'#27408b',skin:'#c98a5b'}],
    meye:['মেয়ে',{o:'frock',h:'long',top:'#8e5bd6',bot:'#8e5bd6',skin:'#e0aa7c'}],
    kaka:['কাকা',{o:'lungi',h:'bald',top:'#f4f1de',bot:'#3d7ea6',skin:'#c98a5b',glass:1,build:1.25}],
    apa:['আপা',{o:'saree',h:'long',top:'#2a9d8f',bot:'#f4a261',skin:'#d9a273'}],
    juba:['যুবক',{o:'panjabi',h:'short',top:'#4361ee',bot:'#f1f1f1',skin:'#b97a4e'}],
    sir:['স্যার',{o:'shirt',h:'short',top:'#f8f9fa',bot:'#343a40',skin:'#c98a5b',glass:1,build:1.1}],
    huzur:['হুজুর',{o:'panjabi',h:'cap',top:'#ffffff',bot:'#ffffff',skin:'#c98a5b',beard:'#2b2233'}]};
  var LOOKS=Object.keys(LOOK);

  // ================= drawing =================
  var X=null, INK='#2b2233', PC={};
  function p2(d){ return PC[d]||(PC[d]=new Path2D(d)) }
  function T(x,y,f,o){ X.save(); X.translate(x,y); if(o){ if(o.r) X.rotate(o.r*PI/180); if(o.s!=null) X.scale(o.s,o.sy==null?o.s:o.sy); if(o.a!=null) X.globalAlpha*=max(0,o.a) } f(); X.restore() }
  function paint(p,fill,st,lw){ if(fill){ X.fillStyle=fill; X.fill(p) } if(st){ X.strokeStyle=st; X.lineWidth=lw||4; X.stroke(p) } }
  function D(d,fill,st,lw){ paint(p2(d),fill,st,lw) }                           // fixed shapes, cached
  function N(d,fill,st,lw){ paint(new Path2D(d),fill,st,lw) }                   // shapes that change each frame
  function A(a,f){ X.save(); X.globalAlpha*=clamp(a,0,1); f(); X.restore() }
  function R(x,y,w,h,fill,st,lw){ if(fill){ X.fillStyle=fill; X.fillRect(x,y,w,h) } if(st){ X.strokeStyle=st; X.lineWidth=lw; X.strokeRect(x,y,w,h) } }
  function RR(x,y,w,h,r,fill,st,lw){ X.beginPath(); X.moveTo(x+r,y); X.arcTo(x+w,y,x+w,y+h,r); X.arcTo(x+w,y+h,x,y+h,r); X.arcTo(x,y+h,x,y,r); X.arcTo(x,y,x+w,y,r); X.closePath(); if(fill){ X.fillStyle=fill; X.fill() } if(st){ X.strokeStyle=st; X.lineWidth=lw; X.stroke() } }
  function E(x,y,rx,ry,fill,st,lw){ X.beginPath(); X.ellipse(x,y,max(0,rx),max(0,ry),0,0,PI*2); if(fill){ X.fillStyle=fill; X.fill() } if(st){ X.strokeStyle=st; X.lineWidth=lw; X.stroke() } }
  function L(pts,st,lw){ X.beginPath(); pts.forEach(function(p,i){ i?X.lineTo(p[0],p[1]):X.moveTo(p[0],p[1]) }); X.strokeStyle=st; X.lineWidth=lw; X.stroke() }
  function Tx(s,x,y,px,fill,st,lw,al){ X.font='700 '+px+'px HS,sans-serif'; X.textAlign=al||'center'; X.textBaseline='alphabetic'; if(st){ X.strokeStyle=st; X.lineWidth=lw; X.strokeText(s,x,y) } X.fillStyle=fill; X.fillText(s,x,y) }

  // ---------- people ---------- angles: 0 hangs down, + swings forward
  function pose(ac,t){
    function w(hz,ph){ return sin((t*hz+(ph||0))*PI*2) }
    var br=1+w(.35)*.012, k=back(t/.35), o={aL:[-8,10],aR:[8,12],lL:[-5,0],lR:[5,0],lean:0,head:0,air:0,sy:1,rot:0};
    function gait(hz,st,kn,arm,el){ function leg(ph){ return [w(hz,ph)*st+4,6+max(0,w(hz,ph+.25))*kn] } o.lL=leg(0); o.lR=leg(.5); o.aL=[w(hz,.5)*arm,el]; o.aR=[w(hz,0)*arm,el] }
    switch(ac){
      case 'walk': gait(1.1,26,42,26,16); o.lean=3; o.head=w(2.2)*1.5; break;
      case 'run': gait(2.1,46,85,52,80); o.lean=14; o.head=-6; o.air=abs(w(2.1,.12))*20; break;
      case 'jump': var p=(t%1.3)/1.3, u=key(p,[0,.16,.3,.65,.8,1],[0,-35,150,140,20,0]), b=key(p,[0,.16,.26,.45,.7,.78,1],[0,45,0,40,0,45,0]);
        o.air=p>.22&&p<.72?sin((p-.22)/.5*PI)*170:0; o.sy=key(p,[0,.16,.26,.45,.7,.77,.88,1],[1,.8,1.14,1,1.08,.78,1.04,1]); o.aL=[-u,10]; o.aR=[u,10]; o.lL=[b*.5,b]; o.lR=[b*.6,b]; break;
      case 'wave': o.sy=br; o.aR=[mix(8,116,k),28+w(2)*24]; o.head=w(1)*3; break;
      case 'point': o.sy=br; o.aR=[mix(8,88,k),w(1.5)*3]; o.lean=4*k; break;
      case 'think': o.sy=br; o.aR=[mix(8,38,k),118*k]; o.aL=[18,72*k]; o.head=6+w(.3)*3; break;
      case 'clap': var c=abs(w(1.8))*26; o.sy=br; o.aL=[52-c,48]; o.aR=[44+c,48]; break;
      case 'dance': o.lean=w(1)*9; o.head=-w(1)*9; o.sy=1-abs(w(1))*.05; o.aL=[-95+w(1)*45,-35]; o.aR=[95+w(1)*45,35]; o.lL=[-8+w(1)*10,12+w(1)*12]; o.lR=[10+w(1)*10,12-w(1)*12]; break;
      case 'shock': o.air=max(0,sin(min(1,t/.3)*PI))*46; o.lean=-7*k; o.aL=[-75*k,-70]; o.aR=[75*k,70]; o.sy=1+.06*Math.exp(-t*5)*cos(t*30); o.head=w(9)*1.2; break;
      case 'sad': o.lean=9*k; o.head=17*k+w(.4)*2; o.sy=.97+w(.35)*.01; o.aL=[4,4]; o.aR=[2,4]; break;
      case 'fall': var q=min(1,t/.45); o.rot=-84*q*q; o.air=t>.45?abs(sin((t-.45)*11))*26*Math.exp(-(t-.45)*6):0; o.aL=[-110*q,-20]; o.aR=[100*q,30]; o.lL=[25*q,20*q]; o.lR=[50*q,35*q]; break;
      default: o.sy=br; o.head=w(.22)*2; o.aL=[-8+w(.35)*2,10]; o.aR=[8-w(.35)*2,12] }
    return o }
  function seg(x,y,a,l){ return [x+sin(a*PI/180)*l,y+cos(a*PI/180)*l] }
  var BROW={normal:[0,0],happy:[-3,-4],laugh:[-4,-6],sad:[-16,0],cry:[-20,-2],angry:[20,5],shock:[-4,-14],love:[-4,-5],sleepy:[-6,4]};
  var CURVE={normal:5,happy:13,laugh:13,sad:-9,cry:-11,angry:-7,shock:0,love:12,sleepy:2};
  function face(mood,talk,t,seed){
    var win=Math.floor(t/3), bl=abs(t-win*3-rnd(seed+win)*2.6)<.07?.1:1, big=mood==='shock'?1.35:1, bw=BROW[mood];
    [-20,22].forEach(function(x,i){
      if(mood==='laugh') D('M'+(x-10)+',-4 q10,-13 20,0',0,INK,5); else if(mood==='sleepy') D('M'+(x-10)+',-6 q10,9 20,0',0,INK,5);
      else if(mood==='love') D('M'+x+',8 c-22,-14 -10,-28 0,-17 c10,-11 22,3 0,17','#ff3b6b');
      else T(x,-6,function(){ E(0,0,12,15,'#fff',INK,2.5); E(3,mood==='sad'||mood==='cry'?5:1,mood==='shock'?4:7,mood==='shock'?4:7,INK); E(5.5,-2,2.3,2.3,'#fff') },{s:big,sy:big*bl});
      T(x,-29+bw[1],function(){ D('M-12,0 q12,-6 24,0',0,INK,5.5) },{r:i?-bw[0]:bw[0]}) });
    A(.45,function(){ D('M3,4 q9,10 -2,12',0,INK,3.5); if(mood==='happy'||mood==='laugh'||mood==='love'){ E(-34,15,9,6,'#ff6f7d'); E(36,15,9,6,'#ff6f7d') } });
    var op=talk>.06?talk:mood==='shock'?.9:mood==='laugh'?.8+sin(t*27)*.15:0, cv=CURVE[mood];
    if(op) T(2,30,function(){ E(0,0,mix(13,17,op),mix(3,15,op),'#6b1524',INK,3); E(0,op*8,9,op*5,'#ff7d88') }); else D('M-13,'+(29-cv/3)+' q15,'+cv+' 30,0',0,INK,4.5);
    if(mood==='cry') [-22,26].forEach(function(x,i){ var p=(t*1.3+i*.5)%1; T(x,8+p*44,function(){ D('M0,-9 q9,12 0,15 q-9,-3 0,-15','#58b8ff','#fff',1.5) },{a:1-p*.7}) }) }
  // ac = action, at = seconds since it began, t = scene clock
  function person(x,y,flip,ac,at,mood,talk,l,seed,t){
    var loop=/^(idle|walk|run|dance|sad)$/.test(ac), p=pose(ac,max(0,at)+(loop?rnd(seed)*2:0)), B=38*(l.build||1), long=l.o==='saree'||l.o==='lungi', cl=long?.6:1;
    function leg(a,hx){ var h=a[0]*cl, kn=seg(hx,0,h,65); return {h:hx,k:kn,f:seg(kn[0],kn[1],h-a[1]*cl,65)} }
    var a=leg(p.lL,-B*.34), b=leg(p.lR,B*.34), hip=-max(a.f[1],b.f[1])-8;
    function drawLeg(g,dark){ var q=[[g.h,0],g.k,g.f]; L(q,INK,31); L(q,long||l.o==='frock'?l.skin:l.bot,24); N('M'+(g.f[0]-14)+','+(g.f[1]+8)+' q0,-20 16,-18 q24,2 26,18 z','#4a2f27',INK,3.5); if(dark) A(.16,function(){ L(q,'#000',24) }) }
    function arm(s,sx,dark){ var e=seg(sx,-100,s[0],56), h=seg(e[0],e[1],s[0]+s[1],56), q=[[sx,-100],e,h]; L(q,INK,27); L(q,l.skin,20); L(l.o==='panjabi'?q:q.slice(0,2),l.top,21); E(h[0],h[1],13,13,l.skin,INK,3.5); if(dark) A(.14,function(){ L(q,'#000',22) }) }
    function hem(w,fl,dr){ var x0=min(a[w][0],b[w][0])-fl, x1=max(a[w][0],b[w][0])+fl, yy=max(a[w][1],b[w][1])+dr; return 'M'+-B+',-14 L'+x0+','+yy+' Q'+(x0+x1)/2+','+(yy+12)+' '+x1+','+yy+' L'+B+',-14 z' }
    T(x,y,function(){
      A(.22*(1-p.air/260),function(){ E(sin(p.rot*PI/180)*180,4,62*(1-p.air/400),11,'#000') });
      X.translate(0,-p.air); X.rotate(p.rot*PI/180); X.scale(1/Math.sqrt(p.sy),p.sy); X.translate(0,hip);
      T(0,0,function(){ arm(p.aL,-B*.62,true) },{r:p.lean});
      drawLeg(a,true); drawLeg(b,false);
      if(long) N(hem('f',14,-12),l.o==='saree'?l.top:l.bot,INK,4); if(l.o==='frock') N(hem('k',30,0),l.top,INK,4); if(l.o==='panjabi') N(hem('k',18,-8),l.top,INK,4);
      T(0,0,function(){
        D('M'+-B+',2 L'+-B*.92+',-92 Q'+-B*.8+',-120 0,-120 Q'+B*.8+',-120 '+B*.92+',-92 L'+B+',2 Q0,12 '+-B+',2 z',l.top,INK,4);
        if(l.o!=='shirt'&&l.o!=='lungi') D('M'+(3-B)+',-14 H'+(B-3)+' V0 Q0,10 '+(3-B)+',0 z',l.top);
        if(l.o==='saree') D('M'+(2-B)+',-4 L'+B*.35+',-119 L'+B*.85+',-104 L'+B*.1+',4 z',l.bot,INK,3);
        if(l.o==='panjabi') [-112,-97,-82,-67].forEach(function(q){ E(4,q,3,3,l.top==='#ffffff'?'#999':'#fff') });
        T(0,-114,function(){ RR(-11,-20,22,28,9,l.skin,INK,3);
          T(2,-72,function(){
            if(l.h==='long') D('M-62,-10 Q-78,70 -48,88 L42,84 Q66,40 58,-10 z','#1f1a22',INK,4); if(l.h==='bun') E(-56,-22,25,25,'#1f1a22',INK,4);
            E(-50,6,12,12,l.skin,INK,4); D('M-56,-8 Q-56,-60 0,-60 Q58,-60 58,-6 Q58,60 4,60 Q-52,60 -56,-8 z',l.skin,INK,4);
            if(l.beard) D('M-46,18 Q-44,74 8,82 Q56,72 56,16 Q44,38 8,42 Q-28,40 -46,18 z',l.beard,INK,3);
            T(10,0,function(){ face(mood,talk,t,seed) });
            if(l.h==='cap') D('M-57,-20 Q-54,-74 2,-74 Q58,-74 59,-22 Q0,-36 -57,-20 z','#fdfdf8',INK,4);
            else if(l.h==='short') D('M-60,2 Q-70,-70 0,-74 Q66,-74 60,-18 Q44,-42 14,-38 Q-20,-34 -40,-30 Q-46,-12 -48,2 z','#1f1a22',INK,4);
            else if(l.h!=='bald') D('M-60,8 Q-68,-72 2,-72 Q68,-70 60,-10 Q46,-42 10,-52 Q-34,-40 -48,6 z','#1f1a22',INK,4);
            if(l.glass){ A(.25,function(){ E(-10,-6,18,18,'#bfe6ff'); E(32,-6,18,18,'#bfe6ff') }); E(-10,-6,18,18,0,INK,4); E(32,-6,18,18,0,INK,4); D('M8,-6 h6 M-28,-8 L-46,-4',0,INK,4) } }) },{r:p.head});
        arm(p.aR,B*.5,false) },{r:p.lean}) },{s:flip?-1:1,sy:1}) }

  // ---------- places ---------- world is 1080 units high, ground at G
  var G=900, SKY={day:['#4fb7f0','#d9f4ff'],sunset:['#5b3a8c','#ffb35c'],night:['#0b1233','#33407d'],storm:['#2e3a4d','#7d8b9c']}, TINT={sunset:['#ff7a2e',.18],night:['#0a1445',.4],storm:['#1d2a3d',.36]};
  function layer(c,W,H,d,f){ X.save(); var s=H/1080*(1+(c.z-1)*d)*1.03; X.translate(W/2+c.sx*d*H/1080,H/2+c.sy*d*H/1080); X.rotate(c.rot*d*PI/180); X.scale(s,s); X.translate(-960-(c.x-960)*d,-540-(c.y-540)*d); f(); X.restore() }
  function tree(x,y,s,kind,t){ var sw=sin(t*1.4+x)*2.2; T(x,y,function(){
      if(kind==='palm') T(0,0,function(){ D('M-13,0 Q6,-220 22,-430 L40,-428 Q26,-210 15,0 z','#8a5c36'); T(31,-430,function(){ [-172,-145,-110,-70,-35,-8,22].forEach(function(r){ T(0,0,function(){ D('M0,0 Q90,-46 190,16 Q90,-8 0,12 z',r%2?'#2f8f46':'#3aa856') },{r:r}) }); E(-10,14,15,15,'#5d7f2a'); E(15,17,15,15,'#6b8f31') },{r:sw}) },{r:sw*.7});
      else if(kind==='banana'){ RR(-14,-150,28,150,10,'#8db255'); T(0,-145,function(){ [-150,-118,-88,-58,-28].forEach(function(r){ T(0,0,function(){ D('M0,-8 Q90,-52 200,0 Q90,40 0,8 z',r%4?'#4fae4f':'#67c25f','#2f7d38',3) },{r:r}) }) },{r:sw}) }
      else { D('M-20,0 Q-10,-90 -14,-180 H14 Q10,-90 22,0 z','#7a4b2b'); T(0,-150,function(){ E(-62,-65,74,74,'#2f8f46'); E(62,-70,78,78,'#2f8f46'); E(0,-135,92,92,'#3aa856'); E(-26,-160,38,38,'#5cc673') },{r:sw}) } },{s:s}) }
  function hut(x,s,lit){ T(x,G,function(){ var K='#4b3021'; R(-170,-190,340,190,'#d8a467',K,5); D('M-225,-175 L-150,-330 H150 L225,-175 z','#c4882f',K,5); A(.4,function(){ for(var i=0;i<9;i++) D('M'+(-130+i*32)+',-325 L'+(-180+i*45)+',-180',0,K,3) }); R(-42,-135,84,135,'#6e4426',K,5); R(-125,-135,48,52,lit?'#ffd76a':'#4a3327',K,5); R(80,-135,48,52,lit?'#ffd76a':'#4a3327',K,5) },{s:s}) }
  function hills(y,c,k){ var d='M-1500,'+y; for(var i=0;i<12;i++) d+=' q210,'+(i%2?k:-k)+' 420,0'; D(d+' V1700 H-1500 z',c) }
  function sky(tm,c,W,H,t){ var g=X.createLinearGradient(0,0,0,H), i; g.addColorStop(0,SKY[tm][0]); g.addColorStop(.85,SKY[tm][1]); R(0,0,W,H,g);
    layer(c,W,H,0,function(){
      if(tm==='night'){ for(i=0;i<60;i++) (function(i){ A(.45+.5*sin(t*2+i),function(){ E(rnd('sx'+i)*2400-240,rnd('sy'+i)*600,1.5+rnd('sr'+i)*2.5,1.5+rnd('sr'+i)*2.5,'#fff') }) })(i); T(1130,190,function(){ A(.08,function(){ E(0,0,120,120,'#fff') }); D('M20,-76 A78,78 0 1 0 70,42 A62,62 0 1 1 20,-76 z','#fff3c4') }) }
      if(tm==='day') T(1130,190,function(){ for(i=0;i<12;i++) T(0,0,function(){ D('M-12,-96 L0,-138 L12,-96 z','#ffd21f') },{r:i*30+t*6}); E(0,0,82+sin(t*2)*2,82+sin(t*2)*2,'#ffe066','#ffb800',6) });
      if(tm==='sunset') E(1080,600,130,130,'#ffe08a') });
    layer(c,W,H,.12,function(){ for(var i=0;i<7;i++) T((i*520+t*(14+i*3)+900)%3600-900,110+i%3*95,function(){ var f=tm==='storm'?'#56616f':'#fff'; E(0,0,95,34,f); E(-32,-22,38,38,f); E(28,-30,48,48,f) },{s:.8+i%3*.25,a:tm==='night'?.14:.92}) }) }
  function place(pl,tm,c,W,H,t){ var dark=tm==='night'||tm==='storm', i, inside=pl==='room'||pl==='school'; if(!inside) sky(tm,c,W,H,t);
    if(pl==='village'||pl==='river'){
      layer(c,W,H,.3,function(){ hills(770,'#8fce8a',60); for(i=0;i<16;i++) tree(-900+i*240,775,.42,i%3?'':'palm',t) });
      layer(c,W,H,.6,function(){ hills(830,'#6fbe62',26); tree(250,850,.85,'palm',t); tree(2050,850,.8,'',t) });
      layer(c,W,H,1,function(){ R(-1500,G-40,5000,900,pl==='river'?'#59ad4d':'#7ccb5b');
        if(pl==='village'){ D('M-1500,935 Q960,905 3500,935 V1010 Q960,985 -1500,1010 z','#d9b77a'); hut(330,1,dark); hut(1660,.85,dark); tree(-60,G,1,'',t); tree(640,G,.8,'banana',t); tree(2060,G,1,'palm',t) }
        else { R(-1500,G+20,5000,900,'#3a9bd6'); A(.7,function(){ for(i=0;i<26;i++) T((i*293+t*50)%3600-800,950+i%5*38,function(){ D('M0,0 q22,-11 44,0 q22,11 44,0',0,'#bfe8ff',5) }) });
          T(1400-t*30,985+sin(t*1.6)*5,function(){ D('M-210,-22 Q0,52 210,-32 Q170,46 0,50 Q-170,46 -210,-22 z','#7a4a28','#3b2415',5); D('M-80,14 Q-74,-72 0,-74 Q74,-72 80,14 z','#c99a4b','#3b2415',5) },{r:sin(t*1.3)*1.6}) } }) }
    if(pl==='city'){
      [.3,.62].forEach(function(d,j){ layer(c,W,H,d,function(){ for(var i=0;i<18;i++){ var h=260+rnd('h'+j+i)*330, x=-900+i*205; R(x,860-h,190,h+300,j?['#e08e6d','#7fb3c8','#e3c16f'][i%3]:'#a9c3d6'); if(j) for(var r=0;r<Math.floor(h/62);r++) for(var k=0;k<3;k++) R(x+22+k*54,885-h+r*62,34,36,dark&&rnd('w'+i+r+k)<.6?'#ffe08a':'#3f5870') } }) });
      layer(c,W,H,1,function(){ R(-1500,850,5000,40,'#c8c8c8'); R(-1500,885,5000,900,'#4b4f59'); for(i=0;i<26;i++) R(-1400+i*190,1000,100,12,'#ffe27a');
        [120,1060,2000].forEach(function(x){ T(x,862,function(){ R(-6,-390,12,390,'#333a45'); D('M0,-385 h72',0,'#333a45',10); E(82,-378,25,11,dark?'#fff2b0':'#dfe4ea'); if(dark) A(.2,function(){ D('M62,-370 L-40,0 H210 L102,-370 z','#ffe89a') }) }) }) }) }
    if(inside) layer(c,W,H,1,function(){ R(-1500,-700,5000,1560,pl==='room'?'#f3cf9f':'#cfe5d2'); R(-1500,850,5000,20,'#8a5a3a'); R(-1500,868,5000,900,'#c58b5a');
        if(pl==='room'){ T(700,330,function(){ R(-130,-140,260,280,SKY[tm][0],'#7a4b2b',16); D('M0,-140 V140 M-130,0 H130',0,'#7a4b2b',9); [-1,1].forEach(function(s){ N('M'+s*170+',-165 Q'+s*(95+sin(t*1.5)*9)+',0 '+s*160+',175 H'+s*195+' V-165 z','#d9534f') }) });
          T(1390,850,function(){ RR(-250,-150,500,105,22,'#4f7cac'); RR(-270,-85,540,70,20,'#3d6591') });
          T(1050,-20,function(){ R(-5,-300,10,390,'#555'); for(var i=0;i<3;i++){ var q=cos(t*9+i*2.1); E(q*100,95,abs(q)*78+12,9,'#7a4b2b') } E(0,92,22,22,'#444') }) }
        else { RR(620,230,680,360,8,'#1f5a43','#8a5a3a',18); Tx('অ আ ক খ',960,440,100,'#f4fff6'); [330,1590].forEach(function(x){ T(x,880,function(){ RR(-120,-120,240,24,5,'#a8683a','#4b3021',5); R(-105,-96,18,96,'#a8683a','#4b3021',5); R(87,-96,18,96,'#a8683a','#4b3021',5) }) }) } }) }
  function weather(k,tm,W,H,t){ var u=H/1080, i;
    if(k==='rain') A(.5,function(){ for(i=0;i<110;i++){ var z=.5+rnd('z'+i)*.8, y=(rnd('y'+i)+t*1.7*z)%1*(H+200)-100, x=rnd('x'+i)*(W+200)-y*.12; L([[x,y],[x-7*z*u,y+55*z*u]],'#d5ecff',3*z*u) } });
    if(k==='leaves') for(i=0;i<22;i++) T(rnd('x'+i)*W+sin(t*2+i)*60,(rnd('p'+i)+t*.16)%1*(H+60)-30,function(){ D('M0,-14 Q16,0 0,16 Q-16,0 0,-14',['#e8a33d','#7fb547','#d9653b'][i%3]) },{r:t*90+i*40,s:u});
    if(k==='fireflies') for(i=0;i<30;i++) T(rnd('x'+i)*W+sin(t*.7+i)*50,H*(.4+rnd('y'+i)*.5)+cos(t*.9+i*2)*34,function(){ A(.25,function(){ E(0,0,14*u,14*u,'#e9ff70') }); E(0,0,5*u,5*u,'#e9ff70') },{a:sin(t*2.4+i*1.7)});
    if(tm==='storm'){ var q=(t-.9)%4; if(q>0&&q<.4) A(key(q,[0,.07,.13,.2,.4],[.55,.1,.4,.2,0]),function(){ R(0,0,W,H,'#fff') }) } }

  // ---------- effects ----------
  function sign(k,x,y,t,s){ if(t<0) return; var st=back(t/.3)*s, i;
    function rise(n,hz,f){ for(var i=0;i<n;i++){ var p=(t*hz+i/n)%1; T(sin(p*6+i*2)*24+(i-(n-1)/2)*42,-p*150,function(){ f(i) },{s:.5+p*.8,a:min(1,p*6,(1-p)*3)}) } }
    T(x,y,function(){
      if(k==='sweat') for(i=0;i<3;i++){ var p=(t*1.5+i/3)%1; T(62+i*14+p*34,10-sin(p*3)*34+i*12,function(){ D('M0,-16 Q15,6 0,14 Q-15,6 0,-16','#6cc6ff',INK,3) },{r:40+i*12,a:1-p}) }
      if(k==='anger') T(58,-6,function(){ D('M-26,-9 Q-9,-9 -9,-26 M26,-9 Q9,-9 9,-26 M-26,9 Q-9,9 -9,26 M26,9 Q9,9 9,26',0,'#e8202a',10) },{s:1+sin(t*12)*.12});
      if(k==='hearts') rise(5,.6,function(){ D('M0,14 C-34,-8 -17,-34 0,-16 C17,-34 34,-8 0,14 z','#ff3b6b',INK,4) });
      if(k==='notes') rise(4,.6,function(i){ D('M-8,16 V-24 L18,-30 V10',0,['#ff9f1c','#2ec4b6','#e71d36'][i%3],8); });
      if(k==='sleep') rise(3,.45,function(){ D('M-14,-16 H14 L-14,16 H14',0,INK,15); D('M-14,-16 H14 L-14,16 H14',0,'#fff',8) });
      if(k==='dizzy') for(i=0;i<4;i++){ var a=t*5+i*PI/2; T(cos(a)*82,sin(a)*20-14,function(){ D('M0,-20 L6,-6 L20,-6 L9,4 L13,19 L0,10 L-13,19 L-9,4 L-20,-6 L-6,-6 z','#ffd21f',INK,3) },{s:1+sin(a)*.25}) }
      if(k==='idea') T(0,-50,function(){ for(i=0;i<8;i++) T(0,0,function(){ D('M0,-66 V-88',0,'#ffb800',9) },{r:i*45+22,s:1+sin(t*8)*.06}); D('M-18,34 Q-20,18 -32,4 A42,42 0 1 1 32,4 Q20,18 18,34 z','#ffe14d',INK,5); RR(-17,34,34,19,5,'#9aa3ad',INK,5) },{s:.85});
      if(k==='question') T(0,0,function(){ Tx('?',0,-10,120,'#4db5ff',INK,14) },{r:sin(t*4)*8});
      if(k==='surprise') T(0,0,function(){ Tx('!',0,-10,120,'#ff3d2e',INK,14) },{r:sin(t*30)*5*Math.exp(-t*3)});
      if(k==='gloom') A(.75,function(){ for(i=0;i<6;i++) L([[-60+i*24,-30],[-60+i*24,20+i%2*24+sin(t*2+i)*6]],'#4b4a8f',6) }) },{s:st}) }
  function impact(x,y,t,word,s){ if(t<0||t>1.1) return; var k=back(t/.25)*(t>.95?(1.1-t)/.15:1);
    function star(R0,r0){ var d=''; for(var i=0;i<28;i++){ var a=i/28*PI*2, q=(i%2?r0:R0)*(.88+rnd('b'+i)*.24); d+=(i?'L':'M')+cos(a)*q*1.25+','+sin(a)*q } return d+'z' }
    T(x,y,function(){ D(star(210,135),'#ff3d2e',INK,8); D(star(160,105),'#ffe14d'); Tx(word,0,34,word.length>6?80:105,'#fff',INK,18) },{r:-8+sin(t*40)*3*Math.exp(-t*6),s:max(0,k)*s}) }
  function dust(x,y,t){ if(t<0||t>.6) return; var p=t/.6; A((1-p)*.85,function(){ for(var i=0;i<8;i++){ var r=(12+rnd('r'+i)*16)*(.5+p); E(x+(i%2?1:-1)*(30+rnd('d'+i)*110)*Math.sqrt(p),y-rnd('e'+i)*46*p-6,r,r,'#e6d3ae','#b99f70',2.5) } }) }
  function lines(kind,W,H,t,dur){ if(t<0||t>dur) return; A(min(.85,t*7,(dur-t)*6),function(){ var i, s=Math.floor(t*15), Q=Math.hypot(W,H); X.fillStyle='#fff';
      if(kind==='speed') for(i=0;i<26;i++) X.fillRect(W*(1.2-(rnd('p'+i)+t*1.65)%1.4*1.4),rnd('y'+i)*H,W*(.15+rnd('l'+i)*.3),H*.005);
      else for(i=0;i<56;i++){ var a=i/56*PI*2+rnd('a'+s+i)*.08, r=min(W,H)*(.46+rnd('r'+s+i)*.16), q=.007+rnd('q'+s+i)*.012; X.beginPath(); X.moveTo(W/2+cos(a)*r,H/2+sin(a)*r); X.lineTo(W/2+cos(a-q)*Q,H/2+sin(a-q)*Q); X.lineTo(W/2+cos(a+q)*Q,H/2+sin(a+q)*Q); X.fill() } }) }
  function party(kind,W,H,t){ if(t<0) return; var u=H/1080; for(var i=0;i<70;i++){ var s=i%2?1:-1, q=t-rnd('d'+i)*.25; if(q<=0) continue; var y=H*1.02-(1.1+rnd('u'+i)*.9)*H*q+.62*H*q*q; if(y>H*1.1) continue;
      T((s>0?0:W)+s*(.15+rnd('v'+i)*.75)*W*(1-Math.exp(-q*2.2)),y,function(){ if(kind==='money'){ RR(-46,-24,92,48,5,'#4caf6a','#1f6b38',4); E(0,0,15,15,'#d9f5df'); Tx('৳',0,10,26,'#1f6b38') } else R(-11,-17,22,34,['#ff3d2e','#ffd21f','#2ec4b6','#4d7cff','#ff6fb5'][i%5]) },{r:q*160+i*30,s:u,sy:u*cos(q*9+i)}) } }
  function cover(kind,c,after,W,H){ if(c<=0||!kind) return; var K='#1d1530', i, k;
    if(kind==='iris'){ var r=Math.hypot(W,H)/2*(1-c); X.fillStyle=K; X.beginPath(); X.rect(0,0,W,H); if(r>1) X.arc(W/2,H/2,r,0,PI*2,true); X.fill('evenodd') }
    if(kind==='slices') for(i=0;i<6;i++){ k=clamp(c*1.6-(after?5-i:i)*.12,0,1); R(after?W*(1-k):0,i*H/6-1,W*k,H/6+2,i%2?K:'#ffd21f') }
    if(kind==='clouds') [0,1].forEach(function(s){ var x=s?W*(1-c*.62):-W+W*c*.62; R(x,0,W,H,'#fff'); for(i=0;i<9;i++){ var q=H*(.09+rnd('c'+s+i)*.05); E(s?x:x+W,i*H/8,q,q,'#fff') } });
    if(kind==='ink') for(i=0;i<28;i++){ var z=max(W/7,H/4)*.8*clamp(c*1.5-rnd('k'+i)*.5,0,1); E((i%7+.5)*W/7,(Math.floor(i/7)+.5)*H/4,z,z,K) } }

  // ---------- Bangla text: whole words only, so joined letters never break ----------
  function wrap(s,px,w){ X.font='700 '+px+'px HS,sans-serif'; var out=[], ln=''; s.split(/\s+/).forEach(function(q){ var n=ln?ln+' '+q:q; if(ln&&X.measureText(n).width>w){ out.push(ln); ln=q } else ln=n }); if(ln) out.push(ln); return out }
  // hx,hy = just above the head on screen
  function bubble(text,hx,hy,t,shout,W,H,shown){ var u=min(W,H)/1080, px=(shout?66:58)*u, wd=min(W*.8,700*u), ls=wrap(text,px,wd), lh=px*1.36, w=0, i;
    ls.forEach(function(s){ w=max(w,X.measureText(s).width) }); w+=64*u; var h=ls.length*lh+30*u, x=clamp(hx-w/2,16*u,W-w-16*u), y=max(14*u,hy-h-44*u), k=max(0,back(t/.25)), f=shout?'#ffe14d':'#fff', tx=clamp(hx,x+50*u,x+w-50*u), by=y+h;
    T(hx,hy,function(){ X.translate(-hx,-hy); RR(x,y,w,h,min(h/2,(shout?14:36)*u),f,INK,6*u);
      X.beginPath(); X.moveTo(tx-22*u,by-2*u); X.lineTo(hx,by+40*u); X.lineTo(tx+22*u,by-2*u); X.fillStyle=f; X.fill(); X.strokeStyle=INK; X.lineWidth=6*u; X.stroke(); R(tx-19*u,by-7*u,38*u,8*u,f);
      var left=shown; ls.forEach(function(s,i){ var q=s.split(' '), n=min(q.length,left); left-=n; if(n>0){ X.font='700 '+px+'px HS,sans-serif'; Tx(q.slice(0,n).join(' '),x+w/2-X.measureText(s).width/2,y+15*u+lh*(i+.76),px,INK,0,0,'left') } }) },{s:k}) }
  function caption(text,W,H,now,y){ var u=min(W,H)/1080, px=66*u, n=0; wrap(text,px,W*.86).forEach(function(s,i,al){ X.font='700 '+px+'px HS,sans-serif'; var x=W/2-X.measureText(s).width/2, yy=H*y+(i-al.length+1)*px*1.35, sp=X.measureText(' ').width;
      s.split(' ').forEach(function(q){ var w=X.measureText(q).width; Tx(q,x,yy,px,n===now?'#ffd21f':'#fff',INK,px*.2,'left'); x+=w+sp; n++ }) }) }
  function title(text,W,H,t,y){ var u=min(W,H)/1080, px=100*u, n=0; wrap(text,px,W*.88).forEach(function(s,i){ X.font='700 '+px+'px HS,sans-serif'; var x=W/2-X.measureText(s).width/2, sp=X.measureText(' ').width;
      s.split(' ').forEach(function(q){ X.font='700 '+px+'px HS,sans-serif'; var w=X.measureText(q).width, k=back((t-n*.1)/.35), m=n; if(t>n*.1) T(x+w/2,H*y+i*px*1.3+(1-k)*60*u,function(){ Tx(q,0,0,px,m%3===1?'#ffd21f':'#fff',INK,px*.18) },{s:.5+k*.5,r:(1-k)*(m%2?10:-10)}); x+=w+sp; n++ }) }) }

  // ================= story =================
  var SK='pm_toon', S, sel=0, C, ready=false, VO={}, vid=0;                    // VO: line id -> {buf, lv} voices, kept only while the page is open
  function look(c){ var l=LOOK[c.look]?LOOK[c.look][1]:LOOK.chele[1], o={}; for(var k in l) o[k]=l[k]; if(c.col) o.top=c.col; return o }
  function who(){ return {act:'idle',mood:'normal',sign:'',move:''} }
  function scene(o){ var s={place:'village',time:'day',sky:'',cam:'auto',fx:'',word:'ধপাস!',title:'',cut:'iris',a:-1,b:-1,A:who(),B:who(),L:[]}; for(var k in o) s[k]=o[k]; return s }
  function clean(o){ // saved data may be old or broken: keep only what fits
    if(!o||!Array.isArray(o.sc)||!o.sc.length||!Array.isArray(o.cast)||!o.cast.length) return null;
    function ok(list,v,d){ return list.some(function(x){return x[0]===v})?v:d }
    o.cast=o.cast.slice(0,8).map(function(c){ return {name:String(c.name||'').slice(0,20),look:LOOK[c.look]?c.look:'chele',col:/^#[0-9a-f]{6}$/i.test(c.col)?c.col:''} });
    o.sc=o.sc.slice(0,20).map(function(s){ s=scene(s); s.place=ok(PLACE,s.place,'village'); s.time=ok(TIME,s.time,'day'); s.sky=ok(SKYFX,s.sky,''); s.cam=ok(CAM,s.cam,'auto'); s.fx=ok(FX,s.fx,''); s.cut=ok(CUT,s.cut,'iris'); s.title=String(s.title||'').slice(0,80); s.word=String(s.word||'').slice(0,12);
      ['a','b'].forEach(function(k){ if(!o.cast[s[k]]) s[k]=-1; var K=k.toUpperCase(), p=s[K]||who(); s[K]={act:ok(ACT,p.act,'idle'),mood:ok(MOOD,p.mood,'normal'),sign:ok(SIGN,p.sign,''),move:ok(MOVE,p.move,'')} });
      s.L=(Array.isArray(s.L)?s.L:[]).slice(0,8).map(function(l){ return {id:++vid,w:/^[abn]$/.test(l.w)?l.w:'n',m:l.m?ok(MOOD,l.m,''):'',t:String(l.t||'').slice(0,200)} }); return s });
    return {size:o.size==='16:9'?'16:9':'9:16',text:o.text==='cap'||o.text==='no'?o.text:'bub',sfx:o.sfx!==false,mark:String(o.mark||'').slice(0,30),raw:String(o.raw||'').slice(0,6000),cast:o.cast,sc:o.sc} }
  function persist(){ try{ localStorage.setItem(SK,JSON.stringify(S)) }catch(e){} }

  var MOODW=[['cry',/কাঁদ|কান্না|হায় হায়/],['laugh',/হাহা|হা হা|হাসতে|হাসি/],['angry',/রাগ|চুপ কর|চোর/],['shock',/ভয়|বাঁচাও|ভূত|অবাক|চমক|কী!|একি/],['love',/ভালোবাস/],['sleepy',/ঘুম/],['sad',/দুঃখ|মন খারাপ|কষ্ট/],['happy',/খুশি|আনন্দ|ধন্যবাদ|দারুণ|বাহ/]];
  var ACTW=[['fall',/আছাড়|পড়ে গে|ধপাস/],['dance',/নাচ/],['jump',/লাফ/],['clap',/হাততালি/],['think',/ভাবছ|ভাবতে|ভাবল|চিন্তা/],['shock',/চমকে/],['wave',/হাত নাড়|সালাম|আসসালামু/],['point',/ওই দেখ|ওই যে|আঙুল/],['sad',/মন খারাপ/]];
  var SIGNW={cry:'gloom',angry:'anger',shock:'surprise',love:'hearts',sleepy:'sleep',sad:'gloom'};
  function find(list,t){ for(var i=0;i<list.length;i++) if(list[i][1].test(t)) return list[i][0]; return '' }
  function heading(t,s){ var p=find([['river',/নদী|ঘাট|নৌকা|পুকুর/],['city',/শহর|রাস্তা|ঢাকা/],['school',/স্কুল|ক্লাস|মাদ্রাসা/],['room',/ঘর|বাড়ির ভেতর|অফিস|দোকান/],['village',/গ্রাম|মাঠ|উঠান/]],t), m=find([['storm',/ঝড়/],['night',/রাত/],['sunset',/বিকেল|বিকাল|সন্ধ্যা/],['day',/দিন|সকাল|দুপুর/]],t);
    if(p) s.place=p; s.sky=find([['rain',/বৃষ্টি|ঝড়/],['fireflies',/জোনাকি/],['leaves',/পাতা/]],t); s.time=m||(s.sky==='fireflies'?'night':'day'); if(/উৎসব|ঈদ|জয়/.test(t)) s.fx='confetti'; if(/টাকা/.test(t)) s.fx='money' }
  function guessLook(n,used){ var g=find([['dada',/দাদা|নানা|চাচা|বুড়ো/],['ma',/মা$|মা |আম্মা|দাদি|নানি|খালা/],['huzur',/হুজুর|ইমাম|মাওলানা/],['sir',/স্যার|মাস্টার|বস|ডাক্তার|শিক্ষক/],['kaka',/কাকা|মামা|দোকানদার|বাবা|আব্বা/],['meye',/মিনা|মেয়ে|খুকি|টুনি|রিমি/],['apa',/আপা|ভাবি|বউ|ম্যাডাম/],['juba',/ভাই|রহিম|যুবক/]],n); if(g&&used.indexOf(g)<0) return g; for(var i=0,o=['chele','juba','meye','kaka','apa','sir','dada','ma','huzur'];i<o.length;i++) if(used.indexOf(o[i])<0) return o[i]; return 'chele' }
  // "নাম (ভাব): কথা" = speech, "[গ্রাম, রাত]" = new scene, anything else = narrator
  function parse(raw){ var cast=[], sc=[], cur=null, head={place:'village',time:'day',sky:''}, cuts=['iris','slices','clouds','ink'], fresh=true, full=false, ttl='';
    function open(){ cur=scene({place:head.place,time:head.time,sky:head.sky,cut:cuts[sc.length%4]}); if(sc.length&&!cur.title&&head.fx) cur.fx=head.fx; sc.push(cur); fresh=false; if(ttl){ cur.title=ttl; ttl='' } }
    raw.replace(/\r/g,'').split('\n').forEach(function(ln){ ln=ln.replace(/^[\s*#>•–-]+/,'').replace(/\*+/g,'').trim(); if(!ln){ fresh=true; return }
      var h=/^[\[【(]([^\])】]+)[\])】]\s*$/.exec(ln)||/^(?:দৃশ্য|সিন|scene)\s*[০-৯\d]*\s*[:：.\-–]?\s*(.*)$/i.exec(ln);
      if(h){ head.sky=''; head.fx=''; heading(h[1],head); fresh=true; return }
      if(sc.length>=20&&(fresh||!cur||cur.L.length>=4)){ full=true; return }
      var tm=/^(?:শিরোনাম|টাইটেল|title)\s*[:：]\s*(.+)$/i.exec(ln); if(tm){ if(fresh||!cur) ttl=tm[1].slice(0,80); else cur.title=tm[1].slice(0,80); return }
      var m=/^([^:：।?!]{1,24})[:：]\s*(.+)$/.exec(ln), w='n', text=ln, hint='';
      if(m){ var nm=m[1], pr=/[(（]([^)）]*)[)）]/.exec(nm); if(pr){ hint=pr[1]; nm=nm.replace(pr[0],'') } nm=nm.trim(); text=m[2]; pr=/^[(（]([^)）]*)[)）]\s*/.exec(text); if(pr){ hint+=' '+pr[1]; text=text.slice(pr[0].length) }
        if(!/^(?:বর্ণনা|বর্ণনাকারী|ন্যারেটর|narrator)$/i.test(nm)){ var id=-1; cast.forEach(function(c,i){ if(c.name===nm) id=i });
          if(id<0){ if(cast.length<8){ cast.push({name:nm.slice(0,20),look:guessLook(nm,cast.map(function(c){return c.look})),col:''}); id=cast.length-1 } else id=0 }
          if(fresh||!cur||cur.L.length>=4||(cur.a!==id&&cur.b!==id&&cur.a>=0&&cur.b>=0)) open();
          if(cur.a===id) w='a'; else if(cur.b===id) w='b'; else if(cur.a<0){ cur.a=id; w='a' } else { cur.b=id; w='b' } } }
      if(w==='n'){ if(fresh||!cur||cur.L.length>=4) open() }
      text=text.trim(); if(!text) return; var all=(hint+' '+text).replace(/(?:কাঁদিস|কাঁদো|কেঁদো|কাঁদবে|কাঁদবেন|ভয় পেও|ভয় পেয়ো|ভয় পাবেন|রাগ করো|রাগ কোরো|রাগ করবেন|চিন্তা করো|চিন্তা কোরো|ঘুমাবো) না|ভয় (?:নেই|নাই)|চিন্তা (?:নেই|নাই)/g,''), P=cur[w==='b'?'B':'A'], mo=find(MOODW,hint)||find(MOODW,all), ac=find(ACTW,all);
      cur.L.push({id:++vid,w:w,m:w==='n'?'':mo,t:text.slice(0,200)}); if(w==='n'){ cast.forEach(function(c,i){ if(text.indexOf(c.name)>-1){ if(cur.a===i) P=cur.A; else if(cur.b===i) P=cur.B; else if(cur.a<0){ cur.a=i; P=cur.A } else if(cur.b<0){ cur.b=i; P=cur.B } } }) }
      if(mo&&P.mood==='normal'){ P.mood=mo; P.sign=P.sign||SIGNW[mo]||'' } if(ac&&P.act==='idle'){ P.act=ac; if(ac==='fall'){ P.mood='shock'; P.sign=''; cur.fx='impact' } }
      if(!P.move){ if(/দৌড়ে/.test(all)) P.move='runin'; else if(/হেঁটে|এলো|আসলো|ঢুকলো/.test(all)) P.move='in'; else if(/চলে গে/.test(all)) P.move='out' } });
    sc.forEach(function(s,i){ if(s.a<0&&s.b<0&&cast.length) s.a=0; if(i&&s.a>=0&&sc[i-1].a!==s.a&&sc[i-1].b!==s.a&&!s.A.move) s.A.move='in' });
    if(ttl&&sc.length&&!cur.title) cur.title=ttl;
    return {cast:cast,sc:sc.filter(function(s){return s.L.length||s.title}),full:full} }

  // ================= timeline =================
  function lineDur(l){ var v=VO[l.id]; return v?v.buf.duration+.3:max(1.5,l.t.split(/\s+/).length*.36+.9) }
  function lead(s){ return s.A.move==='runin'||s.B.move==='runin'?1.1:s.A.move==='in'||s.B.move==='in'?1.7:.55 }
  function plan(s){ var t=lead(s), at=s.L.map(function(l){ var a=t; t+=lineDur(l); return a }); var talk=t; if(!s.L.length) t+=2; t+=s.A.move==='out'||s.B.move==='out'?1.5:.6; if(s.fx||s.A.act==='fall'||s.B.act==='fall') t=max(t,lead(s)+2.4); return {at:at,talk:s.L.length?talk:t-(s.A.move==='out'||s.B.move==='out'?1.5:0),dur:t} }
  function timeline(){ var t=0; return S.sc.map(function(s){ var p=plan(s); p.t0=t; p.s=s; t+=p.dur; return p }) }
  function total(){ return S.sc.reduce(function(a,s){return a+plan(s).dur},0) }
  function mouth(l,t){ var v=VO[l.id]; if(t<0||t>lineDur(l)-.3) return 0; if(v){ var i=Math.floor(t*30); return ((v.lv[i-1]||0)+(v.lv[i]||0)*2)/3 }
    var q=t*9, i=Math.floor(q); function f(n){ return rnd(l.id+'m'+n)<.22?0:.25+rnd(l.id+'n'+n)*.7 } return mix(f(i),f(i+1),q-i) }

  function drawScene(p,t,W,H){ var s=p.s, tall=H>W, gap=tall?140:270, li=-1, i; for(i=0;i<p.at.length;i++) if(t>=p.at[i]) li=i; if(li>=0&&t>=p.at[li]+lineDur(s.L[li])) li=-1;
    var cur=li<0?null:s.L[li], ld=lead(s), two=s.a>=0&&s.b>=0, Y=s.place==='river'?G+10:G+60, half=1080*W/H/2+120;
    function pos(k){ var P=s[k], left=k==='A', home=two?960+(left?-gap:gap):960, from=home+(left?-1:1)*(half+(two?0:60)), x=home, mv='', fl=!left, md=P.move==='runin'?.9:1.5;
      if((P.move==='in'||P.move==='runin')&&t<md){ x=mix(from,home,t/md); mv=P.move==='in'?'walk':'run' } if(P.move==='out'&&t>p.talk){ x=mix(home,from,(t-p.talk)/1.5); mv='walk'; fl=!fl } if(!two&&!left) fl=true; return {x:x,mv:mv,fl:fl,home:home} }
    var pa=s.a>=0?pos('A'):null, pb=s.b>=0?pos('B'):null, hit=max(s.A.act==='fall'?1:0,s.B.act==='fall'?1:0)?ld+.45:ld, c={x:960,y:540,z:1,sx:sin(t*.9)*4,sy:cos(t*.7)*3,rot:0};
    // camera: eased zoom toward whoever is speaking
    if(s.cam==='in') { var z=ease(t/p.dur); c.z=1+z*.28; c.y=540+z*90 } else if(s.cam==='pan') c.x=960+mix(-90,90,ease(t/p.dur))*(tall?.6:1);
    else if(s.cam==='auto') s.L.forEach(function(l,i){ if(l.w==='n') return; var q=l.w==='a'?pa:pb; if(!q) return; var k=ease((t-p.at[i])/.5)*(1-ease((t-p.at[i]-lineDur(l)+.1)/.5)); c.x+=(q.home-960)*k*(tall?.3:.55); c.z+=(tall?.1:.2)*k; c.y+=(tall?40:70)*k });
    if(tall){ var fk=ease((t-ld)/.5); if(pa&&s.A.act==='fall') c.x+=(pa.x-170-c.x)*fk; else if(pb&&s.B.act==='fall') c.x+=(pb.x+170-c.x)*fk }
    if(s.fx==='impact'&&t>=hit){ var e=Math.exp(-(t-hit)*7), f=t*30; c.sx+=sin(f*2.4)*26*e; c.sy+=cos(f*2.9)*20*e; c.rot=sin(f*1.7)*.7*e }
    place(s.place,s.time,c,W,H,t);
    if(s.fx==='confetti'||s.fx==='money') party(s.fx,W,H,t-ld);
    var heads={};
    layer(c,W,H,1,function(){ [['A',pa,s.a,'a'],['B',pb,s.b,'b']].forEach(function(r){ var q=r[1]; if(!q) return; var P=s[r[0]], ca=S.cast[r[2]], ac=q.mv||(t<ld-.05&&/^(fall|shock|wave|point)$/.test(P.act)?'idle':P.act), at=q.mv?t:t-ld;
        if(q.mv==='run') dust(q.x,Y,(t*3.3%1)*.6);
        person(q.x,Y,q.fl,ac,at,cur&&cur.w===r[3]&&cur.m||P.mood,cur&&cur.w===r[3]?mouth(cur,t-p.at[li]):0,look(ca),ca.name+r[2],t);
        if(P.act==='fall') dust(q.x+(q.fl?170:-170),Y,t-ld-.45); heads[r[3]]=[q.x,Y-(ac==='jump'?500:395),!!q.mv,ac==='fall'&&t>ld] }) });
    if(TINT[s.time]){ X.save(); X.globalCompositeOperation='multiply'; X.globalAlpha=TINT[s.time][1]*(s.place==='room'||s.place==='school'?.45:1); R(0,0,W,H,TINT[s.time][0]); X.restore() }
    layer(c,W,H,1,function(){ [['A','a'],['B','b']].forEach(function(r){ var h=heads[r[1]], g=s[r[0]].sign; if(h&&g&&!h[2]&&!h[3]&&!(S.text==='bub'&&cur&&cur.w===r[1]&&!/^(sweat|anger)$/.test(g))) sign(g,h[0],h[1]+18,t-ld,.9) });
      if(s.fx==='impact'){ var fx=s.A.act==='fall'&&pa?pa.x-170:s.B.act==='fall'&&pb?pb.x+170:960; impact(fx,Y-(s.A.act==='fall'||s.B.act==='fall'?320:230),t-hit,s.word||'ধুম!',tall?.72:.9) } });
    weather(s.sky,s.time,W,H,t);
    if(s.fx==='focus'||s.fx==='impact') lines('focus',W,H,t-hit,s.fx==='focus'?1.4:.6); if(s.fx==='speed') lines('speed',W,H,t-.1,p.dur-.4);
    if(s.title) title(s.title,W,H,t-.2,tall?.16:.17);
    if(cur&&S.text!=='no'){ var lt=t-p.at[li], n=cur.t.split(/\s+/).length, d=lineDur(cur)-.35, h=heads[cur.w]; if(S.text==='bub'&&h){ var k=H/1080*(1+(c.z-1))*1.03; bubble(cur.t,W/2+(c.sx*H/1080)+(h[0]-c.x)*k,H/2+(c.sy*H/1080)+(h[1]-c.y)*k,lt,/!\s*$/.test(cur.t)&&/shock|angry/.test(cur.m||s[cur.w.toUpperCase()].mood),W,H,Math.floor(lt/min(d,n*.2)*n)+1) } else caption(cur.t,W,H,min(n-1,Math.floor(lt/d*n)),tall?.86:.93) }
    if(S.mark){ var u=min(W,H)/1080; X.font='700 '+34*u+'px HS,sans-serif'; var mw=X.measureText(S.mark).width; A(.8,function(){ RR(W-mw-52*u,H-66*u,mw+36*u,48*u,24*u,'#2b2233'); Tx(S.mark,W-mw-34*u,H-31*u,34*u,'#ffd21f',0,0,'left') }) } }
  function frame(ctx,W,H,tl,t){ X=ctx; X.setTransform(1,0,0,1,0,0); X.globalAlpha=1; X.lineCap=X.lineJoin='round'; var i=0; while(i<tl.length-1&&t>=tl[i+1].t0) i++; var p=tl[i], q=t-p.t0, d=.32; drawScene(p,clamp(q,0,p.dur),W,H);
    if(i<tl.length-1&&p.dur-q<d) cover(p.s.cut,ease(1-(p.dur-q-.03)/d),false,W,H); else if(i&&q<d) cover(tl[i-1].s.cut,ease(1-(q-.03)/d),true,W,H); return i }

  // ================= sound =================
  var AC=null, SND={}, SV={click:.35,impact:.5,boom:.45,ding:.35,whoosh:.4,cash:.4,cam:.35};
  function ac(){ if(!AC) AC=new (window.AudioContext||window.webkitAudioContext)(); if(AC.state!=='running'&&AC.resume) AC.resume(); return AC }
  function decode(ab){ return new Promise(function(ok,no){ var r=ac().decodeAudioData(ab,ok,no); if(r&&r.catch) r.catch(no) }) }
  function loadSnd(){ return Promise.all(Object.keys(SV).map(function(k){ return SND[k]?0:fetch('snd/'+k+'.mp3').then(function(r){ if(!r.ok) throw 0; return r.arrayBuffer() }).then(decode).then(function(b){SND[k]=b}).catch(function(){}) })) }
  function levels(b){ var w=b.getChannelData(0), n=Math.floor(b.sampleRate/30), o=[], i, j, s, e; for(i=0;i<w.length;i+=n){ s=0; e=min(w.length,i+n); for(j=i;j<e;j+=4) s+=w[j]*w[j]; o.push(Math.sqrt(s/(n/4))) } var top=o.slice().sort(function(a,b){return a-b})[Math.floor(o.length*.95)]||1; return o.map(function(v){return clamp((v/top-.12)*1.15,0,1)}) }
  function events(tl){ var ev=[]; tl.forEach(function(p,i){ var s=p.s, ld=lead(s), fall=s.A.act==='fall'||s.B.act==='fall';
      s.L.forEach(function(l,k){ var t=p.t0+p.at[k]; if(VO[l.id]) ev.push([t,VO[l.id].buf,1]); else if(S.sfx&&S.text==='bub'&&l.w!=='n') ev.push([t,'click']) });
      if(!S.sfx) return; if(s.fx==='impact'||fall){ ev.push([p.t0+ld+(fall?.45:0),'impact']); ev.push([p.t0+ld+(fall?.45:0),'boom']) } else if(s.fx==='focus') ev.push([p.t0+ld,'cam']); if(s.fx==='money') ev.push([p.t0+ld,'cash']); if(s.fx==='confetti') ev.push([p.t0+ld-.2,'whoosh']); if(s.A.sign==='idea'||s.B.sign==='idea') ev.push([p.t0+ld,'ding']); if(s.time==='storm') ev.push([p.t0+.9,'boom']) });
    return ev.map(function(e){ return typeof e[1]==='string'?[max(0,e[0]),SND[e[1]],SV[e[1]]]:e }).filter(function(e){return e[1]}) }

  // ================= play / record =================
  var run=null;                                                                 // {src, raf, rec, stop}
  function stop(){ if(!run) return; var r=run; run=null; cancelAnimationFrame(r.raf); r.src.forEach(function(s){ try{s.stop()}catch(e){} }); if(r.lock) r.lock.release().catch(function(){}); if(r.rec&&r.rec.state!=='inactive') r.rec.stop(); buttons() }
  function sched(tl,from,t0,out,r){ events(tl).forEach(function(e){ var d=e[0]-from; if(d<-.05) return; var s=AC.createBufferSource(), g=AC.createGain(); s.buffer=e[1]; g.gain.value=e[2]; s.connect(g); g.connect(out); s.start(t0+max(0,d)); r.src.push(s) }) }
  function play(from,to){ stop(); ac(); var tl=timeline(), r=run={src:[]}; to=to||total(); buttons();
    loadSnd().then(function(){ if(run!==r) return; var t0=AC.currentTime+.08, wall=performance.now()+80, x=C.getContext('2d'); if(AC.state==='running') sched(tl,from,t0,AC.destination,r);
      (function step(){ if(run!==r) return; var t=from+max(0,AC.state==='running'?AC.currentTime-t0:(performance.now()-wall)/1000); if(t>=to){ stop(); still(); return } mark(frame(x,C.width,C.height,tl,t)); $('tnBar').style.width=t/total()*100+'%'; r.raf=requestAnimationFrame(step) })() }) }
  function mime(){ var l=['video/mp4;codecs=avc1.640028,mp4a.40.2','video/mp4;codecs=avc1.42E028,mp4a.40.2','video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/mp4;codecs=avc1.42E028,opus','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm','video/mp4']; for(var i=0;i<l.length;i++) if(window.MediaRecorder&&MediaRecorder.isTypeSupported(l[i])) return l[i]; return '' }
  var OUT=null;                                                                 // finished video, dropped on any change
  function record(){ var m=mime(), cv=document.createElement('canvas'); if(!m||!cv.captureStream){ toast('এই ব্রাউজারে ভিডিও বানানো যায় না। Chrome দিয়ে খুলুন।'); return }
    stop(); drop(); ac(); var big=$('tnHd').checked, k=big?1.5:1, W=(S.size==='16:9'?1280:720)*k, H=(S.size==='16:9'?720:1280)*k, tl=timeline(), len=total(), r=run={src:[],recording:true}; cv.width=W; cv.height=H; buttons(); $('tnOut').innerHTML='<div class="lb"><p class="note">⏳ ভিডিও তৈরি হচ্ছে, <b id="tnPc">০%</b>। এই পেজ খোলা রাখুন, অন্য অ্যাপে যাবেন না।</p></div>';
    if(navigator.wakeLock) navigator.wakeLock.request('screen').then(function(l){ if(run===r) r.lock=l; else l.release() }).catch(function(){});
    loadSnd().then(function(){ if(run!==r) return; var x=cv.getContext('2d',{alpha:false}), pv=C.getContext('2d'), dst=AC.createMediaStreamDestination(), chunks=[], done=false, quiet=AC.createGain(); quiet.gain.value=0; quiet.connect(dst);
      var o=AC.createOscillator(); o.connect(quiet); o.start(); r.src.push(o);  // a silent source keeps the sound track running from the first frame
      frame(x,W,H,tl,0); var st=cv.captureStream(30); dst.stream.getAudioTracks().forEach(function(a){st.addTrack(a)});
      try{ r.rec=new MediaRecorder(st,{mimeType:m,videoBitsPerSecond:big?9e6:5e6,audioBitsPerSecond:128000}) }catch(e){ stop(); $('tnOut').innerHTML=''; toast('ভিডিও শুরু করা গেল না, আবার চেষ্টা করুন'); return }
      r.rec.ondataavailable=function(e){ if(e.data&&e.data.size) chunks.push(e.data) };
      r.rec.onerror=function(){ done=false; stop() };
      r.rec.onstop=function(){ st.getTracks().forEach(function(q){q.stop()}); if(!done||!chunks.length){ $('tnOut').innerHTML=''; if(r.hid) toast('পেজ থেকে বের হওয়ায় ভিডিও থেমে গেছে। আবার চাপুন, শেষ না হওয়া পর্যন্ত পেজে থাকুন।'); return }
        var b=new Blob(chunks,{type:m.split(';')[0]}), ext=/mp4/.test(m)?'mp4':'webm'; OUT={b:b,n:'cartoon.'+ext,u:URL.createObjectURL(b)};
        $('tnOut').innerHTML='<div class="lb"><h2>✓ ভিডিও তৈরি</h2><video id="tnV" controls playsinline src="'+OUT.u+'"></video><button class="copy wide" type="button" data-a="save">⬇️ ভিডিও সেভ করুন ('+bn((b.size/1048576).toFixed(1))+' MB)</button>'+(ext==='webm'?'<p class="note">এই ফোনে ফাইলটা WEBM হয়েছে। ইউটিউবে সরাসরি চলবে, অন্য জায়গায় না চললে Chrome আপডেট করে আবার বানান।</p>':'')+'</div>'; still() };
      r.rec.start(1000); var t0=AC.currentTime+.05; sched(tl,0,t0,dst,r);
      (function step(){ if(run!==r) return; var t=max(0,AC.currentTime-t0); if(t>=len){ done=true; stop(); return } mark(frame(x,W,H,tl,t)); pv.setTransform(1,0,0,1,0,0); pv.globalAlpha=1; pv.drawImage(cv,0,0,C.width,C.height); $('tnBar').style.width=t/len*100+'%'; var pc=$('tnPc'); if(pc) pc.textContent=bn(Math.floor(t/len*100))+'%'; r.raf=requestAnimationFrame(step) })() }) }
  document.addEventListener('visibilitychange',function(){ if(document.hidden&&run){ run.hid=true; stop() } });
  function drop(){ if(OUT){ URL.revokeObjectURL(OUT.u); OUT=null } if($('tnOut')) $('tnOut').innerHTML='' }
  function save(){ if(!OUT) return; var ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1), f; try{ f=new File([OUT.b],OUT.n,{type:OUT.b.type}) }catch(e){}
    function dl(){ var a=document.createElement('a'); a.href=OUT.u; a.download=OUT.n; document.body.appendChild(a); a.click(); a.remove(); toast('সেভ হচ্ছে: '+OUT.n) }
    if(ios&&f&&navigator.canShare&&navigator.canShare({files:[f]})) navigator.share({files:[f]}).catch(function(e){ if(!e||e.name!=='AbortError') dl() }); else dl() }

  // ================= voice for one line =================
  var mic=null;
  function setVoice(id,blob){ return (blob.arrayBuffer?blob.arrayBuffer():new Response(blob).arrayBuffer()).then(decode).then(function(b){ if(b.duration>60){ toast('একটা কথায় সর্বোচ্চ ৬০ সেকেন্ডের ভয়েস'); return } VO[id]={buf:b,lv:levels(b)}; changed(); editor() },function(){ toast('এই অডিও খোলা গেল না। MP3, M4A বা WAV দিন।') }) }
  function micOff(){ if(mic){ var m=mic; mic=null; if(m.rec&&m.rec.state!=='inactive') m.rec.stop(); else if(m.st) m.st.getTracks().forEach(function(t){t.stop()}) } }
  function talkRec(id){ if(mic){ var same=mic.id===id; micOff(); if(same) return } if(!navigator.mediaDevices||!window.MediaRecorder){ toast('এই ব্রাউজারে রেকর্ড হয় না, অডিও ফাইল দিন'); return } stop(); var m=mic={id:id};
    navigator.mediaDevices.getUserMedia({audio:true}).then(function(st){ if(mic!==m){ st.getTracks().forEach(function(t){t.stop()}); return } var ch=[]; m.st=st; m.rec=new MediaRecorder(st); m.rec.ondataavailable=function(e){ch.push(e.data)}; m.rec.onstop=function(){ st.getTracks().forEach(function(t){t.stop()}); if(mic===m) mic=null; editor(); setVoice(id,new Blob(ch,{type:m.rec.mimeType})) }; m.rec.start(); editor() },function(){ if(mic===m) mic=null; toast('মাইকের অনুমতি দিন, তারপর আবার চাপুন'); editor() }) }

  // ================= screen =================
  function opt(list,v){ return list.map(function(x){return '<option value="'+esc(x[0])+'"'+(String(x[0])===String(v)?' selected':'')+'>'+esc(x[1])+'</option>'}).join('') }
  function pick(label,k,list,v){ return '<label class="f">'+label+'<select data-k="'+k+'">'+opt(list,v)+'</select></label>' }
  function mark(i){ if(run&&i!==run.i){ run.i=i; Array.prototype.forEach.call(root.querySelectorAll('[data-sc]'),function(b){b.classList.toggle('now',+b.dataset.sc===i)}) } }
  function still(){ if(run||!C) return; var tl=timeline(), p=tl[sel], q=p.at.length?p.at[0]+min(.9,lineDur(p.s.L[0])*.6):min(p.dur*.6,1.8); if(p.s.fx==='impact'&&!p.s.L.length) q=lead(p.s)+.8; frame(C.getContext('2d'),C.width,C.height,[Object.assign({},p,{t0:0})],q); $('tnBar').style.width='0' }
  function buttons(){ var b=$('tnPlay'); if(!b) return; var rec=run&&run.recording; b.textContent=run?'⏹ থামান':'▶ পুরোটা দেখুন'; $('tnOne').disabled=!!run; $('tnGo').disabled=!!run; $('tnGo').textContent=rec?'⏳ তৈরি হচ্ছে…':'🎬 ভিডিও বানান ('+bn(Math.ceil(total()))+' সেকেন্ড লাগবে)'; root.classList.toggle('tnbusy',!!rec) }
  function changed(){ if(run) stop(); drop(); persist(); buttons(); still() }
  function size(){ C.width=S.size==='16:9'?960:540; C.height=S.size==='16:9'?540:960; Array.prototype.forEach.call(root.querySelectorAll('[data-size]'),function(b){b.classList.toggle('on',b.dataset.size===S.size)}); Array.prototype.forEach.call(root.querySelectorAll('[data-text]'),function(b){b.classList.toggle('on',b.dataset.text===S.text)}) }
  function strip(){ $('tnSc').innerHTML=S.sc.map(function(s,i){return '<button type="button" class="chip'+(i===sel?' on':'')+'" data-sc="'+i+'">'+bn(i+1)+'. '+PLACE.filter(function(p){return p[0]===s.place})[0][1]+'</button>'}).join('')+'<button type="button" class="chip" data-a="add">＋ দৃশ্য</button>' }
  function cast(){ $('tnCast').innerHTML='<h2>👥 চরিত্র</h2>'+S.cast.map(function(c,i){return '<div class="tnc"><input type="text" data-c="name" data-i="'+i+'" maxlength="20" value="'+esc(c.name)+'" aria-label="নাম"><select data-c="look" data-i="'+i+'" aria-label="চেহারা">'+opt(LOOKS.map(function(k){return [k,LOOK[k][0]]}),c.look)+'</select><input type="color" data-c="col" data-i="'+i+'" value="'+(c.col||look(c).top)+'" aria-label="জামার রং"></div>'}).join('')+(S.cast.length<8?'<button class="ghost wide" type="button" data-a="addc">＋ নতুন চরিত্র</button>':'') }
  function personUI(k,s){ var P=s[k.toUpperCase()], list=[[-1,'কেউ না']].concat(S.cast.map(function(c,i){return [i,c.name||'নাম নেই']})); var h='<div class="tnp"><h3>'+(k==='a'?'বাঁ পাশে':'ডান পাশে')+'</h3>'+pick('কে',k,list,s[k]); if(s[k]>=0) h+=pick('কী করে',k+'.act',ACT,P.act)+pick('মুখের ভাব',k+'.mood',MOOD,P.mood)+pick('মাথার ওপরে',k+'.sign',SIGN,P.sign)+pick('আসা-যাওয়া',k+'.move',MOVE,P.move); return h+'</div>' }
  function editor(){ var s=S.sc[sel], ws=[]; if(s.a>=0) ws.push(['a',S.cast[s.a].name||'বাঁ পাশের জন']); if(s.b>=0) ws.push(['b',S.cast[s.b].name||'ডান পাশের জন']); ws.push(['n','বর্ণনা']);
    $('tnEd').innerHTML='<h2>✏️ দৃশ্য '+bn(sel+1)+'</h2><div class="two tn0">'+pick('জায়গা','place',PLACE,s.place)+pick('সময়','time',TIME,s.time)+pick('আবহাওয়া','sky',SKYFX,s.sky)+pick('ইফেক্ট','fx',FX,s.fx)+pick('ক্যামেরা','cam',CAM,s.cam)+pick('পরের দৃশ্যে যাওয়া','cut',CUT,s.cut)+'</div>'+
      (s.fx==='impact'?'<label class="f">ধাক্কার শব্দ<input type="text" data-k="word" maxlength="12" value="'+esc(s.word)+'"></label>':'')+'<label class="f">বড় শিরোনাম (না চাইলে ফাঁকা)<input type="text" data-k="title" maxlength="80" value="'+esc(s.title)+'"></label>'+
      '<div class="two">'+personUI('a',s)+personUI('b',s)+'</div><h2 class="tnh">💬 কথা</h2>'+
      s.L.map(function(l,i){ var v=VO[l.id], on=mic&&mic.id===l.id; return '<div class="tnl"><select data-l="w" data-i="'+i+'" aria-label="কে বলে">'+opt(ws,l.w)+'</select><select data-l="m" data-i="'+i+'" aria-label="ভাব"'+(l.w==='n'?' disabled':'')+'>'+opt([['','ভাব: আগের মতো']].concat(MOOD),l.m||'')+'</select><button class="ghost" type="button" data-a="dell" data-i="'+i+'" aria-label="কথা মুছুন">✕</button><textarea rows="2" maxlength="200" data-l="t" data-i="'+i+'" aria-label="কথা">'+esc(l.t)+'</textarea><div class="tnv"><button class="ghost" type="button" data-a="mic" data-id="'+l.id+'">'+(on?'⏹ থামান':v?'🎙️ আবার':'🎙️ রেকর্ড')+'</button><label class="ghost lbfile">📁 অডিও<input type="file" accept="audio/*,.mp3,.m4a,.wav" data-au="'+l.id+'"></label>'+(v?'<span>✓ '+bn(v.buf.duration.toFixed(1))+' সে.</span><button class="ghost" type="button" data-a="delv" data-id="'+l.id+'">ভয়েস মুছুন</button>':'')+'</div></div>' }).join('')+
      (s.L.length<8?'<button class="ghost wide" type="button" data-a="addl">＋ আরেকটা কথা</button>':'')+
      '<div class="three"><button class="ghost" type="button" data-a="dup">দৃশ্য কপি</button><button class="ghost" type="button" data-a="up"'+(sel?'':' disabled')+'>আগে আনুন</button><button class="ghost" type="button" data-a="del"'+(S.sc.length>1?'':' disabled')+'>দৃশ্য মুছুন</button></div>' }
  function all(){ sel=clamp(sel,0,S.sc.length-1); size(); strip(); cast(); editor(); buttons(); still() }

  var DEMO=[['ভূতের ভয়','শিরোনাম: ভূতের ভয়\n[গ্রাম, রাত, জোনাকি]\nরহিম: এত রাতে কে ওখানে?\n\n[গ্রাম, রাত]\nরহিম (ভয়): ভূত! বাঁচাও!\nমিনা (হাসি): আরে আমি মিনা!\n\n[গ্রাম, দিন]\nরহিম দৌড়ে এসে আছাড় খেলো।\n\n[ঘর]\nমিনা (হাসি): ভূত না, ভয়টাই আসল ভূত!\nরহিম (খুশি): ঠিক বলেছো।'],
    ['টাকার বুদ্ধি','[শহর, বিকেল]\nরাজু (দুঃখ): পকেটে একটা টাকাও নাই।\nস্যার: মোবাইলটা আছে তো?\n\n[ঘর]\nরাজু ভাবছে কী করা যায়।\nরাজু: রোজ একটা ভিডিও বানাবো!\n\n[শহর, দিন, টাকা]\nশিরোনাম: ৬ মাস পর\nরাজু (আনন্দ): স্যার, কাজে লেগেছে!\nস্যার (খুশি): লেগে থাকলে হয়।'],
    ['বৃষ্টির দিন','[নদীর পাড়, ঝড়, বৃষ্টি]\nমিনা (কান্না): আমার ছাতা উড়ে গেছে!\nদাদা: কাঁদিস না মা।\n\n[ঘর]\nদাদা (খুশি): এই নে নতুন ছাতা।\nমিনা (ভালোবাসা): তুমি সবচেয়ে ভালো দাদা!'],
    ['পরীক্ষার ফল','[স্কুল]\nস্যার (রাগ): রাজু, পড়া হয়নি কেন?\nরাজু (দুঃখ): আজ থেকে রোজ পড়বো স্যার।\n\n[ঘর, রাত]\nরাজু রাত জেগে ভাবছে আর পড়ছে।\n\n[স্কুল, উৎসব]\nশিরোনাম: রাজু প্রথম হয়েছে!\nস্যার (খুশি): শাবাশ রাজু!\nরাজু লাফ দিয়ে উঠলো আনন্দে।']];
  var ASK='আমার জন্য একটা ছোট বাংলা কার্টুন গল্প লিখো। বিষয়: [এখানে বিষয় লিখুন]\n\nঠিক এই নিয়মে লিখবে, বাড়তি কিছু লিখবে না:\n১. ৫ থেকে ৮টা দৃশ্য, প্রতিটার আগে এক লাইনে জায়গা আর সময়, যেমন: [গ্রাম, রাত, বৃষ্টি]\n২. জায়গা শুধু এগুলোর একটা: গ্রাম, নদী, শহর, ঘর, স্কুল। সময়: দিন, বিকেল, রাত, ঝড়\n৩. কথা এভাবে: নাম (ভাব): কথা। ভাব শুধু এগুলোর একটা: খুশি, হাসি, দুঃখ, কান্না, রাগ, ভয়, ভালোবাসা, ঘুম\n৪. এক দৃশ্যে সর্বোচ্চ ২ জন আর ৩টা কথা, প্রতিটা কথা ৮ শব্দের কম\n৫. প্রথম কথাতেই চমক, শেষে একটা শিক্ষা';
  function make(raw,ask){ var r=parse(raw); if(!r.sc.length){ toast('আগে গল্প লিখুন, যেমন: রহিম: কেমন আছো?'); return }
    if(ask&&S.touched&&!confirm('এখনকার দৃশ্যগুলো বদলে নতুন গল্প বসবে। ঠিক আছে?')) return;
    stop(); VO={}; S.raw=raw; S.sc=r.sc; S.cast=r.cast.length?r.cast:[{name:'রাজু',look:'chele',col:''}]; S.touched=false; sel=0; drop(); persist(); all(); toast(r.full?'২০টা দৃশ্য পর্যন্ত নেওয়া হয়েছে, বাকিটা বাদ':bn(S.sc.length)+'টা দৃশ্য তৈরি'); return true }

  var css=document.createElement('style'); css.textContent=
    '.tnw{position:sticky;top:0;z-index:4;background:var(--bg1);padding:8px 0 6px;margin:0 -2px}#tnC{display:block;margin:0 auto;max-width:100%;max-height:44vh;border-radius:12px;box-shadow:0 1px 4px rgba(0,0,0,.25)}.tnb{height:4px;border-radius:4px;background:var(--line);margin:6px 0 0;overflow:hidden}#tnBar{height:100%;width:0;background:var(--btn)}'+
    '.tnw .two{margin-top:8px}.tnw .two>*{width:100%;justify-content:center}#tnSc{display:flex;gap:8px;overflow-x:auto;padding:4px 0 8px;margin:6px 0}#tnSc .chip{min-height:42px}#tnSc .chip.now{outline:3px solid var(--green)}'+
    '.lb select{display:block;width:100%;font:inherit;font-size:17px;color:var(--text);background:var(--panel2);border:2px solid rgba(24,119,242,.4);border-radius:12px;padding:9px 8px;min-height:46px;outline:none;margin-top:3px}.lb select:focus{border-color:var(--yellow)}'+
    '.tn0{margin-top:0!important}.tnp h3{font-size:16px;margin:12px 0 0}.tnh{margin-top:18px!important}.tnc{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) 52px;gap:8px;margin:8px 0;align-items:center}.tnc select{margin:0}'+
    '.tnl{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) 48px;gap:8px;border-left:3px solid var(--yellow);padding-left:10px;margin:14px 0}.tnl select{margin:0}.tnl textarea,.tnv{grid-column:1/4}.tnv{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.tnv span{color:var(--green);font-size:16px}'+
    '#tnV{display:block;width:100%;max-height:60vh;border-radius:12px;background:#000}.tnk{display:flex;gap:10px;align-items:center;font-size:16px;min-height:44px}.tnk input{width:22px;height:22px;accent-color:var(--yellow)}.tnbusy .lb:not(.keep),.tnbusy #tnSc{opacity:.5;pointer-events:none}.tnbusy #tnOut .lb{opacity:1}';
  function init(){ var o=null; try{ o=clean(JSON.parse(localStorage.getItem(SK))) }catch(e){} document.head.appendChild(css);
    if(o){ S=o; S.touched=true } else { var r=parse(DEMO[0][1]); S={size:'9:16',text:'bub',sfx:true,mark:'',raw:DEMO[0][1],cast:r.cast,sc:r.sc} }
    root.innerHTML='<div class="lb"><h2>১. গল্প লিখুন বা বেছে নিন</h2><div class="lbch">'+DEMO.map(function(d,i){return '<button type="button" class="chip" data-demo="'+i+'">'+d[0]+'</button>'}).join('')+'</div><textarea id="tnRaw" rows="7" maxlength="6000" aria-label="গল্প">'+esc(S.raw)+'</textarea><p class="note">নিয়ম: <b>[গ্রাম, রাত]</b> দিলে নতুন দৃশ্য। <b>রহিম (রাগ): কথা</b> দিলে রহিম রেগে বলবে। শুধু লেখা দিলে নিচে বর্ণনা আসবে।</p><button class="copy wide" type="button" data-a="make">✨ গল্প থেকে কার্টুন বানান</button><button class="ghost wide" type="button" data-a="ask">📋 এআই দিয়ে গল্প লেখানোর কমান্ড কপি</button></div>'+
      '<div><div class="tnw"><canvas id="tnC"></canvas><div class="tnb"><div id="tnBar"></div></div><div class="two"><button class="copy" type="button" data-a="play" id="tnPlay"></button><button class="ghost" type="button" data-a="one" id="tnOne">▶ এই দৃশ্য</button></div></div><div id="tnSc"></div>'+
      '<div class="lb"><h2>২. মাপ ও লেখা</h2><div class="lbch"><button type="button" class="chip" data-size="9:16">রিল ৯:১৬</button><button type="button" class="chip" data-size="16:9">ইউটিউব ১৬:৯</button></div><div class="lbch"><button type="button" class="chip" data-text="bub">💬 কথার বাবল</button><button type="button" class="chip" data-text="cap">নিচে সাবটাইটেল</button><button type="button" class="chip" data-text="no">লেখা ছাড়া</button></div><label class="tnk"><input type="checkbox" id="tnSfx"'+(S.sfx?' checked':'')+'> সাউন্ড ইফেক্ট</label><label class="f">কোণায় পেজের নাম (না চাইলে ফাঁকা)<input type="text" id="tnMark" maxlength="30" value="'+esc(S.mark)+'"></label></div>'+
      '<div class="lb" id="tnCast"></div><div class="lb" id="tnEd"></div></div>'+
      '<div class="lb keep"><h2>৩. ভিডিও সেভ</h2><p class="note">ভয়েস দিলে ঠোঁট ভয়েসের সাথে নড়বে। ভয়েস এই পেজ বন্ধ করলে থাকে না, তাই ভয়েস দিয়ে সাথে সাথে ভিডিও বানিয়ে নিন। গল্প আর দৃশ্য ফোনে থেকে যাবে।</p><label class="tnk"><input type="checkbox" id="tnHd"> ফুল HD (ভালো ফোনে)</label><button class="copy wide" type="button" data-a="go" id="tnGo"></button></div><div id="tnOut"></div>';
    C=$('tnC'); all(); if(document.fonts&&document.fonts.load) document.fonts.load('700 40px HS','ক').then(still,function(){});
    root.addEventListener('input',function(e){ var t=e.target, s=S.sc[sel], d=t.dataset; if(t.id==='tnRaw'){ S.raw=t.value; persist(); return } if(t.id==='tnMark') S.mark=t.value; else if(d.k==='title'||d.k==='word') s[d.k]=t.value; else if(d.l==='t') s.L[+d.i].t=t.value; else if(d.c==='name') S.cast[+d.i].name=t.value; else if(d.c==='col') S.cast[+d.i].col=t.value; else return; S.touched=true; changed() });
    root.addEventListener('change',function(e){ var t=e.target, s=S.sc[sel], d=t.dataset, v=t.value;
      if(d.au){ var f=t.files[0]; t.value=''; if(f){ if(f.size>25e6) toast('ফাইল অনেক বড়'); else setVoice(d.au,f) } return }
      if(t.id==='tnSfx'){ S.sfx=t.checked; changed(); return }
      if(t.tagName!=='SELECT'){ if(d.c==='name') editor(); return }
      S.touched=true;
      if(d.c==='look'){ S.cast[+d.i].look=v; S.cast[+d.i].col=''; cast() } else if(d.l==='w'){ s.L[+d.i].w=v; editor() } else if(d.l==='m') s.L[+d.i].m=v;
      else if(d.k==='a'||d.k==='b'){ s[d.k]=+v; if(+v<0) s.L.forEach(function(l){ if(l.w===d.k) l.w='n' }); editor() }
      else if(d.k){ var k=d.k.split('.'); if(k[1]) s[k[0].toUpperCase()][k[1]]=v; else s[d.k]=v; if(d.k==='fx') editor(); if(d.k==='place') strip() }
      changed() });
    root.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b||b.disabled) return; var d=b.dataset, s=S.sc[sel];
      if(d.demo){ if(make(DEMO[+d.demo][1],true)) $('tnRaw').value=S.raw; return }
      if(d.sc){ if(run) stop(); sel=+d.sc; strip(); editor(); still(); return }
      if(d.size){ S.size=d.size; size(); changed(); return } if(d.text){ S.text=d.text; size(); changed(); return }
      switch(d.a){
        case 'make': if(make($('tnRaw').value,true)) C.scrollIntoView({block:'center',behavior:'smooth'}); return;
        case 'ask': (navigator.clipboard?navigator.clipboard.writeText(ASK):Promise.reject()).then(function(){ toast('কপি হয়েছে। এআই-এ পেস্ট করুন, উত্তরটা এখানে এনে বসান।') },function(){ $('tnRaw').value=ASK; $('tnRaw').select(); toast('লেখাটা ধরে কপি করুন') }); return;
        case 'play': if(run) { stop(); still() } else play(0); return;
        case 'one': var p=timeline()[sel]; play(p.t0,p.t0+p.dur-.05); return;
        case 'go': micOff(); record(); return; case 'save': save(); return; case 'mic': talkRec(+d.id); return;
        case 'delv': delete VO[d.id]; break;
        case 'addl': s.L.push({id:++vid,w:s.L.length&&s.L[s.L.length-1].w==='a'&&s.b>=0?'b':s.a>=0?'a':'n',m:'',t:'এখানে কথা লিখুন'}); break;
        case 'dell': delete VO[s.L[+d.i].id]; s.L.splice(+d.i,1); break;
        case 'addc': S.cast.push({name:'নতুন '+bn(S.cast.length+1),look:guessLook('',S.cast.map(function(c){return c.look})),col:''}); break;
        case 'add': case 'dup': if(S.sc.length>=20){ toast('সর্বোচ্চ ২০টা দৃশ্য'); return } var n=d.a==='dup'?JSON.parse(JSON.stringify(s)):scene({a:s.a,b:s.b,place:s.place,time:s.time}); n.L.forEach(function(l){ var o=l.id; l.id=++vid; if(VO[o]) VO[l.id]=VO[o] }); S.sc.splice(++sel,0,n); break;
        case 'up': S.sc.splice(sel-1,0,S.sc.splice(sel,1)[0]); sel--; break;
        case 'del': if(!confirm('এই দৃশ্যটা মুছবেন?')) return; S.sc.splice(sel,1); break;
        default: return }
      S.touched=true; if(run) stop(); drop(); persist(); all() }) }
  function route(){ if(location.hash==='#toon'){ if(!ready){ ready=true; init() } else still() } else { stop(); micOff() } }
  window.addEventListener('hashchange',route); route();
})();
