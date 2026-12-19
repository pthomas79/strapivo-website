/* The conversation form. Every "Start a conversation" button on the three pages opens this one dialog.
   It posts name, email, org, plan, cta, page, and a hidden honeypot field to /api/lead.
   A button picks the plan with data-modal-plan="Core | Pro | Enterprise | 90-day pilot | General conversation". */
(function(){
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
 +'<label class="md-hp" aria-hidden="true"><span>Website</span><input type="text" name="website" tabindex="-1" autocomplete="off"></label>'
 +'<button class="btn" type="submit">Start a conversation</button>'
 +'<p class="md-err" hidden role="alert"></p>'
 +'<p class="md-note">Every application is reviewed personally. We\'ll be in touch. See our <a href="/privacy">Privacy Policy</a>.</p>'
 +'</form>'
 +'<div class="md-done" hidden tabindex="-1" aria-live="polite"><div class="md-stamp"><span>ON OUR AGENDA</span></div><p class="md-thanks"></p><button type="button" class="btn line md-ok">Close</button></div>'
 +'</div>';
document.body.appendChild(d);
var form=d.querySelector('form'),done=d.querySelector('.md-done'),top=d.querySelector('.md-top'),stamp=d.querySelector('.md-stamp'),err=d.querySelector('.md-err'),submit=form.querySelector('button[type=submit]'),cta='',sending=false;

function open(plan,from){
  last=from||null;cta=from?(from.textContent||'').trim():'';
  form.hidden=false;top.hidden=false;done.hidden=true;stamp.classList.remove('hit');
  err.hidden=true;err.textContent='';sending=false;submit.disabled=false;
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

function showError(message){
  err.textContent=message;err.hidden=false;
  sending=false;submit.disabled=false;
  if(window.Ink)Ink.refresh();
}
function showThanks(name,email){
  form.hidden=true;top.hidden=true;done.hidden=false;
  done.querySelector('.md-thanks').textContent='Thank you, '+name.split(' ')[0]+'. We will run a simulated demo using public data on your company, and write to you at '+email+'.';
  void stamp.offsetWidth;stamp.classList.add('hit');
  if(window.Ink)Ink.refresh();
  done.focus();form.reset();
}

form.addEventListener('submit',function(e){
  e.preventDefault();
  if(sending)return;
  var f=form.elements,name=f.name.value.trim(),email=f.email.value.trim(),org=f.org.value.trim(),plan=form.plan.value;
  if(!name){f.name.focus();return}
  if(!/^\S+@\S+\.\S+$/.test(email)){f.email.focus();return}
  sending=true;submit.disabled=true;err.hidden=true;err.textContent='';
  var payload={name:name,email:email,org:org,plan:plan,cta:cta,page:location.pathname,website:f.website?f.website.value:''};
  fetch('/api/lead',{
    method:'POST',
    headers:{'Content-Type':'application/json','Accept':'application/json'},
    body:JSON.stringify(payload)
  }).then(function(res){
    if(res.ok){showThanks(name,email);return}
    return res.json().catch(function(){return null}).then(function(data){
      var message=(data&&data.error)?data.error:'Something went wrong. Please try again.';
      showError(message);
    });
  }).catch(function(){
    showError('Something went wrong. Please try again.');
  });
});
window.Talk={open:open,close:close};
})();
