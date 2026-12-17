const paper=document.querySelector('.paper')
const answers=[
 ['Keep our current offer.','Our contracts guarantee a response time. The free offer covers routine questions without a deadline.'],
 [paper.querySelector('strong').textContent,paper.querySelector('p').textContent],
 ['Sell uptime instead of support hours.','Customers can get basic advice for free. What costs them money is waiting for equipment to run again.'],
 ['Offer a paid emergency service to our rival’s customers.','Their free plan has no guaranteed response time. We can cover urgent repairs for customers who need that guarantee.'],
 ['Wait for the next renewal conversations.','We don’t yet know whether customers see free support as a substitute for our service. We’ll ask before changing prices.']
]
const buttons=document.querySelectorAll('button')
buttons.forEach((button,i)=>button.onclick=()=>{
 buttons.forEach(b=>b.setAttribute('aria-pressed',b===button))
 paper.querySelector('h3').textContent=button.textContent
 paper.querySelector('strong').textContent=answers[i][0]
 paper.querySelector('p').textContent=answers[i][1]
 paper.scrollIntoView({block:'nearest',behavior:reduced.matches?'instant':'smooth'})
})
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const [wave,sort]=document.querySelectorAll('canvas')
let seed=17
const random=()=> (seed=seed*16807%2147483647)/2147483647
const points=Array.from({length:13000},()=>[random(),random(),random(),random()])
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
function draw(canvas){
 const {width:w,height:h,top}=canvas.getBoundingClientRect()
 const d=Math.min(devicePixelRatio,2)
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
 canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
 }
 const c=canvas.getContext('2d')
 c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h)
 function dot(x,y,r,a,color='#006fd1'){
 c.globalAlpha=a;c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
 }
 const phone=w<760
 if(canvas===wave){
 const progress=reduced.matches?1:smooth(-top/h*1.6)
 const n=phone?3800:13000
 for(let i=0;i<n;i++){
 const [u,v,z,t]=points[i], layer=Math.floor(v*4),f=v*4-layer
 const x=u*w
 const swell=Math.sin(u*6.8-1.6+layer*.54+f*.36)
 const y=h*((phone?.78:.77)+(phone?.063:.105)*swell+(f-.5)*(.075+.053*Math.cos(8*u))+layer*.016+(z-.5)*(.008+.32*t**7))
 const keep=i<45
 const p=smooth(progress*(1.55-t*.5))
 const a=smooth((y/h-(phone?.61:.56))*14)*(.25+.75*z)*(keep?1:1-p)
 if(a>.01)dot(x*(1-p)+p*(w/2+(i%15-7)*(phone?11:17)),y*(1-p)+p*(h*.78+Math.floor(i/15)*13),(.65+1.5*t)*(phone?.72:1)+p,a,layer===2?'#004288':'#0082e6')
 }
 dot(w*.5,h*.78,16,.22,'#d2452f')
 dot(w*.5,h*.78,10,1,'white')
 dot(w*.5,h*.78,7,1,'#d2452f')
 }else{
 const p=reduced.matches||top>innerHeight?1:smooth((innerHeight-top)/(innerHeight*.47))
 for(let i=0;i<105;i++){
 const [u,v,z]=points[i],row=i%7,col=Math.floor(i/7)-7
 const step=Math.min(19,w/18)
 dot(w*(.5+(u-.5)*.8)*(1-p)+(w/2+col*step)*p,h*(.12+v*.74)*(1-p)+(h*.45+(row-3)*step*.73)*p,2+p*1.4,.15+.7*z*(1-p)+p*(1-Math.abs(col)/7)*.75)
 }
 dot(w/2,h*.45,7,1,'#d2452f')
 }
}
let queued=false
function render(){
 if(queued)return
 queued=true
 requestAnimationFrame(()=>{
 queued=false
 for(const canvas of [wave,sort]){
 const rect=canvas.getBoundingClientRect()
 if(rect.bottom>=0&&rect.top<=innerHeight||!canvas.dataset.ready){draw(canvas);canvas.dataset.ready='1'}
 }
 })
}
addEventListener('scroll',render,{passive:true})
addEventListener('resize',render)
reduced.addEventListener('change',render)
render()
