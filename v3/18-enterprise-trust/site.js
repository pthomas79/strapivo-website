const canvas=document.querySelector('canvas')
if(canvas){
 const ctx=canvas.getContext('2d'),tau=Math.PI*2
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function render(){
  const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,2)
  canvas.width=w*d; canvas.height=h*d
  ctx.scale(d,d)
  const progress=reduced.matches?0:Math.min(1,scrollY/h)
  ctx.translate(w*.5,h*.51)
  const r=h*.398
  // Latitude bands turn towards the selected signal as the reader scrolls.
  const bands=w<430?53:70
  for(let i=0;i<bands;i++){
   const a=(i+.5)*Math.PI/bands, n=Math.round(2*bands*Math.sin(a))
   for(let j=0;j<n;j++){
    const b=tau*j/n+progress*.65+.65*Math.cos(a)
    const z=Math.sin(a)*Math.sin(b),x=Math.sin(a)*Math.cos(b),y=Math.cos(a)
    const v=y*.91-z*.415,depth=z*.91+y*.415
    const px=x*.86+v*.51,py=v*.86-x*.51
    ctx.fillStyle=depth<0?'#6385ac28':py<-.18?'#006fd1':'#082f59'
    ctx.globalAlpha=depth<0?.85:.45+.55*depth
    ctx.beginPath();ctx.arc(px*r,py*r,r*(depth<0?.004:(.0047+.004*depth)*70/bands),0,tau);ctx.fill()
   }
  }
  ctx.globalAlpha=1
  ctx.strokeStyle='#006fd17a';ctx.lineWidth=.9
  ctx.beginPath();ctx.ellipse(0,0,r*1.35,r*.44,-.51,0,tau);ctx.stroke()
  ctx.beginPath();ctx.ellipse(0,0,r*1.21,r*.56,-.51,0,tau);ctx.stroke()
  const angle=-.49
  const x=1.35*r*Math.cos(angle),y=.44*r*Math.sin(angle)
  const sx=x*Math.cos(.51)+y*Math.sin(.51), sy=y*Math.cos(.51)-x*Math.sin(.51)
  ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(sx,-h*(w<430?.405:.375));ctx.stroke()
  ctx.translate(sx,sy)
  ctx.beginPath();ctx.arc(0,0,Math.max(4,r*.031),0,tau);ctx.fillStyle='#D2452F';ctx.fill()
 }
 let pending=false
 function update(){if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;render()})}}
 addEventListener('resize',update)
 addEventListener('scroll',()=>{if(scrollY<canvas.clientHeight+150)update()})
 render()
}
const count=document.querySelector('#count')
if(count){
 const [minus,plus]=document.querySelectorAll('.calc button')
 function total(){
  const n=count.valueAsNumber, valid=Number.isSafeInteger(n)&&n>=1&&Number.isSafeInteger(35000+n*40000)
  minus.disabled=!valid||n===1
  document.querySelector('output').textContent=valid?'€'+(35000+n*40000).toLocaleString('en-US'):'Enter a whole number above zero'
 }
 count.oninput=total
 minus.onclick=()=>{count.stepDown();total()}
 plus.onclick=()=>{count.stepUp();total()}
 total()
}
