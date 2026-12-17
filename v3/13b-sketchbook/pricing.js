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
