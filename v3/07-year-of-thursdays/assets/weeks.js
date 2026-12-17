/* One made-up year at Fennowick Pumps. Week 1 is Thursday 1 January 2026, week 52 is 24 December.
   t = what came up, s = stance, d = what they decided, off = office closed */
(function(){
var H='Hold',A='Adapt',P='Pivot',T='Take advantage',N='Not yet';
var W=[
{t:'New Year’s Day. Nobody is in.',off:1},
{t:'The team agrees on its Ambition and three success criteria.',k:'The start of the year'},
{t:'Danish utilities now buy pumps and service in one tender.',s:T,d:'Bid with one joint offer. It’s exactly where we want to go.'},
{t:'Quiet week. Nothing to decide.'},
{t:'A food group asks us to service pumps we didn’t make.',s:N,d:'Our engineers aren’t trained for it. Ask again in May.'},
{t:'A rival cuts its pump prices in Sweden.',s:H,d:'We keep our prices. Swedish buyers ask about downtime first.'},
{t:'Three things in the inbox. One of them is for next week.',k:'The inbox'},
{t:'A Swedish water utility opens a tender.',s:T,d:'Bid. A win counts towards two utilities outside Denmark.'},
{t:'Quiet week. Nothing to decide.'},
{t:'Food plants complain about slow repairs, ours included.',s:A,d:'Give every customer a repair date in writing.'},
{t:'Steel prices are still up.',s:H,d:'We keep the 32% margin goal. Our steel price is fixed until autumn anyway.'},
{t:'Food plants want fewer stops for maintenance.',s:A,d:'Move planned service visits to weekends.'},
{t:'Quiet week. Nothing to decide.'},
{t:'Easter break. Vivo kept reading.',off:1},
{t:'A Dutch rival stops making small pumps.',s:T,d:'Offer its customers a swap, with a service contract.'},
{t:'Our dealers ask for a bigger cut.',s:H,d:'Keep the rate. We need that money for service.'},
{t:'Quiet week. Nothing to decide.'},
{t:'Service engineers are getting hard to hire.',s:A,d:'Train two of our own pump fitters.'},
{t:'It’s May, and the food group question is back.',s:A,d:'Say yes, for two brands. The training is done.'},
{t:'Public holiday. Vivo kept reading.',off:1},
{t:'Quiet week. Nothing to decide.'},
{t:'A large customer wants a discount on service.',s:H,d:'No discount. Service is where we want to earn.'},
{t:'Norway tightens energy rules for pumping stations.',s:A,d:'Open every Norwegian offer with the running costs.'},
{t:'Quiet week. Nothing to decide.'},
{t:'A rival gives remote monitoring away with every contract.',s:A,d:'We keep the 15% goal. From September, monitoring is in every new service contract.',q:'Why is monitoring free in our contracts?'},
{t:'Quiet week. Nothing to decide.'},
{t:'The trade press writes about the rival and its free offer.',s:H,d:'We already answered this in SDS-2026-014. No change.'},
{t:'Customers ask who can see their monitoring data.',s:A,d:'Put a one-page answer in every contract.'},
{t:'Summer break. Vivo kept reading.',off:1},
{t:'Summer break. Vivo kept reading.',off:1},
{t:'Summer break. Vivo kept reading.',off:1},
{t:'Back from summer. The signals were waiting in the inbox.'},
{t:'Our monitoring supplier raises its price.',s:A,d:'Sign a second supplier before the September launch.'},
{t:'New EU water rules push utilities to replace old pumps.',s:T,d:'We swap their old pumps, and a five-year service contract comes with it.',q:'Why do we push pump swaps so hard?'},
{t:'Quiet week. Nothing to decide.'},
{t:'The first contracts with monitoring go out.',s:H,d:'Leave the offer alone. Too early to judge it.'},
{t:'The Swedish utility puts us on its shortlist.',s:A,d:'Send a service lead along with the sales team.'},
{t:'Dealers start selling a rival’s service contracts.',s:P,d:'Stop selling spare parts through dealers. Sell them with our own service.',q:'Why did we stop selling parts through dealers?'},
{t:'Quiet week. Nothing to decide.'},
{t:'Two dealers ask to become service partners.',s:T,d:'Say yes. Train them and sign them.'},
{t:'Quiet week. Nothing to decide.'},
{t:'Should we open in Poland, as planned?',s:N,d:'First we win two utilities outside Denmark. Then we talk about Poland, in March.',q:'Why aren’t we in Poland yet?'},
{t:'Our fixed steel price runs out.',s:A,d:'New pumps cost a bit more. Service prices stay the same.',q:'Why did pump prices go up, but not service?'},
{t:'Quiet week. Nothing to decide.'},
{t:'Existing customers want free monitoring too.',s:A,d:'Yes, when they renew their contract.'},
{t:'We win the Swedish utility. One in Norway calls.',s:T,d:'Use Sweden as the reference and bid in Norway.'},
{t:'Quiet week. Nothing to decide.'},
{t:'Food plants want one invoice for everything.',s:A,d:'Pumps, parts and service on one invoice from January.'},
{t:'Quiet week. Nothing to decide.'},
{t:'Someone asks when the yearly strategy review is.',s:H,d:'No need. We’ve been looking at it every Thursday.'},
{t:'A new sales director asks why monitoring is free.',k:'The answer was on record'},
{t:'Christmas Eve. The strategy is up to date, so they go home.',off:1}
];
var M=['January','February','March','April','May','June','July','August','September','October','November','December'],n=0;
W.forEach(function(w,i){
  var d=new Date(Date.UTC(2026,0,1+7*i));
  w.w=i+1; w.day=d.getUTCDate(); w.m=d.getUTCMonth(); w.month=M[w.m]; w.date=w.day+' '+w.month;
  if(w.s){n++; w.ref='SDS-2026-'+('00'+n).slice(-3);}
});
window.YEAR={weeks:W,months:M};
})();
