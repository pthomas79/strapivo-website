/* Hero: a few small ink dots drift in from the edges. They can't get past Vivo's ring, so they slide round it and leave.
   A quiet version of the dots in 19-ambition-magnet: about a third as many, pale, slow, 30 frames a second at most. */
SKETCH.push(function(){
'use strict';
var I=Ink,hero=document.querySelector('#hero'),cv=hero.querySelector('canvas'),cx=cv.getContext('2d'),ring=hero.querySelector('.hring');
var W,H,X,Y,R,phone,masks,dots,R0=I.rng(2027),T=0,raf=0,last=0,seen=true,fade=0;
function layout(){
  var b=hero.getBoundingClientRect(),q=ring.getBoundingClientRect(),dpr=Math.min(1.5,devicePixelRatio||1);
  W=b.width;H=b.height;phone=W<900;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cx.setTransform(dpr,0,0,dpr,0,0);
  X=q.left-b.left+q.width/2;Y=q.top-b.top+q.height/2;R=q.width*.437;
  /* clear paper: [left, top, right, bottom, how far the dots fade out around it] */
  masks=[].map.call(hero.querySelectorAll('.hero-t h1,.hero-t .upd,.hero-t .sub,.hero-t .acts,.hero-t .film,.top .logo,.top nav,.n1'),function(e){
    var r=e.getBoundingClientRect(),p=phone?8:16;return[r.left-b.left-p,r.top-b.top-p,r.right-b.left+p,r.bottom-b.top+p,phone?18:40]});
}
function open(x,y){var k=1,i,m,dx,dy,d;for(i=0;i<masks.length;i++){m=masks[i];dx=Math.max(m[0]-x,0,x-m[2]);dy=Math.max(m[1]-y,0,y-m[3]);d=Math.sqrt(dx*dx+dy*dy)/m[4];if(d<k)k=d}return Math.min(k,Math.max(0,(H-y)/70))}
function born(p,edge){
  p.out=0;p.life=edge?0:1;p.vx=p.vy=0;p.ph=R0()*6.283;p.sp=9+R0()*10;p.r=.75+R0()*.85;p.a=.2+R0()*.36;p.rim=3+R0()*R0()*26;p.dir=R0()<.5?-1:1;
  if(edge){var q=R0()*2*(W+H);if(q<W){p.x=q;p.y=-5}else if(q<2*W){p.x=q-W;p.y=H+5}else if(q<2*W+H){p.x=-5;p.y=q-2*W}else{p.x=W+5;p.y=q-2*W-H}}
  else{do{p.x=R0()*W;p.y=R0()*H}while(Math.hypot(p.x-X,p.y-Y)<R+p.rim)}
  return p;
}
function step(dt){
  T+=dt;
  for(var i=0;i<dots.length;i++){
    var p=dots[i],dx=X-p.x,dy=Y-p.y,d=Math.sqrt(dx*dx+dy*dy)||1,gx,gy,e=Math.min(1,dt*1.4),w;dx/=d;dy/=d;
    if(!p.out){
      p.life=Math.min(1,p.life+dt*.5);w=Math.sin(T*.35+p.ph)*5;
      gx=dx*p.sp-dy*(w+p.dir*3);gy=dy*p.sp+dx*(w+p.dir*3);
      if(d<R+p.rim+10){p.out=p.stay=5+R0()*8;w=p.vx*-dy+p.vy*dx;if(Math.abs(w)>1)p.dir=w>0?1:-1}
    }else{
      /* it can't get in: follow the ring for a while, then let go and fade */
      p.out-=dt;w=1-p.out/p.stay;var away=w<.45?0:(w-.45)*1.7*p.sp;
      gx=-dy*p.dir*p.sp*1.25-dx*away;gy=dx*p.dir*p.sp*1.25-dy*away;p.life=Math.min(1,p.out/2.2);
      if(p.out<=0){born(p,true);continue}
    }
    p.vx+=(gx-p.vx)*e;p.vy+=(gy-p.vy)*e;p.x+=p.vx*dt;p.y+=p.vy*dt;
    dx=p.x-X;dy=p.y-Y;d=Math.sqrt(dx*dx+dy*dy)||1;if(d<R+p.rim){p.x=X+dx/d*(R+p.rim);p.y=Y+dy/d*(R+p.rim)}
  }
}
function paint(){
  var B=[[],[],[],[],[],[]],i,j,p,a;cx.clearRect(0,0,W,H);cx.fillStyle='#0A0A0A';
  for(i=0;i<dots.length;i++){p=dots[i];a=p.a*p.life*open(p.x,p.y)*fade;if(a>.03)B[Math.min(5,a*10|0)].push(p)}
  for(i=0;i<6;i++){if(!B[i].length)continue;cx.globalAlpha=(i+.5)/10;cx.beginPath();for(j=0;j<B[i].length;j++){p=B[i][j];cx.moveTo(p.x+p.r,p.y);cx.arc(p.x,p.y,p.r,0,6.284)}cx.fill()}
}
function build(){
  layout();dots=[];var n=phone?190:Math.min(980,Math.round(W*H/1420)),i;
  for(i=0;i<n;i++)dots.push(born({},false));
  for(i=0;i<260;i++)step(.12);
  if(I.still)fade=1;paint();
}
function loop(t){
  raf=0;if(!seen||document.hidden)return;raf=requestAnimationFrame(loop);
  if(t-last<31)return;var dt=Math.min(.06,(t-last)/1000);last=t;fade=Math.min(1,fade+dt*.8);step(dt);paint();
}
function wake(){if(!I.still&&!raf&&seen&&!document.hidden){last=performance.now();raf=requestAnimationFrame(loop)}}
build();wake();
if(!I.still){new IntersectionObserver(function(e){seen=e[e.length-1].isIntersecting;wake()}).observe(hero);document.addEventListener('visibilitychange',wake)}
var tm,lw=innerWidth;addEventListener('resize',function(){clearTimeout(tm);tm=setTimeout(function(){if(innerWidth!==lw){lw=innerWidth;build()}},180)});
});
