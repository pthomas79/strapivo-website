const examples = {
  Hold:document.querySelector('article p').textContent,
  Adapt:'Buyers have asked for simpler quotes. We’ll offer a service bundle alongside the current price.',
  Pivot:'Customers now want a single contract. We’ll switch from separate service sales to an inclusive offer.',
  'Take advantage':'Buyers who already have service coverage need a choice. We’ll highlight our separate pricing in the next campaign.',
  'Not yet':'We don’t know whether the new offer is costing us sales. We’ll review lost bids before deciding.'
};
document.querySelector('#try').hidden=false;
for(const [stance,reason] of Object.entries(examples)){
  const button=document.createElement('button');
  button.textContent=stance;
  button.setAttribute('aria-pressed',stance==='Hold');
  button.onclick=()=>{
    document.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===button));
    document.querySelector('article b').textContent=stance;
    document.querySelector('article p').textContent=reason;
  };
  document.querySelector('.choices').append(button);
}
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const layers=[...document.querySelectorAll('canvas')];
const tau=2*Math.PI;
const clamp=n=>Math.min(1,Math.max(0,n));
function paint(canvas,index){
  const {width:w,height:h,top}=canvas.getBoundingClientRect();
  const scale=Math.min(devicePixelRatio,2);
  if(!w||!h)return;
  if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)){
    canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
  }
  const ctx=canvas.getContext('2d');
  ctx.setTransform(scale,0,0,scale,0,0);
  ctx.clearRect(0,0,w,h);
  let seed=339;
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  function dot(x,y,r,a,dark){
    if(a<=0||y<0||y>h)return;
    ctx.fillStyle=dark?'#004288':'#006fd1';
    ctx.globalAlpha=clamp(a);
    ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
  }
  if(!index){
    if(top+h<0)return;
    const t=motion.matches?0:clamp(-top/h);
    const phone=w<601;
    const edge=document.querySelector('.down').getBoundingClientRect().bottom-top;
    for(let i=0;i<(phone?1350:3400);i++){
      const x=rand(),y=rand(),size=rand();
      const side=Math.abs(x-.5)*2;
      const mask=motion.matches?0:clamp(Math.max((y*h-edge)/110,(side-(phone?.95:.78))*5,(.22-y)*9));
      dot(x*w,y*h+t*90,.55+size**4*2.15,mask*clamp((y-.06)*14)*(.12+rand()*.65)*clamp((h-y*h)/70)*(1-t*2),i%4===0);
    }
    const cols=Math.floor(w/(phone?5:7));
    for(let j=0;j<52;j++){
      const v=j/51;
      for(let i=-12;i<cols+12;i++){
        const u=(i+v*11)/cols;
        const x=u*w;
        const y=edge+(phone?55:0)+(h-edge-(phone?55:0))*(.52+.28*Math.sin(tau*(u*1.12-.24+v*.31+t*.12))+.17*Math.sin(tau*(u*1.7+.05-v*.2))+(v-.5)*.81);
        const scatter=rand()**8*45;
        dot(x+(rand()-.5)*scatter+(w*.5-x)*t*t*.65,y+scatter*(rand()-.5)+t*h*.18,(phone?.65:1)+rand()*.82,.88*(1-v*.7)*(1-t)*clamp((h-y)/65),j%6===0);
      }
    }
  }else{
    const p=motion.matches||top>=innerHeight?1:clamp((innerHeight-top)/(innerHeight*.46+h*.32));
    const t=p*p*(3-2*p);
    for(let i=0;i<(index===1?1500:288);i++){
      const a=i*2.39996,rad=.195+Math.floor(i/125)*.024;
      const x=index===1?.5+Math.cos(a)*rad*h/w:.04+i%18*.054;
      const y=index===1?.5+Math.sin(a)*rad:.035+Math.floor(i/18)*.062;
      const noise=(1-t)*.85;
      dot((x+noise*(rand()-.5))*w,(y+noise*(rand()-.5))*h,w*(index===1?.0029:.0055),index===1?.92-i/1830:.3+rand()*.7,false);
    }
  }
}
let pending=false;
function draw(){pending=false;layers.forEach(paint)}
function schedule(){if(!pending){pending=true;requestAnimationFrame(draw)}}
addEventListener('scroll',schedule,{passive:true});
addEventListener('resize',schedule);
motion.addEventListener('change',schedule);
document.fonts.ready.then(draw);
draw();
