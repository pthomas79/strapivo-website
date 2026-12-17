const reasons=[
  'We’ll keep repairs separate. That lets customers with their own technicians buy just the service they need.',
  reason.textContent,
  'We’ll focus on customers who handle repairs in-house. They have less to gain from a bundled offer.',
  'We’ll offer a service-only contract to the competitor’s customers. Some may prefer to choose their own repair shop.',
  'We’ll ask customers about the new offer at renewal. We want to hear their views before changing our prices.'
]
choices.hidden=false
const buttons=[...choices.children]
buttons.forEach((b,i)=>{
  b.onclick=()=>{
    buttons.forEach(el=>el.setAttribute('aria-pressed',el===b))
    stance.textContent=b.textContent
    reason.textContent=reasons[i]
  }
  b.setAttribute('aria-pressed',i===1)
})
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
const map=document.createElement('canvas')
map.width=1440;map.height=720
const m=map.getContext('2d')
m.setTransform(4,0,0,-4,720,360)
m.fill(land,'evenodd')
const mask=m.getImageData(0,0,1440,720).data
let seed=99
function random(){seed=seed*16807%2147483647;return seed/2147483647}
const points=[],arrow=[]
for(let y=-12;y<=12;y++)for(let x=-13;x<=13;x++){
  if(Math.abs(y)<=2&&x>=-10||Math.abs(x+13-Math.abs(y))<=3&&Math.abs(y)<=11)arrow.push([x,y])
}
for(let lat=-89;lat<90;lat+=1.38){
  const a=lat*Math.PI/180,r=Math.cos(a)
  for(let lon=-180;lon<180;lon+=1.38/r){
    const l=lon*Math.PI/180
    points.push({x:r*Math.sin(l),y:Math.sin(a),z:r*Math.cos(l),solid:!!mask[4*(Math.floor((90-lat)*4)*1440+Math.floor((lon+180)*4))+3],s:random(),u:random(),v:random()})
  }
}
for(let i=points.length-1;i>0;i--){let j=Math.floor(random()*(i+1));[points[i],points[j]]=[points[j],points[i]]}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let w,h,mobile,rad,cx,cy,angle=.24,paused=false,frame=0,last=0
function size(){
  w=canvas.clientWidth;h=news.offsetTop;mobile=w<=740
  const d=Math.min(devicePixelRatio,2)
  canvas.width=w*d;canvas.height=canvas.clientHeight*d;ctx.setTransform(d,0,0,d,0,0)
  rad=mobile?Math.min(w*.372,h*.195):Math.min(w*.226,h*.355)
  cx=w*(mobile?.5:.758);cy=mobile?h-rad-86:h*.5
  spin.hidden=reduced.matches
  requestDraw()
}
function draw(t){
  frame=0
  if(scrollY>journey.offsetHeight)return
  let p=Math.min(1,scrollY/news.offsetTop)
  if(reduced.matches)p=p>.5?1:0
  const k=p*p*(3-2*p),c=Math.cos(angle),s=Math.sin(angle)
  ctx.clearRect(0,0,w,canvas.clientHeight)
  const scale=rad/154
  for(let i=0;i<points.length;i++){
    const q=points[i],target=arrow[i],f=target?1:Math.max(0,1-p*(1.15+q.s))
    if(!f)continue
    const z=q.z*c+q.x*s,depth=z*.95+q.y*.312
    if(depth<=0&&!target)continue
    const dx=q.x*c-q.z*s,dy=z*.312-q.y*.95
    const drift=(q.s>.84?Math.pow((q.s-.84)/.16,3)*.65:0)+Math.sin(k*Math.PI)*.82
    let x=cx+rad*(dx+drift*(q.u*2-1)),y=cy+(mobile?0:(reduced.matches?p*h:Math.min(scrollY,h)))+rad*(dy+drift*(q.v*2-1))
    let alpha=(q.solid?.95:.2)*Math.min(1,Math.max(0,depth*5))*(1-drift*.6)
    let radius=(q.solid?1.32:.78)*(.72+.38*depth)*scale
    if(mobile&&!target)alpha*=Math.max(0,Math.min(1,(h-45-y)/50,(y-cy+rad+40)/40))
    if(target){
      const unit=rad*.057
      x+=(cx+unit*(mobile?target[1]:target[0])-x)*k
      if(mobile){
        y=journey.offsetHeight-173-unit*target[0]+(1-k)*120*q.s
        alpha=0
      }else y+=(h*1.5+unit*target[1]-y)*k
      alpha+=(1-alpha)*k;radius+=(unit*.34-radius)*k
    }
    if(!mobile&&x<w*.51)alpha*=Math.max(0,(x/w-.465)*22)
    ctx.globalAlpha=alpha*f
    ctx.fillStyle='#006fd1'
    ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill()
  }
  if(!paused&&!reduced.matches&&p<1){
    angle+=Math.min(60,t-last)*.000067
    requestDraw()
  }
  last=t
}
function requestDraw(){if(!frame)frame=requestAnimationFrame(draw)}
spin.onclick=()=>{
  paused=!paused
  spin.textContent=paused?'▶':'Ⅱ'
  spin.setAttribute('aria-label',paused?'Rotate globe':'Pause globe')
  requestDraw()
}
addEventListener('resize',size)
addEventListener('scroll',requestDraw,{passive:true})
reduced.addEventListener('change',size)
size()
