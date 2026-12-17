(()=>{
const motion=matchMedia('(prefers-reduced-motion: reduce)'),tau=2*Math.PI;
let seed=125,rand=()=> (seed=seed*16807%2147483647)/2147483647;
const points=Array.from({length:6900},()=>[rand(),rand(),rand(),rand(),rand(),rand()]);
const fields=[...document.querySelectorAll('canvas')];
const clamp=x=>Math.max(0,Math.min(x,1));
function draw(canvas,k){
 const {width:w,height:h,top}=canvas.getBoundingClientRect();
 if(top>innerHeight||top+h<0)return;
 const ctx=canvas.getContext('2d'),d=Math.min(devicePixelRatio,2);
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
 canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
 ctx.setTransform(d,0,0,d,w*d/2,h*d/2);ctx.clearRect(-w/2,-h/2,w,h);
 const t=motion.matches?1:clamp((innerHeight-top-h*.5)/(.62*innerHeight));
 const out=motion.matches?0:clamp(scrollY/innerHeight*1.35);
 function dot(x,y,r,o,blue=true){
 if(o<=0)return;
 ctx.globalAlpha=clamp(o);ctx.fillStyle=blue?'#006FD1':'#0A0A0A';
 ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()
 }
 if(k===0){
 const s=Math.min(w,h*1.2),n=motion.matches?120:w<560?3200:6900;
 for(let i=0;i<n;i++){
 let [a,b,c,e,f,g]=points[i];
 let angle=a*tau,spread=(b+c+e-1.5);
 let r=.191+.265*a+spread*(.014+.052*a)+.15*(f**8);
 let theta=angle*1.38+(i%3)*tau/3+out*.8;
 if(motion.matches){theta=tau*i/n;r=.23+.035*(i%3)}
 let x=r*Math.cos(theta)*1.12,y=r*Math.sin(theta)*.82;
 let X=(x*.89+y*.45)*s,Y=(y*.89-x*.45)*s;
 let alpha=clamp((Math.hypot(X,Y)/s-.144)*55)*clamp((X/w+(innerWidth>850?.36:.5))*11)*clamp((.495-Math.abs(X/w))*9)*clamp((.49-Math.abs(Y/h))*10)*(.29+.71*g);
 if(!motion.matches){X*=1-out*.54;Y*=1-out*.54;alpha*=clamp(1-out*(1+f*2))}
 dot(X,Y,(.62+1.72*g**3)*Math.min(1.15,s/490),alpha,f<.78);
 }
 }else if(k===1){
 for(let i=0;i<1200;i++){
 const [a,b,c,e]=points[i],keep=i<52;
 const x=(a-.5)*w,y=(b-.5)*h;
 dot(keep?x*(1-t)+(i%13-6)*w/15*t:x,keep?y*(1-t)+(Math.floor(i/13)-1.5)*w/15*t:y,keep?2+w/75*t:1+c,keep?1:(1-t)*.45,keep?i<13:c>.5)
 }
 }else if(k===2){
 for(let i=0;i<430;i++){
 const [a,b,c]=points[i],r=w*(.195+.051*(i%3)),angle=i*tau/47+t;
 dot((1-t)*(a-.5)*w+t*r*Math.cos(angle),(1-t)*(b-.5)*h+t*r*Math.sin(angle),1+c*2,i<141?1-.32*(i%3):1-t)
 }
 }else for(let i=0;i<5;i++)dot((i-2)*30,(1-t)*Math.sin(i*4)*27,5,i===1?1:.22,i===1)
}
let pending=false;
function paint(){
 fields.forEach(draw);
 document.querySelectorAll('.rows i,.choices i,.seal').forEach((el,i)=>{
 const y=el.parentElement.getBoundingClientRect().top;
 const t=motion.matches?0:clamp((y/innerHeight-.65)*3.1);
 el.style.transform='translate('+-t*(20+i*2)+'px,'+(-t*23)+'px) scale('+(1-.55*t)+')';
 });
 pending=false;
}
function queue(){if(!pending){pending=true;requestAnimationFrame(paint)}}
addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);motion.addEventListener('change',queue);document.fonts.ready.then(queue);queue();
})();
