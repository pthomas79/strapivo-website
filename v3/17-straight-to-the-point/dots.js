// Concept 39's seeded market field, with a clear area for Vivo.
function mulberry32(a){
 return function(){
  a=a+0x6D2B79F5|0
  let t=Math.imul(a^a>>>15,1|a)
  t=t+Math.imul(t^t>>>7,61|t)^t
  return ((t^t>>>14)>>>0)/4294967296
 }
}
for(const canvas of document.querySelectorAll('canvas')){
 const ctx=canvas.getContext('2d')
 const thumbnail=canvas.closest('.thumb')
 function draw(){
  const rnd=mulberry32(4000)
  const w=canvas.clientWidth,h=canvas.clientHeight
  canvas.width=w*2;canvas.height=h*2
  ctx.setTransform(w/250,0,0,h/190,w,h)
  function dot(x,y,r,c,a){
   ctx.globalAlpha=a;ctx.fillStyle=c
   ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill()
  }
  let count=0
  while(count<(thumbnail?480:4000)){
   const u=rnd(),v=rnd(),x=500*u-250,y=380*v-190
   const density=.6+.4*Math.sin(u*9.1+1.3)*Math.cos(v*7.3-.7)
   const edge=Math.min(1,(250-Math.abs(x))/47,(190-Math.abs(y))/40)
   const d=Math.hypot(x,y)
   if(rnd()>density||d<69||Math.hypot(x-91,y+48)<15)continue
   const blue=rnd()<(d<125?.20:.022)
   const radius=thumbnail?4:blue?2.15:1+rnd()*.68
   dot(x,y,radius,blue?'#006fd1':'#0a0a0a',edge*Math.min(1,(d-69)/24)*(blue?.92:.18+rnd()*.53))
   count++
  }
  if(!thumbnail)dot(91,-48,6.6,'#D2452F',1)
 }
 new ResizeObserver(draw).observe(canvas)
}
