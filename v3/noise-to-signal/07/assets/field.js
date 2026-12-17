const field=document.querySelector('#field'), diagrams=[...document.querySelectorAll('.steps canvas')];
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let seed=17,queued=false;
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const particles=Array.from({length:14500},(_,i)=>[rand(),rand(),rand(),rand(),rand(),i%4]);
function surface(canvas){
 const {width:w,height:h,top}=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio,2);
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
 canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
 const g=canvas.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);
 return {w,h,top,g}
}
function dot(g,x,y,r,a,blue){
 g.globalAlpha=a;g.fillStyle=blue?'#006fd1':'#f4f4f2';g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
}
const clamp=x=>Math.max(0,Math.min(1,x));
function draw(){
 queued=false;
 const {w,h,top,g}=surface(field),phone=w<=850,s=phone?w*.95:Math.min(w*.42,h*.74),cx=w*(phone?.5:.76);
 const p=reduce.matches?1:clamp(-top/h);
 if(top+h>0){
 for(let i=0;i<(phone?5200:particles.length);i++){
 const [u,v,z,b,k,arm]=particles[i];
 if(b<p*.98)continue;
 const r=(.21+u*1.1)*(1-p*.45),spread=(v+z-1);
 const theta=arm*Math.PI/2+3.8*Math.log(r)+spread*(.19+1.36*k)+p*2.7;
 const X=r*Math.cos(theta),Y=r*Math.sin(theta)*.54+spread*.12;
 let x=cx+s*(X*.84+Y*.54),y=h*.5+s*(Y*.84-X*.54);
 const dist=Math.hypot(x-cx,y-h*.5)/s;
 const fade=clamp((dist-.146)*14)*clamp((1.32-r)*2.3)*(phone?clamp(y/h*6)*clamp((h-y)/h*6):.05+.95*clamp((x/w-.42)*6)*clamp((y/h-.055)*6)*clamp((h-y)/h*6));
 if(x<0||x>w||y<0||y>h||fade<.01)continue;
 dot(g,x,y,(phone?.42:.58)+k**5*(phone?1.35:2.05),fade*(.2+.8*b),z<.24+.52*clamp(1-dist*2))
 }
 }
 diagrams.forEach((canvas,j)=>{
 const {w,h,top,g}=surface(canvas),q=reduce.matches||top>=innerHeight?1:clamp((innerHeight-top)/(h*1.4)),unit=Math.min(w/24,h/10);
 for(let i=0;i<180;i++){
 const [u,v,z,b,k]=particles[i],col=i%20,row=Math.floor(i/20);
 let x=col,y=row-4,blue=false;
 if(j===0){x+=4*(u-.5)*(1-col/20);y=y*(1.9-col*.09)+(v-.5)*2;blue=col>13}
 if(j===1){x=col;y=(Math.floor(row/3)-1)*3+(row%3-1)*.84;blue=row>=3&&row<6}
 if(j===2){x=col;y=row; y-=4;blue=col<3;if(col>15&&row%3===2)continue}
 dot(g,unit*(2+x*q+u*20*(1-q)),h/2+unit*(y*q+(v-.5)*10*(1-q)),unit*(j===0?.12+k*.14:.23),blue?1:j===0?.25+b*.7:.35,blue)
 }
 })
}
function schedule(){if(!queued){queued=true;requestAnimationFrame(draw)}}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);reduce.addEventListener('change',schedule);document.fonts.ready.then(schedule);draw()
