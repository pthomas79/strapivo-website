/* Vivo, the Strapivo ring. One ring travels down the page from question to answer.
   ?shot=1 or reduced motion: a still ring is drawn in every place it would visit. */
(function(){
'use strict';
var root=document.documentElement,$=function(s,c){return(c||document).querySelector(s)},$$=function(s,c){return[].slice.call((c||document).querySelectorAll(s))};
var STILL=/[?&]shot=1/.test(location.search)||matchMedia('(prefers-reduced-motion:reduce)').matches;
root.classList.add(STILL?'flat':'live');
var clamp=function(v,a,b){return v<a?a:v>b?b:v},lerp=function(a,b,t){return a+(b-a)*t};
var ease=function(t){t=clamp(t,0,1);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2},out=function(t){return 1-Math.pow(1-clamp(t,0,1),3)};
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
var INK='10,10,10',AZ='0,111,209',RED='#D2452F';

/* the four shapes of the animated logo, as exported from the app */
var SHAPES=[[89.97,50.89,90.3,53.81,90.18,56.98,89.6,59.89,89.02,62.8,87.91,65.77,86.48,68.37,85.05,70.98,83.1,73.41,81.03,75.5,78.97,77.58,76.53,79.36,74.09,80.88,71.66,82.4,69.05,83.65,66.43,84.63,63.81,85.62,61.08,86.33,58.38,86.81,55.67,87.28,52.91,87.48,50.18,87.47,47.45,87.47,44.65,87.36,41.99,86.79,39.32,86.22,36.62,85.3,34.2,84.07,31.78,82.83,29.45,81.2,27.46,79.39,25.46,77.57,23.76,75.37,22.23,73.18,20.7,70.99,19.44,68.64,18.29,66.25,17.14,63.86,16.12,61.41,15.32,58.85,14.51,56.29,13.84,53.63,13.47,50.89,13.1,48.15,12.89,45.28,13.07,42.42,13.26,39.56,13.68,36.56,14.55,33.74,15.42,30.91,16.64,27.97,18.3,25.47,19.96,22.97,22.15,20.57,24.53,18.73,26.92,16.89,29.78,15.38,32.61,14.41,35.44,13.44,38.58,12.97,41.51,12.91,44.44,12.85,47.45,13.34,50.18,14.05,52.91,14.76,55.47,16.02,57.88,17.16,60.28,18.31,62.43,19.65,64.61,20.93,66.79,22.21,68.85,23.44,70.96,24.84,73.07,26.23,75.24,27.59,77.26,29.3,79.28,31.0,81.34,32.88,83.06,35.06,84.78,37.23,86.45,39.71,87.6,42.35,88.75,44.99,89.63,47.97,89.97,50.89],[92.58,50.58,92.79,53.64,92.62,56.94,91.86,59.91,91.1,62.89,89.72,65.9,88.02,68.42,86.31,70.94,83.98,73.21,81.64,75.04,79.29,76.87,76.51,78.19,73.93,79.38,71.36,80.57,68.74,81.42,66.18,82.18,63.62,82.94,61.11,83.46,58.58,83.95,56.04,84.44,53.56,84.82,50.96,85.11,48.36,85.39,45.7,85.72,42.95,85.66,40.21,85.59,37.32,85.38,34.51,84.73,31.71,84.08,28.73,83.15,26.11,81.74,23.49,80.32,20.91,78.41,18.78,76.24,16.66,74.06,14.72,71.43,13.35,68.69,11.98,65.95,11.0,62.82,10.56,59.8,10.12,56.78,10.27,53.55,10.71,50.58,11.15,47.6,12.14,44.68,13.19,41.96,14.25,39.24,15.62,36.69,17.06,34.25,18.5,31.81,20.04,29.48,21.81,27.33,23.58,25.18,25.51,23.11,27.66,21.36,29.82,19.62,32.23,18.06,34.72,16.86,37.22,15.65,39.94,14.73,42.64,14.14,45.35,13.55,48.2,13.25,50.96,13.32,53.72,13.39,56.51,13.89,59.18,14.56,61.85,15.22,64.48,16.17,66.98,17.31,69.49,18.45,71.92,19.83,74.23,21.4,76.54,22.97,78.82,24.72,80.86,26.74,82.89,28.75,84.81,31.03,86.43,33.5,88.05,35.96,89.56,38.69,90.58,41.53,91.61,44.38,92.37,47.51,92.58,50.58],[87.51,49.96,87.44,52.69,87.22,55.43,86.66,58.08,86.09,60.74,85.25,63.4,84.13,65.88,83.0,68.36,81.59,70.81,79.92,72.97,78.25,75.13,76.22,77.1,74.09,78.83,71.97,80.57,69.62,82.16,67.16,83.38,64.7,84.61,62.02,85.53,59.34,86.19,56.65,86.85,53.86,87.2,51.07,87.34,48.28,87.48,45.44,87.37,42.61,87.01,39.78,86.66,36.89,86.11,34.09,85.21,31.3,84.31,28.39,83.18,25.85,81.59,23.3,80.0,20.81,77.96,18.84,75.67,16.87,73.37,15.15,70.6,14.02,67.8,12.9,65.0,12.26,61.83,12.09,58.86,11.93,55.88,12.39,52.78,13.05,49.96,13.71,47.15,14.87,44.45,16.05,41.97,17.22,39.48,18.68,37.24,20.1,35.05,21.53,32.86,23.01,30.85,24.59,28.85,26.17,26.84,27.76,24.88,29.58,23.01,31.4,21.14,33.32,19.3,35.5,17.63,37.67,15.96,40.03,14.28,42.63,12.98,45.22,11.68,48.12,10.42,51.07,9.84,54.01,9.26,57.29,9.09,60.3,9.52,63.32,9.94,66.47,10.96,69.16,12.4,71.85,13.83,74.35,15.95,76.46,18.12,78.57,20.3,80.34,22.89,81.8,25.45,83.26,28.02,84.32,30.81,85.2,33.53,86.08,36.24,86.69,39.01,87.07,41.74,87.46,44.48,87.58,47.24,87.51,49.96],[82.94,49.37,82.97,51.83,83.01,54.23,82.87,56.77,82.73,59.31,82.59,61.94,82.08,64.61,81.57,67.28,80.97,70.18,79.8,72.79,78.63,75.4,77.03,78.08,75.07,80.26,73.1,82.45,70.63,84.49,68.01,85.88,65.4,87.28,62.32,88.2,59.39,88.64,56.46,89.09,53.31,88.99,50.43,88.54,47.54,88.09,44.69,87.07,42.08,85.96,39.46,84.85,37.02,83.42,34.76,81.9,32.5,80.38,30.42,78.67,28.51,76.86,26.6,75.04,24.87,73.07,23.3,71.0,21.73,68.93,20.31,66.75,19.11,64.45,17.91,62.15,16.84,59.72,16.09,57.2,15.34,54.69,14.77,52.02,14.61,49.37,14.44,46.72,14.58,43.93,15.11,41.31,15.63,38.68,16.59,36.05,17.76,33.63,18.93,31.22,20.49,28.94,22.14,26.81,23.8,24.68,25.66,22.67,27.69,20.85,29.71,19.03,31.92,17.33,34.3,15.87,36.67,14.41,39.23,13.05,41.92,12.09,44.61,11.12,47.54,10.32,50.43,10.08,53.32,9.84,56.43,9.98,59.27,10.64,62.1,11.3,64.99,12.5,67.45,14.03,69.9,15.56,72.14,17.66,74.01,19.8,75.88,21.94,77.42,24.41,78.66,26.86,79.89,29.3,80.75,31.92,81.42,34.44,82.09,36.97,82.42,39.52,82.67,42.01,82.92,44.5,82.9,46.91,82.94,49.37]];
var PHASE=[.53,.89,1.28,1.73,2.61,3.15,3.62,4.18,5.15,5.69,6.1,6.46,6.91,7.88,8.13,8.93,9.29,10.07,10.92,10.92,11.68,12.17,12.95,13.59];
function ring(c,cx,cy,rx,ry,t,o){
  o=o||{};var size=Math.sqrt(rx*ry)*2.6,n=size<90?7:size<300?16:24,w=size<90?1.7:size<300?1.35:1,spread=1+(o.stir||0)*3,boost=o.dark?1.5:1.35;
  var g=c.createLinearGradient(cx-rx*.8,cy-ry*.8,cx+rx*.8,cy+ry*.8),k=o.dark?['#D4EBFF','#A9D6FF','#3FA0FA','#0082E6']:['#A9D6FF','#3FA0FA','#0082E6','#004288'];
  g.addColorStop(0,k[0]);g.addColorStop(.3,k[1]);g.addColorStop(.72,k[2]);g.addColorStop(1,k[3]);
  c.save();c.globalAlpha=1;c.lineJoin='round';
  for(var i=0;i<n;i++){
    var p=i/(n-1),m=((t+PHASE[i])/14%1)*4,a=SHAPES[m|0],b=SHAPES[((m|0)+1)%4],f=(1-Math.cos((m-(m|0))*Math.PI))/2;
    var turn=((((i*7)%13)-6)*.55*spread+t*7)*Math.PI/180,sc=(1+(((i*11)%9)-4)*.0035*spread)/37.9,co=Math.cos(turn)*sc,si=Math.sin(turn)*sc,q=[];
    for(var j=0;j<170;j+=2){var x=lerp(a[j],b[j],f)-50.6,y=lerp(a[j+1],b[j+1],f)-50;q.push(cx+(x*co-y*si)*rx,cy+(x*si+y*co)*ry)}
    c.beginPath();c.moveTo(q[0],q[1]);for(j=2;j<170;j+=6)c.bezierCurveTo(q[j],q[j+1],q[j+2],q[j+3],q[j+4],q[j+5]);c.closePath();
    c.lineWidth=Math.max(.6,.9*(1.42-1.04*p)*w*size/256);c.globalAlpha=Math.min(1,.38*(.78-.3*p)*(n<24?1.5:1)*boost)*(o.alpha==null?1:o.alpha);
    c.strokeStyle=i%4==2?(o.dark?'#A9D6FF':'#3FA0FA'):g;c.stroke();
  }
  c.restore();
}
function fit(cv){var d=Math.min(devicePixelRatio||1,2),w=cv.clientWidth,h=cv.clientHeight;if(cv.width!=Math.round(w*d)||cv.height!=Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}var c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);c.w=w;c.h=h;return c}
function box(el,host){var a=el.getBoundingClientRect(),b=host.getBoundingClientRect();return{x:a.left-b.left,y:a.top-b.top,w:a.width,h:a.height}}

/* ---------- one Vivo, many poses ----------
   .mark  the small seat beside each question. On wide screens it sits in the left margin and Vivo rides along there.
   .act   something to do: hold the Ambition, circle an answer, circle a record, circle a plan. Live page only.
   .slot  without either class is a big ring: hello and goodbye. */
function stillRings(){
  $$('.slot:not(.act)').forEach(function(s,i){if(!s.offsetWidth)return;var cv=$(':scope>canvas',s);if(!cv){cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');s.insertBefore(cv,s.firstChild)}
    var c=fit(cv);ring(c,c.w/2,c.h/2,s.offsetWidth/2*.97,s.offsetHeight/2*.97,3+i*2.3,{dark:!!s.closest('.dark')})});
}
var live=null,pos=null,from=null,flyAt=0,moved=false,born=0;
function refly(){moved=true}
function mid(e){var r=e.getBoundingClientRect();return r.top+r.height/2}
var HELLO=$('.hero .slot'),BYE=$('.end .slot')||$('.fin .slot'),DARK=$('.dark');
function where(vh,rail){
  if(BYE&&mid(BYE)<vh*.82)return BYE;
  if(HELLO&&mid(HELLO)>vh*.14)return HELLO;
  var best=null,bd=1e9;
  $$('.act').forEach(function(e){if(!e.offsetWidth)return;var c=mid(e)/vh,k=e===live?.05:0;if(c>.13-k&&c<.7+k&&Math.abs(c-.45)-k<bd){bd=Math.abs(c-.45)-k;best=e}});
  if(best)return best;
  $$('.mark').forEach(function(e){if(mid(e)<vh*(rail?.76:.88))best=e});
  return best||(rail?'margin':HELLO||$('.mark'));
}
function roam(now){
  var c=fit($('#vivo')),vh=innerHeight,rail=innerWidth>1180,w=where(vh,rail),to;
  if(w!==live||moved){if(pos){from=pos;flyAt=now}if(live&&live.classList)live.classList.remove('here');if(w.classList)w.classList.add('here');live=w;moved=false}
  if(w==='margin')to={x:parseFloat(getComputedStyle($('.foot')).paddingLeft)*.42,y:132,rx:23,ry:23};
  else{var r=w.getBoundingClientRect();to={x:r.left+r.width/2,y:r.top+r.height/2,rx:r.width/2*.97,ry:r.height/2*.97};if(rail&&w.classList.contains('mark'))to.y=Math.max(to.y,132)}
  var k=from?clamp((now-flyAt)/950,0,1):1,e=ease(k);
  pos=k<1?{x:lerp(from.x,to.x,e),y:lerp(from.y,to.y,e),rx:lerp(from.rx,to.rx,e),ry:lerp(from.ry,to.ry,e)}:to;
  if(k>=1)from=null;
  if(pos.y+pos.ry<-60||pos.y-pos.ry>vh+60)return;
  var d=DARK&&DARK.getBoundingClientRect();
  ring(c,pos.x,pos.y,pos.rx,pos.ry,now/1000,{stir:Math.sin(k*Math.PI)*.9,dark:!!d&&d.top<pos.y&&d.bottom>pos.y,alpha:born?clamp((now-born-500)/1500,0,1):1});
}

/* ---------- thousands of dots, with Vivo clearing a space ---------- */
function Field(host,o){
  var cv=$(':scope>canvas',host),slot=$('.slot',host),dots,R,X,Y,t0=0,seen=false;
  function clearOf(x,y,rects,soft){for(var i=0;i<rects.length;i++){var r=rects[i],dx=Math.max(r.x-x,0,x-r.x-r.w),dy=Math.max(r.y-y,0,y-r.y-r.h),d=Math.sqrt(dx*dx+dy*dy);if(d<soft)return d/soft}return 1}
  function build(){
    var w=cv.clientWidth,h=cv.clientHeight,s=box(slot,host),rnd=rng(o.seed),rects=$$('[data-clear]',host).concat(host.hasAttribute('data-red')?$$('.top .logo,.top nav'):[]).map(function(e){return box(e,host)});
    X=s.x+s.w/2;Y=s.y+s.h/2;R=s.w/2*.97;dots=[];
    var n=Math.round(w*h/(w<700?210:235)),i=0,guard=0;
    while(i<n&&guard++<n*6){
      var edge=rnd()<.27,x,y,a=rnd()*6.2832,d;
      if(edge){var g=(rnd()+rnd()+rnd()-1.5)/1.5;d=R*(1.03+Math.abs(g)*.2);x=X+Math.cos(a)*d;y=Y+Math.sin(a)*d}
      else{x=rnd()*w;y=rnd()*h;d=Math.hypot(x-X,y-Y);if(d<R*1.02)continue}
      var fd=Math.min((h-y)/90,host.hasAttribute('data-red')?1:y/150);if(fd<1&&rnd()>fd)continue;var q=clearOf(x,y,rects,34);if(q<1&&rnd()>q*q*.8)continue;
      dots.push({x:x,y:y,sx:rnd()*w,sy:rnd()*h,a:a,d:d,edge:edge,v:(.01+rnd()*.02),r:.65+rnd()*rnd()*1.15,l:.3+rnd()*.6,dl:rnd()*.35});i++;
    }
  }
  function draw(now){
    var c=fit(cv),k=STILL?1:(now-t0)/2100,s=(now-t0)/1000,L=[[],[],[]];
    dots.forEach(function(p){var e=out((k-p.dl)/(1-.35)),x=p.x,y=p.y;
      if(p.edge&&!STILL){var a=p.a+s*p.v;x=X+Math.cos(a)*p.d;y=Y+Math.sin(a)*p.d}
      if(e<1){x=lerp(p.sx,x,e);y=lerp(p.sy,y,e)}
      L[p.l<.5?0:p.l<.7?1:2].push(x,y,p.r)});
    L.forEach(function(b,i){c.fillStyle='rgba('+INK+','+[.34,.56,.82][i]+')';c.beginPath();for(var j=0;j<b.length;j+=3){c.moveTo(b[j]+b[j+2],b[j+1]);c.arc(b[j],b[j+1],b[j+2],0,6.2832)}c.fill()});
    if(o.red){var m=c.w<=860?[.93,.082]:[.79,.235];c.fillStyle=RED;c.beginPath();c.arc(c.w*m[0],c.h*m[1],c.w<700?5:7,0,6.2832);c.fill()}
  }
  return{build:build,draw:draw,tick:function(now){var r=host.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;if(!seen){seen=true;t0=now}draw(now)}};
}

/* ---------- a year of news piling up ---------- */
function Pile(host){
  var cv=$('canvas',host),d;
  function build(){var w=cv.clientWidth,h=cv.clientHeight,rnd=rng(52),cw=w/52,per=w<700?1:3,g=cw/per;d=[];
    for(var i=0;i<52;i++)for(var j=0;j<per;j++){var top=Math.pow((i+j/per+.6)/52,.95)*h*(.9+.16*rnd());for(var y=0;y*Math.min(g,8.2)<top;y++)if(rnd()>.07)d.push({w:i,x:(i+(j+.5)/per)*cw+(rnd()-.5)*g*.35,y:h-4-y*Math.min(g,8.2)+(rnd()-.5)*2,r:w<700?1.15+rnd()*.5:1.5+rnd()*.95,l:.25+rnd()*.55,dl:rnd()*.1})}
    }
  function draw(p){var c=fit(cv),w=c.w,x9=w*8.5/52,L=[[],[]];
    d.forEach(function(q){var k=STILL?1:clamp((p*1.25-q.w/52*1.02-q.dl)/.12,0,1);if(!k)return;if(Math.abs(q.x-x9)<w/52*.75&&q.y>c.h-22)return;var y=lerp(q.y-26,q.y,k*k);L[q.l<.5?0:1].push(q.x,y,q.r)});
    L.forEach(function(b,i){c.fillStyle='rgba('+INK+','+[.3,.66][i]+')';c.beginPath();for(var j=0;j<b.length;j+=3){c.moveTo(b[j]+b[j+2],b[j+1]);c.arc(b[j],b[j+1],b[j+2],0,6.2832)}c.fill()});
    if(p*1.25>.2||STILL){c.fillStyle=RED;c.beginPath();c.arc(x9,c.h-9,w<700?5.5:8,0,6.2832);c.fill()}}
  return{build:build,draw:draw,tick:function(){var r=host.getBoundingClientRect(),v=innerHeight;if(r.bottom<0||r.top>v)return;draw(clamp((v*.86-r.top)/(v*.62),0,1))}};
}

/* ---------- the Ambition sorts the news ---------- */
function Aim(sec){
  var st=$('.stage',sec),cv=$(':scope>canvas',st),slot=$('.act',st),tag=$('.tag',st),li=$$('ol li',st),d,X,Y,R,red;
  function build(){
    var w=cv.clientWidth,h=cv.clientHeight,s=box(slot,st),tx=box($('.txt',st),st),tg=box(tag,st),rnd=rng(2030),narrow=w<=860,mid=w<=1180;
    X=s.x+s.w/2;Y=s.y+s.h/2;R=s.w/2*.97;d=[];
    var n=Math.round(w*h/(narrow?230:420)),i=0,gd=0;
    while(i<n&&gd++<n*8){var x=rnd()*w,y=rnd()*h;if(Math.hypot(x-X,y-Y)<R*1.05)continue;if(x>tx.x-70&&x<tx.x+tx.w+24&&y>tx.y-24&&y<tx.y+tx.h+24)continue;var fd=Math.min(y,h-y)/110;if(fd<1&&rnd()>fd)continue;d.push({x:x,y:y,r:.7+rnd()*1.1,l:.35+rnd()*.5});i++}
    var m=0;for(i=0;i<d.length&&m<(STILL?120:74);i+=(STILL?4:7)){var p=d[i],a,rr,fx,fy,g2=0;do{a=rnd()*6.2832;rr=R*(1.13+rnd()*rnd()*.42);fx=X+Math.cos(a)*rr;fy=Y+Math.sin(a)*rr}while(g2++<20&&((fx>tg.x-14&&fx<tg.x+tg.w+14&&fy>tg.y-14&&fy<tg.y+tg.h+14)||(narrow&&fy<tx.y+tx.h+8)||fx>w-6||fx<6));p.near=true;p.fx=fx;p.fy=fy;m++}
    var ang=mid?1.5708:.5;red={x:narrow?w*.9:w*.93,y:narrow?tx.y+tx.h+26:h*.14,fx:X+Math.cos(ang)*R*1.0,fy:Y+Math.sin(ang)*R*1.0};
  }
  function draw(p){
    var c=fit(cv),fade=ease((p-.12)/.3),pull=ease((p-.3)/.36),go=ease((p-.6)/.22),A=[[],[]],B=[];
    d.forEach(function(q){if(q.near)B.push(lerp(q.x,q.fx,pull),lerp(q.y,q.fy,pull),lerp(q.r,2.5,fade));else A[q.l<.6?0:1].push(q.x,q.y,q.r)});
    A.forEach(function(b,i){c.fillStyle='rgba('+INK+','+lerp([.4,.75][i],.13,fade)+')';c.beginPath();for(var j=0;j<b.length;j+=3){c.moveTo(b[j]+b[j+2],b[j+1]);c.arc(b[j],b[j+1],b[j+2],0,6.2832)}c.fill()});
    c.fillStyle='rgba('+[0,1,2].map(function(i){return Math.round(lerp(10,[0,111,209][i],fade))})+','+lerp(.6,.95,fade)+')';c.beginPath();for(var j=0;j<B.length;j+=3){c.moveTo(B[j]+B[j+2],B[j+1]);c.arc(B[j],B[j+1],B[j+2],0,6.2832)}c.fill();
    c.fillStyle=RED;c.beginPath();c.arc(lerp(red.x,red.fx,go),lerp(red.y,red.fy,go),lerp(6,9,go),0,6.2832);c.fill();
    tag.classList.toggle('on',p>.8);li.forEach(function(e,i){e.classList.toggle('on',STILL||(p<.22?0:p<.62?1:2)===i)});
  }
  return{build:build,draw:draw,tick:function(){var r=sec.getBoundingClientRect(),v=innerHeight;if(r.bottom<0||r.top>v)return;draw(clamp(-r.top/(r.height-v),0,1))}};
}

/* ---------- scripted answers ---------- */
var REACT={now:"Good going. Here's what happens when it only gets looked at once a year.",quarter:"Not bad. Here's what happens when it slips to once a year.",year:"Then it's missed a year of news. Here's what that looks like.",check:"Honest answer. Here's why it matters."};
$$('.reply button').forEach(function(b){b.addEventListener('click',function(){
  $$('.reply button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});$('#react').textContent=REACT[b.dataset.r];
  $('#stale').scrollIntoView({behavior:STILL?'auto':'smooth'})})});

var rows=$$('.box [data-row]');
function sortRow(li,s){$$('button',li).forEach(function(b){b.setAttribute('aria-pressed',b.dataset.s===s)});
  var o=$('.out',li),n={relevant:'<b>On the agenda this Thursday</b><span>Affects: '+li.dataset.goal+'</span>',watching:'<b>Comes back on 26 March</b><span>You won\'t see it until then</span>',dismissed:'<b>Off the list</b><span>You can always bring it back</span>'}[s]||'<span>New. Waiting for your team.</span>';
  if(o.dataset.s!==String(s)){o.dataset.s=String(s);o.innerHTML=n}}
rows.forEach(function(li){$$('button',li).forEach(function(b){b.addEventListener('click',function(){li.touched=true;sortRow(li,b.dataset.s)})});sortRow(li,STILL?li.dataset.row:'')});
function inbox(){rows.forEach(function(li){if(li.touched)return;var r=li.getBoundingClientRect();sortRow(li,r.top+r.height/2<innerHeight*.66?li.dataset.row:'')})}

var CALL={
 Hold:['Leave the offer as it is. Our service contracts are fine.','Fine. That’s a decision too, so I’ll write down why.'],
 Adapt:['Keep the 15% target. From Q2, put remote monitoring in every new service contract.','This is the one I’d pick. It’s your call, though.'],
 Pivot:['Stop fighting over contracts like this one. Build a different service.','That’s a big move. Let’s check it against your Ambition first.'],
 'Take advantage':['Move first. Offer monitoring to their customers before they’ve finished rolling it out.','Bold. I’d find out their dates before you sign it off.'],
 'Not yet':['Wait until we know more, and agree what would bring it back.','Fair. Tell me what you’re waiting for and I’ll bring it back.']};
var opts=$$('.five [role=radio]');
function pick(b,fly){if(!b)return;opts.forEach(function(x){x.setAttribute('aria-checked',x===b);x.tabIndex=x===b?0:-1});b.appendChild($('.five .slot'));
  var k=b.dataset.v,ok=k==='Adapt';$('.call .text').textContent=CALL[k][0];$('.call .hint').textContent=CALL[k][1];
  $('.call .ref').textContent=ok?'SDS-2026-014':'No number yet';$('.call .when').textContent=ok?'Adapt. Confirmed by the team on Thursday 26 February 2026.':'It gets one when your team confirms it. Fennowick’s team chose Adapt.';
  if(fly){STILL?stillRings():refly()}}
opts.forEach(function(b,i){b.addEventListener('click',function(){pick(b,true)});b.addEventListener('keydown',function(e){var s={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(s){e.preventDefault();var n=opts[(i+s+opts.length)%opts.length];pick(n,true);n.focus()}})});
if(opts.length)pick($('.five [data-v=Adapt]'));

$$('.need button').forEach(function(b){b.addEventListener('click',function(){
  $$('.need button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});$$('.tier h2').forEach(function(h){h.classList.remove('on')});
  var h=$('#'+b.dataset.t+' h2');h.classList.add('on');if(STILL)stillRings();h.scrollIntoView({block:'center',behavior:STILL?'auto':'smooth'})})});

/* explainer thumbnail */
function film(){var cv=$('.film canvas');if(!cv)return;var c=fit(cv),r=rng(7),x=c.w/2,y=c.h/2,q=c.h*.36;c.fillStyle='rgba(10,10,10,.5)';for(var i=0;i<420;i++){var a=r()*c.w,b=r()*c.h;if(Math.hypot(a-x,b-y)<q*1.12)continue;c.beginPath();c.arc(a,b,.5+r()*.6,0,6.2832);c.fill()}ring(c,x,y,q,q,5)}

/* ---------- run ---------- */
var parts=[];
$$('[data-dots]').forEach(function(h,i){parts.push(Field(h,{seed:39+i,red:h.hasAttribute('data-red')}))});
if($('.pile'))parts.push(Pile($('.pile')));
if($('.aim'))parts.push(Aim($('.aim')));
function build(){parts.forEach(function(p){p.build();if(STILL)p.draw(1)});film();if(STILL)stillRings()}
build();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(build);
addEventListener('load',build);
var lastW=innerWidth,lastH=innerHeight,tm;
addEventListener('resize',function(){if(innerWidth===lastW&&Math.abs(innerHeight-lastH)<130)return;lastW=innerWidth;lastH=innerHeight;clearTimeout(tm);tm=setTimeout(build,120)});
if(!STILL){if($('[data-red]')&&scrollY<50)born=performance.now();
  (function loop(now){parts.forEach(function(p){p.tick(now)});if(rows.length)inbox();roam(now);requestAnimationFrame(loop)})(performance.now())}
})();
