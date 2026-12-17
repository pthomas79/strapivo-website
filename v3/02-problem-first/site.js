const tabs=document.querySelectorAll('.tabs button')
tabs.forEach((tab,i)=>tab.onclick=()=>{
 tabs.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
 document.querySelectorAll('.result').forEach((r,j)=>r.hidden=i!==j)
})
const canvas=document.querySelector('figure canvas')
if(canvas){
 const ctx=canvas.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let seed=2503
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const dots=[]
 for(let k=0;k<88;k++){
  const theta=k*Math.PI/44
  for(let j=0;j<52;j++){
   const r=.073+j*.00835, a=theta+r*4.8+.16*Math.sin(theta*4+5*r)
   const f=r*(1+.09*Math.sin(theta*3+r*5)+.055*Math.cos(theta*5-r*8))
   const scatter=Math.pow(r*2,9)*.13
   dots.push([Math.cos(a)*f+(rand()-.5)*scatter,Math.sin(a)*f+(rand()-.5)*scatter,(.0014+rand()*.0018)*(1.25-r),Math.min(1,(.5-r)*9)*(.45+.55*rand()),r<.18+rand()*.13?'#006fd1':'#0a0a0a'])
  }
 }
 let frame,visible=true
 const field=document.createElement('canvas'),ink=field.getContext('2d')
 function paint(){
  const w=field.width=field.height=canvas.width
  ink.setTransform(w,0,0,w,w/2,w/2)
  for(const [x,y,size,alpha,color] of dots){
   ink.globalAlpha=alpha;ink.fillStyle=color;ink.beginPath();ink.arc(x*.965,y*.965,size,0,Math.PI*2);ink.fill()
  }
  const thumb=document.querySelector('i canvas')
  thumb.width=thumb.height=280
  thumb.getContext('2d').drawImage(field,0,0,280,280)
 }
 function draw(t=0){
  const w=canvas.width
  ctx.setTransform(w,0,0,w,w/2,w/2);ctx.clearRect(-.5,-.5,1,1)
  ctx.rotate(t*.000035)
  ctx.drawImage(field,-.5,-.5,1,1)
  ctx.globalAlpha=1;ctx.fillStyle='#D2452F';ctx.beginPath();ctx.arc(0,0,.014,0,Math.PI*2);ctx.fill()
  if(visible&&!reduce.matches)frame=requestAnimationFrame(draw)
 }
 function reset(){cancelAnimationFrame(frame);canvas.width=canvas.height=Math.round(canvas.clientWidth*Math.max(2,devicePixelRatio));paint();draw()}
 new ResizeObserver(reset).observe(canvas)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;reset()}).observe(canvas)
 reduce.onchange=reset
}
