const observer=new IntersectionObserver(entries=>{
 for(const entry of entries){
 const node=entry.target
 node.classList.toggle('active',entry.isIntersecting)
 for(const a of node.getAnimations({subtree:true})) if(a.animationName) entry.isIntersecting?a.play():a.pause()
 }
})
document.querySelectorAll('section').forEach(s=>observer.observe(s))
document.querySelector('#play')?.addEventListener('click',()=>document.querySelector('dialog').showModal())
document.querySelectorAll('#sort button').forEach((b,i,list)=>b.onclick=()=>{
 list.forEach(btn=>btn.setAttribute('aria-pressed',btn===b))
})
const canvas=document.querySelector('canvas')
if(canvas){
 const ctx=canvas.getContext('2d')
 let seed=91
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 canvas.width=canvas.height=1800
 ctx.translate(900,900)
 for(let i=0;i<4700;i++){
 const a=random()*Math.PI*2,r=399+random()**1.65*499
 const t=a+r*.003
 const d=r+33*Math.sin(3*t+r/110)+19*Math.sin(5*t)
 ctx.fillStyle=random()>.48?'#006fd1':'#0a1c30'
 ctx.globalAlpha=(1-(r-399)/500)**.72*(.35+.65*random())
 ctx.beginPath();ctx.arc(d*Math.cos(t),d*Math.sin(t),1+random()*3.8,0,Math.PI*2);ctx.fill()
 }
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)canvas.animate([{rotate:'0deg'},{rotate:'360deg'}],{duration:160000,iterations:Infinity})
}
const vivo=document.querySelector('#vivo')
if(vivo){
 const scenes=[...document.querySelectorAll('main section')]
 const phone=matchMedia('(max-width:900px)')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const symbol=vivo.firstElementChild
 symbol.id='wave'
 function layout(){
  document.querySelectorAll('.slot').forEach(slot=>{
   slot.querySelector('svg')?.remove()
   if(phone.matches)slot.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 100 100"><use href="#wave"/></svg>')
  })
  update()
 }
 function update(){
  if(phone.matches)return
  let i=scenes.findIndex(s=>s.getBoundingClientRect().bottom>innerHeight/2)
  if(i<0)i=scenes.length-1
  if(vivo.dataset.scene!==String(i)){
   vivo.dataset.scene=i
   vivo.style.setProperty('--phase',i*58+'deg')
  }
  vivo.style.marginTop=Math.min(0,document.querySelector('footer').getBoundingClientRect().top-innerHeight)+'px'
 }
 layout()
 phone.addEventListener('change',layout)
 addEventListener('scroll',update,{passive:true})
 addEventListener('resize',update)
 document.querySelectorAll('#sort button').forEach((btn,i)=>btn.addEventListener('click',()=>{
  if(reduced.matches)return
  vivo.style.setProperty('--phase',180+i*90+'deg')
  btn.animate([{opacity:0,transform:'translateY(25px)'},{opacity:1,transform:'none'}],{duration:420})
 }))
}
