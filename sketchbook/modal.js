/* The conversation form. Every "Start a conversation" button on the three pages opens this one dialog.
   It has the same fields as the form on strapivo.com and sends them the same way.
   A button picks the plan with data-modal-plan="Core | Pro | Enterprise | 90-day pilot | General conversation". */
(function(){
/* the same analytics set-up as strapivo.com. Nothing is sent until the visitor says yes, or sends the form. */
!function(t,e){var o,n,p,r;e.__SV||(window.posthog && window.posthog.__loaded)||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="Mi Ri init Vi Gi Rr Wi Ji Bi capture calculateEventProperties tn register register_once register_for_session unregister unregister_for_session an getFeatureFlag getFeatureFlagPayload getFeatureFlagResult isFeatureEnabled reloadFeatureFlags updateFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSurveysLoaded onSessionId getSurveys getActiveMatchingSurveys renderSurvey displaySurvey cancelPendingSurvey canRenderSurvey canRenderSurveyAsync un identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset setIdentity clearIdentity get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException addExceptionStep captureLog startExceptionAutocapture stopExceptionAutocapture loadToolbar get_property getSessionProperty nn Xi createPersonProfile setInternalOrTestUser sn Hi cn opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing get_explicit_consent_status is_capturing clear_opt_in_out_capturing Ki debug Lr rn getPageViewId captureTraceFeedback captureTraceMetric Di".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
if(!(window.posthog&&(window.posthog.__loaded||(window.posthog._i&&window.posthog._i.length))))posthog.init('phc_uzH9QSc7oWjHc9Rs9ux4TkkAorTKXWj9iKzQG5vMCVmQ',{api_host:'https://m.strapivo.app',ui_host:'https://eu.posthog.com',defaults:'2026-01-30',person_profiles:'identified_only',opt_in_site_apps:true,opt_out_capturing_by_default:true});

var PLANS=['Core','Pro','Enterprise','90-day pilot','General conversation'],last=null;
var d=document.createElement('dialog');d.className='md';d.id='talk';d.setAttribute('aria-labelledby','md-h');
d.innerHTML='<div class="md-sheet" data-ink="box shade" data-w="2.6">'
 +'<button type="button" class="md-x" aria-label="Close"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 5.4L19 18.8M18.6 5L5.3 19"/></svg></button>'
 +'<div class="md-top"><div class="md-ring" data-vivo="small"></div><div><h3 id="md-h">Start a conversation</h3><p class="md-promise">We will run a simulated demo using public data on your company.</p></div></div>'
 +'<form class="md-form" novalidate>'
 +'<fieldset class="md-plans"><legend>What would you like to talk about?</legend><div class="md-pl">'
 +PLANS.map(function(p,i){return '<label><input type="radio" name="plan" value="'+p+'"'+(i===4?' checked':'')+'><span>'+p+'</span></label>'}).join('')
 +'</div></fieldset>'
 +'<label class="md-f"><span>Your name</span><input type="text" name="name" autocomplete="name" required></label>'
 +'<label class="md-f"><span>Your email</span><input type="email" name="email" autocomplete="email" required></label>'
 +'<label class="md-f"><span>Organization <small>(optional)</small></span><input type="text" name="org" autocomplete="organization"></label>'
 +'<button class="btn" type="submit">Start a conversation</button>'
 +'<p class="md-note">Every application is reviewed personally. We\'ll be in touch. See our <a href="/privacy">Privacy Policy</a>.</p>'
 +'</form>'
 +'<div class="md-done" hidden tabindex="-1" aria-live="polite"><div class="md-stamp"><span>ON OUR AGENDA</span></div><p class="md-thanks"></p><button type="button" class="btn line md-ok">Close</button></div>'
 +'</div>';
document.body.appendChild(d);
var form=d.querySelector('form'),done=d.querySelector('.md-done'),top=d.querySelector('.md-top'),stamp=d.querySelector('.md-stamp'),cta='';

function open(plan,from){
  last=from||null;cta=from?(from.textContent||'').trim():'';
  form.hidden=false;top.hidden=false;done.hidden=true;stamp.classList.remove('hit');
  var want=PLANS.indexOf(plan)<0?'General conversation':plan;
  [].forEach.call(form.plan,function(r){r.checked=r.value===want});
  if(d.showModal){if(!d.open)d.showModal()}else d.setAttribute('open','');
  document.documentElement.classList.add('md-open');
  if(window.Ink)Ink.refresh();
  setTimeout(function(){form.elements.name.focus()},60);
}
function close(){if(d.close)d.close();else{d.removeAttribute('open');shut()}}
function shut(){document.documentElement.classList.remove('md-open');if(last&&last.focus)last.focus()}
d.addEventListener('close',shut);
d.addEventListener('click',function(e){if(e.target===d||e.target.closest('.md-x,.md-ok'))close()});
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-modal-plan]');if(!b)return;e.preventDefault();open(b.getAttribute('data-modal-plan'),b)});

form.addEventListener('submit',function(e){
  e.preventDefault();
  var f=form.elements,name=f.name.value.trim(),email=f.email.value.trim(),org=f.org.value.trim(),plan=form.plan.value;
  if(!name){f.name.focus();return}
  if(!/^\S+@\S+\.\S+$/.test(email)){f.email.focus();return}
  var who={name:name,email:email};if(org)who.organization=org;
  try{
    if(window.__strapivoConsent)window.__strapivoConsent.accept();
    posthog.identify(email,who);
    posthog.updateEarlyAccessFeatureEnrollment('early-access-waitlist',true);
    var ev={name:name,email:email,plan:plan,cta:cta,page:location.pathname};if(org)ev.organization=org;
    posthog.capture('early_access_signup',ev);
  }catch(x){}
  form.hidden=true;top.hidden=true;done.hidden=false;
  done.querySelector('.md-thanks').textContent='Thank you, '+name.split(' ')[0]+'. We will run a simulated demo using public data on your company, and write to you at '+email+'.';
  void stamp.offsetWidth;stamp.classList.add('hit');
  if(window.Ink)Ink.refresh();
  done.focus();form.reset();
});
window.Talk={open:open,close:close};
})();
