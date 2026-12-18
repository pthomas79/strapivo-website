/* One small drawing per plan. Used on the home page and on the pricing page. */
Ink.plan=function(host,kind){
var AZ='#006FD1',PALE='#DCEBFA',INK='#0A0A0A';
function f1(n){return (+n).toFixed(1)}
function P(cx,cy,a,r,ry){var t=a*Math.PI/180;return [cx+Math.cos(t)*r,cy+Math.sin(t)*(ry==null?r:ry)]}
function arc(cx,cy,r,a0,a1,ry){var d='',n=28;for(var i=0;i<=n;i++){var p=P(cx,cy,a0+(a1-a0)*i/n,r,ry);d+=(i?'L':'M')+f1(p[0])+' '+f1(p[1])}return d}
Ink.stage(host,function(h){
  var s=Ink.fresh(h,200,160),sc=new Ink.Scene(s,{speed:1200}),i;
  function disc(x,y,r){return 'M'+(x-r)+' '+y+'a'+r+' '+r+' 0 1 0 '+(2*r)+' 0a'+r+' '+r+' 0 1 0 '+(-2*r)+' 0Z'}
  function dot(x,y,r,c){sc.fill(disc(x,y,r),c||INK)}
  function ring(x,y,r,w){sc.fill(disc(x,y,r),'#fff');sc.loop(x,y,r,r*.96,{w:w||2.8,c:AZ,lap:.3})}
  function man(x,y,k,c){sc.loop(x,y,10*k,11*k,{w:2.3,c:c});sc.ink('M'+(x-19*k)+' '+(y+50*k)+'C'+(x-20*k)+' '+(y+10*k)+' '+(x+20*k)+' '+(y+10*k)+' '+(x+19*k)+' '+(y+50*k),{w:2.5,c:c})}
  if(kind==='core'){
    /* the business on one page */
    sc.fill('M14 24L186 20L188 140L12 142Z').box(14,22,172,120,{w:2.6});
    sc.ink('M48 23L48 106M82 22L82 106M118 22L118 106M152 22L152 106M14 106L187 105M100 106L100 142M48 64L82 64M118 64L152 63',{w:1.9});
    sc.fill('M87 38L113 37L114 62L88 63Z',PALE).ink('M87 38L113 37L114 62L88 63Z',{w:1.8,c:AZ});
    sc.ink('M21 38l18 0M21 47l13 0M55 38l18 0M55 78l19 0M55 87l12 0M124 38l19 0M124 78l17 0M159 38l18 0M159 47l12 0M159 56l17 0M24 122l44 0M110 122l50 0M110 131l30 0',{w:1.6,lap:.2,o:.8});
  }else if(kind==='pro'){
    /* the radar: Vivo in the middle, one signal caught in the sweep */
    var cx=100,cy=84;
    sc.loop(cx,cy,70,66,{w:2.5});
    sc.loop(cx,cy,47,44,{w:1.7,o:.7});
    sc.loop(cx,cy,25,23,{w:1.7,o:.7});
    sc.ink('M100 12L100 20M100 148L100 156M24 84L32 84M168 84L176 84',{w:2,o:.8});
    var e1=P(cx,cy,-62,68,64);
    sc.fill('M'+cx+' '+cy+'L'+f1(e1[0])+' '+f1(e1[1])+arc(cx,cy,68,-62,-18,64).replace(/^M/,'L')+'Z',PALE,{o:.95});
    sc.ink('M'+cx+' '+cy+'L'+f1(e1[0])+' '+f1(e1[1]),{w:3,c:AZ});
    dot(134,56,4.4,AZ);
    dot(70,52,3.6);dot(126,112,3.6);dot(58,104,3.2);
    ring(cx,cy,10,3);sc.loop(cx,cy,6.2,6,{w:1.6,c:AZ,o:.55,lap:.3});
  }else if(kind==='guided'){
    /* one of us at your flipchart */
    sc.fill('M92 16L180 13L183 104L90 106Z').box(92,15,89,90,{w:2.6});
    sc.ink('M108 108L96 148M166 106L178 147M137 108L138 140',{w:2.3});
    sc.ink('M104 34l46 -1M104 46l30 0',{w:2}).arrow('M106 88C122 82 130 66 140 70C150 74 156 62 168 50',{w:2.8,h:10,c:AZ});
    man(44,58,1.15);sc.ink('M62 88C72 84 84 74 100 78',{w:2.5});sc.ink('M26 112L24 148M62 112L64 148',{w:2.4});
  }else{
    /* several businesses, one skyline */
    var b=[[14,70,48],[70,22,56],[134,52,50]];
    b.forEach(function(q,n){var X=q[0],Y=q[1],w=q[2],r,c;sc.fill('M'+X+' '+Y+'H'+(X+w)+'V142H'+X+'Z',n===1?PALE:'#fff').box(X,Y,w,90-(Y-52),{w:2.5,k:3,c:n===1?AZ:'#0A0A0A'});
      for(r=Y+14;r<118;r+=17)for(c=0;c<3;c++)sc.ink('M'+(X+9+c*(w-18)/2.6)+' '+r+'l7 -.5l.3 8l-7 .4z',{w:1.4,lap:.08,dur:.05,step:3,wob:.2,c:n===1?AZ:'#0A0A0A'})});
    sc.ink('M4 143C60 141 140 144 196 142',{w:2.8});sc.hatch([[10,146],[194,146],[186,155],[20,155]],{g:7,w:1.2,lap:.05,o:.7});
  }
  return sc;
});
};
