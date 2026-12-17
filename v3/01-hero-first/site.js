const canvas=document.querySelector('canvas')
if(canvas){
 const ctx=canvas.getContext('2d'), reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let cx,cy,quiet,seed=39, w,h,r,frame,visible=true,last=0
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const dots=Array.from({length:6200},()=>[random()*6.283,random(),random(),random()])
 const clamp=x=>Math.min(1,Math.max(0,x))
 function draw(t){
  ctx.clearRect(0,0,w,h)
  const scroll=clamp(-canvas.getBoundingClientRect().top/h)
  const mobile=w<=760
  let i=0
  for(const [angle,d,s,j] of dots){
   const u=(d+t*.000009)%1
   const radius=r*(.48+u*1.52)
   const a=angle+.112*Math.sin(angle*7)+u*2.7+t*.00003
   const spiral=++i<(mobile?1850:3100)
   const x=spiral?cx+radius*Math.cos(a):w*angle/6.283+Math.sin(a)*5
   const y=spiral?cy+radius*Math.sin(a):h*d+Math.cos(a)*5
   const dist=Math.hypot(x-cx,y-cy)/r
   const edge=quiet.right-(mobile?0:clamp((y-h*.35)/(h*.45))*w*.17)
   const dx=Math.max(quiet.left-x,x-edge,0)
   const dy=Math.max(quiet.top-y,y-quiet.bottom,0)
   const floor=mobile?.085:.16
   const clear=floor+(1-floor)*clamp(Math.hypot(dx,dy)/(mobile?55:155))
   const fade=clear*clamp((dist-.46)*10)*(spiral?clamp((1-u)*2.5):.73)
   ctx.globalAlpha=fade*(.35+s*.58)*(j<scroll?.24:1)
   ctx.fillStyle=j<(spiral?.79-u*.76:.21)?'#006fd1':'#253746'
   ctx.beginPath();ctx.arc(x,y,(.72+1.24*s)*(mobile?.73:1),0,Math.PI*2);ctx.fill()
  }
 }
 function loop(t){
  if(!visible||reduced.matches)return
  if(t-last>40){draw(t);last=t}
  frame=requestAnimationFrame(loop)
 }
 function update(){
  cancelAnimationFrame(frame)
  w=canvas.clientWidth;h=canvas.clientHeight;r=canvas.nextElementSibling.clientWidth
  const rect=canvas.getBoundingClientRect()
  const ring=canvas.nextElementSibling.getBoundingClientRect();cx=ring.left-rect.left+ring.width/2;cy=ring.top-rect.top+ring.height/2
  const copy=document.querySelector('.hero>div').getBoundingClientRect()
  quiet={left:copy.left,right:copy.right,top:copy.top-rect.top,bottom:copy.bottom-rect.top}
  const scale=Math.min(devicePixelRatio,2)
  canvas.width=w*scale;canvas.height=h*scale;ctx.scale(scale,scale)
  draw(0);frame=requestAnimationFrame(loop)
 }
 new ResizeObserver(update).observe(canvas)
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()}).observe(canvas)
 reduced.addEventListener('change',update)
 const tray=document.querySelector('.tray'),cards=tray.querySelectorAll('article')
 const labels=Array.from(cards,card=>card.querySelector('strong').textContent)
 const stances=document.querySelector('.stances'), record=document.querySelector('.record')
 function sort(){
  const still=reduced.matches
  const {top}=tray.getBoundingClientRect()
  cards.forEach((card,i)=>{
   const distance=innerHeight-top-(card.offsetTop-tray.offsetTop)
   const p=still||top>=innerHeight?1:clamp(distance/Math.min(290,innerHeight*.38))
   const label=card.querySelector('strong'),text=p<.62?'New':labels[i]
   if(label.textContent!==text)label.textContent=text
   card.classList.toggle('new',p<.62)
   const drop=1-clamp(p/.5),land=1-clamp((p-.62)/.38)
   card.style.transform='translateY('+(-36*drop*drop)+'px) scale('+(1-.045*drop)+')'
   card.style.opacity=clamp(p*4)
   const result=card.querySelector('.outcome')
   result.style.transform='translateX('+(-24*land*land)+'px)'
   result.style.opacity=1-land
  })
  const y=stances.getBoundingClientRect().top
  const progress=still||y>=innerHeight?1:clamp((innerHeight-y-70)/Math.min(240,innerHeight*.3))
  stances.style.setProperty('--chosen',clamp(progress*1.7)*100+'%')
  const reveal=clamp((progress-.48)/.52)
  record.style.opacity=reveal
  record.style.transform='translateY('+((1-reveal)*22)+'px)'
 }
 window.addEventListener('scroll',sort,{passive:true});window.addEventListener('resize',sort)
 reduced.addEventListener('change',sort)
 document.fonts.ready.then(()=>{update();sort()})
}
