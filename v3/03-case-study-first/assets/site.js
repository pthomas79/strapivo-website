/* Strapivo v3 · 03 case study first · shared behaviour */
(function(){
  'use strict';
  var root = document.documentElement;
  var STATIC = root.classList.contains('static');

  /* Vivo: the animated Strapivo logo, drawn from the product's own geometry */
  var PATH = 'M89.97 50.89C90.30 53.81 90.18 56.98 89.60 59.89C89.02 62.80 87.91 65.77 86.48 68.37C85.05 70.98 83.10 73.41 81.03 75.50C78.97 77.58 76.53 79.36 74.09 80.88C71.66 82.40 69.05 83.65 66.43 84.63C63.81 85.62 61.08 86.33 58.38 86.81C55.67 87.28 52.91 87.48 50.18 87.47C47.45 87.47 44.65 87.36 41.99 86.79C39.32 86.22 36.62 85.30 34.20 84.07C31.78 82.83 29.45 81.20 27.46 79.39C25.46 77.57 23.76 75.37 22.23 73.18C20.70 70.99 19.44 68.64 18.29 66.25C17.14 63.86 16.12 61.41 15.32 58.85C14.51 56.29 13.84 53.63 13.47 50.89C13.10 48.15 12.89 45.28 13.07 42.42C13.26 39.56 13.68 36.56 14.55 33.74C15.42 30.91 16.64 27.97 18.30 25.47C19.96 22.97 22.15 20.57 24.53 18.73C26.92 16.89 29.78 15.38 32.61 14.41C35.44 13.44 38.58 12.97 41.51 12.91C44.44 12.85 47.45 13.34 50.18 14.05C52.91 14.76 55.47 16.02 57.88 17.16C60.28 18.31 62.43 19.65 64.61 20.93C66.79 22.21 68.85 23.44 70.96 24.84C73.07 26.23 75.24 27.59 77.26 29.30C79.28 31.00 81.34 32.88 83.06 35.06C84.78 37.23 86.45 39.71 87.60 42.35C88.75 44.99 89.63 47.97 89.97 50.89Z';
  var PH = [-0.53,-0.89,-1.28,-1.73,-2.61,-3.15,-3.62,-4.18,-5.15,-5.69,-6.1,-6.46,-6.91,-7.88,-8.13,-8.93,-9.29,-10.07,-10.92,-10.92,-11.68,-12.17,-12.95,-13.59];
  var uid = 0;
  function vivo(el){
    var size = el.getBoundingClientRect().width || 48;
    var small = size <= 48, n = small ? 6 : 24, ws = small ? 1.8 : 1;
    var boost = parseFloat(el.getAttribute('data-weight') || '1');
    var id = 'vg' + (uid++);
    var s = '<svg viewBox="0 0 100 100" fill="none" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="15" y1="13" x2="86" y2="87" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#A9D6FF"/><stop offset=".3" stop-color="#3FA0FA"/><stop offset=".72" stop-color="#0082E6"/><stop offset="1" stop-color="#004288"/></linearGradient></defs>';
    for (var i = 0; i < n; i++){
      var p = i / (n - 1);
      var sw = 0.9 * (1.42 - 1.04 * p) * ws * (100 / 256) * boost * (small ? 1 : Math.max(1, 220 / size));
      var px = (small ? 1.25 : 1.05) * (1.25 - 0.6 * p) * boost; /* keep each line visible at any size */
      sw = Math.max(sw, px * 100 / size);
      var op = Math.min(1, (small ? 0.62 : 0.38) * (0.82 - 0.3 * p) * (small ? 1.6 : 1.55) * (size < 90 ? 1.25 : 1));
      var turn = (((i * 7) % 13) - 6) * 0.55;
      var sc = 1 + (((i * 11) % 9) - 4) * 0.0035;
      var stroke = i % 4 === 2 ? '#3FA0FA' : 'url(#' + id + ')';
      s += '<path class="lf" d="' + PATH + '" stroke="' + stroke + '" stroke-width="' + sw.toFixed(3) + '" opacity="' + op.toFixed(3) + '" style="--ph:' + PH[small ? i * 4 : i] + 's;--turn:' + turn.toFixed(2) + 'deg;--sc:' + sc.toFixed(4) + '"/>';
    }
    s += '</svg>';
    el.innerHTML = s;
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-vivo]'), vivo);

  /* reveal on scroll */
  var rv = document.querySelectorAll('.rv, [data-play]');
  if (STATIC || !('IntersectionObserver' in window)){
    Array.prototype.forEach.call(rv, function(e){
      e.classList.add('in');
      if (e.hasAttribute('data-play')) { for (var k = 1; k <= 9; k++) e.classList.add('s' + k); e.classList.add('done'); }
    });
  } else {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (!en.isIntersecting) return;
        var t = en.target; io.unobserve(t);
        t.classList.add('in');
        if (t.hasAttribute('data-play')) play(t);
      });
    }, { rootMargin: '0px 0px -18% 0px', threshold: 0.12 });
    Array.prototype.forEach.call(rv, function(e){ io.observe(e); });
  }

  /* timed sequences: data-play="300,1200,2100" adds s1, s2, s3 ... then done */
  function play(el){
    var steps = (el.getAttribute('data-play') || '').split(',').map(Number);
    steps.forEach(function(ms, k){ setTimeout(function(){ el.classList.add('s' + (k + 1)); if (k === steps.length - 1) el.classList.add('done'); }, ms); });
  }
  window.__strapivoPlay = play;
})();
