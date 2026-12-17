/* About page drawings */
SKETCH.push(function(){
'use strict';
var I=Ink,$$=function(s){return Array.prototype.slice.call(document.querySelectorAll(s))},INK='#0A0A0A';
/* the drawer where good plans go */
I.stage(document.querySelector('#cab'),function(h){
  var s=I.fresh(h,560,620),sc=new I.Scene(s,{speed:1500});
  sc.hatch([[56,588],[520,576],[548,596],[90,612]],{g:8,w:1.4,a:-30,o:.7,lap:.04});
  /* body */
  sc.fill('M120 70L186 34L500 34L442 70Z').fill('M442 70L500 34L502 556L442 592Z').fill('M120 70H442V592H120Z');
  sc.ink('M116 71L446 69M120 72L186 34M184 35L503 33M442 70L502 33M120 66L119 596M442 66L443 596M500 32L502 558M115 592L446 591M442 592L503 555',{w:3});
  sc.hatch([[446,72],[498,40],[499,554],[446,586]],{g:8,w:1.4,a:-64,o:.8,lap:.04});
  function front(x,y,w,hh,k){sc.box(x,y,w,hh,{w:2.6,k:3});var cx=x+w/2,cy=y+hh/2;sc.box(cx-34*k,cy-32*k,68*k,24*k,{w:2,k:2});sc.ink('M'+(cx-36*k)+' '+(cy+12*k)+'C'+(cx-34*k)+' '+(cy+34*k)+' '+(cx+34*k)+' '+(cy+34*k)+' '+(cx+36*k)+' '+(cy+12*k)+'M'+(cx-42*k)+' '+(cy+11*k)+'L'+(cx+42*k)+' '+(cy+10*k),{w:3})}
  front(138,88,286,140,1);front(138,430,286,144,1);
  /* open drawer */
  sc.fill('M138 246L424 246L470 340L92 340Z','#E9EEF2');
  sc.ink('M138 246L425 245M138 246L92 342M424 246L470 342',{w:2.6});
  sc.hatch([[144,248],[418,248],[444,300],[116,300]],{g:6,w:1.6,a:0,o:.85,lap:.03});
  /* the folder */
  sc.fill('M170 172L176 150L262 144L272 164L400 156L410 342L158 342Z');
  sc.ink('M158 344L170 172L176 150L262 144L272 164L400 156L411 342',{w:3});
  sc.ink('M184 190L388 178',{w:1.4,o:.5});
  sc.text(196,236,'Our strategy',{s:43,r:-3});
  sc.ink('M198 250C240 244 310 244 372 238',{w:3});
  /* drawer front */
  sc.fill('M92 340H470V500H92Z');
  sc.hatch([[96,504],[466,504],[430,522],[138,522]],{g:6,w:1.5,o:.9,lap:.03});
  front(92,340,378,160,1.2);
  /* the only one who has been in there lately */
  sc.ink('M98 506L97 556',{w:1.3,wob:.4,dur:.5});
  sc.ink('M91 557C80 549 76 551 72 561M90 563C80 561 76 567 74 577M92 568C84 573 84 579 84 587M103 557C114 549 118 551 122 561M104 563C114 561 118 567 120 577M102 568C110 573 110 579 110 587',{w:2,wob:.2,step:2,lap:.2,in:s});
  sc.fill('M88 562a9 11 0 1 1 18 0a9 11 0 1 1 -18 0Z',INK);
  return sc;
});
/* the table, drawn in front of whoever is sitting at it */
$$('.seats').forEach(function(row){
  I.stage(row,function(h,W){
    var H=h.offsetHeight,s=I.fresh(h,W,H),sc=new I.Scene(s,{speed:2200}),kids=Array.prototype.slice.call(h.querySelectorAll('.seat')),last=-1;
    kids.forEach(function(k){var p=k.children[0],c=k.querySelector('.card'),y=p.offsetTop+p.offsetHeight-10;if(Math.abs(y-last)<4)return;last=y;
      var cb=c.offsetTop+c.offsetHeight,yf=cb+20,m=W<700?12:0,e=W<700?14:34;
      sc.fill('M'+(m+e)+' '+y+'L'+(W-m-e)+' '+y+'L'+(W+4)+' '+yf+'L-4 '+yf+'Z','#fff',{lap:0});
      sc.fill('M-4 '+yf+'H'+(W+4)+'V'+(yf+15)+'H-4Z','#fff');
      sc.ink('M'+(m+e-4)+' '+y+'L'+(W-m-e+4)+' '+(y-1)+'M'+(m+e)+' '+y+'L-5 '+(yf+1)+'M'+(W-m-e)+' '+y+'L'+(W+5)+' '+yf,{w:2.6});
      sc.ink('M-8 '+yf+'L'+(W+8)+' '+(yf-1)+'M-6 '+(yf+15)+'L'+(W+7)+' '+(yf+14)+'M-4 '+(yf-3)+'L-3 '+(yf+18)+'M'+(W+4)+' '+(yf-3)+'L'+(W+3)+' '+(yf+18),{w:3});
      sc.hatch([[10,yf+19],[W-4,yf+19],[W-30,yf+31],[40,yf+31]],{g:8,w:1.4,o:.8,lap:.02});
    });
    /* shadows under the name cards */
    kids.forEach(function(k){var c=k.querySelector('.card');if(c.classList.contains('free'))return;var x=c.offsetLeft,y=c.offsetTop+c.offsetHeight,w=c.offsetWidth;sc.hatch([[x+6,y+3],[x+w+2,y+3],[x+w+16,y+12],[x+22,y+12]],{g:6,w:1.2,o:.75,lap:.03})});
    return sc;
  });
});
/* a free chair */
I.stage(document.querySelector('#chair'),function(h){
  var s=I.fresh(h,400,400),sc=new I.Scene(s,{speed:1300});sc.t=.6;
  sc.fill('M118 150C122 118 278 116 284 148L300 396L102 396Z');
  sc.ink('M102 400L118 150C124 116 276 114 284 148L301 400',{w:3.2});
  sc.ink('M128 398L140 168C146 144 256 142 262 166L276 398',{w:2.2});
  sc.ink('M172 152L166 398M202 149L202 398M232 152L238 398',{w:2});
  sc.hatch([[264,170],[284,160],[299,396],[278,396]],{g:7,w:1.4,o:.8,lap:.05});
  sc.ink('M60 398C58 340 62 316 70 300C82 290 96 292 108 298M342 398C344 340 340 316 332 300C320 290 308 292 294 298',{w:3});
  return sc;
});
});
