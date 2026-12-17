/* The year: one field of dots that is first the news, then 52 Thursdays,
   then everything that changed since the plan was printed. */
(function(){
'use strict';
var root=document.documentElement, LIVE=root.classList.contains('moving');
var $=function(s,c){return (c||document).querySelector(s)}, $$=function(s,c){return [].slice.call((c||document).querySelectorAll(s))};
var WEEKS=YEAR.weeks, INK='#0A0A0A', AZ='#006FD1', RED='#D2452F', SOFT='#4A535C';
var clamp=function(v,a,b){return v<a?a:v>b?b:v}, lerp=function(a,b,t){return a+(b-a)*t}, ease=function(t){t=clamp(t,0,1);return t*t*(3-2*t)};
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* how much changed each week: quiet weeks add little, the picked ones a lot */
var BIG={2:.9,7:2.2,8:1.5,11:1.5,25:5.6,34:3.4,38:3,42:2.6,45:1.8,46:1.8}, CUM=[0];
WEEKS.forEach(function(w,i){CUM.push(CUM[i]+(BIG[w.w]||(w.s?1.25:w.off?.5:.55)))});
var TOTAL=CUM[52];
function level(p){p=clamp(p,0,52);var i=Math.floor(p),f=p-i;return (CUM[i]+(i<52?(CUM[i+1]-CUM[i])*ease(f):0))/TOTAL}

/* ---------------- a field: dots with a place in every scene ---------------- */
function Field(n){
  this.n=n;this.r=rng(714);
  var a=function(){return new Float32Array(n)};
  this.hx=a();this.hy=a();this.cx=a();this.cy=a();this.dx=a();this.dy=a();this.q=a();this.s=a();this.k=a();this.first=new Uint8Array(n);this.blue=new Uint8Array(n);this.show=new Uint8Array(n);
  for(var i=0;i<n;i++){this.s[i]=this.r();this.k[i]=this.r()}
}
Field.prototype.hero=function(W,H,clear,soft){
  var r=rng(39),pts=[],guard=0;
  while(pts.length<this.n&&guard++<this.n*60){
    var x=r()*W,y=r()*H,d=.62+.38*Math.sin(x/W*8.1+1.1)*Math.cos(y/H*6.3-.6),ok=r()<d;
    for(var j=0;ok&&j<clear.length;j++){var c=clear[j],dx=Math.max(c.l-x,0,x-c.r),dy=Math.max(c.t-y,0,y-c.b),m=Math.sqrt(dx*dx+dy*dy);if(m<14||(m<14+soft&&r()>(m-14)/soft))ok=false}
    if(ok)pts.push([x,y]);
  }
  pts.sort(function(a,b){return a[0]-b[0]});
  for(var i=0;i<this.n;i++){var p=pts[Math.min(i,pts.length-1)];this.hx[i]=p[0];this.hy[i]=p[1]}
};
Field.prototype.columns=function(g){ /* g:{x0,x1,base,h} */
  var ph=[],z=rng(88);for(var v=0;v<52;v++)ph.push(z()*.8);var n=this.n,per=n/52,cw=(g.x1-g.x0)/52,wide=cw>14?3:cw>9?2:1,r=rng(5);
  for(var i=0;i<n;i++){
    var c=Math.min(51,Math.floor(i/per)),k=Math.floor(i-c*per),row=Math.floor(k/wide),col=k%wide,rows=Math.ceil(per/wide),gap=cw*.62/wide;
    this.cx[i]=g.x0+(c+.5)*cw+(col-(wide-1)/2)*gap+(r()-.5)*(wide>1?2.2:1.6);
    this.cy[i]=g.base-6-(row+(wide>1?.3+r()*.5:ph[c]+r()*.25))*(g.h/rows);
    this.first[i]=c===1?1:0;
  }
};
Field.prototype.dune=function(g){
  var W=g.x1-g.x0,area=0,i,r=rng(26);for(i=0;i<W;i++)area+=level(i/W*52)*g.h;
  var step=Math.sqrt(area/(this.n*.96)),pts=[];
  for(var x=step/2;x<W;x+=step){var top=level(x/W*52)*g.h;for(var y=step*.7;y<top+step*.2;y+=step)pts.push([x+(r()-.5)*step*.85,y+(r()-.5)*step*.85,top])}
  for(i=0;i<this.n;i++){
    var p=pts[Math.floor(i*pts.length/this.n)];
    if(pts.length<this.n){p=pts[i%pts.length];this.show[i]=i<pts.length?1:0}else this.show[i]=1;
    this.dx[i]=g.x0+p[0];this.dy[i]=g.base-Math.max(2,p[1]);this.q[i]=p[0]/W*52;
    var w=WEEKS[clamp(Math.floor(this.q[i]),0,51)];
    this.blue[i]=w.s&&p[1]>p[2]*.45&&this.k[i]<.13?1:0;
  }
};
/* st: {m1 hero to columns, m2 columns to year, p week, hy scroll offset, ptr} */
Field.prototype.draw=function(c,st,size){
  var n=this.n,f2=0,B=24,buckets=[],i,b,x,y,al,m1=st.m1,m2=st.m2,p=st.p,blue=[],first=[],ptr=st.ptr;
  for(b=0;b<=B;b++)buckets.push([]);
  for(i=0;i<n;i++){
    var s=this.s[i];
    if(m1<1){
      var e=ease(clamp(m1*1.5-s*.5,0,1));x=lerp(this.hx[i],this.cx[i],e);y=lerp(this.hy[i]-st.hy,this.cy[i],e);
      al=lerp(.34+.4*this.k[i],this.first[i]?1:.26,e);
      if(ptr&&e<.02){var ddx=x-ptr.x,ddy=y-ptr.y,dd=ddx*ddx+ddy*ddy,R=120;if(dd<R*R&&dd>.1){dd=Math.sqrt(dd);var f=(1-dd/R);f=f*f*34*ptr.a;x+=ddx/dd*f;y+=ddy/dd*f}}
    }else if(m2<=0){x=this.cx[i];y=this.cy[i];al=this.first[i]?1:.26}
    else{
      var lift=90+s*170;f2=clamp((p-(this.q[i]-.8-s*.25))/1.05,0,1);var g=1-(1-f2)*(1-f2);
      x=this.dx[i];y=this.dy[i]-lift*(1-g);al=this.show[i]*(this.blue[i]?.95:.5)*f2;
      if(m2<1){var t=ease(clamp(m2*1.4-s*.4,0,1));y=lerp(this.cy[i],this.dy[i]-lift,t);x=lerp(this.cx[i],this.dx[i],t);al=(this.first[i]?1:.26)*(1-t)}
    }
    if(al<.02||y<-5||y>st.H+5)continue;
    if(m1>=1&&m2>=1&&this.blue[i]&&f2>.97){blue.push(x,y);continue}
    buckets[Math.min(B,Math.round(al*B))].push(x,y,s);
  }
  c.fillStyle=INK;
  for(b=1;b<=B;b++){var L=buckets[b];if(!L.length)continue;c.globalAlpha=b/B;c.beginPath();for(i=0;i<L.length;i+=3){var rr=size*(.75+.5*L[i+2]);c.moveTo(L[i]+rr,L[i+1]);c.arc(L[i],L[i+1],rr,0,6.2832)}c.fill()}
  c.globalAlpha=1;
  if(blue.length){c.fillStyle=AZ;c.beginPath();for(i=0;i<blue.length;i+=2){c.moveTo(blue[i]+size*1.5,blue[i+1]);c.arc(blue[i],blue[i+1],size*1.5,0,6.2832)}c.fill()}
};

/* ---------------- the chart drawn over the dots ---------------- */
var SHORT=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function months(c,g,narrow,p){
  var cw=(g.x1-g.x0)/52;c.textBaseline='top';c.font='400 '+(narrow?11.5:14.5)+'px Inter, sans-serif';
  for(var m=0;m<12;m++){
    var f=WEEKS.findIndex(function(w){return w.m===m}),l=f;while(l<51&&WEEKS[l+1].m===m)l++;
    var on=p==null||p>=f+.5;c.fillStyle=on?INK:'#8A939B';
    var name=narrow?SHORT[m].charAt(0):SHORT[m];c.textAlign='left';c.fillText(name,g.x0+f*cw+1,g.base+(narrow?8:12));
  }
}
var LABELS=[11,25,34,38,42];
function chart(c,g,p,o){
  var cw=(g.x1-g.x0)/52,X=function(q){return g.x0+q*cw},Y=function(q){return g.base-level(q)*g.h-5},q,i,narrow=o.narrow;
  /* Thursdays still to come */
  c.strokeStyle='#A9B1B8';c.lineWidth=1.5;c.beginPath();for(i=Math.ceil(p);i<=52;i++){if(i<=p)continue;c.moveTo(X(i)-cw*.5,g.base);c.lineTo(X(i)-cw*.5,g.base-(narrow?4:7))}c.stroke();
  if(o.hover){var hw=WEEKS[o.hover-1];c.fillStyle='rgba(0,111,209,.16)';c.fillRect(X(o.hover-1),o.hover<=p+.5?Y(o.hover)-10:g.base-34,cw,g.base-(o.hover<=p+.5?Y(o.hover)-10:g.base-34))}
  /* the plan: flat */
  c.strokeStyle=INK;c.lineWidth=narrow?2.5:3;c.lineCap='butt';c.beginPath();c.moveTo(g.x0,g.base);c.lineTo(X(p),g.base);c.stroke();
  /* the strategy: moves */
  c.strokeStyle=AZ;c.lineWidth=narrow?2.5:3.5;c.lineJoin='round';c.beginPath();c.moveTo(X(0),Y(0));for(q=.1;q<p;q+=.1)c.lineTo(X(q),Y(q));c.lineTo(X(p),Y(p));c.stroke();
  /* decisions */
  for(i=1;i<=Math.floor(p+.02);i++){var w=WEEKS[i-1];if(!w.s)continue;c.beginPath();c.arc(X(i),Y(i),narrow?2.4:(LABELS.indexOf(i)>=0?6:4.4),0,6.2832);c.fillStyle=LABELS.indexOf(i)>=0&&!narrow?AZ:'#fff';c.fill();c.lineWidth=narrow?1.5:2.2;c.stroke()}
  if(!narrow){c.textAlign='right';c.textBaseline='alphabetic';
    LABELS.forEach(function(w){var far=X(p)-X(w),a=o.all?1:clamp((far-232)/60,0,1);if(a<=0)return;c.globalAlpha=a;c.fillStyle=INK;c.font='500 14.5px Inter, sans-serif';c.fillText(WEEKS[w-1].s,X(w)+4,Y(w)-29);c.font='400 12px "JetBrains Mono", monospace';c.fillStyle=SOFT;c.fillText(WEEKS[w-1].ref.slice(4),X(w)+4,Y(w)-14);c.globalAlpha=1});
  }
  /* the gap */
  var gap=g.base-Y(p);
  if(gap>(narrow?44:64)){
    var x=X(p);c.strokeStyle=INK;c.lineWidth=1.5;c.beginPath();c.moveTo(x,g.base);c.lineTo(x,Y(p)+(o.ring||0));c.stroke();
    var t1=narrow?'Changed since':'Everything that changed',t2=narrow?'January':'since January',right=x<g.x1-(narrow?110:200),my=(g.base+Y(p)+(o.ring||0))/2;
    c.font='500 '+(narrow?13:16)+'px Inter, sans-serif';c.textBaseline='middle';c.textAlign=right?'left':'right';
    var tw=Math.max(c.measureText(t1).width,c.measureText(t2).width),lh=narrow?16:20;
    if(!right){c.fillStyle='#F6F9FB';c.fillRect(x-tw-24,my-lh-6,tw+16,lh*2+12)}
    c.fillStyle=INK;var tx=right?x+20:x-16;c.fillText(t1,tx,my-lh/2);c.fillText(t2,tx,my+lh/2);
  }
  return {x:X(p),y:Y(p)};
}
function size(cv,w,h){var d=Math.min(window.devicePixelRatio||1,2);cv.width=Math.round(w*d);cv.height=Math.round(h*d);var c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);return c}
function dot(c,x,y,r){c.fillStyle=RED;c.beginPath();c.arc(x,y,r,0,6.2832);c.fill()}

/* ---------------- shared DOM bits ---------------- */
function heroClear(ox,oy){return $$('[data-clear]').map(function(e){var b=e.getBoundingClientRect();return{l:b.left-ox,r:b.right-ox,t:b.top-oy,b:b.bottom-oy}})}
function thumb(){var cv=$('#thumb'),w=cv.clientWidth,h=cv.clientHeight;if(!w)return;var c=size(cv,w,h),g={x0:w*.08,x1:w*.92,base:h*.86,h:h*.62},f=new Field(900);f.dune(g);f.draw(c,{m1:1,m2:1,p:52,hy:0,H:h},.8);
  c.strokeStyle=AZ;c.lineWidth=2.5;c.beginPath();for(var q=0;q<=52;q+=.2)c[q?'lineTo':'moveTo'](lerp(g.x0,g.x1,q/52),g.base-level(q)*g.h-4);c.stroke();c.strokeStyle=INK;c.beginPath();c.moveTo(g.x0,g.base+1);c.lineTo(g.x1,g.base+1);c.stroke()}
$$('.dead-all li[data-dead]').forEach(function(l){l.classList.add('dead')});

/* ---------------- calendar: ask about any Thursday ---------------- */
(function(){
  var cal=$('#cal'),cur=25;
  YEAR.months.forEach(function(m,i){
    var d=document.createElement('div');d.className='mo';d.innerHTML='<h3>'+m.slice(0,3)+'<span>'+m.slice(3)+'</span></h3>';
    WEEKS.forEach(function(w){if(w.m!==i)return;var b=document.createElement('button');b.type='button';b.className=w.s?'dec':w.off?'shut':'';b.dataset.w=w.w;b.innerHTML='<i>'+w.day+'</i>';b.setAttribute('aria-label','Thursday '+w.date+(w.s?', '+w.s:w.off?', office closed':', no decision'));d.appendChild(b)});
    if(i===11){var x=document.createElement('p');x.className='eve';x.innerHTML='<i>31</i>';x.title='New Year\u2019s Eve, the 53rd Thursday. They took it off.';d.appendChild(x)}
    cal.appendChild(d);
  });
  function esc(s){return s.replace(/&/g,'&amp;')}
  function pick(n){
    cur=n;var w=WEEKS[n-1];
    $$('button',cal).forEach(function(b){b.setAttribute('aria-pressed',+b.dataset.w===n)});
    $('#q').innerHTML='<small>You ask</small>'+esc(w.q||(w.s?'What did we decide on '+w.date+'?':'What happened on '+w.date+'?'));
    $('#a').innerHTML=w.s?'<p class="st">'+w.s+'</p><p class="de">'+esc(w.t+' '+w.d)+'</p><p class="mt"><span class="mono">'+w.ref+'</span><span>Thursday '+w.date+' 2026</span></p>'
      :'<p class="st" style="color:var(--ink)">No decision</p><p class="de">'+esc(w.t)+'</p><p class="mt"><span>Thursday '+w.date+' 2026</span></p>';
  }
  cal.addEventListener('click',function(e){var b=e.target.closest('button');if(b)pick(+b.dataset.w)});
  cal.addEventListener('pointerover',function(e){if(e.pointerType!=='mouse')return;var b=e.target.closest('button');if(b&&+b.dataset.w!==cur)pick(+b.dataset.w)});
  cal.addEventListener('keydown',function(e){var k={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(!k)return;e.preventDefault();var n=clamp(cur+k,1,52);pick(n);$('button[data-w="'+n+'"]',cal).focus()});
  pick(25);
})();

/* ================= STILL: every stage laid out on the page ================= */
function still(){
  var narrow=innerWidth<900,hero=$('#hero'),sky=$('.sky'),cv=$('#sky'),film=$('.film').getBoundingClientRect();
  $$('.slot .ring').forEach(function(r){if(!r.innerHTML)r.innerHTML=vivoRing(24,1.25)});
  var W=innerWidth>film.width?film.width:innerWidth,H=hero.offsetHeight;sky.style.height=H+'px';
  var f=new Field(narrow?2200:Math.round(clamp(W*H/310,3200,7200))),c=size(cv,W,H);f.hero(W,H,heroClear(film.left,film.top),narrow?22:60);f.columns({x0:0,x1:W,base:H,h:H});f.draw(c,{m1:0,m2:0,p:0,hy:0,H:H},narrow?1:1.25);
  var s=$('#redspot').getBoundingClientRect();dot(c,s.left+6-film.left,s.top+6-film.top,6.5);
  var pc=$('#plate-cols'),ph=narrow?270:380,pad=narrow?20:Math.min(72,W*.05);pc.style.height=ph+'px';c=size(pc,W,ph);
  var g={x0:pad,x1:W-pad,base:ph-(narrow?50:80),h:narrow?170:235};f.columns(g);f.draw(c,{m1:1,m2:0,p:0,hy:0,H:ph},narrow?1:1.35);months(c,g,narrow);
  var pd=$('#plate-dune'),dh=narrow?330:520;pd.style.height=dh+'px';c=size(pd,W,dh);
  g={x0:pad,x1:W-pad-(narrow?4:26),base:dh-(narrow?84:110),h:narrow?190:330};f.dune(g);f.draw(c,{m1:1,m2:1,p:53.9,hy:0,H:dh},narrow?.85:1.35);
  chart(c,g,52,{narrow:narrow,all:1});months(c,g,narrow);dot(c,lerp(g.x0,g.x1,24.7/52),g.base-level(24.7)*g.h*.6,narrow?4:6);
  c.textBaseline='alphabetic';c.fillStyle=AZ;c.font='500 '+(narrow?14:18)+'px Inter, sans-serif';c.textAlign='right';c.fillText('Strategy in Strapivo, updated every Thursday',g.x1-(narrow?0:22),g.base-g.h-(narrow?22:18));
  c.fillStyle=INK;c.textAlign='left';c.fillText('The January plan, updated once',g.x0,g.base+(narrow?48:62));
}

/* ================= LIVE: the pinned year ================= */
function live(){
  var narrow,W,H,vh,yTop,heroTop,g,gc,f,ctx,cv=$('#sky'),year=$('#year'),film=$('.film'),pin=$('.pin');
  var el={problem:$('#problem'),board:$('#board'),plan:$('#plan'),ago:$('#ago'),num:$('#num'),of:$('#of'),date:$('#date'),fly:$('#fly'),tip:$('#tip'),flyer:$('#flyer'),base:$('#base'),hit:$('#hit'),peek:$('#peek'),five:$('#five'),prev:$('#prev'),next:$('#next')};
  var stops=$$('.stop').map(function(e){return{el:e,p:+e.dataset.w,d:+e.dataset.dwell,date:e.dataset.date,slot:$('.slot',e),turn:+e.dataset.turn||0,ph:$$('.phase',e),parts:$$('[data-at]',e)}});
  el.flyer.innerHTML=vivoRing(24,1.5);

  /* screens of scroll: [from,to,weekFrom,weekTo] */
  var P0=.7,LIFT=.45,segs=[],land=[],s=P0+LIFT,p=0,END;
  stops.forEach(function(k,i){
    var fl=i?Math.max(.22,(k.p-p)*.07):0; if(i){segs.push([s,s+fl,p,k.p]);s+=fl}
    k.a=s;k.b=s+k.d;segs.push([s,k.b,k.p,k.p]);k.e=k.turn?k.a+k.d*k.turn:k.b;(k.turn?[.36,.93]:[.82]).forEach(function(q){land.push(k.a+k.d*q)});s=k.b;p=k.p;
  });
  segs.push([s,s+.2,p,52]);s+=.2;segs.push([s,s+.22,52,52]);END=s+.22;
  function weekAt(s){if(s<P0)return 0;if(s<P0+LIFT)return ease((s-P0)/LIFT)*stops[0].p;for(var i=0;i<segs.length;i++)if(s<=segs[i][1])return lerp(segs[i][2],segs[i][3],clamp((s-segs[i][0])/(segs[i][1]-segs[i][0]),0,1));return 52}
  function scrollFor(w){for(var i=0;i<stops.length;i++)if(Math.abs(stops[i].p-w)<.01)return stops[i].a+stops[i].d*.82;for(i=0;i<segs.length;i++)if(segs[i][3]>=w&&segs[i][3]>segs[i][2])return lerp(segs[i][0],segs[i][1],(w-segs[i][2])/(segs[i][3]-segs[i][2]));return END}
  year.style.height='calc('+((END+1)*100).toFixed(1)+'vh)';

  function layout(){
    W=root.clientWidth;H=cv.clientHeight||innerHeight;vh=innerHeight;narrow=W<900;
    year.style.height=Math.round(END*vh+H)+'px';
    var sy=window.pageYOffset;yTop=year.getBoundingClientRect().top+sy;heroTop=film.getBoundingClientRect().top+sy;
    var pad=narrow?20:clamp(W*.05,20,72);
    g=narrow?{x0:20,x1:W-26,base:H-32,h:clamp(H*.36-137,84,175)}:{x0:pad+146,x1:W-pad-14,base:H-56,h:clamp(Math.min(H*.285,H*.62-285),80,330)};
    gc={x0:pad,x1:W-pad,base:H-(narrow?40:64),h:narrow?H*.27:H*.36};
    f=new Field(narrow?2200:Math.round(clamp(W*H/295,3200,7200)));ctx=size(cv,W,H);
    var hr=$('#hero').getBoundingClientRect();
    f.hero(W,hr.height,heroClear(0,film.getBoundingClientRect().top),narrow?22:60);f.columns(gc);f.dune(g);
    f.red={hx:0,hy:0};var rs=$('#redspot').getBoundingClientRect();f.red.hx=rs.left+6;f.red.hy=rs.top+6-film.getBoundingClientRect().top;
    el.hit.style.height=(narrow?g.h+50:g.h+70)+'px';el.base.style.top=(g.base-22)+'px';
    last=-9;dirty=true;
  }
  var cur=null,last=-9,dirty=true,hover=0,ptr=null,active=-2,shownWeek=-1;

  function paint(S,raw){
    var m1=clamp((raw-heroTop-vh*.03)/(yTop-heroTop-vh*.15),0,1),s=S,m2=clamp((s-P0)/LIFT,0,1),p=weekAt(s),i,k;
    ctx.clearRect(0,0,W,H);
    f.draw(ctx,{m1:m1,m2:m2,p:p,hy:Math.max(0,raw-heroTop),H:H,ptr:ptr},narrow?(m2>0?.85:1):1.3);
    if(m1>.86&&m2<.5){ctx.globalAlpha=ease((m1-.86)/.14)*(1-m2*2);months(ctx,gc,narrow);ctx.globalAlpha=1}
    /* which stop */
    var on=-1;for(i=0;i<stops.length;i++)if(s>=stops[i].a-.06&&s<=stops[i].b+.02)on=i;
    if(m2<1)on=-2; if(m2>=.42&&s<stops[0].a)on=0;
    var tip=null;
    if(m2>.35){ctx.globalAlpha=ease((m2-.35)/.4);tip=chart(ctx,g,p,{narrow:narrow,hover:hover,ring:narrow?17:28});months(ctx,g,narrow,p);ctx.globalAlpha=1}
    /* the one red dot */
    var R=f.red,rx,ry,rr=6.5,ra=1,st=stops[3],cw=(g.x1-g.x0)/52,dx=g.x0+24.7*cw,dy=g.base-level(24.7)*g.h*.6;
    if(m1<1){var e=ease(m1);rx=lerp(R.hx,gc.x0+(gc.x1-gc.x0)*24.5/52,e);ry=lerp(R.hy-Math.max(0,raw-heroTop),gc.base-gc.h*.55,e);rr=lerp(6.5,narrow?4:6,e)}
    else if(m2<1){rx=gc.x0+(gc.x1-gc.x0)*24.5/52;ry=gc.base-gc.h*.55-ease(m2)*H*.8;rr=narrow?4:6}
    else if(s<st.a-.35)ra=0;
    else{var b=$('#bullet').getBoundingClientRect(),pr=pin.getBoundingClientRect(),bx=b.left+b.width/2-pr.left,by=b.top+b.height/2-pr.top,t=ease((s-st.a+.35)/.33),u=ease((s-st.e)/.3);
      rx=lerp(bx,dx,u);ry=lerp(lerp(-20,by,t),dy,u);rr=lerp(narrow?5:6.5,narrow?4:6,u)}
    if(ra)dot(ctx,rx,ry,rr);

    /* DOM */
    el.problem.classList.toggle('off',m2>.3||m1<.72);
    el.board.classList.toggle('off',m2<.42);el.base.classList.toggle('off',m2<.42);el.tip.classList.toggle('off',m2<.95||!!hover);el.flyer.classList.toggle('off',m2<.42);
    el.hit.style.display=m2>=1?'':'none';
    if(on!==active){active=on;stops.forEach(function(k,j){k.el.classList.toggle('off',j!==on)});el.fly.classList.toggle('off',on!==-1)}
    if(on>=0){k=stops[on];var sub=(s-k.a)/k.d;k.parts.forEach(function(x){x.classList.toggle('wait',sub<+x.dataset.at)});if(k.turn){k.ph[0].classList.toggle('off',sub>k.turn);k.ph[1].classList.toggle('off',sub<=k.turn);el.five.classList.toggle('picked',sub>.6)}}
    var wk=clamp(Math.ceil(p-.02),2,52),key=wk;
    if(key!==shownWeek){shownWeek=key;var w=WEEKS[wk-1];
      el.num.textContent=wk;el.of.textContent='Thursday '+wk+' of 52';el.date.textContent=w.date+(narrow?'':' 2026');
      el.ago.textContent=(narrow?'The plan is ':'Last updated ')+(wk<3?'3 days':wk<4?'1 week':(wk-2)+' weeks')+(narrow?' old':' ago');
      el.plan.style.setProperty('--age',((wk-2)/50).toFixed(3));
      $$('li[data-dead]',el.plan).forEach(function(l){l.classList.toggle('dead',+l.dataset.dead<=key)});
      $('.ft',el.fly).textContent=w.t;$('.fs',el.fly).innerHTML=w.s?'<b>'+w.s+'</b><span class="mono">'+w.ref+'</span>':'';el.fly.classList.toggle('quiet',!w.s);
    }
    el.prev.disabled=s<land[0]+.05;
    /* Vivo: rides the line, or holds the Ambition */
    if(tip){
      var d=narrow?36:58,tx=tip.x-d/2,ty=tip.y-d/2,ks=0,sl=null;
      for(i=0;i<stops.length;i++)if(stops[i].slot){k=stops[i];var inn=i?ease((s-k.a+.32)/.3):1,v=inn*(1-ease((s-k.e)/(k.turn?.2:.3)));if(v>ks){ks=v;sl=k.slot}}
      if(sl){var a=sl.getBoundingClientRect(),q=pin.getBoundingClientRect(),off=sl.closest('.off')?14:0;tx=lerp(tx,a.left-q.left,ks);ty=lerp(ty,a.top-q.top+off,ks);d=lerp(d,a.width,ks)}
      el.flyer.style.transform='translate('+tx.toFixed(1)+'px,'+ty.toFixed(1)+'px) scale('+(d/100).toFixed(4)+')';el.flyer.style.setProperty('--sw',clamp(130/d,1.15,narrow?3:2.2).toFixed(2));
      var tw=el.tip.offsetWidth,left=tip.x>g.x0+tw+30,lx=left?tip.x-tw-(narrow?24:38):tip.x+(narrow?24:40);
      el.tip.style.transform='translate('+lx.toFixed(1)+'px,'+(tip.y-(narrow?44:50)+0).toFixed(1)+'px)';el.tip.style.textAlign=left?'right':'left';el.tip.style.opacity=p>44?1-clamp(ks*2,0,1):1;
    }
  }
  function go(s){window.scrollTo({top:yTop+s*vh,behavior:'smooth'})}
  el.next.addEventListener('click',function(){var n=land.filter(function(x){return x>cur+.05})[0];n?go(n):$('#ask').scrollIntoView({behavior:'smooth'})});
  el.prev.addEventListener('click',function(){var n=land.filter(function(x){return x<cur-.08}).pop();go(n||.3)});
  document.addEventListener('keydown',function(e){if(e.target.closest('#cal')||e.altKey||e.metaKey||cur<P0||cur>END)return;if(e.key==='ArrowRight')el.next.click();if(e.key==='ArrowLeft')el.prev.click()});
  $('a[href="#year"]').addEventListener('click',function(e){e.preventDefault();go(.22)});

  /* point at a week to see it, click to go there */
  function weekFrom(e){var r=el.hit.getBoundingClientRect(),x=e.clientX-r.left;return x<g.x0-6||x>g.x1+10?0:clamp(Math.floor((x-g.x0)/((g.x1-g.x0)/52))+1,1,52)}
  function peek(w){
    if(w===hover)return;hover=w;dirty=true;el.peek.classList.toggle('off',!w);if(!w)return;
    var d=WEEKS[w-1],p=weekAt(cur),done=w<=p+.05;
    el.peek.innerHTML='<p class="d">Thursday '+d.date+'</p>'+(done?'<p class="t">'+d.t+'</p>'+(d.s?'<p class="s"><b>'+d.s+'.</b> '+d.d+'</p><span class="mono">'+d.ref+'</span>':''):'<p class="t">Hasn’t happened yet.</p><p class="s">Click to jump ahead.</p>');
    var x=g.x0+(w-.5)*(g.x1-g.x0)/52,pw=el.peek.offsetWidth,ph=el.peek.offsetHeight,top=(done?g.base-level(w)*g.h:g.base-30)-ph-22;
    el.peek.style.transform='translate('+clamp(x-pw/2,12,W-pw-12)+'px,'+Math.max(70,top)+'px)';
  }
  el.hit.addEventListener('pointermove',function(e){if(e.pointerType==='mouse')peek(weekFrom(e))});
  el.hit.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse')peek(0)});
  el.hit.addEventListener('click',function(e){var w=weekFrom(e);if(!w)return;if(e.pointerType==='touch'||narrow){hover===w?peek(0):peek(w);return}peek(0);go(scrollFor(w))});

  /* dots make way for the pointer in the header */
  if(matchMedia('(hover:hover)').matches){
    window.addEventListener('pointermove',function(e){if(window.pageYOffset>vh*.4){ptr=null;return}ptr={x:e.clientX,y:e.clientY-film.getBoundingClientRect().top+Math.min(0,film.getBoundingClientRect().top)-Math.min(0,film.getBoundingClientRect().top)+0,a:1};ptr.y=e.clientY-cv.getBoundingClientRect().top;dirty=true},{passive:true});
    document.addEventListener('pointerleave',function(){ptr=null;dirty=true});
  }
  var lastScroll=-1;
  function frame(){
    var raw=window.pageYOffset,tgt=(raw-yTop)/vh;
    if(raw!==lastScroll&&hover&&lastScroll>=0)peek(0);
    if(cur===null||Math.abs(tgt-cur)>9)cur=tgt;
    cur+=(tgt-cur)*.22;if(Math.abs(tgt-cur)<.0006)cur=tgt;
    if(raw<yTop-2)cur=Math.min(cur,Math.max(tgt,0));
    if(cur!==last||dirty||raw!==lastScroll){if(cur<END+1.2)paint(cur,raw);last=cur;dirty=false;lastScroll=raw}
    requestAnimationFrame(frame);
  }
  layout();
  var rw=innerWidth,rh=innerHeight;
  window.addEventListener('resize',function(){if(innerWidth===rw&&Math.abs(innerHeight-rh)<130&&innerWidth<900)return;rw=innerWidth;rh=innerHeight;layout();thumb()});
  window.addEventListener('load',layout);
  requestAnimationFrame(frame);
}
function start(){thumb();LIVE?live():still()}
(document.fonts&&document.fonts.load?Promise.all([document.fonts.load('500 16px Inter'),document.fonts.load('400 12px "JetBrains Mono"')]).catch(function(){}):Promise.resolve()).then(start);
if(!LIVE){window.addEventListener('load',function(){setTimeout(still,60)});window.addEventListener('resize',still)}
})();
