const motion = matchMedia('(prefers-reduced-motion: reduce)')
const clamp = x => Math.max(0, Math.min(1,x))
let seed = 63
function random(){return (seed = seed*16807%2147483647)/2147483647}
const points = Array.from({length:9300},()=>[random(),random(),random(),random(),random(),random()])
const canvases = [...document.querySelectorAll('canvas')]
function draw(canvas,k){
 const {width:w,height:h,top,left}=canvas.getBoundingClientRect()
 const d=Math.min(devicePixelRatio,2)
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
 }
 const ctx=canvas.getContext('2d')
 ctx.setTransform(d,0,0,d,0,0)
 ctx.clearRect(0,0,w,h)
 const t=motion.matches||top>=innerHeight?1:clamp((innerHeight*.9-top)/(innerHeight*.47))
 const scroll=motion.matches?1:clamp(scrollY/innerHeight)
 const n=[460,9300,1456,900,15,10,5][k]
 for(let i=0;i<n;i++){
  const [a,b,c,e,f,g]=points[i]
  let x,y,r,alpha=1,blue=true
  if(k<2){
   const u=k?scroll:0
   const band=i%7
   const radius=(.119+.31*a*a+(b-.5)*(.018+.15*a))*(1-u*.38)
   const theta=band*.8976+3.9*a+c*(.27+a*.66)+u*1.6
   x=.5+Math.cos(theta)*radius
   y=.5+Math.sin(theta)*radius*(k?.91:1.55)
   blue=band%3!==0 && e>.17
   alpha=(.24+.76*f)*(1-a*.41)*clamp((1-u)*2-g)
   if(k && innerWidth>760)alpha*=clamp(((left+w*x)/innerWidth-.515)*12)*clamp((top+y*h-75)/95)
   r=k?Math.max(.7,w/930)*(.48+1.63*g*g):.68
   if(motion.matches && k){
    if(i>=48)break
    x=.5+.153*Math.cos(i*Math.PI/24);y=.5+.153*Math.sin(i*Math.PI/24);alpha=.85;blue=true
   }
  }else if(k===2){
   x=(i%52+.5)/52;y=(Math.floor(i/52)+.5)/32
   const drift=(1-t)*.24
   x+=(a-.5)*drift;y+=(b-.5)*drift
   blue=i%52===0 || i%52===51 || c<.028
   alpha=blue?.96:.1+e*.16;r=w/190
  }else if(k===3){
   const angle=a*Math.PI*2,dist=.205+.32*b*b+(1-t)*.18
   x=.5+Math.cos(angle)*dist;y=.5+Math.sin(angle)*dist*1.3
   blue=b<.32;alpha=(1-b)*(.22+.68*c);r=w/235
  }else{
   x=(i%5+.5)/5+(a-.5)*(1-t)*.6;y=.18+Math.floor(i/5)*.32+(b-.5)*(1-t)*.45
   blue=k===4;alpha=[1,.52,.2][k-4];r=Math.min(5,w/17)
  }
  if(alpha<=0)continue
  ctx.globalAlpha=alpha
  ctx.fillStyle=blue?'#006FD1':'#0A0A0A'
  ctx.beginPath();ctx.arc(w*x,h*y,r,0,2*Math.PI);ctx.fill()
 }
}
let queued=false
function render(){
 queued=false
 canvases.forEach((canvas,k)=>{
  const box=canvas.getBoundingClientRect()
  if(box.bottom>=0 && box.top<innerHeight)draw(canvas,k)
 })
}
function update(){if(!queued){queued=true;requestAnimationFrame(render)}}
canvases.forEach(draw)
addEventListener('resize',update)
addEventListener('scroll',update,{passive:true})
motion.addEventListener('change',update)
document.fonts.ready.then(render)
