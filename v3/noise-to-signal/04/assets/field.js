const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d')
const orb=document.querySelector('#vivo'), caption=document.querySelector('#caption')
const sections=[...document.querySelectorAll('section')]
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let seed=47
const random=()=> (seed=seed*16807%2147483647)/2147483647
const tau=2*Math.PI
const dots=Array.from({length:12600},(_,i)=>{
 const t=random(),arm=i%3
 return {t,angle:arm*tau/3+t*4.3+(random()+random()-1)*(.13+t*.55)+(i%4===0?random()*tau:0),
  spread:(random()+random()-1)*.065, fade:random(),size:.4+random()**3*1.65,
  ink:random()<.24,phase:random()*tau}
})
let width,height,cx,cy,unit,phone,offsets,frame
const limit=x=>Math.min(1,Math.max(0,x))
function ease(x){x=limit(x);return x*x*(3-2*x)}
function resize(){
 width=canvas.clientWidth;height=canvas.clientHeight
 const dpr=Math.min(devicePixelRatio,2)
 canvas.width=width*dpr;canvas.height=height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)
 phone=width<=800
 cx=width*(phone?.5:.74);cy=height*(phone?.54:.5)
 unit=phone?Math.min(width*.55,height*.58):Math.min(width*.31,height*.53)
 offsets=sections.map(s=>s.offsetTop)
 draw()
}
function draw(time=0){
 cancelAnimationFrame(frame);frame=0
 const quiet=motion.matches
 let p=0
 for(let i=1;i<offsets.length;i++)p+=limit((scrollY-offsets[i-1])/(offsets[i]-offsets[i-1]))
 const gather=ease(p),sort=ease(p-1),choose=ease(p-2),finish=ease(p-3)
 const scale=1-.12*gather+.06*sort-.28*finish
 orb.style.width=unit*scale+'px'
 const stage=Math.round(p)
 caption.textContent=['','Your Ambition','Relevant','Adapt',''][stage]
 caption.style.opacity=quiet?1:1-ease((Math.abs(stage-p)-.16)*3)
 ctx.clearRect(0,0,width,height)
 const clock=quiet?0:time*.00012
 const n=phone?4900:dots.length
 for(let i=0;i<n&&!quiet;i++){
  const d=dots[i],key=i<45
  const life=key?1-finish:1-ease((p-.05-d.fade*1.5)*1.8)
  if(life<=0)continue
  const t=d.t,spin=d.angle+clock*.45+.06*Math.sin(clock+d.phase)+gather*1.6
  const r=.49+t**1.45*.94+d.spread
  const ring=.49+Math.floor(i%45/15)*.102+(key?0:d.spread*1.2)
  const a=spin*(1-gather)+((key?i%15*tau/15:d.phase)+clock*.42)*gather
  const radius=r*(1-gather)+ring*gather
  let x=radius*Math.cos(a),y=radius*Math.sin(a)
  if(key){
   const b=i*tau/45+clock*.16
   x+=(.55*Math.cos(b)-x)*sort
   y+=(.55*Math.sin(b)-y)*sort
   x*=1-choose;y*=1-choose
  }
  x=cx+unit*x;y=cy+unit*y
  const mask=phone?ease((y-42)/60)*ease((height-y)/42):ease((x/width-.455)/.135)*ease((y-60)/110)
  if(mask===0)continue
  ctx.globalAlpha=mask*life*(key?.95:(.38+.62*d.fade)*(1-.48*t)*(1-.74*gather))*(key?1-ease(choose*1.6):1)
  ctx.fillStyle=d.ink&&!key?'#0a0a0a':'#006fd1'
  ctx.beginPath();ctx.arc(x,y,(key?3+sort*1.8:d.size)*Math.min(1.3,unit/420+.18),0,tau);ctx.fill()
 }
 ctx.globalAlpha=1
 if(!quiet&&p<3)frame=requestAnimationFrame(draw)
}
addEventListener('resize',resize)
addEventListener('scroll',()=>{if(!frame||motion.matches||scrollY>=offsets[3])draw(performance.now())},{passive:true})
motion.addEventListener('change',resize)
document.fonts.ready.then(resize)
resize()
