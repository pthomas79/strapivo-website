/* Shared: Vivo ring, scroll drawing, charts. No libraries. */
(function(){
'use strict';
var D=document,root=D.documentElement;
var STILL=/[?&]shot=1/.test(location.search)||!('IntersectionObserver' in window)||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
if(STILL)root.classList.add('still');else root.classList.add('anim');
var $=function(s,c){return (c||D).querySelector(s)},$$=function(s,c){return [].slice.call((c||D).querySelectorAll(s))};
var INK='#0A0A0A',AZ='#006FD1',RED='#D2452F',MUTE='#59616A';
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function cl(v,a,b){return v<a?a:v>b?b:v}function lp(a,b,t){return a+(b-a)*t}function sm(t){t=cl(t,0,1);return t*t*(3-2*t)}
function narrow(){return innerWidth<=820}

/* Vivo, the animated logo */
var OP='M89.97 50.89C90.30 53.81 90.18 56.98 89.60 59.89C89.02 62.80 87.91 65.77 86.48 68.37C85.05 70.98 83.10 73.41 81.03 75.50C78.97 77.58 76.53 79.36 74.09 80.88C71.66 82.40 69.05 83.65 66.43 84.63C63.81 85.62 61.08 86.33 58.38 86.81C55.67 87.28 52.91 87.48 50.18 87.47C47.45 87.47 44.65 87.36 41.99 86.79C39.32 86.22 36.62 85.30 34.20 84.07C31.78 82.83 29.45 81.20 27.46 79.39C25.46 77.57 23.76 75.37 22.23 73.18C20.70 70.99 19.44 68.64 18.29 66.25C17.14 63.86 16.12 61.41 15.32 58.85C14.51 56.29 13.84 53.63 13.47 50.89C13.10 48.15 12.89 45.28 13.07 42.42C13.26 39.56 13.68 36.56 14.55 33.74C15.42 30.91 16.64 27.97 18.30 25.47C19.96 22.97 22.15 20.57 24.53 18.73C26.92 16.89 29.78 15.38 32.61 14.41C35.44 13.44 38.58 12.97 41.51 12.91C44.44 12.85 47.45 13.34 50.18 14.05C52.91 14.76 55.47 16.02 57.88 17.16C60.28 18.31 62.43 19.65 64.61 20.93C66.79 22.21 68.85 23.44 70.96 24.84C73.07 26.23 75.24 27.59 77.26 29.30C79.28 31.00 81.34 32.88 83.06 35.06C84.78 37.23 86.45 39.71 87.60 42.35C88.75 44.99 89.63 47.97 89.97 50.89Z';
$$('.vivo').forEach(function(s,k){
  var n=24,h='<defs><linearGradient id="vg'+k+'" gradientUnits="userSpaceOnUse" x1="15" y1="13" x2="86" y2="87"><stop stop-color="#A9D6FF"/><stop offset=".3" stop-color="#3FA0FA"/><stop offset=".72" stop-color="#0082E6"/><stop offset="1" stop-color="#004288"/></linearGradient></defs><g class="sp">';
  for(var i=0;i<n;i++){var p=i/(n-1);h+='<path d="'+OP+'" fill="none" stroke="url(#vg'+k+')" stroke-width="'+(1.2-.65*p).toFixed(2)+'" opacity="'+(.62-.2*p).toFixed(2)+'" style="--t:'+((((i*7)%13)-6)*.62).toFixed(2)+'deg;--s:'+(1+(((i*11)%9)-4)*.007).toFixed(4)+';transform:rotate('+((((i*7)%13)-6)*.62).toFixed(2)+'deg) scale('+(1+(((i*11)%9)-4)*.007).toFixed(4)+');animation-delay:-'+(i*.83).toFixed(2)+'s"/>'}
  s.setAttribute('viewBox','8 8 86 86');s.innerHTML=h+'</g>';
});

/* visibility */
function seen(el,fn,th){
  if(STILL){fn(true);return}
  new IntersectionObserver(function(es,o){es.forEach(function(e){if(e.isIntersecting){fn(true);o.disconnect()}})},{threshold:th||.25}).observe(el);
}
$$('.fig').forEach(function(f){seen(f,function(){f.classList.add('in')},.18)});

function fit(cv){var r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);var c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);return{c:c,w:r.width,h:r.height}}
function dot(c,x,y,r){c.moveTo(x+r,y);c.arc(x,y,r,0,6.2832)}
var builds=[];function onsize(f){builds.push(f);f()}
var lw=innerWidth,rt;addEventListener('resize',function(){if(innerWidth===lw)return;lw=innerWidth;clearTimeout(rt);rt=setTimeout(function(){builds.forEach(function(f){f()})},120)});

/* SVG helpers */
function T(x,y,lines,o){o=o||{};lines=[].concat(lines);var s=o.s||16,lh=o.lh||s*1.3;
  return '<text class="'+(o.c||'')+'" x="'+x+'" y="'+y+'" font-size="'+s+'" fill="'+(o.f||INK)+'" font-weight="'+(o.w||450)+'" text-anchor="'+(o.a||'start')+'" letter-spacing="-.01em"'+(o.st?' style="'+o.st+'"':'')+'>'+lines.map(function(l,i){var b=/^\*/.test(l);return '<tspan x="'+x+'" dy="'+(i?lh:0)+'"'+(b?' font-weight="650"':'')+'>'+l.replace(/^\*/,'')+'</tspan>'}).join('')+'</text>'}
function L(d,col,w,o){o=o||{};return '<path class="'+(o.c||'')+'" d="'+d+'" fill="none" stroke="'+(col||INK)+'" stroke-width="'+(w||2)+'"'+(o.pl?' pathLength="1"':'')+(o.da?' stroke-dasharray="'+o.da+'"':'')+(o.x||'')+(o.st?' style="'+o.st+'"':'')+'/>'}
function C(x,y,r,f,o){o=o||{};return '<circle class="'+(o.c||'')+'" cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+(f||INK)+'"'+(o.x||'')+(o.st?' style="'+o.st+'"':'')+'/>'}

/* ---------- 1. Opening: a year of news, in dots ---------- */
var year=$('#year');
if(year)(function(){
  var cv=$('canvas',year),a9=$('#a9',year),a52=$('#a52',year),a43=$('#a43',year),R,P,G,prog=0,hover=0,raf=0;
  function ridge(w){return .50+.17*Math.sin(w*.34+.6)+.13*Math.sin(w*.83+1.1)+.09*Math.sin(w*1.9)+.17*(w/52)}
  function build(){
    G=fit(cv);var n=narrow(),pad=parseFloat(getComputedStyle($('.ohead').parentNode).paddingLeft)+Math.max(0,(G.w-1440)/2);
    G.n=n;G.x0=pad;G.x1=G.w-pad;G.base=G.h-40;G.top=n?130:120;G.cw=(G.x1-G.x0)/52;
    var rnd=rng(39),per=n?58:150,H=G.base-G.top-14;P=[];
    for(var w=1;w<=52;w++){var h=H*cl(ridge(w),.2,1),k=Math.round(per*(.45+ridge(w)*.9));
      for(var i=0;i<k;i++){P.push([G.x0+(w-1+.1+rnd()*.8)*G.cw,G.base-5-h*Math.pow(rnd(),1.45),(n?.75:1)+rnd()*(n?.6:.95),.45+rnd()*.5,w])}}
    G.rx=G.x0+8.5*G.cw;G.ry=G.base-H*cl(ridge(9),.2,1)-16;G.ex=G.x1-3;
    a9.style.left=(G.w<520?G.x0:G.rx)+'px';a9.style.top=(n?0:G.top-98)+'px';a9.style.transform=G.w<520?'':'translateX(-6px)';
    a52.style.right=(G.w-G.x1)+'px';a52.style.top=(n?0:G.top-98)+'px';
    a43.style.left=((G.rx+G.ex)/2)+'px';a43.style.top=(G.top-(n?42:43))+'px';
    draw();
  }
  function draw(){
    var c=G.c,now=prog*52.2;c.clearRect(0,0,G.w,G.h);
    for(var pass=0;pass<2;pass++){c.fillStyle=INK;c.globalAlpha=pass?.85:.5;c.beginPath();
      for(var i=0;i<P.length;i++){var p=P[i];if((p[3]>.7?1:0)!==pass)continue;var g=cl((now-p[4]+1.4)/1.4,0,1);if(!g)continue;if(hover&&p[4]>hover)continue;dot(c,p[0],p[1],p[2]*g)}c.fill()}
    if(hover){c.globalAlpha=.16;c.beginPath();P.forEach(function(p){if(p[4]>hover)dot(c,p[0],p[1],p[2])});c.fill()}
    c.globalAlpha=1;
    /* axis */
    c.fillStyle=INK;c.fillRect(G.x0,G.base,(G.x1-G.x0)*prog,3);
    c.font='500 '+(G.n?13:15)+'px Inter,sans-serif';c.fillStyle=MUTE;c.textBaseline='alphabetic';
    var M=G.w<520?['Jan','','Mar','','May','','Jul','','Sep','','Nov','']:['January','February','March','April','May','June','July','August','September','October','November','December'];if(G.w>=520&&G.x1-G.x0<1100)M=M.map(function(m){return m.slice(0,3)});
    M.forEach(function(m,i){if(m)c.fillText(m,G.x0+i*(G.x1-G.x0)/12,G.base+25)});
    /* the one that matters */
    var t=cl((now-8.6)/2,0,1);
    if(t){c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.moveTo(G.rx,G.ry-12);c.lineTo(G.rx,lp(G.ry-12,G.top-12,t));c.stroke();
      c.fillStyle='#F6F9FB';c.beginPath();dot(c,G.rx,G.ry,13*t);c.fill();c.fillStyle=RED;c.beginPath();dot(c,G.rx,G.ry,9*t);c.fill()}
    var y=G.top-12,X=hover?G.x0+(Math.max(hover,9)-.5)*G.cw:lp(G.rx,G.ex,cl((now-9)/43,0,1));
    if(now>9){c.fillStyle=RED;c.fillRect(G.rx-1,y-2,X-G.rx+1,4)}
    if(now>51){c.fillStyle=INK;c.fillRect(G.ex-3,y-2,6,G.base-y+2)}
    if(hover){var hx=G.x0+(hover-.5)*G.cw;c.fillStyle=AZ;c.fillRect(hx-1.5,y,3,G.base-y)}
    if(!hover){a9.style.opacity=now>9?1:0;a52.style.opacity=now>51?1:0;a43.style.opacity=now>34?1:0}
  }
  var txt=a43.innerHTML;
  function setH(w){if(w===hover)return;hover=w;
    if(!w){a43.innerHTML=txt;a43.style.left=((G.rx+G.ex)/2)+'px'}
    else{var k=w-9;a43.innerHTML=k<0?'Week '+w+'. Not published yet.':k===0?'Week 9. It just came out.':'Week '+w+'. It has been sitting there for '+k+' week'+(k>1?'s':'')+'.';
      var hw=a43.offsetWidth/2,lo=G.x0+hw,hi=G.x1-hw;a43.style.left=cl(G.x0+(w-.5)*G.cw,lo,hi)+'px'}
    draw()}
  year.addEventListener('pointermove',function(e){if(prog<1)return;var r=cv.getBoundingClientRect(),y=e.clientY-r.top;if(y<G.top-30){setH(0);return}setH(cl(Math.ceil((e.clientX-r.left-G.x0)/G.cw),1,52))});
  year.addEventListener('pointerleave',function(){setH(0)});
  if(STILL)prog=1;onsize(build);
  if(D.fonts&&D.fonts.ready)D.fonts.ready.then(draw);
  if(!STILL)seen(year,function(){var t0=0;requestAnimationFrame(function f(t){t0=t0||t;prog=cl((t-t0)/2800,0,1);prog=prog<.5?2*prog*prog:1-Math.pow(-2*prog+2,2)/2;draw();if(t-t0<2800)requestAnimationFrame(f);else{prog=1;draw()}})},.1);
})();

/* ---------- 2. Drift: same market, two ways of keeping up ---------- */
function market(w){return .9*sm((w-7)/7)+.55*sm((w-15)/6)+.75*sm((w-27)/10)+1.1*sm((w-37)/13)+.06*Math.sin(w*1.3)}
$$('.drift').forEach(function(el){onsize(function(){
  var weekly=el.dataset.k==='weekly',W=el.clientWidth,n=W<540,H=n?290:384,b=H-34,u=(n?58:76),x=function(w){return (w/52)*(W-(n?6:8))},y=function(v){return b-46-v*u};
  var m='',i,h='',rnd=rng(11),dots='';
  for(i=0;i<=208;i++)m+=(i?'L':'M')+x(i/4).toFixed(1)+' '+y(market(i/4)).toFixed(1);
  var plan=function(w){if(!weekly)return 0;var k=Math.floor(w);return k<2?0:market(k-.2)};
  for(i=0;i<(n?900:1900);i++){var w=rnd()*51.6,hi=market(w),lo=plan(w);if(hi-lo<.05)continue;var v=lo+(hi-lo)*rnd();if(rnd()>(hi-lo)/3.3+.12&&weekly)continue;if(!weekly&&rnd()>.25+(hi-lo)/3.4)continue;if(!weekly&&x(w)>x(50)-(n?112:132)&&x(w)<x(50)+3&&y(v)>y(n?.82:.95)-(n?20:24)&&y(v)<y(n?.82:.95)+(n?46:54))continue;dots+=C(x(w).toFixed(1),y(v).toFixed(1),(n?.9:1.15),INK)}
  h+='<g class="fd" style="--d:.9s" opacity="'+(weekly?.55:.62)+'">'+dots+'</g>';
  h+='<rect x="0" y="'+b+'" width="'+W+'" height="3"/>';
  (n?['Jan','Apr','Jul','Oct']:['January','April','July','October']).forEach(function(t,i){h+=T(x(i*13),b+25,t,{s:n?13:15,f:MUTE})});
  var r9=y(market(9));
  if(!weekly){
    h+=L(m,'#7C868F',n?3:3.5,{c:'dr',pl:1});
    h+=L('M0 '+y(0)+'H'+x(51.4),INK,6,{c:'dr',pl:1});
    h+=L('M'+x(51.4)+' '+(y(0)+3)+'V'+(y(market(52))+14),INK,6,{c:'dr',pl:1,st:'--d:1.5s;--t:.6s'});
    h+='<path class="fd" style="--d:2s" d="M'+(x(51.4)-11)+' '+(y(market(52))+16)+'l11 -16 11 16z"/>';
    h+=T(0,y(0)+(n?23:27),'*The plan, approved in January',{s:n?14.5:17,c:'fd',st:'--d:.3s'});
    h+=T(x(35),y(market(35))-(n?20:26),'*The market',{s:n?14.5:17,c:'fd',f:MUTE,a:'end',st:'--d:1s'});
    h+=T(x(50)-6,y(n?.82:.95),['*The gap your','*annual review','*has to close'],{s:n?14.5:17,c:'fd',a:'end',st:'--d:1.9s;paint-order:stroke;stroke:#F6F9FB;stroke-width:7px;stroke-linejoin:round'});
  }else{
    h+=L(m,'#7C868F',n?3:3.5,{c:'dr',pl:1});
    var s='M0 '+y(0);for(i=2;i<=51;i++)s+='H'+x(i).toFixed(1)+'V'+y(market(i-.2)).toFixed(1);s+='H'+x(52);
    h+=L(s,AZ,n?4:5,{c:'dr',pl:1,st:'--t:2.2s;--d:.3s',x:' stroke-linejoin="round"'});
    h+=T(x(35),y(market(35))-(n?42:26),n?['*Your strategy,','*checked every Thursday']:'*Your strategy, checked every Thursday',{s:n?14.5:17,c:'fd',f:AZ,a:'end',st:'--d:1.2s'});
    h+=T(W-8,y(n?.82:.95),['*Small corrections,','*a few days after','*things change'],{s:n?14.5:17,c:'fd',a:'end',st:'--d:1.9s'});
  }
  h+=L('M'+x(9)+' '+(r9-13)+'V'+(r9-(n?86:104)),INK,2,{c:'fd',st:'--d:.7s'});
  h+=C(x(9),r9,12,'#F6F9FB',{c:'fd',st:'--d:.6s'})+C(x(9),r9,8.5,RED,{c:'fd',st:'--d:.6s'});
  h+=T(x(9)-4,r9-(n?112:134),weekly?['On the agenda','that Thursday']:['Rival gives away','remote monitoring'],{s:n?14:16,c:'fd',st:'--d:.7s'});
  el.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="'+(weekly?'A strategy checked weekly stays close to the market all year':'A plan approved in January stays flat while the market moves away from it all year')+'">'+h+'</svg>';
})});

/* ---------- 3. Flow: thousands of sources, narrowed ---------- */
var flow=$('#flow');
if(flow)(function(){
  var cv=$('canvas',flow),ring=$('.ring',flow),G,A,P,run=false,t0=0,N;
  function build(){
    G=fit(cv);var n=narrow(),f=cv.getBoundingClientRect(),r=ring.getBoundingClientRect();G.n=n;
    G.cx=r.left-f.left+r.width/2;G.cy=r.top-f.top+r.height/2;G.r=r.width/2*.88;
    var rnd=rng(2026);N=n?1150:2900;P=[];
    for(var i=0;i<N;i++){var pass=i%9===0;P.push({o:rnd(),c:(rnd()+rnd()*.55-.275)*2-1,r:(n?.8:.95)+rnd()*(n?.8:1),s:.75+rnd()*.5,pass:pass,g:.5+rnd()*.16,e:rnd(),b:.4+rnd()*.6})}
    /* where the noise lands */
    G.pile=[];var rp=rng(7),k=n?520:1500;for(i=0;i<k;i++){var u=(rp()+rp()+rp())/3;G.pile.push([u,Math.pow(rp(),1.7),.8+rp()*1])}
    G.rows=n?[]:$$('.sig li',flow).map(function(li){var b=li.getBoundingClientRect();return [b.left-f.left+7,b.top-f.top+26,li.classList.contains('r')]});
    draw(STILL?3:0);
  }
  function pos(a,c){ /* a: 0 far, 1 at the ring. c: -1..1 across */
    if(!G.n){var x0=-10,x1=G.cx-G.r+6;return [lp(x0,x1,a),G.cy+c*lp(G.h*.47,G.r*.5,sm((a-.12)/.8))-(1-sm(a*1.4))*10]}
    var y0=44,y1=G.cy-G.r+6;return [G.w/2+c*lp(G.w*.52,G.r*.5,sm((a-.05)/.85)),lp(y0,y1,a)]}
  function draw(t){
    var c=G.c,i,p,q;c.clearRect(0,0,G.w,G.h);
    /* pile of noise */
    c.fillStyle='#6A737C';c.beginPath();
    for(i=0;i<G.pile.length;i++){q=G.pile[i];
      if(!G.n)dot(c,lp(G.cx-G.r*3.0,G.cx-G.r*.35,q[0]),G.h-4-q[1]*62*Math.sin(Math.PI*q[0]),q[2]);
      else{var sd=i%2?1:-1;dot(c,G.w/2+sd*(G.w/2-3-q[1]*34*Math.sin(Math.PI*q[0])),lp(G.cy-170,G.cy+120,q[0]),q[2])}}
    c.fill();
    /* ribbons to the inbox */
    if(G.rows.length){G.rows.forEach(function(r){var gr=c.createLinearGradient(G.cx+G.r*.88,0,G.cx+G.r*1.08,0),rgb=r[2]?'210,69,47':'0,130,230';gr.addColorStop(0,'rgba('+rgb+',0)');gr.addColorStop(1,'rgb('+rgb+')');c.strokeStyle=gr;c.globalAlpha=r[2]?1:.75;c.lineWidth=r[2]?4:3;c.beginPath();var x=G.cx+G.r*.88,y=G.cy+(r[1]-G.cy)*.16;c.moveTo(x,y);c.bezierCurveTo(lp(x,r[0],.5),y,lp(x,r[0],.5),r[1],r[0]-7,r[1]);c.stroke();
        var ph=.16+.84*((t*.22+r[1]*.0037)%1);if(!STILL){var m=1-ph,bx=m*m*m*x+3*m*m*ph*lp(x,r[0],.5)+3*m*ph*ph*lp(x,r[0],.5)+ph*ph*ph*(r[0]-7),by=m*m*m*y+3*m*m*ph*y+3*m*ph*ph*r[1]+ph*ph*ph*r[1];c.globalAlpha=1;c.fillStyle=r[2]?RED:'#8CC6FF';c.beginPath();dot(c,bx,by,5);c.fill()}});c.globalAlpha=1}
    if(G.n){c.strokeStyle=RED;c.lineWidth=4;c.beginPath();var bx=G.cx-G.r*.66,by=G.cy+G.r*.84;c.moveTo(bx,by);c.bezierCurveTo(bx-28,by+34,27,G.h-66,27,G.h);c.stroke()}
    /* the stream */
    var B=[[],[],[]];
    for(i=0;i<N;i++){p=P[i];var a=(p.o+t*.035*p.s)%1;
      a=Math.pow(a,.82)*1.02;
      if(p.pass||a<p.g){q=pos(a,p.c*(p.pass&&a>p.g?1:1));B[p.pass&&a>.5?2:p.b>.7?1:0].push(q[0],q[1],p.pass&&a>.5?p.r*1.15:p.r)}
      else{var f=(a-p.g)/(1.02-p.g);q=pos(p.g,p.c);if(f>1)continue;
        if(!G.n){var yb=G.h-30;B[0].push(q[0]+f*G.w*.085*(.4+p.e),lp(q[1],yb,f*f),p.r)}
        else{var sd=p.c<0?-1:1;B[0].push(lp(q[0],G.w/2+sd*(G.w/2-12),Math.sqrt(f)),q[1]+f*f*190*(.5+p.e*.7),p.r)}}}
    [['#8A949E',1],['#FFFFFF',1],['#3FA0FA',1]].forEach(function(s,k){c.fillStyle=s[0];c.beginPath();for(var j=0;j<B[k].length;j+=3)if(G.n||B[k][j+1]>62||B[k][j]>296)dot(c,B[k][j],B[k][j+1],B[k][j+2]);c.fill()});
  }
  onsize(build);if(D.fonts&&D.fonts.ready)D.fonts.ready.then(build);
  if(!STILL)new IntersectionObserver(function(es){var v=es[0].isIntersecting;if(v&&!run){run=true;requestAnimationFrame(function f(t){if(!run)return;t0=t0||t;draw((t-t0)/1000);requestAnimationFrame(f)})}else if(!v)run=false}).observe(flow);
})();

/* ---------- 4. Sort the inbox ---------- */
var sort=$('#sort');
if(sort)(function(){
  var V=['Relevant','Watching','Dismissed'];
  var S=[
   {v:0,o:['<b>Goes to Thursday\'s session.</b> The goal it affects: grow service contracts by 15% a year.','<b>Comes back on the date you pick.</b> By then your rival has had a head start.','<b>Put away, but not deleted.</b> You can bring it back whenever you like.']},
   {v:0,o:['<b>Goes to Thursday\'s session.</b> The goal it affects: win two water utilities outside Denmark.','<b>Comes back on the date you pick.</b> Say, when the rules are final.','<b>Put away, but not deleted.</b> You can bring it back whenever you like.']},
   {v:1,o:['<b>Goes to Thursday\'s session.</b> The goal it affects: keep gross margin on new pumps above 32%.','<b>Comes back on 16 April.</b> One quarter isn\'t a trend, so they\'ll look again then.','<b>Put away, but not deleted.</b> You can bring it back whenever you like.']},
   {v:2,o:['<b>Goes to Thursday\'s session.</b> You would link it to the goal you think it affects.','<b>Comes back on the date you pick.</b> Useful if you plan to sell in the US one day.','<b>Put away, with a reason: not our market.</b> It can be brought back any time.']}];
  var reset=$('#reset');
  $$('.row',sort).forEach(function(row,i){
    var trk=$('.trk',row),out=$('.o',row),q=$('.q',row).textContent;
    V.forEach(function(n,k){var b=D.createElement('button');b.type='button';b.textContent=n;b.setAttribute('aria-label',n+': '+q);b.onclick=function(){set(k);reset.hidden=false};trk.appendChild(b)});
    function set(k){trk.style.setProperty('--v',k);$$('button',trk).forEach(function(b,j){b.setAttribute('aria-pressed',j===k)});out.innerHTML=S[i].o[k]}
    set(S[i].v);reset.addEventListener('click',function(){set(S[i].v);reset.hidden=true});
  });
})();

/* ---------- 5. The decision log ---------- */
var log=$('#log');
if(log)(function(){
  var ST=['Hold','Adapt','Pivot','Take advantage','Not yet'];
  var DEF=[['Keep going.','The plan still works.'],['Same goal,','new way to get there.'],['Change direction.',''],['There\'s an opening.','Go for it.'],['Park it, with a date','or a reason.']];
  var R='2H Keep the 2030 service target as it is|2N Hire a second sales team for Sweden|3H Keep the price list through spring|4A Move two engineers from repairs to contracts|4H Keep the food plant range as it is|5N Open a parts depot in Germany|5H Stay with the current steel supplier|6T Bid for a water utility contract in Norway|7H Keep 12-month contracts as the standard|7A Offer service contracts with every new pump quote|8H Keep the margin floor on new pumps at 32%|8N Build our own monitoring hardware|9H Keep the sales plan for new pumps|9A Keep the 15% target. Bundle remote monitoring into every new service contract from April.|10H Keep the utility focus on Northern Europe|11T Offer contracts to customers a rival stopped serving|12H Keep the spring delivery plan|13A Train the service team on remote monitoring first|14H Keep the April start for bundled monitoring|15H No change to contract prices yet|16A Fix steel prices for six months with the supplier|17N Sell monitoring to owners of other pump brands|18H Keep the two utility bids going|19P Stop selling one-off repairs to large utilities, offer contracts only|20H Keep the repair team for small customers|21T Start talks with a second utility outside Denmark|22H Keep hiring plans for service engineers|23A Shorten the contract from 14 pages to 4|24H Keep the food plant prices|25N Lease pumps instead of selling them|26H Keep the summer stock level|27H Keep the current monitoring partner|28A Offer the bundle to existing customers too|29H Keep the 15% target for the second half|30T Get ready early for the new EU water reuse rules|31H Keep the bid team at four people|32H No change to the pump range|33P Move the Germany plan from new pumps to service|34A Report contract renewals every month|35H Keep the 2030 service target as it is';
  var DATA=R.split('|').map(function(s,i){var m=s.match(/^(\d+)([HAPTN]) (.*)$/);return{n:i+1,w:+m[1],s:'HAPTN'.indexOf(m[2]),t:m[3]}});
  var MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
  function date(w){var d=new Date(Date.UTC(2026,0,1+7*(w-1)));return d.getUTCDate()+' '+MON[d.getUTCMonth()]}
  function ref(n){return 'SDS-2026-'+('00'+n).slice(-3)}
  var det=$('#detail'),sel=14;
  function show(n){sel=n;var d=DATA[n-1];det.innerHTML='<div class="num">'+ref(n)+'<small>Thursday '+date(d.w)+'</small></div><b>'+ST[d.s]+'</b><p>'+d.t+(/\.$/.test(d.t)?'':'.')+'</p>';$$('.pick',log).forEach(function(g){g.classList.toggle('on',+g.dataset.n===n)})}
  onsize(function(){
    var W=log.clientWidth,n=W<600,h='',H;
    if(!n){
      var big=W>=1100,lc=big?244:W>=800?200:176,p=(W-lc-45)/33,r=Math.min(14,p*.47),num=r>=9.5,gap=80;
      H=5*gap+50;var x=function(w){return lc+24+(w-2)*p},y=function(s){return 44+s*gap};
      ST.forEach(function(s,i){h+='<rect x="'+lc+'" y="'+(y(i)-27)+'" width="'+(W-lc)+'" height="54" rx="27" fill="'+(i===1?'#DCEBFA':'#E9EFF4')+'"/>';
        h+=T(0,y(i)-11,'*'+s,{s:big?21:18})+T(0,y(i)+9,DEF[i].filter(Boolean),{s:big?15:14,lh:18,f:MUTE})});
      DATA.forEach(function(d,i){h+=mark(d,x(d.w),y(d.s),r,num?12:0,i)});
      [[2,'January'],[6,'February'],[10,'March'],[14,'April'],[19,'May'],[23,'June'],[27,'July'],[32,'August']].forEach(function(m){h+=T(x(m[0])-r,y(4)+54,p<20?m[1].slice(0,3):m[1],{s:big?15:14,f:MUTE})});
      /* annotation */
      h+=L('M'+x(9)+' '+(y(1)+18)+'V'+(y(1)+56)+'H'+(x(9)+(num?22:14)),INK,2,{c:'fd',st:'--d:1.4s'});
      var an=num?['*Our red dot, two days','*after the news broke.']:['*Our red dot,','*two days after','*the news broke.'],af=big?16:num?14:13,ax=x(9)+(num?20:12);
      h+='<g class="fd" style="--d:1.4s"><rect x="'+ax+'" y="'+(y(1)+33)+'" width="'+(big?190:num?168:108)+'" height="'+(num?48:57)+'" fill="#F6F9FB" rx="4"/>'+T(ax+(num?9:7),y(1)+(num?51:48),an,{s:af,lh:num?20:17})+'</g>';
    }else{
      var rh=16;H=64+34*rh+20;var cx=function(s){return 66+s*(W-98)/4},cy=function(w){return 78+(w-2)*rh};
      ST.forEach(function(s,i){h+='<rect x="'+(cx(i)-17)+'" y="56" width="34" height="'+(H-62)+'" rx="17" fill="'+(i===1?'#DCEBFA':'#E9EFF4')+'"/>'+T(cx(i),i===3?18:36,i===3?['*Take','*advantage']:'*'+s,{s:13,lh:16,a:'middle'})});
      DATA.forEach(function(d,i){h+=mark(d,cx(d.s),cy(d.w),7.8,0,i)});
      [[2,'Jan'],[6,'Feb'],[10,'Mar'],[14,'Apr'],[19,'May'],[23,'Jun'],[27,'Jul'],[32,'Aug']].forEach(function(m){h+=T(0,cy(m[0])+5,m[1],{s:13,f:MUTE})});
    }
    function mark(d,X,Y,r,fs,i){return '<g class="pick fd'+(d.n===14?' me':'')+'" tabindex="0" role="button" aria-label="'+ref(d.n)+', '+ST[d.s]+': '+d.t+'" data-n="'+d.n+'" style="--d:'+(i*.03).toFixed(2)+'s"><circle cx="'+X+'" cy="'+Y+'" r="'+(r+5)+'" fill="transparent"/><circle class="b" cx="'+X+'" cy="'+Y+'" r="'+r+'" fill="'+INK+'"/>'+(fs?'<text x="'+X+'" y="'+(Y+4.4)+'" text-anchor="middle" fill="#fff" font-size="'+fs+'" style="font-weight:600;pointer-events:none">'+d.n+'</text>':'')+'</g>'}
    log.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" width="100%">'+h+'</svg>';
    $$('.pick',log).forEach(function(g){var f=function(){show(+g.dataset.n)};g.addEventListener('mouseenter',f);g.addEventListener('click',f);g.addEventListener('focus',f)});
    show(sel);
  });
})();

/* ---------- 6. Memory: from the question back to the reason ---------- */
var arc=$('#arc');
if(arc)onsize(function(){
  var n=narrow(),W=arc.clientWidth,big=W>=1150,H=n?262:310,b=n?186:228,h='',i,x=function(w){return n?(w-1)/51*W:(w-1)/51*W},a=x(9),z=x(35);
  h+='<rect x="0" y="'+b+'" width="'+W+'" height="3"/>';
  for(i=2;i<=51;i++)h+=C(x(i).toFixed(1),b+1.5,cl(W/51*.22,2.4,5).toFixed(1),i>35?'#C3CCD4':INK);
  var top=n?56:20;
  h+=L('M'+z+' '+(b-14)+'C'+(z-(z-a)*.08)+' '+(top-(b-top)*.28)+' '+(a+(z-a)*.08)+' '+(top-(b-top)*.28)+' '+a+' '+(b-(n?22:32)),AZ,n?5:7,{c:'dr',pl:1,st:'--t:1.8s'});
  h+='<path class="fd" style="--d:1.6s" fill="'+AZ+'" d="M'+(a-(n?9:13))+' '+(b-(n?25:35))+'h'+(n?18:26)+'l-'+(n?9:13)+' '+(n?14:19)+'z"/>';
  h+=C(a,b+1.5,n?8:11,RED)+C(z,b+1.5,n?8:11,AZ);
  if(!n){
    if(big){h+=T(z+34,b-158,['*27 August. A new board member asks Vivo:'],{s:W<1250?16:17});
      h+=T(z+34,b-120,['“Why do we include remote','monitoring in every','service contract?”'],{s:W<1250?25:27,w:600,lh:33,f:AZ})}
    else{h+=T(z+28,b-176,['*27 August. A new','*board member asks Vivo:'],{s:15,lh:20});
      h+=T(z+28,b-126,['“Why do we include','remote monitoring','in every service','contract?”'],{s:21,w:600,lh:27,f:AZ})}
    h+=T((a+z)/2,b-66,['*Six months later'],{s:big?19:17,a:'middle'});
    h+=T(a-26,b-40,['*26 February','Decision 14'],{s:big?17:15,a:'end'});
    h+=L('M'+a+' '+(b+13)+'V'+H,RED,4,{c:'dr',pl:1,st:'--d:1.8s;--t:.5s'});
  }else{
    h+=T((a+z)/2,b-44,['*Six months later'],{s:14.5,a:'middle'});
    h+=T(z+14,b-34,['*27 August'],{s:14.5});
    h+=L('M'+a+' '+(b+10)+'V'+H,RED,4,{c:'dr',pl:1,st:'--d:1.8s;--t:.5s'});
    h+=T(a+16,b+40,['*26 February. Decision 14.'],{s:14.5});
  }
  arc.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="A question asked on 27 August leads back to decision 14, made on 26 February">'+h+'</svg>';
});
/* line each margin note up with the passage it explains */
var notes=$('.notes');
if(notes){var place=function(){var t=notes.getBoundingClientRect().top,last=-99;$$('li',notes).forEach(function(li){var m=$('#'+li.dataset.f).getBoundingClientRect(),y=Math.max(m.top-t+4,last);li.style.top=y+'px';last=y+li.offsetHeight+10})};onsize(place);if(D.fonts&&D.fonts.ready)D.fonts.ready.then(place)}

/* ---------- 7. One week: who does what ---------- */
var lane=$('#lane');
if(lane)onsize(function(){
  var W=lane.clientWidth,n=W<860,big=W>=1150,h='',H;
  var ST=[[0,['Reads thousands','of sources']],[0,['Screens out','the noise']],[0,['Checks the rest','against your','approved strategy']],[1,['Sorts the inbox']],[0,['Proposes what','to discuss, and','shows its sources']],[1,['Talks it through,','one hour on','Thursday']],[1,['Decides']],[0,['Keeps the decision','and the reason']]];
  if(!n&&!big){ST[0][1]=['Reads','thousands','of sources'];ST[1][1]=['Screens','out the','noise'];ST[5][1]=['Talks it','through, one','hour on','Thursday']}
  if(!n){H=422;var x0=big?196:148,fs=big?16:14,lh=big?21:19,x=function(i){return x0+i*(W-x0-45)/7},y=function(l){return l?288:144};
    h+='<rect x="0" y="0" width="'+W+'" height="196" rx="10" fill="#DCEBFA"/><rect x="0" y="226" width="'+W+'" height="196" rx="10" fill="#fff"/>';
    h+=T(big?28:20,66,['*Vivo'],{s:big?26:21,f:AZ})+T(big?28:20,90,['Your Sparring','Partner'],{s:big?16:14,lh:lh})+T(big?28:20,282,['*Your team'],{s:big?26:21})+T(big?28:20,306,['The people','in charge'],{s:big?16:14,lh:lh});
    for(var i=0;i<7;i++){var A=ST[i][0],B=ST[i+1][0],x1=x(i),x2=x(i+1),y1=y(A),y2=y(B);h+=L(A===B?'M'+x1+' '+y1+'H'+x2:'M'+x1+' '+y1+'C'+(x1+(x2-x1)*.62)+' '+y1+' '+(x2-(x2-x1)*.62)+' '+y2+' '+x2+' '+y2,A===1?INK:AZ,6,{c:'dr',pl:1,st:'--t:.35s;--d:'+(i*.25)+'s'})}
    ST.forEach(function(s,i){var X=x(i),Y=y(s[0]);h+=s[0]?C(X,Y,15,INK):C(X,Y,12,'#fff',{x:' stroke="'+AZ+'" stroke-width="6"'});
      h+=T(i===7?X+15:X-14,s[0]?Y+46:Y-32-(s[1].length-1)*lh,s[1].map(function(l){return '*'+l}),{s:fs,lh:lh,a:i===7?'end':'start'})});
  }else{
    // phone: labels right of both lanes. tablet: lanes in the middle, each side labels its own lane
    var mid=W>=560,rh=54,x0=mid?W/2-74:0,g=mid?94:54,xx=function(l){return x0+20+l*g},yy=function(i){return 62+i*rh};H=34+8*rh;
    h+='<rect x="'+x0+'" y="30" width="40" height="'+(H-30)+'" rx="20" fill="#DCEBFA"/><rect x="'+(x0+g)+'" y="30" width="40" height="'+(H-30)+'" rx="20" fill="#fff"/>';
    h+=T(mid?x0+40:1,17,['*Vivo'],{s:mid?20:16,f:AZ,a:mid?'end':'start'})+T(x0+g+(mid?0:1),17,['*Your team'],{s:mid?20:16});
    for(i=0;i<7;i++){A=ST[i][0];B=ST[i+1][0];var a1=xx(A),a2=xx(B),b1=yy(i),b2=yy(i+1);h+=L(A===B?'M'+a1+' '+b1+'V'+b2:'M'+a1+' '+b1+'C'+a1+' '+(b1+32)+' '+a2+' '+(b2-32)+' '+a2+' '+b2,A?INK:AZ,5,{c:'dr',pl:1,st:'--t:.35s;--d:'+(i*.25)+'s'})}
    ST.forEach(function(s,i){var X=xx(s[0]),Y=yy(i),left=mid&&!s[0];h+=s[0]?C(X,Y,11,INK):C(X,Y,9,'#fff',{x:' stroke="'+AZ+'" stroke-width="5"'});
      var tx=s[1].join(' ').length>30?(i===5?[s[1][0],s[1].slice(1).join(' ')]:i===7?s[1]:[s[1].slice(0,2).join(' '),s[1].slice(2).join(' ')]):[s[1].join(' ')];
      h+=T(mid?(left?x0-20:x0+g+60):114,Y+(tx.length>1?-4:6),tx.map(function(l){return '*'+l}),{s:mid?17:16,lh:20,a:left?'end':'start'})});
  }
  lane.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Vivo reads, screens, checks and proposes. Your team sorts, discusses and decides. Vivo keeps the record.">'+h+'</svg>';
});

/* ---------- About: 1 session against 52 ---------- */
$$('.yr').forEach(function(el){onsize(function(){
  var all=el.dataset.k==='all',W=el.clientWidth,n=W<560,h='',per=n?13:52,g=W/per,rows=52/per,r=n?9:Math.min(7.4,g*.38);
  for(var i=0;i<52;i++){var on=all||i===51,X=(i%per+.5)*g,Y=(Math.floor(i/per)+.5)*(n?27:26)+2;h+=C(X.toFixed(1),Y,on&&!all?r+3:r,all?AZ:on?INK:'#CBD4DC',{c:all?'fd':'',st:all?'--d:'+(i*.025).toFixed(2)+'s':''})}
  el.innerHTML='<svg viewBox="0 0 '+W+' '+(rows*(n?27:26)+4)+'" width="100%" role="img" aria-label="'+(all?'52 of 52 weeks':'1 of 52 weeks')+'">'+h+'</svg>'})});

/* ---------- Pricing: what a group pays as it grows ---------- */
var ent=$('#ent');
if(ent)onsize(function(){
  var W=ent.clientWidth,n=W<440,mid=W<640,H=n?310:360,b=H-36,k=(b-40)/195,bw=n?W*.178:W*.164,gp=(W-4*bw)/3,h='';
  for(var i=0;i<4;i++){var X=i*(bw+gp),Y=b;h+='<rect x="'+X+'" y="'+(Y-75*k)+'" width="'+bw+'" height="'+(75*k)+'" fill="'+AZ+'"/>';Y-=75*k;
    for(var j=0;j<i;j++){Y-=40*k;h+='<rect class="fd" style="--d:'+(.2+i*.15+j*.1)+'s" x="'+X+'" y="'+Y+'" width="'+bw+'" height="'+(40*k-3)+'" fill="#8CC6FF"/>'}
    h+=T(n&&i?X+bw:X,Y-12,'*€'+(75+40*i)+',000',{s:n?14.5:mid?16:20,a:n&&i?'end':'start'})+T(X,b+26,(i+1)+(i?(n?'':' businesses'):(n?' business':' business')),{s:n||mid?14.5:16,f:MUTE})}
  h+=T(mid?8:14,b-75*k/2+(n?-3:0),n?['*First','*business']:['*Your first','*business'],{s:n?12:mid?14:16,f:'#fff',lh:n?15:mid?18:20});
  h+=T(bw+gp+(mid?8:14),b-75*k-20*k+(n?4:5),n?'*Extra':'*One extra',{s:n?12:mid?14:16});
  h+='<rect x="0" y="'+b+'" width="'+W+'" height="3"/>';
  ent.innerHTML='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Enterprise price per year: 75,000 euros with one business, 115,000 with two, 155,000 with three, 195,000 with four">'+h+'</svg>';
});

/* thumbnail art */
$$('.thumb canvas').forEach(function(cv){onsize(function(){var G=fit(cv),r=rng(5),c=G.c;c.fillStyle='#fff';c.beginPath();for(var i=0;i<700;i++){var x=r()*G.w,y=G.h*(.5+(r()-.5)*(1-x/G.w*.86));dot(c,x,y,.6+r()*.6)}c.globalAlpha=.75;c.fill();c.globalAlpha=1;c.fillStyle=RED;c.beginPath();dot(c,G.w*.93,G.h*.5,G.w*.02);c.fill()})});
})();
