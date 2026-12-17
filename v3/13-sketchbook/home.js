/* Home page drawings. Each scene is a list of pen strokes, in the order a person would draw them. */
SKETCH.push(function(){
'use strict';
var I=Ink,$=function(s){return document.querySelector(s)},$$=function(s){return Array.prototype.slice.call(document.querySelectorAll(s))};
var INK='#0A0A0A',AZ='#006FD1',RED='#D2452F',GREY='#8A939C';
function dot(sc,x,y,r,o){return sc.fill('M'+(x-r)+' '+y+'a'+r+' '+(r*.94)+' 8 1 1 '+(2*r)+' .6a'+r+' '+(r*.97)+' -6 1 1 '+(-2*r)+' -.6Z',RED,o)}

/* ---------- hero: thousands of stippled dots, with clear paper around the words and the ring ---------- */
(function(){
  var hero=$('#hero'),cv=hero.querySelector('canvas'),cx=cv.getContext('2d'),D=[],W,H,mx=-1e4,my=-1e4,t0=0,raf=0,force=0;
  function build(){
    var b=hero.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);W=b.width;H=b.height;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0);
    var R=I.rng(2026),n=I.noise(4),n2=I.noise(9),ph=W<900,rb=$('.hring').getBoundingClientRect(),X=rb.left-b.left+rb.width/2,Y=rb.top-b.top+rb.height/2,r0=rb.width*.425;
    var clear=$$('.hero-t h1,.hero-t .sub,.hero-t .acts,.hero-t .film,.hero .top .logo,.hero .top nav,.hero-r .hand').map(function(e){var q=e.getBoundingClientRect(),hand=e.classList.contains('hand');return{x:q.left-b.left,y:q.top-b.top,r:q.right-b.left,b:q.bottom-b.top,s:hand?(e.classList.contains('n2')?0:34):ph?20:56}});
    D=[];var cell=ph?5.4:6.2,nx=Math.ceil(W/cell),ny=Math.ceil(H/cell);
    for(var j=0;j<ny;j++)for(var i=0;i<nx;i++){
      var x=(i+.12+R()*.76)*cell,y=(j+.12+R()*.76)*cell,dx=x-X,dy=y-Y,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx),q=R(),s=R();
      if(d<r0)continue;
      /* filings: density follows arcs around the ring, darkest bottom right, thinning with distance */
      var e=d-r0,band=.5+.5*Math.sin(e/11.5+n(a*2.2+9)*2.4+n2(e/70)*1.5),sh=.5+.5*Math.cos(a-.85);
      var p=(.30+.70*band)*Math.exp(-e/(ph?150:250))*(.42+.75*sh)+.085*(1+n(x/90+y/140));
      p*=Math.min(1,e/16+.15);
      for(var k=0;k<clear.length;k++){var c=clear[k];if(!c.s)continue;var ox=Math.max(c.x-x,0,x-c.r),oy=Math.max(c.y-y,0,y-c.b),o=Math.hypot(ox,oy)/c.s;if(o<1)p*=o<.35?0:(o-.35)/.65}
      p*=Math.min(1,(H-y)/(ph?60:110));
      if(q<p)D.push({x:x,y:y,r:.55+s*s*1.35+(1-Math.min(1,e/180))*.25,d:Math.min(1,e/620)*.75+R()*.25,a:.62+R()*.38,vx:0,vy:0});
    }
    D.sort(function(a,b){return a.d-b.d});draw(force);
  }
  function draw(p){
    cx.clearRect(0,0,W,H);cx.fillStyle=INK;
    for(var i=0;i<D.length;i++){var o=D[i];if(o.d>p*1.02)break;
      var dx=o.x-mx,dy=o.y-my,q=dx*dx+dy*dy,x=o.x+o.vx,y=o.y+o.vy,tx=0,ty=0;
      if(q<14400){var m=Math.sqrt(q)||1,f=(1-m/120);f=f*f*34;tx=dx/m*f;ty=dy/m*f}
      o.vx+=(tx-o.vx)*.16;o.vy+=(ty-o.vy)*.16;
      cx.globalAlpha=o.a;cx.beginPath();cx.arc(x,y,o.r,0,6.3);cx.fill();}
    cx.globalAlpha=1;
  }
  if(I.still){force=1;build()}else{
    build();t0=performance.now();var idle=0;
    (function f(n){force=Math.min(1,(n-t0)/2100);force=1-Math.pow(1-force,2);draw(force);if(force<1||idle-->0)raf=requestAnimationFrame(f);else raf=0})(t0);
    var wake=function(){idle=50;if(!raf)raf=requestAnimationFrame(function f(){draw(1);if(idle-->0)raf=requestAnimationFrame(f);else raf=0})};
    if(matchMedia('(hover:hover)').matches){hero.addEventListener('pointermove',function(e){var b=cv.getBoundingClientRect();mx=e.clientX-b.left;my=e.clientY-b.top;if(force>=1)wake();else idle=50});hero.addEventListener('pointerleave',function(){mx=my=-1e4;if(force>=1)wake()})}
  }
  var rt,lw=innerWidth;addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(function(){if(innerWidth!==lw){lw=innerWidth;build();if(force>=1)draw(1)}},180)});
})();
I.stage($('#notes'),function(h,W){
  var H=h.offsetHeight,s=I.fresh(h,W,H),sc=new I.Scene(s),cx=W/2,cy=H/2,ph=W<500;sc.t=1.5;
  sc.show($('.n1'));
  if(ph)sc.arrow('M'+(W-150)+' 22C'+(W-190)+' 24 '+(W-214)+' 34 '+(W-222)+' 52',{w:2});
  else sc.arrow('M'+(W-112)+' 26C'+(W-116)+' 52 '+(W-128)+' 66 '+(W-146)+' 82',{w:2.2});
  sc.show($('.n2'));
  return sc;
});
I.stage($('#film'),function(h,W){
  var H=h.offsetHeight,s=I.fresh(h,W,H),sc=new I.Scene(s,{speed:1500}),k=W/252,i;sc.t=.7;
  sc.fill('M0 0H'+W+'V'+H+'H0Z','#fff').box(0,0,W,H,{w:2.6});
  /* three tiny storyboard panels: dots, ring, page */
  var d='',R=I.rng(3);for(i=0;i<26;i++){var x=(20+R()*52)*k,y=(30+R()*86)*k;d+='M'+x+' '+y+'l1.600 .5'}
  sc.ink(d,{w:2.6,flat:1,step:1,lap:.12,dur:.04});
  sc.loop(W/2,H/2,48*k,47*k,{w:1.8});
  sc.ink('M'+190*k+' '+42*k+'L'+231*k+' '+41*k+'L'+232*k+' '+104*k+'L'+190*k+' '+105*k+'Z M'+198*k+' '+58*k+'l24 0M'+198*k+' '+70*k+'l26 0M'+198*k+' '+82*k+'l17 0',{w:1.7});
  return sc;
});

/* ---------- the annual plan on a flipchart, crossed out ---------- */
I.stage($('#easel'),function(h,W){
  var H=h.offsetHeight,s=I.fresh(h,560,600),sc=new I.Scene(s,{speed:1500});
  /* legs */
  sc.ink('M112 470C100 510 84 556 72 592M122 470C111 512 97 556 86 590M452 462C464 506 478 550 490 588M441 464C452 506 464 550 476 589M276 470C278 500 280 528 281 552M286 470C288 500 291 526 292 550',{w:2.5});
  sc.fill('M60 46L500 34L512 470L50 480Z','#fff');
  sc.ink('M46 34L510 20M510 20L513 45M513 45L48 58M47 60L45 32',{w:3});
  sc.hatch([[48,36],[508,22],[511,43],[50,56]],{g:8,w:1.5,a:-70,o:.9,lap:.1});
  sc.ink('M60 58C56 200 52 340 48 482M500 46C505 190 509 330 513 470M44 480C200 479 360 474 470 471M513 432C500 452 488 464 470 471C478 458 480 446 478 434C490 437 502 436 513 432',{w:2.6});
  sc.hatch([[516,70],[527,80],[530,486],[66,496],[58,484],[514,474]],{g:6.500,w:1.4,lap:.05});
  sc.text(92,126,'Strategy 2026',{s:58,lap:.8});
  sc.ink('M90 142C150 137 250 138 330 133',{w:4});
  /* contents: three goals, a chart, a map of arrows */
  [186,232,278].forEach(function(y,i){sc.box(92,y,22,22,{w:2,k:3,lap:.4});sc.ink('M130 '+(y+8)+'C160 '+(y+4)+' 190 '+(y+12)+' '+[262,238,250][i]+' '+(y+7)+'M130 '+(y+20)+'C150 '+(y+17)+' 180 '+(y+22)+' '+[214,228,204][i]+' '+(y+19),{w:2,wob:2})});
  sc.ink('M306 166C307 220 306 262 306 310M298 306C350 305 410 304 468 302',{w:2.5});
  [[322,270],[352,246],[382,226],[412,196],[442,172]].forEach(function(b){sc.ink('M'+b[0]+' 304L'+b[0]+' '+b[1]+'L'+(b[0]+19)+' '+(b[1]-1)+'L'+(b[0]+19)+' 303',{w:2});sc.hatch([[b[0],304],[b[0],b[1]],[b[0]+19,b[1]],[b[0]+19,303]],{g:7,w:1.200,o:.7,lap:.1})});
  sc.ink('M94 400C120 378 150 372 178 380M94 400C108 420 150 424 178 410',{w:2}).loop(132,396,48,32,{w:2.2});
  sc.arrow('M188 394C212 388 228 388 250 392',{w:2.3});sc.box(262,366,74,54,{w:2.2});sc.ink('M274 384L322 383M274 398L312 397',{w:1.800});
  sc.arrow('M346 392C364 386 378 386 394 390',{w:2.3});sc.ink('M406 420L406 366M406 367C420 358 434 374 452 364L451 392C434 402 420 386 407 394',{w:2.4});
  /* crossed out */
  sc.wait(.35);
  [0,5,-5].forEach(function(o,i){sc.ink('M'+(70+o)+' '+(92-o)+'C200 190 340 330 '+(500+o)+' '+(440-o),{w:i?5:13,o:i?.85:1,dur:.28,lap:i?.1:.15,wob:1.6})});sc.wait(.12);
  [0,5,-5].forEach(function(o,i){sc.ink('M'+(494+o)+' '+(86+o)+'C380 190 230 330 '+(68+o)+' '+(446+o),{w:i?5:13,o:i?.85:1,dur:.28,lap:i?.1:.15,wob:1.6})});
  return sc;
});

/* ---------- 52 weeks: the long way round, and the same Thursday ---------- */
I.stage($('#year'),function(h,W){
  var H=h.offsetHeight,s=I.fresh(h,W,H),sc=new I.Scene(s,{speed:1700}),ph=W<860,m=ph?3:8,st=(W-2*m)/51,X=function(w){return m+(w-1)*st},y=ph?150:142,i;
  for(i=1;i<=52;i++){var big=i===52,hh=big?(ph?44:58):(ph?22:30);sc.ink('M'+(X(i)+Math.sin(i*5)*1.2)+' '+(y-hh/2)+'L'+(X(i)+Math.cos(i*3)*1.3)+' '+(y+hh/2),{w:big?(ph?5:7):(ph?1.700:2.500),lap:.16,dur:.08,step:4})}
  dot(sc,X(9),y-(ph?25:31),ph?6:8);
  if(ph){sc.text(0,20,'week 9: a rival|changes its offer',{s:25,lh:22});sc.text(W,y+44,'annual review',{s:25,a:'end'})}
  else{sc.text(X(1)-4,44,'week 9: a rival changes its offer',{s:31});sc.text(X(52)+6,y+66,'annual review',{s:31,a:'end'})}
  /* the long hop */
  var x9=X(9),xe=X(52),yt=y-(ph?34:44);
  if(ph){sc.arrow('M'+(x9+10)+' '+(yt+4)+'C'+(W*.36)+' '+(yt-34)+' '+(W*.6)+' '+(yt-22)+' '+(xe-6)+' '+(y-28),{w:2.2});sc.text(W*.62,88,'43 weeks later',{s:27,a:'middle'})}
  else{sc.arrow('M'+(x9+14)+' '+yt+'C'+(W*.36)+' '+(yt-86)+' '+(W*.66)+' '+(yt-76)+' '+(xe-34)+' '+(y-42),{w:2.8,h:15});sc.text(W*.56,28,'43 weeks later',{s:40,a:'middle'})}
  /* the weekly way */
  sc.wait(.2);sc.loop(X(9),y,ph?11:17,ph?20:27,{w:ph?2.600:3.600,c:AZ});
  sc.ink('M'+X(9)+' '+(y+(ph?24:32))+'C'+(X(9)+2)+' '+(y+(ph?40:50))+' '+(X(9)+10)+' '+(y+(ph?68:60))+' '+(X(9)+(ph?20:26))+' '+(y+(ph?76:66)),{w:2.4,c:AZ});
  sc.text(X(9)+(ph?26:36),y+(ph?84:78),ph?'with a weekly session:|that same Thursday':'with a weekly session: that same Thursday',{s:ph?25:34,c:AZ,lh:23});
  return sc;
});

/* ---------- Vivo holds the Ambition, the news arrives as arrows ---------- */
var field=$('#field'),ring=field.querySelector('.vivo'),amb=field.querySelector('.amb'),steps=$$('.steps li');
var pinned=!I.still&&innerWidth>=900;if(pinned)document.documentElement.classList.add('pinned');
var rec=I.stage(field,function(h,W){
  var ph=W<600,w=ph?W:820,H=ph?490:760,s=I.fresh(h,w,H),sc=new I.Scene(s,{speed:900,rate:pinned?1:2.2}),cx=w/2,cy=H/2,r=ph?108:178,R=I.rng(77),i,d;
  sc.loop(cx,cy,r+4,r+2,{w:2.6,dur:1});sc.loop(cx+1,cy-1,r-5,r-3,{w:1.600,dur:.8,o:.7,lap:.4});
  sc.show(ring);sc.show(amb);sc.wait(.7);sc.marks=[0,sc.t];
  /* what it keeps */
  var keep=ph?[[0,34,'Rival offers free|remote monitoring','start',[118,67],[cx-58,cy-r*1.04]],[w,34,'EU tells utilities to|replace old pumps','end',[w-76,62],[cx+62,cy-r*1.03]],[w,H-38,'Steel price|rises 9%','end',[w-66,H-66],[cx+60,cy+r*1.05]]]
    :[[6,74,'Rival offers free|remote monitoring','start',[168,121],[cx-r*.8,cy-r*.8]],[w,60,'EU tells utilities to|replace old pumps','end',[w-168,98],[cx+r*.68,cy-r*.9]],[w,H-66,'Steel price|rises 9%','end',[w-118,H-100],[cx+r*.82,cy+r*.78]]];
  /* what it lets go */
  var drop=ph?[[0,H-38,'Ten tips for a|tidy garden','start']]:[[0,H-60,'Ten tips for a|tidy garden','start'],[w*.40,28,'Football club finds a sponsor','middle'],[0,cy+52,'Film star|opens a bar','start'],[w,cy-30,'New phone|comes out in red','end']];
  var busy=[];keep.concat(drop).forEach(function(k){var l=k[2].split('|'),lw=Math.max.apply(0,l.map(function(q){return q.length}))*11.2,x0=k[3]==='end'?k[0]-lw:k[3]==='middle'?k[0]-lw/2:k[0];busy.push([x0-14,k[1]-30,x0+lw+14,k[1]+(l.length-1)*26+14])});
  keep.forEach(function(k){for(var q=0;q<=6;q++){var x=k[4][0]+(k[5][0]-k[4][0])*q/6,y=k[4][1]+(k[5][1]-k[4][1])*q/6;busy.push([x-26,y-22,x+26,y+22])}});
  var pts=[],tries=0;
  while(pts.length<(ph?34:74)&&tries++<4000){var x=12+R()*(w-24),y=12+R()*(H-24),e=Math.hypot(x-cx,y-cy);if(e<r+46)continue;
    if(busy.some(function(b){return x>b[0]-10&&x<b[2]+10&&y>b[1]-8&&y<b[3]+8}))continue;
    if(pts.some(function(p){return Math.hypot(p[0]-x,p[1]-y)<(ph?43:54)}))continue;pts.push([x,y,e])}
  pts.sort(function(a,b){return b[2]-a[2]});
  pts.forEach(function(p){var a=Math.atan2(cy-p[1],cx-p[0])+(R()-.5)*.5,L=20+R()*14,turn=(R()<.5?-1:1)*(.9+R()*.5),x=p[0]-Math.cos(a)*L*.6,y=p[1]-Math.sin(a)*L*.6,mx=p[0],my=p[1],b=a+turn;
    sc.arrow('M'+x.toFixed(1)+' '+y.toFixed(1)+'Q'+mx.toFixed(1)+' '+my.toFixed(1)+' '+(mx+Math.cos(b)*L*.7).toFixed(1)+' '+(my+Math.sin(b)*L*.7).toFixed(1),{w:1.500,h:6.5,c:GREY,lap:.12,dur:.16,step:3,wob:.4})});
  drop.forEach(function(k){sc.text(k[0],k[1],k[2],{a:k[3],s:ph?23:27,c:'#6B747D',lh:ph?21:24,lap:.3})});
  sc.wait(.5);sc.marks.push(sc.t);
  keep.forEach(function(k,i){sc.text(k[0],k[1],k[2],{a:k[3],s:ph?24:31,lh:ph?22:27,lap:.8});
    var a=k[4],b=k[5],mx=(a[0]+b[0])/2+(b[1]-a[1])*.12,my=(a[1]+b[1])/2-(b[0]-a[0])*.12;
    sc.arrow('M'+(a[0]+(i?0:ph?6:11))+' '+(a[1]+(i?0:ph?5:8))+'Q'+mx+' '+my+' '+b[0]+' '+b[1],{w:ph?3.2:4.6,h:ph?13:20,c:AZ,wob:.6});if(!i)dot(sc,a[0],a[1],ph?6:9)});
  return sc;
},{manual:pinned});
if(I.still)ring.classList.add('on');
if(pinned){
  rec.seen=false;var pin=$('.pin'),tick=0;
  var on=function(){tick=0;if(innerWidth<900){rec.sc.end();steps.forEach(function(l){l.classList.add('on')});return}var b=pin.getBoundingClientRect(),vh=innerHeight,p=(-b.top+vh*.55)/(b.height-vh*.6),sc=rec.sc,m=sc.marks;p=Math.max(0,Math.min(1,p));
    var t=p<.26?p/.26*m[1]:p<.66?m[1]+(p-.26)/.4*(m[2]-m[1]):m[2]+Math.min(1,(p-.66)/.26)*(sc.total-m[2]);
    sc.set(p>=.93?sc.total+1:t);steps.forEach(function(l,i){l.classList.toggle('on',p>[.06,.28,.66][i])})};
  addEventListener('scroll',function(){if(!tick)tick=requestAnimationFrame(on)},{passive:true});addEventListener('resize',on);setTimeout(on,0);
}

/* ---------- the waste basket and three trays ---------- */
I.stage($('#bin'),function(h){
  var s=I.fresh(h,340,270),sc=new I.Scene(s,{speed:1500}),R=I.rng(8),i;
  function ball(x,y,r,q){var d='',n=9;for(var k=0;k<=n;k++){var a=k/n*6.283+q,z=r*(.84+((k*7+q*10|0)%4)*.085);d+=(k?'L':'M')+(x+Math.cos(a)*z).toFixed(1)+' '+(y+Math.sin(a)*z).toFixed(1)}sc.fill(d+'Z','#fff');sc.ink(d,{w:1.9,wob:.3});sc.ink('M'+(x-r*.5)+' '+(y-r*.1)+'L'+(x-r*.05)+' '+(y+r*.18)+'L'+(x+r*.3)+' '+(y-r*.4)+'M'+(x-r*.05)+' '+(y+r*.18)+'L'+(x+r*.1)+' '+(y+r*.62)+'M'+(x+r*.35)+' '+(y+r*.1)+'L'+(x+r*.7)+' '+(y+r*.25),{w:1.4,wob:.2,lap:.2})}
  ball(206,60,21,.4);ball(250,54,23,1.3);ball(227,34,20,2.2);ball(284,66,19,.9);
  sc.fill('M172 70C200 84 280 86 312 70L296 246C270 256 214 256 190 246Z','#F6F9FB');
  sc.ink('M172 70C196 85 288 86 312 69C300 59 296 60 290 60M172 70C178 64 182 62 188 61',{w:2.8});
  sc.ink('M172 72L190 247C214 258 270 258 296 246L312 71',{w:2.8});
  for(i=1;i<8;i++){var a=172+i*17.6,b=190+i*13.2;sc.ink('M'+a+' '+(76+Math.sin(i/8*3.14)*6)+'L'+b+' '+(248+Math.sin(i/8*3.14)*6),{w:1.500,lap:.15,o:.85})}
  sc.ink('M178 128C210 141 276 141 307 127M184 186C212 197 274 197 301 185',{w:1.9});
  sc.hatch([[262,90],[311,78],[296,244],[266,252]],{g:8,w:1.200,o:.6,lap:.07});
  ball(148,236,20,1.8);
  sc.text(0,74,'noise, screened|out by Vivo',{s:30,lh:27});sc.arrow('M88 112C96 136 124 150 164 146',{w:2.2});
  return sc;
});
$$('.tray').forEach(function(t,i){
  I.stage(t,function(h,W){
    var H=h.offsetHeight,s=I.fresh(h,W,H),sc=new I.Scene(s,{speed:1500}),o=h.querySelector('svg.front');if(o)o.remove();
    var f=I.el('svg',{'class':'ink front',viewBox:'0 0 '+W+' '+H},h),c=i?INK:AZ,y0=H-58,yb=H-8,k=W*.1,q=c=>({w:2.7,in:f,c:c});sc.t=i*.18;
    /* back and floor */
    sc.fill('M'+k+' '+(y0-58)+'L'+(W-k)+' '+(y0-58)+'L'+(W-4)+' '+y0+'L4 '+y0+'Z','#EDF1F5');
    sc.ink('M'+k+' '+(y0-60)+'L'+(W-k)+' '+(y0-61)+'M'+k+' '+(y0-60)+'L4 '+y0+'M'+(W-k)+' '+(y0-60)+'L'+(W-4)+' '+y0,{w:2.4,c:INK});
    sc.hatch([[k+2,y0-58],[k+36,y0-58],[k+6,y0],[8,y0]],{g:7,w:1.2,a:-20,o:.6,lap:.06});
    var sl=h.querySelector('.slip');
    if(!sl.querySelector('svg.ink')||1){var ow=sl.offsetWidth,oh=sl.offsetHeight,ss=I.fresh(sl,ow,oh);sc.show(sl);sc.box(0,0,ow,oh,{w:2.1,in:ss,k:3,lap:.2});if(oh>150)sc.ink('M20 '+(oh-58)+'L'+(ow-34)+' '+(oh-59)+'M20 '+(oh-44)+'L'+(ow-70)+' '+(oh-45),{w:1.5,in:ss,o:.35})}
    /* front lip with a finger notch */
    var d='M3 '+y0+'L'+W*.36+' '+(y0-1)+'C'+W*.39+' '+(y0+21)+' '+W*.61+' '+(y0+21)+' '+W*.64+' '+(y0-1)+'L'+(W-3)+' '+y0+'L'+(W-7)+' '+yb+'L7 '+(yb+1)+'Z';
    sc.fill(d,i?'#fff':'#E3F0FC',{in:f});
    sc.ink('M0 '+y0+'L'+W*.36+' '+(y0-1)+'C'+W*.39+' '+(y0+21)+' '+W*.61+' '+(y0+21)+' '+W*.64+' '+(y0-1)+'L'+(W+1)+' '+y0+'M'+(W-3)+' '+(y0-4)+'L'+(W-7)+' '+(yb+4)+'M'+(W-2)+' '+yb+'L3 '+(yb+1)+'M3 '+(y0-4)+'L7 '+(yb+4),{w:i?2.8:3.4,in:f,c:c});
    sc.hatch([[14,yb+3],[W-2,yb+3],[W-12,yb+13],[26,yb+13]],{g:7,w:1.3,in:f,o:.75,lap:.04});
    return sc;
  });
});

/* ---------- five rubber stamps ---------- */
var btns=$$('#stamps button'),imp=$('#imp'),ans=$('#ans'),ref=$('#ref'),refn=$('#refn');
btns.forEach(function(b,i){
  I.stage(b,function(h){
    var s=I.fresh(h,170,170),sc=new I.Scene(s,{speed:1300}),c='currentColor';sc.t=i*.14;
    sc.fill('M57 34C55 10 115 8 114 34C113 50 101 54 100 62C99 76 104 88 108 98L143 100L156 130L156 154L14 155L14 131L28 101L62 99C67 86 71 74 70 62C69 54 58 50 57 34Z','#fff');
    sc.ink('M57 34C54 8 117 7 114 34C112 50 101 52 100 62C99 76 104 88 109 98M57 34C58 50 69 52 70 62C71 74 67 86 61 99',{w:2.7});
    sc.ink('M70 62C80 67 91 67 100 62M61 99C76 106 95 106 109 98',{w:2});
    sc.hatch([[94,14],[112,24],[112,40],[98,56],[98,76],[106,97],[92,101],[89,70],[90,50]],{g:5.5,w:1.3,a:-30,lap:.07});
    sc.ink('M28 101L60 100M110 99L143 100M28 101L13 131M143 100L157 130M11 131L159 130M14 129L14 157M156 128L156 157M11 155L159 154',{w:2.7,lap:.35});
    sc.hatch([[112,103],[141,103],[153,128],[122,128]],{g:6.5,w:1.2,a:-30,lap:.07});
    sc.ink('M15 160L155 159',{w:6,flat:1});
    return sc;
  });
  b.addEventListener('click',function(){
    btns.forEach(function(q){q.setAttribute('aria-pressed',q===b)});imp.textContent=b.textContent.trim();ans.textContent=b.dataset.a;
    var a=i===1;ref.textContent='SDS-2026-014';refn.textContent=a?'Confirmed by the team':'Your call. Fennowick chose Adapt.';
    imp.classList.remove('hit');void imp.offsetWidth;imp.classList.add('hit');
  });
});
I.stage($('#askarrow'),function(h,W){var s=I.fresh(h,W,70),sc=new I.Scene(s);sc.t=.8;return sc.arrow('M60 4C54 44 10 62 -52 50',{w:2.8,h:14,c:AZ})});

/* ---------- signatures ---------- */
I.stage($('#signs'),function(h,W){
  var H=h.offsetHeight,s=I.fresh(h,W,H),sc=new I.Scene(s,{speed:520}),g=W<400?10:24,c=(W-2*g)/3,b=H-14,k=Math.min(1,c/150);
  for(var i=0;i<3;i++)sc.ink('M'+i*(c+g)+' '+b+'L'+(i*(c+g)+c)+' '+(b-1),{w:2,dur:.2,c:'#B9C1C9'});
  var sg=['M4 40C10 10 26 -22 34 -18C42 -12 18 30 16 46C28 20 40 8 46 14C50 20 36 36 44 36C54 34 56 12 64 14C70 18 58 36 68 34C80 30 78 6 90 10C98 16 84 32 98 30C112 26 122 18 138 22',
   'M18 -12C10 8 8 30 10 48M2 -6C30 -26 58 -10 40 8C32 16 20 18 14 18C36 18 46 44 58 40C70 34 62 16 72 16C82 18 70 40 82 38C94 34 90 -20 100 -22C106 -14 84 22 92 38C100 42 118 30 134 34M6 56C50 48 90 48 130 50',
   'M40 -16C10 -22 2 2 22 8C44 14 34 44 6 38M46 18C40 38 50 42 60 22C56 40 66 40 76 18C74 44 84 38 94 20C92 34 98 38 108 22C112 14 100 12 100 24C102 42 124 34 136 20'];
  sg.forEach(function(d,i){var x=i*(c+g)+4*k,q=d.replace(/(-?\d+) (-?\d+)/g,function(_,a,e){return(x+a*k).toFixed(1)+' '+(b-10+(e-46)*k*1.05).toFixed(1)});sc.ink(q,{w:3.1,c:'#fff',wob:.4,step:3,lap:.9})});
  return sc;
});

$$('.plans .scene').forEach(function(h){Ink.plan(h,h.dataset.plan)});

/* ---------- the open sketchbook ---------- */
I.stage($('#book'),function(h,W){
  var H=h.offsetHeight,s=I.fresh(h,W,H),sc=new I.Scene(s,{speed:2000}),m=W/2;
  if(W<700){var a=h.children[1].offsetHeight;sc.fill('M0 0H'+W+'V'+H+'H0Z','#fff').box(0,0,W,H,{w:2.6}).ink('M0 '+a+'L'+W+' '+a,{w:2.2});return sc}
  var L='M4 12C'+m*.4+' -6 '+m*.8+' -2 '+m+' 26',Rr='M'+m+' 26C'+m*1.2+' -2 '+m*1.6+' -6 '+(W-4)+' 12',B='C'+m*.4+' '+(H-24)+' '+m*.8+' '+(H-18)+' '+m+' '+(H+8);
  sc.fill(L+'C'+m*1.2+' -2 '+m*1.6+' -6 '+(W-4)+' 12L'+(W-4)+' '+(H-8)+'C'+m*1.6+' '+(H-24)+' '+m*1.2+' '+(H-18)+' '+m+' '+(H+8)+'C'+m*.8+' '+(H-18)+' '+m*.4+' '+(H-24)+' 4 '+(H-8)+'Z','#fff');
  sc.ink(L+Rr,{w:2.8}).ink('M4 8L3 '+(H-4)+'M'+(W-4)+' 8L'+(W-3)+' '+(H-4),{w:2.8});
  sc.ink('M0 '+(H-8)+B+'M'+m+' '+(H+8)+'C'+m*1.2+' '+(H-18)+' '+m*1.6+' '+(H-24)+' '+W+' '+(H-8),{w:2.8});
  [9,17].forEach(function(o){sc.ink('M'+(2-o*.5)+' '+(H-8+o)+'C'+m*.4+' '+(H-24+o)+' '+m*.8+' '+(H-18+o)+' '+m+' '+(H+8+o*.8)+'C'+m*1.2+' '+(H-18+o)+' '+m*1.6+' '+(H-24+o)+' '+(W-2+o*.5)+' '+(H-8+o),{w:1.8})});
  sc.ink('M'+m+' 26C'+(m-3)+' '+H*.4+' '+(m+2)+' '+H*.7+' '+m+' '+(H+8),{w:2.4});
  sc.hatch([[m+2,28],[m+26,20],[m+20,H-14],[m+2,H+2]],{g:9,w:1.3,a:-12,o:.55,lap:.05});
  sc.hatch([[m-12,22],[m-2,27],[m-2,H+2],[m-10,H-6]],{g:9,w:1.2,a:12,o:.5,lap:.05});
  return sc;
});
});
