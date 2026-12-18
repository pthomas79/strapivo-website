/* Pen engine. Takes plain SVG path strings and redraws each one as an ink stroke
   with pressure, wobble and tapered ends, then animates it along its length. */
(function(){
'use strict';
var NS='http://www.w3.org/2000/svg';
var still=/[?&]shot=1/.test(location.search)||!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches;
if(still)document.documentElement.classList.add('still');
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function noise(seed){var r=rng(seed),v=[];for(var i=0;i<256;i++)v.push(r()*2-1);return function(x){var i=Math.floor(x),f=x-i;f=f*f*(3-2*f);return v[i&255]*(1-f)+v[(i+1)&255]*f}}
function el(n,a,p){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
var probe=el('path',{});
var seedN=11;
function Stroke(parent,d,o){
  probe.setAttribute('d',d);
  var len=probe.getTotalLength(),w=o.w,n=Math.max(4,Math.min(170,Math.round(len/(o.step||5)))),i;
  var s=o.seed||(seedN+=7),n1=noise(s),n2=noise(s+3),n3=noise(s+5),wob=o.wob==null?1:o.wob,P=[];
  for(i=0;i<=n;i++)P.push(probe.getPointAtLength(len*i/n));
  var L=[],R=[];
  for(i=0;i<=n;i++){
    var a=P[Math.max(0,i-1)],b=P[Math.min(n,i+1)],dx=b.x-a.x,dy=b.y-a.y,m=Math.hypot(dx,dy)||1,nx=-dy/m,ny=dx/m,at=len*i/n;
    var off=(n1(at/70)*1.5+n2(at/19)*.42)*wob*Math.min(1,len/70);
    var start=Math.min(1,.55+at/(w*5)),end=Math.min(1,.28+(len-at)/(w*9));
    if(o.flat)start=end=1;
    var h=w/2*(.94+.3*n3(at/46)+.1*n2(at/11))*start*end;
    var x=P[i].x+nx*off,y=P[i].y+ny*off;
    L.push([x+nx*h,y+ny*h]);R.push([x-nx*h,y-ny*h]);
  }
  this.L=L;this.R=R;this.n=n;this.len=len;this.k=-1;
  this.e=el('path',{fill:o.c||'currentColor',opacity:o.o==null?1:o.o},parent);
}
Stroke.prototype.set=function(t){
  var k=t<=0?0:t>=1?this.n:Math.ceil(t*this.n);if(k===this.k)return;this.k=k;
  if(!k){this.e.setAttribute('d','');return}
  var s='M',i;for(i=0;i<=k;i++)s+=(i?'L':'')+this.L[i][0].toFixed(1)+' '+this.L[i][1].toFixed(1);
  for(i=k;i>=0;i--)s+='L'+this.R[i][0].toFixed(1)+' '+this.R[i][1].toFixed(1);
  this.e.setAttribute('d',s+'Z');
};
function Scene(svg,o){this.svg=svg;this.o=o||{};this.items=[];this.t=0;this.total=0;this.done=false;this.speed=this.o.speed||1100}
Scene.prototype={
  push:function(f,dur,o){var at=o.at!=null?o.at:this.t;this.items.push({f:f,at:at,dur:dur||.001});if(o.at==null)this.t=at+dur*(o.lap==null?.5:o.lap);this.total=Math.max(this.total,at+dur);return this},
  ink:function(d,o){o=o||{};if(typeof o==='number')o={w:o};o=Object.assign({w:2.4},o);var me=this;
    d.split(/(?=M)/).forEach(function(q){if(!q.trim())return;var s=new Stroke(o.in||me.svg,q,o);me.push(function(t){s.set(t)},o.dur||Math.max(.1,Math.min(1.3,s.len/me.speed)),o)});return this},
  fill:function(d,c,o){o=Object.assign({dur:.2,lap:0},o);var e=el('path',{d:d,fill:c||'#fff',opacity:0},o.in||this.svg),op=o.o==null?1:o.o;return this.push(function(t){e.setAttribute('opacity',t*op)},o.dur,o)},
  text:function(x,y,s,o){o=o||{};var e=el('text',{x:x,y:y,fill:o.c||'currentColor','class':'wr'},this.svg);if(o.a)e.setAttribute('text-anchor',o.a);if(o.s)e.style.fontSize=o.s+'px';if(o.r)e.setAttribute('transform','rotate('+o.r+' '+x+' '+y+')');
    s.split('|').forEach(function(l,i){var q=el('tspan',{x:x,dy:i?(o.lh||26):0},e);q.textContent=l});return this.show(e,o)},
  show:function(e,o){o=Object.assign({dur:.45},o);return this.push(function(t){e.classList.toggle('on',t>0)},o.dur,o)},
  wait:function(s){this.t+=s;return this},
  hatch:function(poly,o){o=Object.assign({a:-55,g:7,w:1.3,o:.75},o);var r=o.a*Math.PI/180,c=Math.cos(r),s=Math.sin(r),q=poly.map(function(p){return[p[0]*c+p[1]*s,-p[0]*s+p[1]*c]}),lo=1e9,hi=-1e9;
    q.forEach(function(p){lo=Math.min(lo,p[1]);hi=Math.max(hi,p[1])});var R=rng(o.seed||5),d='';
    for(var y=lo+o.g*.6;y<hi;y+=o.g*(.82+R()*.36)){var xs=[];for(var i=0;i<q.length;i++){var a=q[i],b=q[(i+1)%q.length];if((a[1]>y)!==(b[1]>y))xs.push(a[0]+(y-a[1])/(b[1]-a[1])*(b[0]-a[0]))}
      xs.sort(function(a,b){return a-b});for(i=0;i+1<xs.length;i+=2){var A=xs[i]+R()*3,B=xs[i+1]-R()*5;if(B-A>4)d+='M'+(A*c-y*s).toFixed(1)+' '+(A*s+y*c).toFixed(1)+'L'+(B*c-y*s).toFixed(1)+' '+(B*s+y*c).toFixed(1)}}
    return this.ink(d,Object.assign({lap:.22},o,{dur:.12}))},
  /* box drawn the way a person draws one: four lines that overshoot */
  box:function(x,y,w,h,o){var k=(o&&o.k)==null?5:o.k;return this.ink('M'+(x-k)+' '+(y+.6)+'L'+(x+w+k*.7)+' '+(y-.6)+'M'+(x+w)+' '+(y-k)+'L'+(x+w-.6)+' '+(y+h+k*.6)+'M'+(x+w+k)+' '+(y+h)+'L'+(x-k*.8)+' '+(y+h+.8)+'M'+(x+.4)+' '+(y+h+k)+'L'+x+' '+(y-k*.7),o)},
  loop:function(cx,cy,rx,ry,o){return this.ink(loopPath(cx,cy,rx,ry),o)},
  arrow:function(d,o){o=Object.assign({w:2.2,h:11},o);probe.setAttribute('d',d);var l=probe.getTotalLength(),a=probe.getPointAtLength(l),b=probe.getPointAtLength(l-9),r=Math.atan2(a.y-b.y,a.x-b.x),h=o.h,f=function(q){return(a.x-h*Math.cos(r+q)).toFixed(1)+' '+(a.y-h*Math.sin(r+q)).toFixed(1)};
    this.ink(d,Object.assign({},o,{lap:.95}));return this.ink('M'+f(.5)+'L'+a.x+' '+a.y+'L'+f(-.55),Object.assign({},o,{wob:.2,step:2,dur:.12,at:o.at!=null?o.at+Math.max(.1,Math.min(1.3,l/this.speed))*.92:null}))},
  set:function(t){for(var i=0;i<this.items.length;i++){var q=this.items[i];q.f(Math.max(0,Math.min(1,(t-q.at)/q.dur)))}},
  end:function(){this.set(this.total+1);this.done=true},
  play:function(){if(this.done)return;this.done=true;if(still)return this.set(this.total+1);var me=this,t0=performance.now(),sp=this.o.rate||1;(function f(n){var t=(n-t0)/1000*sp;me.set(t);if(t<me.total&&!me.dead)requestAnimationFrame(f);else if(!me.dead)me.set(me.total+1)})(t0)}
};
function loopPath(cx,cy,rx,ry){var d='',i,n=40,a0=-2.3;for(i=0;i<=n;i++){var t=i/n,a=a0+t*Math.PI*2*1.07,k=1+.035*(t-.5);d+=(i?'L':'M')+(cx+Math.cos(a)*rx*k).toFixed(1)+' '+(cy+Math.sin(a)*ry*(1+.07*(t-.5))).toFixed(1)}return d}

/* Vivo */
var PH=[-.53,-.89,-1.28,-1.73,-2.61,-3.15,-3.62,-4.18,-5.15,-5.69,-6.1,-6.46,-6.91,-7.88,-8.13,-8.93,-9.29,-10.07,-10.92,-10.92,-11.68,-12.17,-12.95,-13.59];
var VP='M89.97 50.89C90.30 53.81 90.18 56.98 89.60 59.89C89.02 62.80 87.91 65.77 86.48 68.37C85.05 70.98 83.10 73.41 81.03 75.50C78.97 77.58 76.53 79.36 74.09 80.88C71.66 82.40 69.05 83.65 66.43 84.63C63.81 85.62 61.08 86.33 58.38 86.81C55.67 87.28 52.91 87.48 50.18 87.47C47.45 87.47 44.65 87.36 41.99 86.79C39.32 86.22 36.62 85.30 34.20 84.07C31.78 82.83 29.45 81.20 27.46 79.39C25.46 77.57 23.76 75.37 22.23 73.18C20.70 70.99 19.44 68.64 18.29 66.25C17.14 63.86 16.12 61.41 15.32 58.85C14.51 56.29 13.84 53.63 13.47 50.89C13.10 48.15 12.89 45.28 13.07 42.42C13.26 39.56 13.68 36.56 14.55 33.74C15.42 30.91 16.64 27.97 18.30 25.47C19.96 22.97 22.15 20.57 24.53 18.73C26.92 16.89 29.78 15.38 32.61 14.41C35.44 13.44 38.58 12.97 41.51 12.91C44.44 12.85 47.45 13.34 50.18 14.05C52.91 14.76 55.47 16.02 57.88 17.16C60.28 18.31 62.43 19.65 64.61 20.93C66.79 22.21 68.85 23.44 70.96 24.84C73.07 26.23 75.24 27.59 77.26 29.30C79.28 31.00 81.34 32.88 83.06 35.06C84.78 37.23 86.45 39.71 87.60 42.35C88.75 44.99 89.63 47.97 89.97 50.89Z';
var gid=0;
function vivo(host){
  var small=host.dataset.vivo==='small',n=small?9:24,id='vg'+(++gid);
  var s=el('svg',{viewBox:'0 0 100 100','class':'vivo'+(host.hasAttribute('data-draw')?' draw':''),'aria-hidden':'true'});
  var g=el('linearGradient',{id:id,x1:15,y1:13,x2:86,y2:87,gradientUnits:'userSpaceOnUse'},el('defs',{},s));
  [[0,'#A9D6FF'],[.3,'#3FA0FA'],[.72,'#0082E6'],[1,'#004288']].forEach(function(q){el('stop',{offset:q[0],'stop-color':q[1]},g)});
  var r=el('g',{},s);
  for(var i=0;i<n;i++){var p=i/(n-1),e=el('path',{d:VP,pathLength:1,stroke:'url(#'+id+')'},r);
    e.style.cssText='stroke-width:'+((1.5-p)*(small?2.6:1.15)).toFixed(2)+';opacity:'+((small?.62:.5)-.16*p).toFixed(2)+';animation-delay:'+PH[i]+'s;transform:rotate('+((((i*7)%13)-6)*(small?1.2:2.1)).toFixed(2)+'deg) scale('+(1+(((i*11)%9)-4)*.007).toFixed(3)+')'}
  host.appendChild(s);
  /* rings that are off screen stand still, so they cost nothing */
  if(!still)new IntersectionObserver(function(x){s.classList.toggle('rest',!x[x.length-1].isIntersecting)},{rootMargin:'80px'}).observe(host);
  return s;
}
/* small marks on ordinary elements: data-ink="box under loop rule wash tick" */
function deco(e){
  var W=e.offsetWidth,H=e.offsetHeight,old=e.querySelector(':scope>svg.ink');if(old)old.remove();
  var s=el('svg',{'class':'ink','aria-hidden':'true',viewBox:'0 0 '+W+' '+H});e.insertBefore(s,e.firstChild);
  var sc=new Scene(s,{speed:1300}),k=e.dataset.ink.split(' '),w=+(e.dataset.w||2.2),c=e.dataset.c||'currentColor';
  k.forEach(function(q){
    if(q==='wash'){/* one flat panel with a hand-cut edge, so text on it stays easy to read */
      var nz=noise(41),P=[],v,st=14,ed=function(p){return nz(p/95)*3.4+nz(p/31+50)*1.1};
      for(v=0;v<=W;v+=st)P.push([v,ed(v)]);for(v=0;v<=H;v+=st)P.push([W+ed(v+3e3),v]);for(v=W;v>=0;v-=st)P.push([v,H+ed(v+6e3)]);for(v=H;v>=0;v-=st)P.push([ed(v+9e3),v]);
      sc.fill('M'+P.map(function(p){return p[0].toFixed(1)+' '+p[1].toFixed(1)}).join('L')+'Z','#006FD1',{o:+(e.dataset.o||.1),dur:.5})}
    if(q==='sheet')sc.fill('M0 0H'+W+'V'+H+'H0Z','#fff',{});
    if(q==='box'||q==='sheet')sc.box(0,0,W,H,{w:w,c:c});
    if(q==='shade')sc.hatch([[W+3,12],[W+13,20],[W+13,H+13],[14,H+13],[6,H+3],[W+3,H+3]],{g:6.5,w:1.4,o:.8,lap:.07});
    if(q==='under')sc.ink('M-3 '+(H*.95)+'C'+W*.3+' '+(H*.87)+' '+W*.7+' '+(H*.88)+' '+(W+4)+' '+(H*.93)+'C'+W*.7+' '+H*.95+' '+W*.45+' '+(H*.97)+' '+W*.22+' '+(H*1.04),{w:w,c:c});
    if(q==='loop')sc.loop(W/2,H/2,W/2+14,H/2+5,{w:w,c:c});
    if(q==='rule')sc.ink('M-6 0L'+(W+6)+' 1',{w:w,c:c});
    if(q==='tick')sc.ink('M3 '+(H*.0+15)+'L10 '+(23)+'C14 13 20 5 28 -2',{w:w||3,c:c,step:2});
    if(q==='strike')sc.ink('M-6 '+H*.55+'L'+(W+6)+' '+H*.5,{w:w,c:c});
  });
  return sc;
}
/* one pen line under the key words of a heading: <span class="u">. One stroke per line of text, so the phrase is free to wrap. */
function under(host){
  var W=host.offsetWidth,H=host.offsetHeight,s=fresh(host,W,H),sc=new Scene(s,{speed:1100}),o=host.getBoundingClientRect();sc.t=.25;
  [].forEach.call(host.querySelectorAll('.u'),function(u){
    var fs=parseFloat(getComputedStyle(u).fontSize)||40,w=+(u.dataset.w||0)||Math.max(2.4,Math.min(4.6,fs*.072)),c=u.dataset.c||'#006FD1';
    [].forEach.call(u.getClientRects(),function(r){if(r.width<4)return;var x=r.left-o.left,y=r.top-o.top+r.height*.5+fs*.47,L=r.width;
      sc.ink('M'+(x-3).toFixed(1)+' '+(y+1.5).toFixed(1)+'C'+(x+L*.3).toFixed(1)+' '+(y-fs*.05).toFixed(1)+' '+(x+L*.68).toFixed(1)+' '+(y-fs*.045).toFixed(1)+' '+(x+L+4).toFixed(1)+' '+(y+.5).toFixed(1),{w:w,c:c})})});
  return sc;
}
var live=[],io,io2;
/* register a scene: build(svg,W) returns a Scene. It plays once, when seen. */
function stage(host,build,o){
  o=o||{};var rec={host:host,build:build,o:o,seen:still};live.push(rec);make(rec);
  if(still)rec.sc.end();else{if(!io)io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){live.forEach(function(r){if(r.host===x.target&&!r.o.manual){r.seen=true;r.sc.play()}});io.unobserve(x.target)}})},{rootMargin:'0px 0px -16% 0px',threshold:.12});if(o.near){/* small marks draw as soon as any part of them is on screen */
      if(!io2)io2=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){live.forEach(function(r){if(r.host===x.target){r.seen=true;r.sc.play()}});io2.unobserve(x.target)}})},{rootMargin:'0px 0px 40px 0px'});io2.observe(host)}
    else if(!o.manual)io.observe(host)}
  return rec;
}
function make(rec){if(rec.sc)rec.sc.dead=true;rec.W=rec.host.offsetWidth;rec.H=rec.host.offsetHeight;rec.sc=rec.build(rec.host,rec.W);if(rec.seen)rec.sc.end();else rec.sc.set(0)}
function fresh(host,w,h){var s=host.querySelector(':scope>svg.ink');if(s)s.remove();s=el('svg',{'class':'ink','aria-hidden':'true',viewBox:'0 0 '+w+' '+h});host.insertBefore(s,host.firstChild);return s}
var tm,lw=innerWidth;addEventListener('resize',function(){clearTimeout(tm);tm=setTimeout(function(){live.forEach(function(r){if((r.o.fit&&innerWidth!==lw)||r.host.offsetWidth!==r.W||(!r.o.manual&&r.host.dataset.ink&&r.host.offsetHeight!==r.H))make(r)});lw=innerWidth},160)});
function start(){
  document.querySelectorAll('[data-vivo]').forEach(function(h){var s=vivo(h);if(h.hasAttribute('data-draw')&&h.dataset.draw!=='manual'){if(still)s.classList.add('on');else new IntersectionObserver(function(e,ob){if(e[0].isIntersecting){s.classList.add('on');ob.disconnect()}},{threshold:.3}).observe(h)}});
  (window.SKETCH||[]).forEach(function(f){f()});
  var heads=[];document.querySelectorAll('.u').forEach(function(u){var h=u.closest('h1,h2,h3')||u.parentNode;if(heads.indexOf(h)<0){heads.push(h);h.classList.add('uh');stage(h,under,{fit:true})}});
  document.querySelectorAll('[data-ink]').forEach(function(e){stage(e,deco,e.dataset.ink==='tick'?{near:true}:null)});
}
/* after a text swap: redraw the scenes that follow the text, and any small mark whose element changed size */
function refresh(){live.forEach(function(r){if(r.o.fit||r.host.offsetWidth!==r.W||(r.host.dataset.ink&&r.host.offsetHeight!==r.H))make(r)})}
window.Ink={vivo:vivo,refresh:refresh,Scene:Scene,el:el,rng:rng,noise:noise,stage:stage,fresh:fresh,still:still,loopPath:loopPath,make:make};window.SKETCH=window.SKETCH||[];
var go=false;function boot(){if(go)return;go=true;start()}
addEventListener('DOMContentLoaded',function(){var f=document.fonts;if(f&&f.load)Promise.race([Promise.all(['500 60px Inter','400 18px Inter','30px "Nanum Pen Script"','14px "JetBrains Mono"'].map(function(x){return f.load(x)})),new Promise(function(r){setTimeout(r,1500)})]).then(boot,boot);else boot()});
})();
