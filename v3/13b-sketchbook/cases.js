/* The example that runs through the page. Each case fills every element marked data-case="key",
   every list marked data-case-list="key" and every stance marked data-case-st="key".
   label is how the case is named in a sentence ("... plays out for Telecom").
   moves holds one short example per stance for the back of the five move cards: the signal, then what the team decided.
   To switch on a new industry: add its object here (with label and all five moves) and turn its pill in index.html into a live one (data-pick). */
var CASES={
generic:{
  label:'any company',
  ambition:'By 2030, earn half of our profit from service contracts.',
  model:'Equipment sales and service contracts',
  criteria:'Grow service contracts by 15% a year',
  portfolio:'Equipment, spare parts and service',
  alerts:'Rival offers, material costs, EU rules',
  in1:'Rival offers free remote monitoring with every contract',
  in1n:'touches: 15% more service contracts',
  in2:'New EU rule: old equipment must be replaced sooner',
  in2n:'touches: equipment and service',
  in3:'Football club finds a new sponsor',
  in3n:'nothing to do with your strategy',
  carry:['Margin check on service contracts','Material costs up 9%'],
  fresh:["Rival's free remote monitoring",'New EU replacement rule'],
  help:['Distributor onboarding stalled'],
  flag:'flagged by Operations on Tuesday',
  q1:'Rival offers free remote monitoring with every contract',
  st1:'Adapt',d1:'Include remote monitoring in every new service contract from Q3.',
  q2:'New EU rule: old equipment must be replaced sooner',
  st2:'Take advantage',d2:'Offer a service contract with every replacement this year.',
  q3:'Material costs are up 9%. Do we raise our prices?',
  st3:'Not yet',d3:'Wait for the next supplier quotes. We look again on 6 May.',
  moves:{
    'Hold':{signal:'A rival drops its call-out fee.',move:'Keep ours. Clients stay because we are on site within a day.'},
    'Adapt':{signal:'A rival offers free remote monitoring.',move:'Include remote monitoring in every new service contract from Q3.'},
    'Pivot':{signal:'Clients ask to pay for uptime, not for repairs.',move:'Stop selling repair visits. Sell guaranteed uptime for a monthly fee.'},
    'Take advantage':{signal:'New EU rule: old equipment must be replaced sooner.',move:'Offer a service contract with every replacement this year.'},
    'Not yet':{signal:'Material costs are up 9%.',move:'Wait for the next supplier quotes. We look again on 6 May.'}},
  record:'Adapt. Include remote monitoring in every new service contract.',
  why:"A rival started giving it away. Without it we'd lose renewals, and we need renewals to reach our Ambition.",
  source:"The rival's own announcement, 5 April 2027",
  who:'Owner (CEO) and Members (Finance, Service)',
  m1:'Finance',m2:'Service',
  contrib:'Operations sends the distributor update',
  shout:'"Onboarding stalled!"',
  mcline:"Good morning. A rival's new offer puts your service contract target at risk.",
  mc1:'Rival offers free remote monitoring',mc2:'Service pilot budget · €12,000',mc3:'Should the pilot include dealers?',mc4:'Operations added two supplier quotes',
  k1:'Service contracts +15%',k2:'Renewal rate 90%',k3:'Parts margin 25%',
  r1:'Look again at the dealer trial in May',r2:'Keep parts prices flat',
  mq:'Should I include remote monitoring in this new Q3 service contract?',
  ma:'Yes. Include it in every new service contract from Q3.'
},
telecom:{
  label:'Telecom',
  ambition:"By 2030, become the region's most trusted enterprise connectivity partner, generating 40% of revenue from B2B fiber, private 5G, and managed services.",
  model:'Postpaid 5G mobile and B2B enterprise connectivity',
  criteria:'Protect enterprise margin, hold churn below 1.2%',
  portfolio:'Consumer 5G, B2B Fiber, Private 5G & IoT',
  alerts:'Rival pricing, spectrum auctions, telecom regulation',
  in1:'Rival cuts mid-market B2B fiber bundles by 18%',
  in1n:'touches: enterprise margin',
  in2:'Regulator pulls private-5G spectrum auction forward by four months',
  in2n:'touches: Private 5G & IoT',
  in3:'Global smartphone shipment forecast trimmed 2%',
  in3n:'nothing to do with your strategy',
  carry:['Review Q2 enterprise renewal tiers'],
  fresh:['Rival 18% B2B fiber cut','Earlier private-5G auction'],
  help:['B2B fiber installs stalled on municipal permits'],
  flag:'flagged by Network Ops on Tuesday',
  q1:'Rival cuts mid-market B2B fiber bundles by 18%',
  st1:'Adapt',d1:'Bundle managed security into mid-market renewals instead of matching the 18% cut.',
  q2:'Regulator pulls private-5G spectrum auction forward by four months',
  st2:'Take advantage',d2:'Prepare a bid for the industrial private-5G spectrum block.',
  q3:"Does the rival's price cut change our consumer 5G prices?",
  st3:'Hold',d3:'Keep consumer 5G pricing unchanged.',
  moves:{
    'Hold':{signal:'A rival cuts prices. Should consumer 5G follow?',move:'Keep consumer 5G pricing unchanged.'},
    'Adapt':{signal:'A rival cuts mid-market B2B fiber bundles by 18%.',move:'Bundle managed security into renewals instead of matching the cut.'},
    'Pivot':{signal:'Enterprises want one bill for connectivity and security.',move:'Stop selling fiber on its own. Sell it as one managed service.'},
    'Take advantage':{signal:'The private-5G spectrum auction moves four months earlier.',move:'Prepare a bid for the industrial private-5G block.'},
    'Not yet':{signal:'Satellite broadband enters the rural market.',move:'Too early to call. We look again on 6 May.'}},
  record:'Adapt. Bundle managed security into mid-market B2B renewals instead of cutting fiber price.',
  why:'A rival cut its bundles by 18%. Matching the cut would hurt our enterprise margin.',
  source:"The rival's published prices, 5 April 2027",
  who:'Owner (CEO) and Members (Commercial, Finance)',
  m1:'Commercial',m2:'Finance',
  contrib:'Network Ops sends the permit update',
  shout:'"Permits stalled!"',
  mcline:"Good morning. A rival's price cut puts your enterprise margin at risk.",
  mc1:'Rival cuts B2B fiber bundles by 18%',mc2:'Managed security bundle budget · €40,000',mc3:'Should the bundle cover small business too?',mc4:'Network Ops added the permit timeline',
  k1:'Enterprise margin held',k2:'Churn below 1.2%',k3:'B2B share of revenue 40%',
  r1:'Look again at the roaming offer in May',r2:'Keep enterprise service terms',
  mq:"Should I match the rival's 18% cut in this mid-market renewal quote?",
  ma:'No. Bundle managed security into the renewal instead of matching the cut.'
}};
var CASE=(function(){
'use strict';
var $$=function(s){return Array.prototype.slice.call(document.querySelectorAll(s))},root=document.documentElement,now='generic',tm=0,after=[];
function known(h){h=(h||'').replace('#','');return h!=='generic'&&CASES.hasOwnProperty(h)?h:''}
/* keep words like mid-market and private-5G, and dates like 5 April, on one line */
function keep(t){return t.replace(/(\w)-(\w)/g,'$1\u2060-\u2060$2').replace(/(\d) (April|May)/g,'$1\u00a0$2')}
function fill(k){
  var c=CASES[k];now=k;root.dataset.caseNow=k;
  $$('[data-case]').forEach(function(e){e.textContent=keep(c[e.dataset.case])});
  $$('[data-case-st]').forEach(function(e){var s=c[e.dataset.caseSt];e.textContent=s;e.dataset.st=s});
  $$('[data-case-list]').forEach(function(u){u.textContent='';c[u.dataset.caseList].forEach(function(t){var l=document.createElement('li');l.textContent=keep(t);u.appendChild(l)})});
  $$('[data-pick]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.pick===k)});
  after.forEach(function(f){f(k,c)});
}
function pick(k,quiet){
  if(k===now)return;clearTimeout(tm);
  var say=document.getElementById('said');if(say)say.textContent=k==='generic'?'The page now shows the example for any company.':'The page now shows the '+CASES[k].label+' example.';
  if(quiet||(window.Ink&&Ink.still)){fill(k);return}
  root.classList.add('swap');tm=setTimeout(function(){fill(k);requestAnimationFrame(function(){root.classList.remove('swap')})},170);
}
$$('[data-pick]').forEach(function(b){b.addEventListener('click',function(){
  var k=b.dataset.pick;pick(k);
  history.replaceState(null,'',location.pathname+location.search+(k==='generic'?'':'#'+k));
})});
addEventListener('hashchange',function(){var h=known(location.hash);if(h)pick(h);else if(!location.hash)pick('generic')});
root.dataset.caseNow='generic';
if(known(location.hash))fill(known(location.hash));
return{now:function(){return now},data:function(){return CASES[now]},keep:keep,onfill:function(f){after.push(f)}};
})();
