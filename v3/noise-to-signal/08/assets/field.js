const fields=[...document.querySelectorAll('canvas')],reduce=matchMedia('(prefers-reduced-motion: reduce)'),button=document.querySelector('button')
let seed=820,paused=false,clock=0,last=0,dirty=true
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const tau=2*Math.PI,blue='#006fd1',white='#f4f4f2'
const points=Array.from({length:16000},(_,i)=>{
 const t=rand(),arm=i%5
 return {r:t,a:arm*tau/5+t*3.35+(rand()+rand()-1)*(.19+.76*t),s:.45+rand()**3*1.65,b:.33+rand()*.67,x:rand(),y:rand(),azure:rand()<.13}
})
function clamp(t){return Math.max(0,Math.min(1,t))}
function draw(canvas,k){
 const {width:w,height:h,top}=canvas.getBoundingClientRect()
 const c=canvas.getContext('2d'),d=Math.min(devicePixelRatio,2)
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
 c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h)
 function dot(x,y,r,color,a=1){
 if(a<=0||x< -5||x>w+5||y< -5||y>h+5)return
 c.fillStyle=color;c.globalAlpha=a;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
 }
 const still=reduce.matches
 if(!k){
 const mobile=w<=760,cx=w*(mobile?.5:.75),cy=h*(mobile?.72:.5),size=mobile?Math.min(w*.61,h*.32):Math.min(w*.42,h*.68)
 const p=still?.98:clamp(-top/h*1.35)
 const layers=Array.from({length:34},()=>new Path2D())
 for(let i=0;i<(mobile?6900:points.length);i++){
 const {r,a,s,b,x,y,azure}=points[i]
 const angle=a+clock*.00007*(1.4-r)+p*1.8
 const radius=size*(.181+r*.98+(x-.5)*.064)
 let X=cx+radius*Math.cos(angle)*1.12,Y=cy+radius*Math.sin(angle)*.93
 if(i%5===0){X=x*w;Y=y*h}
 const mask=mobile?clamp((Y-cy+size*.92)/(size*.48))*clamp((h-Y-32)/70):clamp((X-w*.39)/(w*.19))*clamp((Y-45)/96)
 const keep=i<80
 if(keep){X+=(cx+size*.24*Math.cos(i*tau/80)-X)*p;Y+=(cy+size*.24*Math.sin(i*tau/80)-Y)*p}
 if(X< -5||X>w+5||Y< -5||Y>h+5)continue
 const alpha=Math.round(16*(keep?p+(1-p)*mask*b:b*mask*(1-p)**2*(1-r*.45)))
 if(!alpha)continue
 const layer=layers[alpha+(azure||keep?17:0)],rad=s*(mobile?.68:1)*(keep?1+p:1)
 layer.moveTo(X+rad,Y);layer.arc(X,Y,rad,0,tau)
 }
 for(let n=0;n<34;n++){
 c.fillStyle=n>=17?blue:white;c.globalAlpha=(n%17)/16;c.fill(layers[n])
 }
 return
 }
 const progress=still||top>=innerHeight?1:clamp((innerHeight-top)/(h+innerHeight*.19))
 const f=(1-progress)**3
 for(let i=0;i<180;i++){
 let X,Y,R=2.2,color=white
 const {x,y}=points[i],j=i%18,l=Math.floor(i/18),u=i/179
 const scale=Math.min(h/160,w/320)
 if(k===1){X=10+j*16;Y=80+(l-4.5)*(14-j*.7);if(l===5)color=blue}
 if(k===2){X=10+j*16;Y=80+(l-4.5)*2+(l%3-1)*Math.pow(j/17,2)*58;if(l%3===1)color=blue}
 if(k===3){X=10+j*14;Y=10+l*15;if(l===9||j<2)color=blue}
 if(k===4){X=6+j*15;Y=80+(l-4.5)*14; color=Math.abs(l-5-Math.round(Math.sin(j*.35)*2))<1?'#006fd1':'#ccc';R=color===blue?5:2}
 X*=scale;Y=h/2+(Y-80)*scale
 if(k===5){if(i>6)break;X=w/2+(i-3)*26;Y=h/2;R=i===3?8:3;color=i===3?blue:'#aaa'}
 dot(X+(x*w-X)*f,Y+(y*h-Y)*f,R*(k===5?1:scale**.3),color)
 }
}
function frame(now){
 const active=!paused&&!reduce.matches&&scrollY<fields[0].offsetHeight
 if(active)clock+=Math.min(50,now-last)
 last=now
 if(!paused&&(dirty||active))fields.forEach((canvas,i)=>{if(!i||dirty)draw(canvas,i)})
 dirty=false
 requestAnimationFrame(frame)
}
button.onclick=()=>{
 paused=!paused;document.body.classList.toggle('paused',paused)
 button.firstChild.textContent=paused?'▷':'Ⅱ'
 button.setAttribute('aria-label',paused?'Play motion':'Pause motion');dirty=true
}
for(const event of ['scroll','resize','beforeprint'])addEventListener(event,()=>dirty=true)
reduce.onchange=()=>dirty=true
requestAnimationFrame(frame)
