/* Shared behaviour for all three pages. Everything here is optional: the pages read fine without it. */
(function(){
  var root = document.documentElement;
  var still = root.classList.contains('still');
  var $ = function(s, c){ return (c || document).querySelector(s); };
  var $$ = function(s, c){ return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* header turns solid once you leave the top */
  var head = $('#head');
  var darks = $$('[data-dark]');
  function onScroll(){
    if (!head) return;
    head.classList.toggle('solid', window.scrollY > 40);
    var y = 34, over = false;
    for (var i = 0; i < darks.length; i++){ var r = darks[i].getBoundingClientRect(); if (r.top <= y && r.bottom > y){ over = true; break; } }
    head.classList.toggle('dark', over);
  }
  window.addEventListener('scroll', onScroll, {passive:true}); onScroll();

  /* toast */
  var toast = $('#toast'), tt;
  function say(msg){ if (!toast) return; toast.textContent = msg; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(function(){ toast.classList.remove('on'); }, 2600); }
  $$('[data-toast]').forEach(function(el){ el.addEventListener('click', function(e){ e.preventDefault(); say(el.getAttribute('data-toast')); }); });

  /* the animated Vivo logo: 24 wobbly loops of the Strapivo ring, each slowly turning */
  var PHASES = [-0.53,-0.89,-1.28,-1.73,-2.61,-3.15,-3.62,-4.18,-5.15,-5.69,-6.1,-6.46,-6.91,-7.88,-8.13,-8.93,-9.29,-10.07,-10.92,-10.92,-11.68,-12.17,-12.95,-13.59];
  var PATH = "M89.97 50.89C90.30 53.81 90.18 56.98 89.60 59.89C89.02 62.80 87.91 65.77 86.48 68.37C85.05 70.98 83.10 73.41 81.03 75.50C78.97 77.58 76.53 79.36 74.09 80.88C71.66 82.40 69.05 83.65 66.43 84.63C63.81 85.62 61.08 86.33 58.38 86.81C55.67 87.28 52.91 87.48 50.18 87.47C47.45 87.47 44.65 87.36 41.99 86.79C39.32 86.22 36.62 85.30 34.20 84.07C31.78 82.83 29.45 81.20 27.46 79.39C25.46 77.57 23.76 75.37 22.23 73.18C20.70 70.99 19.440 68.64 18.29 66.25C17.14 63.86 16.12 61.41 15.32 58.85C14.51 56.29 13.84 53.630 13.47 50.89C13.10 48.15 12.89 45.28 13.07 42.42C13.26 39.56 13.68 36.56 14.55 33.74C15.42 30.91 16.64 27.97 18.30 25.47C19.96 22.97 22.15 20.57 24.53 18.73C26.92 16.89 29.78 15.38 32.61 14.41C35.44 13.44 38.58 12.97 41.51 12.91C44.44 12.85 47.45 13.34 50.18 14.05C52.91 14.76 55.47 16.02 57.88 17.16C60.28 18.31 62.43 19.65 64.61 20.93C66.79 22.21 68.85 23.44 70.96 24.84C73.07 26.23 75.24 27.59 77.26 29.30C79.28 31.00 81.34 32.88 83.06 35.06C84.78 37.23 86.45 39.71 87.60 42.35C88.75 44.99 89.63 47.97 89.97 50.89Z";
  var gid = 0;
  window.buildVivo = function(host, weight){
    weight = weight || 2.4;
    var id = 'vg' + (gid++);
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '-4 -4 108 108'); svg.setAttribute('class', 'vivo'); svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = '<defs><linearGradient id="' + id + '" x1="15" y1="13" x2="86" y2="87" gradientUnits="userSpaceOnUse">' +
      '<stop offset="0" stop-color="#A9D6FF"/><stop offset=".3" stop-color="#3FA0FA"/><stop offset=".72" stop-color="#0082E6"/><stop offset="1" stop-color="#004288"/></linearGradient></defs>';
    for (var i = 0; i < 24; i++){
      var p = i / 23;
      var sw = 0.9 * (1.42 - 1.04 * p) * (100 / 256) * weight;
      var op = Math.min(1, 0.38 * (0.78 - 0.3 * p) * 1.7);
      var turn = i * 15 + (((i * 7) % 13) - 6) * 0.55;
      var sc = 1 + (((i * 11) % 9) - 4) * 0.0035;
      var path = document.createElementNS(ns, 'path');
      path.setAttribute('d', PATH);
      path.setAttribute('stroke', i % 4 === 2 ? '#006FD1' : 'url(#' + id + ')');
      path.setAttribute('stroke-width', sw.toFixed(3));
      path.setAttribute('stroke-opacity', op.toFixed(3));
      path.setAttribute('style', '--ph:' + (PHASES[i] * 1.6).toFixed(2) + 's;--turn:' + (turn * 6).toFixed(1) + 'deg;--sc:' + sc.toFixed(4) + ';--dur:' + (18 + (i % 5) * 3) + 's' + (i % 2 ? ';animation-direction:reverse' : ''));
      svg.appendChild(path);
    }
    host.appendChild(svg);
    return svg;
  };
  $$('[data-vivo]').forEach(function(h){ window.buildVivo(h, parseFloat(h.getAttribute('data-vivo')) || 2.4); });

  /* explainer thumbnail: a tiny dot field */
  var thumb = $('#thumbdots');
  if (thumb){
    var seed = 7, rnd = function(){ seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    var s = '';
    for (var i = 0; i < 260; i++){
      var x = rnd() * 132, y = rnd() * 80;
      s += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="1.3" height="1.3" fill="#DDE5EC" fill-opacity="' + (0.15 + rnd() * 0.45).toFixed(2) + '"/>';
    }
    s += '<circle cx="96" cy="26" r="2.4" fill="#FF5B3F"/>';
    thumb.innerHTML = s;
  }

  /* logo marquee: duplicate the row so it loops seamlessly */
  var logos = $('#logos');
  if (logos && !still){
    $$('img', logos).forEach(function(img){ var c = img.cloneNode(true); c.alt = ''; c.className = 'dup'; c.setAttribute('aria-hidden', 'true'); logos.appendChild(c); });
  }

  /* reveal on scroll */
  var rv = $$('.rv, .stamps');
  if (!still && 'IntersectionObserver' in window){
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); if (e.target.id === 'ask') runAsk(); if (e.target.hasAttribute('data-count')) count(e.target); } }); }, {rootMargin:'0px 0px -12% 0px', threshold:0.08});
    rv.forEach(function(el){ io.observe(el); });
    $$('[data-count]').forEach(function(el){ if (!el.classList.contains('rv')) io.observe(el); });
  } else {
    rv.forEach(function(el){ el.classList.add('in'); });
  }

  /* Ask Vivo: type the answer when it comes into view, or on click */
  var ask = $('#ask'), typed = $('#typed'), asked = false;
  function runAsk(){
    if (!ask || asked) return; asked = true;
    if (still){ ask.classList.add('done'); return; }
    var full = typed.getAttribute('data-text'), n = 0;
    typed.textContent = '';
    ask.classList.remove('done'); ask.classList.add('go');
    (function tick(){ n += 2; typed.textContent = full.slice(0, n); if (n < full.length) setTimeout(tick, 22); else ask.classList.add('done'); })();
  }
  if (ask){
    if (still) ask.classList.add('done');
    var b = $('#askbtn'); if (b) b.addEventListener('click', function(){ asked = false; runAsk(); });
  }

  /* number count-up (pricing) */
  function count(el){
    if (still) return;
    var to = parseInt(el.getAttribute('data-count'), 10), t0 = null, dur = 1100;
    function f(t){ if (!t0) t0 = t; var k = Math.min(1, (t - t0) / dur); k = 1 - Math.pow(1 - k, 3);
      el.textContent = '€' + Math.round(to * k / 1000 * 1000).toLocaleString('en-GB'); if (k < 1) requestAnimationFrame(f); else el.textContent = '€' + to.toLocaleString('en-GB'); }
    requestAnimationFrame(f);
  }

  /* enterprise calculator (pricing) */
  var calc = $('#calc');
  if (calc){
    var n = 1, out = $('#calcOut'), num = $('#calcN'), lbl = $('#calcL');
    function upd(){
      num.textContent = n; lbl.textContent = n === 1 ? 'business' : 'businesses';
      out.textContent = '€' + (75000 + 40000 * (n - 1)).toLocaleString('en-GB');
      $$('.calc-rings i', calc).forEach(function(r, i){ r.classList.toggle('on', i < n); });
    }
    $('#calcMinus').addEventListener('click', function(){ n = Math.max(1, n - 1); upd(); });
    $('#calcPlus').addEventListener('click', function(){ n = Math.min(8, n + 1); upd(); });
    upd();
  }
})();
