const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const blue='#006FD1',ink='#0A0A0A'
const clamp=x=>Math.min(1,Math.max(0,x))
function ease(x){x=clamp(x);return x*x*(3-2*x)}
let seed=39
function random(){seed=seed*16807%2147483647;return seed/2147483647}
function surface(canvas){
  const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,2)
  canvas.width=w*d;canvas.height=h*d
  const ctx=canvas.getContext('2d')
  ctx.scale(d,d)
  function dot(x,y,r,a,c){
    if(a<.015)return
    ctx.fillStyle=c;ctx.globalAlpha=a;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
  }
  return {w,h,ctx,dot}
}
function cover(canvas,intro){
  const {w,h,ctx,dot}=surface(canvas)
  const points=[],mobile=w<=800
  const lines=[...canvas.parentNode.querySelectorAll('h1 span,p,h2')].map(el=>{
    const range=document.createRange();range.selectNodeContents(el)
    const box=canvas.getBoundingClientRect()
    return [...range.getClientRects()].map(r=>[r.left-box.x,r.right-box.x,r.top-box.y,r.bottom-box.y])
  }).flat()
  for(let i=0;i<(intro?1250:mobile?4100:12100);i++){
    const u=random(),v=random(),t=random()
    const wave=i%3!==0
    const x=u*w,y=h*(wave?.51+.27*Math.sin(5.1*u+1.9)+.12*Math.sin(8*u+v*2)+
      (v-.5)*(.13+.22*Math.cos(6*u)**2)+.045*(random()-.5):v)
    const distance=Math.min(...lines.map(([l,r,a,b])=>Math.hypot(Math.max(l-x,0,x-r),Math.max(a-y,0,y-b))))
    const opacity=(.025+.955*ease(distance/(mobile?50:105)))*ease((y-75)/90)*ease((h-y)/65)
    points.push({x,y,t,r:(mobile?.62:.87)+1.85*random()**3,a:opacity*(.2+.8*t),c:wave||random()<.25?blue:ink})
  }
  return top=>{
    ctx.clearRect(0,0,w,h)
    if(reduce.matches)return
    const p=intro?ease((innerHeight-top)/(innerHeight+h)):ease(-top/h)
    for(const {x,y,t,r,a,c} of points){
      const k=ease((p-t*.28)*1.5)
      dot(x+(w/2-x)*k*.42,y+(h*.83-y)*k*.5,r,a*(1-k)*(intro?.52:1),c)
    }
  }
}
function numeral(canvas,n){
  const {w,h,ctx,dot}=surface(canvas)
  const mask=document.createElement('canvas')
  mask.width=180;mask.height=180
  const pen=mask.getContext('2d')
  pen.font='730 200px Inter';pen.textAlign='center'
  pen.fillText(n,90,163)
  const data=pen.getImageData(0,0,180,180).data,points=[]
  const step=3+n
  for(let y=0;y<180;y+=step)for(let x=0;x<180;x+=step){
    if(data[(180*y+x)*4+3]>100)points.push({x:w/2+(x-90)*h/180,y:y*h/180,u:random()*w,v:random()*h,t:random()})
  }
  return top=>{
    ctx.clearRect(0,0,w,h)
    const p=reduce.matches?1:clamp((innerHeight-top)/(innerHeight*.44+h*.46))
    for(const {x,y,u,v,t} of points){
      const k=ease(p*1.35-t*.35)
      dot(u+(x-u)*k,v+(y-v)*k,h*step/460,.22+.78*k,blue)
    }
  }
}
const blocks=[...document.querySelectorAll('.hero,.intro,.number')]
let frames=[],pending=false
function paint(){
  pending=false
  const bounds=blocks.map(el=>el.getBoundingClientRect())
  frames.forEach((draw,i)=>{
    const {top,bottom}=bounds[i]
    if(top<innerHeight&&bottom>0)draw(top)
  })
}
function rebuild(){
  seed=39
  frames=blocks.map((el,i)=>{
    const canvas=el.querySelector('canvas')||document.createElement('canvas')
    if(i>1)el.replaceChildren(canvas)
    const draw=i<2?cover(canvas,i===1):numeral(canvas,i-1)
    draw(i===1?innerHeight: i===0?0:-innerHeight)
    return draw
  })
  paint()
}
document.fonts.ready.then(rebuild)
addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(paint)}},{passive:true})
addEventListener('resize',rebuild)
reduce.addEventListener('change',rebuild)
