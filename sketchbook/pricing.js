SKETCH.push(function(){document.querySelectorAll('[data-plan]').forEach(function(h){Ink.plan(h,h.dataset.plan)})});
/* the 90-day line: two weeks of set-up, ten weekly sessions, then a flag on day 90 */
SKETCH.push(function(){
var AZ='#006FD1';
Ink.stage(document.querySelector('#stages'),function(h,W){
  var H=h.offsetHeight,s=Ink.fresh(h,W,H),sc=new Ink.Scene(s,{speed:1000}),li=[].slice.call(h.children).filter(function(e){return e.tagName==='LI'}),i,x,y;
  if(innerWidth<900){/* top to bottom, beside the text */
    var X=innerWidth<600?14:20,Y=li.map(function(e){return e.offsetTop+12}),E=H-6;
    sc.ink('M'+X+' '+(Y[0]+12)+'L'+(X+1)+' '+Y[1],{w:5,c:AZ});
    sc.ink('M'+X+' '+Y[1]+'L'+X+' '+(Y[2]+30),{w:3});
    for(i=0;i<10;i++){y=Y[1]+(Y[2]-Y[1])*(i+.5)/10.4;sc.ink('M'+(X-8)+' '+y+'L'+(X+8)+' '+(y-1),{w:2.4})}
    sc.fill('M'+(X-9)+' '+Y[0]+'a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z').loop(X,Y[0],9,9,{w:3,c:AZ});
    sc.fill('M'+X+' '+(Y[2]-12)+'L'+(X+24)+' '+(Y[2]-3)+'L'+X+' '+(Y[2]+7)+'Z',AZ,{o:.9}).ink('M'+X+' '+(Y[2]-14)+'L'+(X+26)+' '+(Y[2]-3)+'L'+X+' '+(Y[2]+8),{w:2.4});
    return sc;
  }
  var A=li[0].offsetLeft,B=li[1].offsetLeft,C=li[2].offsetLeft,b=74;
  sc.fill('M'+A+' '+(b-9)+'a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z').loop(A+9,b-1,9,9,{w:3,c:AZ});
  sc.ink('M'+(A+20)+' '+b+'L'+(B+2)+' '+(b-1),{w:5.5,c:AZ});
  sc.ink('M'+B+' '+(b-1)+'L'+(C+8)+' '+b,{w:3});
  for(i=0;i<10;i++){x=B+10+(C-B-10)*i/10;sc.ink('M'+x+' '+(b-15)+'L'+(x+1)+' '+(b+3),{w:2.6})}
  sc.text(B+8,b-28,'a session every week',{s:28,c:AZ});
  sc.fill('M'+(C+8)+' 12L'+(C+54)+' 25L'+(C+8)+' 40Z',AZ,{o:.9});
  sc.ink('M'+(C+8)+' '+(b+3)+'L'+(C+7)+' 7',{w:3.2}).ink('M'+(C+6)+' 10L'+(C+57)+' 25L'+(C+7)+' 41',{w:2.6});
  sc.hatch([[C-6,b+4],[C+26,b+4],[C+34,b+12],[C+2,b+12]],{g:6,w:1.3,o:.8});
  return sc;
},{fit:true});
});

/* closing headline: the subject line flips quickly, slows down, and lands on "Your competitors" */
SKETCH.push(function(){
  var box=document.querySelector('[data-flip]');if(!box)return;
  var WORDS=['The market','AI','Your customers','Regulators','New entrants','Supply chains','Your board','Your competitors'];
  var HOLD=[240,250,260,300,360,520,750];
  var FLIP=[200,210,220,250,300,400,520];
  var sec=box.closest('section')||box,cur=box.querySelector('.flip-w'),busy=false;
  function reduced(){return matchMedia('(prefers-reduced-motion: reduce)').matches}
  function word(t,cls){var s=document.createElement('span');s.className='flip-w'+(cls?' '+cls:'');s.textContent=t;return s}
  function flipTo(t,d,last){
    var out=cur,inn=word(t);inn.setAttribute('aria-hidden','true');box.appendChild(inn);
    out.setAttribute('aria-hidden','true');
    var half=d/2,ease='cubic-bezier(.4,0,.6,1)';
    var a=out.animate([{transform:'rotateX(0deg)',opacity:1},{transform:'rotateX(-90deg)',opacity:.25}],{duration:half,easing:ease,fill:'forwards'});
    var b=inn.animate([{transform:'rotateX(90deg)',opacity:.25},{transform:'rotateX(0deg)',opacity:1}],{duration:half,delay:half,easing:'cubic-bezier(.2,.7,.3,1)',fill:'both'});
    return b.finished.then(function(){out.remove();inn.removeAttribute('aria-hidden');cur=inn;if(last)inn.classList.add('settled')}).catch(function(){});
  }
  function run(){
    if(busy||reduced())return;busy=true;
    box.classList.remove('landed');
    var all=[].slice.call(box.querySelectorAll('.flip-w'));all.forEach(function(e){if(e!==cur)e.remove()});
    cur.classList.remove('settled');cur.textContent=WORDS[0];cur.style.transform='';cur.style.opacity='';
    var i=0;
    (function next(){
      if(i>=HOLD.length){busy=false;box.classList.add('landed');return}
      setTimeout(function(){var last=i===HOLD.length-1;flipTo(WORDS[i+1],FLIP[i],last).then(function(){i++;next()})},HOLD[i]);
    })();
  }
  if(!reduced()){
    cur.textContent=WORDS[0];
    if('IntersectionObserver' in window){new IntersectionObserver(function(es,ob){es.forEach(function(x){if(x.isIntersecting){ob.disconnect();run()}})},{threshold:.35}).observe(sec)}
    else run();
  } else cur.classList.add('settled');
  box.addEventListener('click',function(){if(box.classList.contains('landed'))run()});
});
