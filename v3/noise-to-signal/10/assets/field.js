const answers=[
'Keep the current offer. Customers who need guaranteed response times still have a reason to renew.',
document.querySelector('article p').textContent,
'Shift the service business to specialist repairs. Free routine visits make basic service contracts harder to sell.',
'Offer support for equipment the rival excludes. Those customers still need a service partner.',
'Ask customers about the offer at their next renewal. We need to know whether free servicing would change their choice.'
]
const choices=document.querySelectorAll('.choices button')
choices.forEach((b,i)=>b.onclick=()=>{
 choices.forEach(c=>c.setAttribute('aria-pressed',c===b))
 document.querySelector('article h3').textContent=b.textContent
 document.querySelector('article p').textContent=answers[i]
})
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
const stages=document.querySelectorAll('.player button')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
let seed=17
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const dots=Array.from({length:11520},(_,i)=>({
 a:(i%180)/180*Math.PI*2,b:Math.floor(i/180)/64*Math.PI*2,
 u:rand(),v:rand(),s:rand(),t:rand()
}))
let w,h,x,y,r,stage=0,target=0,frame,time=0,last=0,manual=false
function resize(){
 w=canvas.clientWidth;h=canvas.clientHeight
 const d=Math.min(devicePixelRatio,2)
 canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0)
 const phone=w<=760
 x=w*(phone?.5:.757)
 let bottom=document.querySelector('.intro p').getBoundingClientRect().bottom+scrollY
 y=phone?(bottom+h-60)/2:h*.48
 r=phone?Math.min(w*.44,(h-bottom-70)*.49):Math.min(w*.262,h*.405)
 update()
}
function update(){
 cancelAnimationFrame(frame)
 if(!manual)target=motion.matches?2:Math.min(2,scrollY/h*4.8)
 if(motion.matches)stage=target
 frame=requestAnimationFrame(draw)
}
stages.forEach((b,i)=>b.onclick=()=>{manual=true;target=i;update()})
addEventListener('scroll',()=>{manual=false;update()},{passive:true})
addEventListener('resize',resize)
motion.addEventListener('change',()=>{manual=false;update()})
function draw(now){
 const dt=Math.min(50,now-last);last=now
 if(motion.matches&&!manual)stage=target=2
 if(!motion.matches)time+=dt*.00012
 stage+=(target-stage)*(1-Math.exp(-dt/105))
 if(Math.abs(stage-target)<.002)stage=target
 stages.forEach((b,i)=>b.setAttribute('aria-pressed',Math.round(stage)===i))
 ctx.clearRect(0,0,w,h)
 const first=Math.min(1,stage),second=Math.max(0,stage-1)
 const scale=r/355
 ctx.fillStyle='white'
 for(let i=0;i<dots.length;i++){
  const {a,b,u,v,s,t}=dots[i]
  let dx,dy,alpha,size
  if(i<9000){
   const angle=a+time*.6, twist=b+3*a+time
   const radius=.68+.255*Math.cos(twist)+.085*Math.sin(3*angle+b*.2+time)+.018*u
   dx=radius*Math.cos(angle)
   dy=radius*Math.sin(angle)*.78+.29*Math.sin(twist)+.12*Math.cos(2*angle+time)
   const old=dx;dx=dx*.89+dy*.455;dy=dy*.89-old*.455
   alpha=.22+.72*(.5+.5*Math.sin(twist+angle))
   size=.7+1.4*(alpha*.7+.3*s)
  }else{
   dx=(u-.55)*3.45;dy=(v-.5)*2.65
   alpha=t*.87;size=.5+s*s*2.15
  }
  if(i>=450)alpha*=Math.max(0,1-first*(1+u))
  if(i>=105)alpha*=1-second
  if(alpha<.025)continue
  const row=Math.floor(i/30),col=i%30
  const gx=(col-14.5)*.045,gy=(row-7)*.055+(Math.floor(row/5)-1)*.19
  dx+=(gx-dx)*first;dy+=(gy-dy)*first
  if(i<450){size+=(4-size)*first;alpha+=((row<5?1:.45)-alpha)*first}
  if(i<105){
   const k=(i%21)/20
   dx+=((k<.35?-.54+k:-.19+(k-.35)*1.18)-gx)*second
   dy+=((k<.35?k+.015:.365-(k-.35)*1.22)+(Math.floor(i/21)-2)*.057-gy)*second
   size+=3*second;alpha+=(1-alpha)*second
  }
  const px=x+r*dx,py=y+r*dy+(w>760?Math.min(scrollY*.44,h*.19)*first:0)
  alpha*=Math.min(1,Math.max(0,w<=760?(r*1.1-Math.abs(py-y))/(r*.24):(px-w*.458)/(w*.12)))
  if(w>760)alpha*=Math.max(0,Math.min(1,(py-90)/65,(h-113-py)/62))
  if(alpha<.015)continue
  ctx.globalAlpha=alpha
  ctx.beginPath();ctx.arc(px,py,Math.max(.5,size*scale),0,Math.PI*2);ctx.fill()
 }
 ctx.globalAlpha=1
 if(stage<1){
  ctx.globalAlpha=1-stage
  ctx.beginPath();ctx.arc(x,y,Math.max(6,10*scale),0,Math.PI*2)
  ctx.fillStyle='#D2452F';ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=2;ctx.stroke()
  ctx.beginPath();ctx.arc(x,y,Math.max(12,21*scale),0,Math.PI*2);ctx.lineWidth=1;ctx.strokeStyle='#ffffff88';ctx.stroke()
 }
 if(scrollY<h&&!motion.matches&&(stage!==target||stage<1))frame=requestAnimationFrame(draw)
}
resize();document.fonts.ready.then(resize)

const line=document.querySelector('.settled')
function settle(){
 const distance=motion.matches?0:Math.max(0,Math.min(1,(line.getBoundingClientRect().top/innerHeight-.48)*2))
 Array.from(line.children).forEach((dot,i)=>{
  dot.style.transform='translate('+((i-2)*distance*Math.min(innerWidth*.14,145))+'px,'+(-distance*[90,45,115,74,130][i])+'px)'
 })
}
addEventListener('scroll',settle,{passive:true})
motion.addEventListener('change',settle)
settle()
