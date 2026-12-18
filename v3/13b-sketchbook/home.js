/* Home page drawings. Each scene is a list of pen strokes, in the order a person would draw them. */
SKETCH.push(function(){
'use strict';
var I=Ink,$=function(s){return document.querySelector(s)},$$=function(s){return Array.prototype.slice.call(document.querySelectorAll(s))};
var INK='#0A0A0A',AZ='#006FD1',RED='#D2452F',GREY='#8A939C';
function dot(sc,x,y,r,o){return sc.fill('M'+(x-r)+' '+y+'a'+r+' '+(r*.94)+' 8 1 1 '+(2*r)+' .6a'+r+' '+(r*.97)+' -6 1 1 '+(-2*r)+' -.6Z',RED,o)}

I.stage($('#notes'),function(h,W){
  var H=h.offsetHeight,s=I.fresh(h,W,H),sc=new I.Scene(s),cx=W/2,cy=H/2,ph=W<500;sc.t=1.5;
  sc.show($('.n1'));
  if(ph)sc.arrow('M'+(W-150)+' 22C'+(W-190)+' 24 '+(W-214)+' 34 '+(W-222)+' 52',{w:2});
  else sc.arrow('M'+(W-112)+' 26C'+(W-116)+' 52 '+(W-128)+' 66 '+(W-146)+' 82',{w:2.2});
  sc.show($('.n2'));
  return sc;
});
/* ---------- the walkthrough: a small pill under the buttons, and the dialog it opens ---------- */
var chip=$('#chip');
if(chip){
  /* one thin pen line round the pill */
  I.stage(chip,function(h,W){
    var H=h.offsetHeight,s=I.fresh(h,W,H),sc=new I.Scene(s,{speed:1500}),r=(H-2)/2;sc.t=.7;
    return sc.ink('M'+(r+2)+' 1H'+(W-r-1)+'a'+r+' '+r+' 0 0 1 0 '+2*r+'H'+(r+2)+'a'+r+' '+r+' 0 0 1 0 '+(-2*r),{w:1.55,wob:.62});
  });
  /* The dialog borrows the paper, frame, close button and backdrop of the conversation form (.md in ink.css).
     The video's address is VIDEO_URL, read from data-video on the pill in index.html. Empty means "coming soon". */
  var VIDEO_URL=(chip.dataset.video||'').trim(),VIDEO_POSTER=(chip.dataset.poster||'').trim(),isFile=/\.(mp4|webm|ogv|mov)(\?|#|$)/i.test(VIDEO_URL);
  var vd=document.createElement('dialog');vd.className='md vid';vd.id='watch';vd.setAttribute('aria-labelledby','vid-h');
  vd.innerHTML='<div class="md-sheet" data-ink="box shade" data-w="2.6">'
   +'<button type="button" class="md-x" aria-label="Close"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 5.4L19 18.8M18.6 5L5.3 19"/></svg></button>'
   +'<h3 id="vid-h">Strapivo in two minutes</h3>'
   +'<div class="vid-f"></div>'
   +'<p class="vid-n"></p></div>';
  document.body.appendChild(vd);
  var vf=vd.querySelector('.vid-f'),vn=vd.querySelector('.vid-n');
  function vfill(){
    var m;vf.textContent='';
    if(!VIDEO_URL){vf.innerHTML='<div class="vid-soon"><span class="play" aria-hidden="true"></span><p class="hand az">Explainer video coming soon</p></div>';vn.textContent='A two-minute walkthrough of one week with Strapivo.';return}
    if(isFile){m=document.createElement('video');m.controls=true;m.autoplay=true;m.playsInline=true;m.preload='metadata';if(VIDEO_POSTER)m.poster=VIDEO_POSTER}
    else{m=document.createElement('iframe');m.allow='autoplay; fullscreen; picture-in-picture';m.allowFullscreen=true;m.title='Strapivo walkthrough video'}
    m.src=VIDEO_URL;vf.appendChild(m);vn.textContent='';vn.hidden=true;
  }
  function vshut(){vf.textContent='';document.documentElement.classList.remove('md-open');chip.focus()}
  function vclose(){if(vd.close)vd.close();else{vd.removeAttribute('open');vshut()}}
  chip.addEventListener('click',function(){
    vfill();if(vd.showModal){if(!vd.open)vd.showModal()}else vd.setAttribute('open','');
    document.documentElement.classList.add('md-open');I.refresh();
    setTimeout(function(){vd.querySelector('.md-x').focus()},60);
  });
  /* Escape closes a dialog by itself; so does a click on the backdrop or the cross. Closing empties the frame, which stops the video. */
  vd.addEventListener('close',vshut);
  vd.addEventListener('click',function(e){if(e.target===vd||e.target.closest('.md-x'))vclose()});
}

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
  sc.text(92,126,'Strategy 2027',{s:58,lap:.8});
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

/* ---------- the industry picker ---------- */
function pillPath(x,y,w,h){var r=h/2,k=r*.56;return'M'+(x+r*1.1)+' '+y+'C'+(x+w*.4)+' '+(y-1.4)+' '+(x+w*.7)+' '+(y+1.2)+' '+(x+w-r)+' '+y+'C'+(x+w-r+k)+' '+y+' '+(x+w)+' '+(y+r-k)+' '+(x+w)+' '+(y+r)+'C'+(x+w)+' '+(y+r+k)+' '+(x+w-r+k)+' '+(y+h)+' '+(x+w-r)+' '+(y+h)+'C'+(x+w*.6)+' '+(y+h+1.4)+' '+(x+w*.3)+' '+(y+h-1)+' '+(x+r)+' '+(y+h)+'C'+(x+r-k)+' '+(y+h)+' '+x+' '+(y+r+k)+' '+x+' '+(y+r)+'C'+x+' '+(y+r-k)+' '+(x+r-k)+' '+(y+.5)+' '+(x+r)+' '+y}
$$('.pill').forEach(function(b,i){
  I.stage(b,function(h,W){
    var H=h.offsetHeight,s=I.fresh(h,W,H),sc=new I.Scene(s,{speed:1500}),d=pillPath(1,1,W-2,H-2);sc.t=i*.08;
    if(h.getAttribute('aria-disabled')){
      /* a dashed outline: short separate strokes */
      var p=I.el('path',{d:d}),L=p.getTotalLength(),n=Math.round(L/13),q='',k,a,c;
      for(k=0;k<n;k++){a=p.getPointAtLength(L*k/n);c=p.getPointAtLength(L*(k+.56)/n);q+='M'+a.x.toFixed(1)+' '+a.y.toFixed(1)+'L'+c.x.toFixed(1)+' '+c.y.toFixed(1)}
      return sc.ink(q,{w:1.6,flat:1,wob:.2,c:'#98A2AC',dur:.05,lap:.18,step:4});
    }
    if(h.getAttribute('aria-pressed')==='true')sc.fill(d+'Z',AZ,{dur:.15});
    return sc.ink(d+'C'+(W*.35)+' -1 '+(W*.5)+' 1 '+(W*.6)+' 0',{w:2.5,wob:.8,c:h.getAttribute('aria-pressed')==='true'?AZ:INK});
  },{fit:true});
});

/* ---------- Vivo, and the four things it checks the news against ---------- */
I.stage($('#field'),function(h,W){
  var H=h.offsetHeight,s=I.fresh(h,W,H),sc=new I.Scene(s,{speed:900,rate:1.6}),R=I.rng(77),ring=h.querySelector('.vring'),r=ring.offsetWidth*.385,cx=ring.offsetLeft,cy=ring.offsetTop,ph=innerWidth<600;
  var box=$$('#field .in').map(function(e){return{e:e,x:e.offsetLeft,y:e.offsetTop,w:e.offsetWidth,h:e.offsetHeight}});
  cx=ring.offsetLeft+(getComputedStyle(ring).transform==='none'?ring.offsetWidth/2:0);cy=ring.offsetTop+(getComputedStyle(ring).transform==='none'?ring.offsetWidth/2:0);
  sc.loop(cx,cy,r+5,r+3,{w:2.4,dur:.9});sc.loop(cx+1,cy-1,r-5,r-3,{w:1.5,dur:.7,o:.7,lap:.4});sc.show(h.querySelector('.amb'));
  /* leader lines, from the ring to each label */
  function edge(a,k){return[cx+Math.cos(a)*(r*1.02+k),cy+Math.sin(a)*(r*1.02+k)]}
  var keep=[];
  box.forEach(function(b,i){
    var right=i%2,low=i>1,a,p,q,d;
    if(ph){
      var gut=W/2+(right?9:-9),ty=b.y+16;a=right?(low?1.40:1.02):(low?1.74:2.12);p=edge(a,9);
      if(low){d='M'+p[0]+' '+p[1]+'C'+gut+' '+(p[1]+40)+' '+gut+' '+(ty-60)+' '+gut+' '+(ty-22)+'C'+gut+' '+(ty-6)+' '+gut+' '+ty+' '+(gut+(right?9:-9))+' '+ty}
      else{q=[b.x+b.w*(right?.52:.48),b.y-8];d='M'+p[0]+' '+p[1]+'Q'+(p[0]+(right?6:-6))+' '+(q[1]-10)+' '+q[0]+' '+q[1]}
    }else{
      a=(right?(low?.80:-.80):(low?2.34:-2.34));p=edge(a,10);q=[b.x+b.w*(right?.46:.54),low?b.y-12:b.y+b.h+12];
      d='M'+p[0].toFixed(1)+' '+p[1].toFixed(1)+'Q'+(p[0]+(q[0]-p[0])*.35).toFixed(1)+' '+(p[1]+(q[1]-p[1])*.85).toFixed(1)+' '+q[0].toFixed(1)+' '+q[1].toFixed(1);
      for(var t=0;t<=5;t++)keep.push([p[0]+(q[0]-p[0])*t/5-30,p[1]+(q[1]-p[1])*t/5-26,p[0]+(q[0]-p[0])*t/5+30,p[1]+(q[1]-p[1])*t/5+26]);
    }
    sc.ink('M'+(p[0]-2.4)+' '+p[1]+'a2.6 2.6 0 1 1 5 .4a2.6 2.6 0 1 1 -5 -.4',{w:2.6,c:AZ,wob:0,step:1.5,dur:.12}).ink(d,{w:2.3,c:AZ,lap:.8}).show(b.e,{lap:.35});
  });
  if(ph)return sc;
  /* the news, blowing past */
  box.forEach(function(b){keep.push([b.x-14,b.y-10,b.x+b.w+14,b.y+b.h+12])});
  var pts=[],tries=0,x,y,e;
  while(pts.length<58&&tries++<4000){x=14+R()*(W-28);y=14+R()*(H-28);e=Math.hypot(x-cx,y-cy);if(e<r+44)continue;
    if(keep.some(function(b){return x>b[0]&&x<b[2]&&y>b[1]&&y<b[3]})||pts.some(function(p){return Math.hypot(p[0]-x,p[1]-y)<48}))continue;pts.push([x,y,e])}
  pts.sort(function(a,b){return b[2]-a[2]});
  pts.forEach(function(p){var a=Math.atan2(cy-p[1],cx-p[0])+(R()-.5)*.5,L=18+R()*13,b=a+(R()<.5?-1:1)*(.9+R()*.5);
    sc.arrow('M'+(p[0]-Math.cos(a)*L*.6).toFixed(1)+' '+(p[1]-Math.sin(a)*L*.6).toFixed(1)+'Q'+p[0].toFixed(1)+' '+p[1].toFixed(1)+' '+(p[0]+Math.cos(b)*L*.7).toFixed(1)+' '+(p[1]+Math.sin(b)*L*.7).toFixed(1),{w:1.5,h:6.5,c:'#A3ACB5',lap:.1,dur:.16,step:3,wob:.4})});
  return sc;
},{fit:true});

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
    var f=I.el('svg',{'class':'ink front',viewBox:'0 0 '+W+' '+H},h),c=i<2?AZ:GREY,y0=H-58,yb=H-8,k=W*.1,q=c=>({w:2.7,in:f,c:c});sc.t=i*.18;
    /* back and floor */
    sc.fill('M'+k+' '+(y0-58)+'L'+(W-k)+' '+(y0-58)+'L'+(W-4)+' '+y0+'L4 '+y0+'Z','#EDF1F5');
    sc.ink('M'+k+' '+(y0-60)+'L'+(W-k)+' '+(y0-61)+'M'+k+' '+(y0-60)+'L4 '+y0+'M'+(W-k)+' '+(y0-60)+'L'+(W-4)+' '+y0,{w:2.4,c:i<2?INK:GREY});
    sc.hatch([[k+2,y0-58],[k+36,y0-58],[k+6,y0],[8,y0]],{g:7,w:1.2,a:-20,o:.6,lap:.06});
    var sl=h.querySelector('.slip');
    {var ow=sl.offsetWidth,oh=sl.offsetHeight,ss=I.fresh(sl,ow,oh);sc.show(sl);sc.box(0,0,ow,oh,{w:2.1,in:ss,k:3,lap:.2,c:i<2?INK:GREY});if(oh>150&&h.querySelector('.slip p').offsetTop+h.querySelector('.slip p').offsetHeight<oh-70)sc.ink('M20 '+(oh-58)+'L'+(ow-34)+' '+(oh-59)+'M20 '+(oh-44)+'L'+(ow-70)+' '+(oh-45),{w:1.5,in:ss,o:.35})}
    /* front lip with a finger notch */
    var d='M3 '+y0+'L'+W*.36+' '+(y0-1)+'C'+W*.39+' '+(y0+21)+' '+W*.61+' '+(y0+21)+' '+W*.64+' '+(y0-1)+'L'+(W-3)+' '+y0+'L'+(W-7)+' '+yb+'L7 '+(yb+1)+'Z';
    sc.fill(d,i<2?'#E3F0FC':'#EEF1F4',{in:f});
    sc.ink('M0 '+y0+'L'+W*.36+' '+(y0-1)+'C'+W*.39+' '+(y0+21)+' '+W*.61+' '+(y0+21)+' '+W*.64+' '+(y0-1)+'L'+(W+1)+' '+y0+'M'+(W-3)+' '+(y0-4)+'L'+(W-7)+' '+(yb+4)+'M'+(W-2)+' '+yb+'L3 '+(yb+1)+'M3 '+(y0-4)+'L7 '+(yb+4),{w:i<2?3.4:2.6,in:f,c:c});
    sc.hatch([[14,yb+3],[W-2,yb+3],[W-12,yb+13],[26,yb+13]],{g:7,w:1.3,in:f,o:.75,lap:.04});
    return sc;
  },{fit:true});
});

/* ---------- the week flows onto Thursday's board ---------- */
I.stage($('#ag'),function(h,W){
  var H=h.offsetHeight,s=I.fresh(h,W,H),sc=new I.Scene(s,{speed:1500}),SOFT='#6B747D',o=h.getBoundingClientRect();
  function at(e){var b=e.getBoundingClientRect();return{x:b.left-o.left,y:b.top-o.top,w:b.width,h:b.height,r:b.right-o.left,b:b.bottom-o.top}}
  var B=at($('#board')),F=$$('.feed').map(at),C=$$('#board .cols>div').map(at),wide=innerWidth>=900,rows=C[1].y>C[0].y+20,leg=H-B.b;
  /* easel legs and crossbar, behind the board */
  var l=B.x+B.w*.16,r=B.x+B.w*.84,m=B.x+B.w*.5,f=H-3;
  sc.ink('M'+l+' '+B.b+'L'+(l-leg*.34)+' '+f+'M'+r+' '+B.b+'L'+(r+leg*.34)+' '+f,{w:3.6}).ink('M'+m+' '+B.b+'L'+(m-1)+' '+(B.b+leg*.62),{w:3});
  sc.ink('M'+(l-leg*.24)+' '+(B.b+leg*.62)+'L'+(r+leg*.24)+' '+(B.b+leg*.61),{w:2.4});
  /* the board: white face, a frame drawn twice, shadow hatching */
  sc.fill('M'+B.x+' '+B.y+'H'+B.r+'V'+B.b+'H'+B.x+'Z','#fff').box(B.x,B.y,B.w,B.h,{w:3.4,k:4}).box(B.x+9,B.y+9,B.w-18,B.h-18,{w:1.3,k:1,o:.55,lap:.3});
  sc.hatch([[B.r+3,B.y+14],[B.r+12,B.y+22],[B.r+12,B.b+12],[B.x+14,B.b+12],[B.x+6,B.b+3],[B.r+3,B.b+3]],{g:6.5,w:1.4,o:.8,lap:.05});
  /* pen tray: two markers and an eraser */
  var tw=Math.min(250,B.w*.5),tx=m-tw/2,ty=B.b;
  sc.fill('M'+tx+' '+(ty-3)+'H'+(tx+tw)+'V'+(ty+10)+'H'+tx+'Z','#fff').box(tx,ty-2,tw,12,{w:2.2,k:2});
  sc.fill('M'+(tx+18)+' '+(ty-10)+'h46v7h-46Z',AZ).ink('M'+(tx+18)+' '+(ty-10)+'l46 0l0 7l-46 0ZM'+(tx+52)+' '+(ty-10)+'l0 7',{w:1.6,wob:.2});
  sc.fill('M'+(tx+76)+' '+(ty-10)+'h46v7h-46Z',RED).ink('M'+(tx+76)+' '+(ty-10)+'l46 0l0 7l-46 0ZM'+(tx+110)+' '+(ty-10)+'l0 7',{w:1.6,wob:.2});
  sc.fill('M'+(tx+tw-56)+' '+(ty-15)+'h36v12h-36Z','#EDF1F5').ink('M'+(tx+tw-56)+' '+(ty-15)+'l36 0l0 12l-36 0ZM'+(tx+tw-56)+' '+(ty-8)+'l36 0',{w:1.6,wob:.2});
  /* column lines */
  if(rows)[1,2].forEach(function(i){var y=(C[i-1].b+C[i].y)/2;sc.ink('M'+(B.x+22)+' '+y+'L'+(B.r-24)+' '+(y-1),{w:1.5,c:SOFT})});
  else[1,2].forEach(function(i){var x=(C[i-1].r+C[i].x)/2;sc.ink('M'+x+' '+(C[i].y-4)+'L'+(x-1)+' '+(B.b-34),{w:1.6,c:SOFT})});
  /* three small tokens, straight on the paper: last week's list, the radar, and someone speaking up */
  /* draw these alongside the board: they start at t=0, the same moment the whiteboard starts, instead of queueing after it */
  var tend=sc.t;sc.t=0;
  var K=$$('.feed .tok').map(at),u;
  if(K[0]){u=K[0].w/78;var x=K[0].x,y=K[0].y,q=function(a,b){return (x+a*u).toFixed(1)+' '+(y+b*u).toFixed(1)};
    sc.fill('M'+q(14,12)+'L'+q(64,10)+'L'+q(66,72)+'L'+q(13,74)+'Z','#fff').ink('M'+q(13,12)+'L'+q(65,10)+'M'+q(64,9)+'L'+q(66,73)+'M'+q(67,72)+'L'+q(12,74)+'M'+q(13,75)+'L'+q(14,10),{w:2.4,lap:.4});
    sc.fill('M'+q(28,4)+'L'+q(51,3)+'L'+q(52,16)+'L'+q(28,17)+'Z','#fff').ink('M'+q(28,4)+'L'+q(51,3)+'L'+q(52,16)+'L'+q(28,17)+'Z',{w:2});
    sc.ink('M'+q(21,31)+'L'+q(25,36)+'L'+q(32,25)+'M'+q(38,32)+'L'+q(58,31)+'M'+q(21,48)+'L'+q(25,53)+'L'+q(32,42)+'M'+q(38,49)+'L'+q(54,48)+'M'+q(22,63)+'L'+q(30,63)+'M'+q(38,64)+'L'+q(57,63),{w:2,lap:.3,step:3})}
  if(K[1]){u=K[1].w/78;var cx=K[1].x+39*u,cy=K[1].y+40*u;
    sc.loop(cx,cy,35*u,33*u,{w:2.4,c:AZ}).loop(cx,cy,22*u,21*u,{w:1.6,c:AZ,o:.7,lap:.3}).loop(cx,cy,9*u,8.6*u,{w:1.6,c:AZ,o:.7,lap:.3});
    sc.fill('M'+cx+' '+cy+'L'+(cx+15*u)+' '+(cy-30*u)+'L'+(cx+31*u)+' '+(cy-12*u)+'Z','#DCEBFA',{o:.95}).ink('M'+cx+' '+cy+'L'+(cx+15*u)+' '+(cy-30*u),{w:2.6,c:AZ});
    [[19,-13,3.4],[-17,-9,2.8],[-10,18,2.8]].forEach(function(p){sc.fill('M'+(cx+(p[0]-p[2])*u)+' '+(cy+p[1]*u)+'a'+p[2]*u+' '+p[2]*u+' 0 1 0 '+2*p[2]*u+' 0a'+p[2]*u+' '+p[2]*u+' 0 1 0 '+(-2*p[2]*u)+' 0Z',AZ)})}
  if(K[2]){u=K[2].w/78;var px=K[2].x,py=K[2].y,g=function(a,b){return (px+a*u).toFixed(1)+' '+(py+b*u).toFixed(1)};
    /* a person, mouth open */
    sc.loop(px+38*u,py+24*u,15*u,16.5*u,{w:2.5});
    sc.ink('M'+g(24,17)+'C'+g(30,9)+' '+g(44,7)+' '+g(52,15),{w:2.2}).ink('M'+g(31,23)+'L'+g(33,23.4)+'M'+g(43,22)+'L'+g(45,22.4),{w:2.8,step:1,wob:0,dur:.08});
    sc.ink('M'+g(34,31)+'C'+g(36,37)+' '+g(42,37)+' '+g(43,31)+'L'+g(34,31),{w:2,step:2});
    sc.ink('M'+g(6,78)+'C'+g(7,52)+' '+g(24,46)+' '+g(38,46)+'C'+g(53,46)+' '+g(70,52)+' '+g(71,78),{w:2.6});
    /* what they said, in a speech bubble */
    var sh=$('.shout');if(sh){var b=at(sh),tx=K[2].x+50*u,ty=K[2].y+20*u,below=b.y>K[2].y+K[2].h*.5||b.x<K[2].r-4,R=10;
      var tail=below?'L'+(b.x+34)+' '+(b.b)+'L'+(b.x+16)+' '+(b.b+15)+'L'+(b.x+16)+' '+b.b:'';
      sc.ink('M'+(b.x+R)+' '+b.y+'L'+(b.r-R)+' '+(b.y-1)+'C'+(b.r+2)+' '+(b.y-1)+' '+(b.r+3)+' '+(b.y+4)+' '+(b.r+2)+' '+(b.y+R)+'L'+(b.r+1)+' '+(b.b-R)+'C'+(b.r+2)+' '+(b.b+1)+' '+(b.r-4)+' '+(b.b+1)+' '+(b.r-R)+' '+b.b+tail+'L'+(b.x+R)+' '+(b.b+1)+'C'+(b.x-2)+' '+(b.b+1)+' '+(b.x-2)+' '+(b.b-4)+' '+(b.x-1)+' '+(b.b-R)+(below?'':'L'+(b.x-1)+' '+(b.y+b.h*.62)+'L'+(tx+4)+' '+(ty+6)+'L'+(b.x-1)+' '+(b.y+b.h*.3))+'L'+b.x+' '+(b.y+R)+'C'+(b.x-1)+' '+(b.y+1)+' '+(b.x+4)+' '+(b.y-1)+' '+(b.x+R)+' '+b.y,{w:2.3,c:RED,dur:.7})}}
  sc.t=Math.max(sc.t,tend);
  /* each one feeds the board, on a loose hand-drawn curve */
  sc.wait(.2);
  [INK,AZ,RED].forEach(function(c,i){var q=F[i],y,x,y1,sw=[-1,1,-1][i];
    if(wide){y1=q.y+Math.min(q.h/2,70);y=Math.max(B.y+70,Math.min(B.y+B.h*(.3+.2*i),B.b-50));x=Math.max(q.x+q.w*.86,B.x-150);var dx=B.x-x;
      sc.arrow('M'+x+' '+y1+'C'+(x+dx*.42)+' '+(y1+sw*42)+' '+(x+dx*.5)+' '+(y-sw*46)+' '+(B.x-10)+' '+y,{w:2.8,h:13,c:c,lap:.5})}
    else{var y0=Math.max(F[0].b,F[1].b,F[2].b)+14,split=F[1].y>F[0].y+20,dy=B.y-y0;x=split?B.x+B.w*(.26+.24*i):(q.x+Math.min(q.w/2,120));
      sc.arrow('M'+x+' '+y0+'C'+(x+sw*26)+' '+(y0+dy*.35)+' '+(x-sw*24)+' '+(y0+dy*.62)+' '+(x+sw*3)+' '+(B.y-10),{w:2.8,h:13,c:c,lap:.5})}
  });
  /* who flagged it */
  var fl=at($('.flag')),it=at($('.cols .red li')),ax=fl.x+Math.min(34,fl.w*.2),g=fl.y-it.b;
  sc.arrow('M'+ax+' '+(fl.y-4)+'C'+(ax-7)+' '+(fl.y-g*.4)+' '+(ax-5)+' '+(it.b+g*.45)+' '+(ax+6)+' '+(it.b+5),{w:2.4,h:11,c:AZ});
  return sc;
},{fit:true});

/* ---------- five moves: one small route map per stance ---------- */
var MOVES=[
 {st:'Hold',big:'Keep going.',small:'Change nothing.',d:'M112 226L112 66',head:[112,62,-90],sig:[158,136]},
 {st:'Adapt',big:'Same goal.',small:'New route.',d:'M112 226L112 186C112 162 70 162 70 134C70 106 112 108 112 88L112 66',head:[112,62,-90],sig:[112,134]},
 {st:'Pivot',big:'New goal.',small:'New route.',d:'M112 226L112 196C112 172 128 162 146 150L178 124',head:[181,121.5,-39],sig:[112,134]},
 {st:'Take advantage',big:'A shortcut opens.',small:'Take it now.',d:'M112 226L112 66',head:[112,62,-90],sig:[150,150]},
 {st:'Not yet',big:'Too early to call.',small:'Look again on 6 May.',d:'M112 226L112 182',sig:[112,134]}];
function flag(x,y){return 'M'+x+' '+(y+18)+'L'+(x+.5)+' '+(y-16)+'M'+x+' '+(y-16)+'L'+(x+22)+' '+(y-8)+'L'+(x+1)+' '+(y-1)}
function route(h){
  var m=MOVES[+h.dataset.i],s=I.fresh(h,224,236),sc=new I.Scene(s,{speed:1500}),G='#9AA5B1';s.setAttribute('viewBox','0 18 224 236');
  function dash(d){I.el('path',{d:d,fill:'none',stroke:G,'stroke-width':2.4,'stroke-linecap':'round','stroke-dasharray':'2 9'},s)}
  /* the old way, in pencil */
  if(m.st==='Pivot'||m.st==='Not yet')dash('M112 118L112 70');
  if(m.st==='Take advantage')dash('M110 226C24 200 28 78 100 56');
  /* the coloured route is a real path, so it can draw itself in and then carry a slow pulse */
  I.el('path',{'class':'rt',d:m.d,pathLength:1},s);
  if(m.head){var x=m.head[0],y=m.head[1],r=m.head[2]*Math.PI/180,f=function(q){return (x-13*Math.cos(r+q)).toFixed(1)+' '+(y-13*Math.sin(r+q)).toFixed(1)};I.el('path',{'class':'rh',d:'M'+f(.55)+'L'+x+' '+y+'L'+f(-.55)},s)}
  else I.el('path',{'class':'rh',d:'M96 170L128 169M96 158L128 157'},s);
  I.el('path',{'class':'pl',d:m.d,pathLength:1},s);
  /* where you are, the goal, and the signal */
  sc.fill('M103 236a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z','#fff').loop(112,236,9,8.6,{w:2.6});
  if(m.st==='Pivot'){sc.ink(flag(112,42),{w:2.4,c:G}).ink('M100 28L128 56M127 29L101 55',{w:2.2,c:G});sc.ink(flag(190,92),{w:2.8})}
  else sc.ink(flag(112,42),{w:2.8});
  var g=m.sig;sc.fill('M'+(g[0]-6)+' '+g[1]+'a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z',INK).loop(g[0],g[1],12,11.4,{w:1.7,lap:.3});
  if(m.st==='Hold'){sc.text(140,40,'the goal',{}).text(176,138,'a signal',{})}
  if(m.st==='Not yet')sc.text(138,152,'?',{s:34});
  return sc;
}
/* each move is a card that turns over: the route map on the front, one example decision from the chosen case on the back */
var FLIP='<svg class="mv-fl" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12C4 7 8 4 12.500 4C16 4 18.600 5.800 20 8.500M20 3.500V8.500H15M20 12C20 17 16 20 11.500 20C8 20 5.400 18.200 4 15.500M4 20.500V15.500H9"/></svg>';
var ol=$('#moves'),cards=[];
function sayMove(q){var c=CASE.data(),x=c.moves[q.st],say=$('#said');if(say)say.textContent=q.st+', example for '+c.label+'. '+x.signal+' '+x.move}
MOVES.forEach(function(m,i){
  var li=document.createElement('li');li.className='mv';li.dataset.st=m.st;li.style.setProperty('--i',i);
  li.innerHTML='<button type="button" class="mv-c" aria-pressed="false" aria-describedby="mv-tip"><span class="mv-in">'+
    '<span class="mv-f" data-ink="sheet shade">'+FLIP+'<span class="scene mv-s" data-i="'+i+'" aria-hidden="true"></span><span class="mv-h"></span><span class="mv-b"></span><span class="mv-m"></span></span>'+
    '<span class="mv-k" data-ink="sheet shade" aria-hidden="true">'+FLIP+'<span class="mv-h"></span><span class="mv-w mono"></span><span class="mv-sg"></span><span class="mv-d"></span></span>'+
    '</span></button>';
  var b=li.firstChild,f=li.querySelector('.mv-f'),k=li.querySelector('.mv-k'),q={st:m.st,w:k.querySelector('.mv-w'),sg:k.querySelector('.mv-sg'),d:k.querySelector('.mv-d')};
  f.querySelector('.mv-h').textContent=k.querySelector('.mv-h').textContent=m.st;f.querySelector('.mv-b').textContent=m.big;f.querySelector('.mv-m').textContent=m.small;
  /* every card opens and closes on its own, so two can sit open side by side */
  b.addEventListener('click',function(){var on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);f.setAttribute('aria-hidden',on);k.setAttribute('aria-hidden',!on);if(on)sayMove(q)});
  cards.push(q);ol.appendChild(li);
  I.stage(li.querySelector('.mv-s'),route);
});
/* the backs, and the line above the cards, follow the company picked at the top of the page */
function fillMoves(){
  var c=CASE.data();$('#mv-for').textContent=c.label;
  cards.forEach(function(q){var x=c.moves[q.st];q.w.textContent=c.label;q.sg.textContent=CASE.keep(x.signal);q.d.textContent=CASE.keep(x.move)});
}
fillMoves();
if(I.still)ol.classList.add('on');
/* draw the routes in when the row comes into view; pause the pulse when it leaves */
else new IntersectionObserver(function(es){var x=es[es.length-1];if(x.isIntersecting)ol.classList.add('on');ol.classList.toggle('rest',!x.isIntersecting)},{threshold:.18}).observe(ol);
/* sixty years of strategy books, poured through a funnel */
var SHELF=[['SWOT',1965,58,190],['Growth-Share Matrix',1970,64,226],['Scenario Planning',1973,56,206],['Five Forces',1979,70,236],['Value Chain',1985,54,200],['Core Competence',1990,62,228],['Balanced Scorecard',1992,66,214],['Disruption',1997,52,196],['Three Horizons',1999,58,222],['Blue Ocean',2005,68,238],['Business Model Canvas',2010,72,230],['Lean Startup',2011,54,200],['Platform Strategy',2016,60,216]];
var shelf=$('#shelf'),pouring=!!shelf&&!I.still,ptick=0;
/* as the page scrolls past, the books ease a little inward and down, toward the funnel's throat.
   They sit on a layer of their own, so this is one transform and nothing is redrawn. Off for reduced motion. */
function pour(){
  ptick=0;var bk=shelf.querySelector('svg.bks');if(!bk)return;
  var r=shelf.getBoundingClientRect(),vh=innerHeight,p=Math.max(0,Math.min(1,(vh*.78-r.top)/(vh*.36+r.height)));p=p*p*(3-2*p);
  bk.style.transform='translate3d(0,'+(p*7).toFixed(2)+'px,0) scale('+(1-p*(+bk.dataset.k)).toFixed(4)+')';
}
if(shelf)I.stage(shelf,function(h,W){
  var old=h.querySelector('svg.bks');if(old)h.removeChild(old);
  if(!W){return new I.Scene(I.fresh(h,10,10))}
  var two=W<760,rows=two?[SHELF.slice(0,7),SHELF.slice(7)]:[SHELF],gap=3,k=1,rh=250,top=two?8:34;
  rows.forEach(function(r){var w=r.reduce(function(a,b){return a+b[2]+gap},-gap);k=Math.min(k,(W-(two?16:40))/w)});
  var H=top+rows.length*(rh*k+16)+(two?122:138);h.style.height=H+'px';
  var s=I.fresh(h,W,H),sc=new I.Scene(s,{speed:2600}),bk=I.el('svg',{'class':'ink bks','aria-hidden':'true',viewBox:'0 0 '+W+' '+H},h),fs=Math.max(13,Math.min(20,20*k*1.12)),base=top,x0=W,x1=0;
  /* the books and their shelf are drawn on the bk layer; the notes and the funnel stay put underneath */
  rows.forEach(function(r,ri){
    var w=r.reduce(function(a,b){return a+(b[2]+gap)*k},-gap*k),x=(W-w)/2;base+=rh*k+(ri?16:0);x0=Math.min(x0,x);x1=Math.max(x1,x+w);
    r.forEach(function(b,i){var bw=b[2]*k,bh=b[3]*k,y=base-bh,tint=(i+ri*3)%4===1;
      sc.fill('M'+x.toFixed(1)+' '+y.toFixed(1)+'h'+bw.toFixed(1)+'v'+bh.toFixed(1)+'h'+(-bw).toFixed(1)+'Z',tint?'#DCEBFA':'#fff',{dur:.08,in:bk});
      sc.box(x,y,bw,bh,{w:2.2,k:1.5,lap:.12,dur:.1,in:bk});
      sc.ink('M'+(x+2)+' '+(y+12*k)+'L'+(x+bw-2)+' '+(y+12*k-.6)+'M'+(x+2)+' '+(base-30*k)+'L'+(x+bw-2)+' '+(base-30*k-.5),{w:1.5,lap:.1,dur:.07,o:.8,in:bk});
      sc.text(x+bw/2+fs*.3,base-38*k,b[0],{r:-90,s:fs,dur:.1,lap:.2});bk.appendChild(s.lastChild);
      var t=I.el('text',{x:(x+bw/2).toFixed(1),y:(base-11*k).toFixed(1),'text-anchor':'middle','class':'wr yr',fill:'#6B747D'},bk);t.textContent=b[1];sc.show(t,{dur:.05,lap:.3});
      x+=bw+gap*k});
    sc.ink('M'+((W-w)/2-16)+' '+(base+2)+'L'+((W+w)/2+16)+' '+(base+1),{w:3.4,lap:.3,in:bk});
  });
  if(!two){sc.text(x0-6,22,'60 years of strategy models',{s:27,c:AZ,a:'start'});sc.text(x1+6,22,'built for the annual offsite',{s:27,c:AZ,a:'end'})}
  /* the funnel */
  var m=W/2,y=base+18,fw=Math.min(W*.46,300),fh=two?58:66;
  sc.ink('M'+(m-fw)+' '+y+'C'+(m-fw*.5)+' '+(y+6)+' '+(m-26)+' '+(y+fh*.5)+' '+(m-15)+' '+(y+fh)+'L'+(m-14)+' '+(y+fh+16),{w:2.8});
  sc.ink('M'+(m+fw)+' '+y+'C'+(m+fw*.5)+' '+(y+6)+' '+(m+26)+' '+(y+fh*.5)+' '+(m+15)+' '+(y+fh)+'L'+(m+14)+' '+(y+fh+16),{w:2.8});
  sc.hatch([[m-fw*.62,y+6],[m+fw*.62,y+6],[m+20,y+fh*.78],[m-20,y+fh*.78]],{g:8,w:1.3,o:.55,c:AZ,lap:.05});
  sc.arrow('M'+m+' '+(y+fh+22)+'L'+(m+1)+' '+(H-8),{w:3,h:13,c:AZ});
  sc.text(m+26,y+fh+34,'distilled',{s:30,c:AZ});
  bk.style.transformOrigin=m.toFixed(1)+'px '+(y+fh).toFixed(1)+'px';bk.dataset.k=two?.045:.07;if(pouring)pour();
  return sc;
},{fit:true});
if(pouring)(function(){
  var near=false;function ask(){if(near&&!ptick)ptick=requestAnimationFrame(pour)}
  new IntersectionObserver(function(es){near=es[es.length-1].isIntersecting;ask()},{rootMargin:'160px 0px'}).observe(shelf);
  addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);
})();

/* ---------- tools and agents ask Vivo through MCP ---------- */
if($('#hub'))I.stage($('#hub'),function(h,W){
  var H=h.offsetHeight,s=I.fresh(h,W,H),sc=new I.Scene(s,{speed:1300}),o=h.getBoundingClientRect();
  function at(e){var b=e.getBoundingClientRect();return{x:b.left-o.left,y:b.top-o.top,w:b.width,h:b.height,r:b.right-o.left,b:b.bottom-o.top}}
  var C=$$('#hub .hcard').map(at),V=at($('#hub .hv')),M=at($('#hub .hmem')),side=C[1].x>C[0].r,cy=V.y+V.h/2,cx=V.x+V.w/2;
  function pair(a,b,lab){ /* two arrows, one each way, with the protocol written above them */
    if(side){var L=b-a;sc.arrow('M'+a+' '+(cy-9)+'C'+(a+L*.4)+' '+(cy-15)+' '+(a+L*.7)+' '+(cy-13)+' '+b+' '+(cy-9),{w:2.6,h:11,c:AZ});
      sc.arrow('M'+b+' '+(cy+11)+'C'+(a+L*.6)+' '+(cy+17)+' '+(a+L*.3)+' '+(cy+15)+' '+a+' '+(cy+11),{w:2.6,h:11,c:AZ});sc.text((a+b)/2,cy-28,'MCP',{c:AZ,a:'middle',s:32})}
    else{var T=b-a;sc.arrow('M'+(cx-10)+' '+a+'C'+(cx-16)+' '+(a+T*.4)+' '+(cx-14)+' '+(a+T*.7)+' '+(cx-10)+' '+b,{w:2.6,h:11,c:AZ});
      sc.arrow('M'+(cx+10)+' '+b+'C'+(cx+16)+' '+(a+T*.6)+' '+(cx+14)+' '+(a+T*.3)+' '+(cx+10)+' '+a,{w:2.6,h:11,c:AZ});sc.text(cx+30,(a+b)/2+9,'MCP',{c:AZ,s:32})}
  }
  if(side){pair(C[0].r+26,V.x-4);pair(V.r+4,C[1].x-14)}
  else{pair(C[0].b+24,V.y-6);pair(M.b+26,C[1].y-12)}
  /* Vivo reads from the approved record */
  var d='',y;for(y=V.b+4;y<M.y-8;y+=11)d+='M'+cx+' '+y+'L'+(cx+.4)+' '+Math.min(y+5,M.y-6);
  if(d)sc.ink(d,{w:2.4,c:AZ,dur:.06,lap:.6,step:2,wob:0});
  return sc;
},{fit:true});

/* ---------- a padlock for the memory ---------- */
I.stage($('#lock'),function(h){
  var s=I.fresh(h,100,112),sc=new I.Scene(s,{speed:700});sc.t=.5;
  sc.ink('M27 52C25 34 26 8 50 8C74 8 76 34 74 52',{w:4}).ink('M37 52C36 36 38 19 50 19C63 19 64 36 63 52',{w:2});
  sc.fill('M13 51L88 50L89 104L12 105Z','#fff').box(13,51,75,54,{w:3,k:3});
  sc.fill('M50 70a6.500 6.500 0 1 1 .1 0M47 74h7l3 16h-13Z',AZ).ink('M44 71C43 62 57 62 57 71C57 75 54 76 54 78L57 91L44 91L47 78C47 76 44 75 44 71',{w:1.8,c:AZ});
  sc.hatch([[68,54],[86,54],[87,102],[74,102]],{g:6,w:1.2,o:.7,lap:.07});
  return sc;
});

/* ---------- Vivo suggests, the team signs off, it goes on the record ---------- */
I.stage($('#flow'),function(h,W){
  var H=h.offsetHeight,s=I.fresh(h,W,H),sc=new I.Scene(s,{speed:900}),b=$$('.fb').map(function(e){return{x:e.offsetLeft,y:e.offsetTop,r:e.offsetLeft+e.offsetWidth,b:e.offsetTop+e.offsetHeight,w:e.offsetWidth,h:e.offsetHeight}}),L='#A9D6FF',G='#9AA5B1',y,x,o={w:3,h:14};
  sc.t=.7;
  if(innerWidth>=900){
    y=b[0].y+b[0].h/2;
    sc.arrow('M'+(b[0].r+11)+' '+(y+2)+'C'+(b[0].r+30)+' '+(y-4)+' '+(b[1].x-30)+' '+(y+4)+' '+(b[1].x-11)+' '+y,{w:3,h:14,c:L}).wait(.4);
    sc.arrow('M'+(b[1].r+11)+' '+(y+2)+'C'+(b[1].r+30)+' '+(y+5)+' '+(b[2].x-30)+' '+(y-4)+' '+(b[2].x-11)+' '+y,{w:3,h:14,c:'#fff'}).wait(.3);
    x=b[3].x+b[3].w/2;sc.arrow('M'+(x-12)+' '+(b[3].y-9)+'C'+(x-10)+' '+(b[3].y-28)+' '+(x-4)+' '+(b[1].b+28)+' '+(x+4)+' '+(b[1].b+10),{w:2.6,h:12,c:G});
  }else{
    x=W/2;sc.arrow('M'+x+' '+(b[0].b+9)+'C'+(x+4)+' '+(b[0].b+20)+' '+(x-4)+' '+(b[1].y-24)+' '+x+' '+(b[1].y-9),{w:3,h:13,c:L}).wait(.3);
    x=(b[3].r+W)/2;sc.arrow('M'+x+' '+(b[1].b+9)+'C'+(x+6)+' '+(b[3].y+30)+' '+(x-6)+' '+(b[3].b-10)+' '+x+' '+(b[2].y-9),{w:3,h:13,c:'#fff'}).wait(.2);
    x=b[3].x+b[3].w/2;sc.arrow('M'+(x-6)+' '+(b[3].y-7)+'C'+(x-5)+' '+(b[3].y-18)+' '+(x-2)+' '+(b[1].b+20)+' '+x+' '+(b[1].b+9),{w:2.6,h:11,c:G});
  }
  return sc;
},{fit:true});

/* ---------- signatures ---------- */
I.stage($('#signs'),function(h,W){
  var H=h.offsetHeight,s=I.fresh(h,W,H),sc=new I.Scene(s,{speed:520}),g=W<400?12:26,c=(W-2*g)/3,b=H-14,k=Math.min(1,c/150);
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

/* ---------- a new case: rewrite the backs of the move cards, then redraw what follows the text ---------- */
CASE.onfill(function(){fillMoves();I.refresh()});
});
