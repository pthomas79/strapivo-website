/* Strapivo v3, version 10: Boardroom. No dependencies. */
(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.remove('no-js');
  root.classList.add('js');

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isStatic = reduce || /[?&]static=1/.test(location.search);
  if (isStatic) root.classList.add('static');

  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  /* ---------- header shadow ---------- */
  var head = document.querySelector('.head');
  if (head) {
    var onS = function () { head.classList.toggle('scrolled', (window.pageYOffset || 0) > 8); };
    window.addEventListener('scroll', onS, { passive: true }); onS();
  }

  /* ---------- Vivo, the animated logo ---------- */
  var PATH = 'M89.97 50.89C90.30 53.81 90.18 56.98 89.60 59.89C89.02 62.80 87.91 65.77 86.48 68.37C85.05 70.98 83.10 73.41 81.03 75.50C78.97 77.58 76.53 79.36 74.09 80.88C71.66 82.40 69.05 83.65 66.43 84.63C63.81 85.62 61.08 86.33 58.38 86.81C55.67 87.28 52.91 87.48 50.18 87.47C47.45 87.47 44.65 87.36 41.99 86.79C39.32 86.22 36.62 85.30 34.20 84.07C31.78 82.83 29.450 81.20 27.46 79.39C25.46 77.57 23.76 75.37 22.23 73.18C20.70 70.99 19.44 68.64 18.29 66.25C17.14 63.86 16.12 61.41 15.32 58.85C14.51 56.29 13.84 53.63 13.47 50.89C13.10 48.15 12.89 45.28 13.07 42.42C13.26 39.56 13.68 36.56 14.55 33.74C15.42 30.91 16.64 27.97 18.30 25.47C19.96 22.97 22.15 20.57 24.53 18.73C26.92 16.89 29.78 15.38 32.61 14.41C35.44 13.44 38.58 12.97 41.51 12.91C44.44 12.85 47.45 13.34 50.18 14.05C52.91 14.76 55.47 16.02 57.88 17.16C60.28 18.31 62.43 19.65 64.61 20.93C66.79 22.21 68.85 23.44 70.96 24.84C73.07 26.230 75.24 27.59 77.26 29.30C79.28 31.00 81.34 32.88 83.06 35.06C84.78 37.23 86.45 39.71 87.60 42.35C88.75 44.99 89.63 47.97 89.97 50.89Z';
  var PH = [-0.53, -0.89, -1.28, -1.73, -2.61, -3.15, -3.62, -4.18, -5.15, -5.69, -6.1, -6.46, -6.91, -7.88, -8.13, -8.93, -9.29, -10.07, -10.92, -10.92, -11.68, -12.17, -12.95, -13.59];
  var vid = 0;
  function vivoSVG(small, weight) {
    var id = 'vg' + (vid++);
    var n = small ? 6 : 24, ws = small ? 1.8 : 1, w = weight || 1;
    var s = '<svg class="vivo" viewBox="0 0 100 100" fill="none" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="15" y1="13" x2="86" y2="87" gradientUnits="userSpaceOnUse">' +
      '<stop offset="0" stop-color="#A9D6FF"/><stop offset=".3" stop-color="#3FA0FA"/><stop offset=".72" stop-color="#0082E6"/><stop offset="1" stop-color="#004288"/></linearGradient></defs><g class="vivo-spin">';
    for (var i = 0; i < n; i++) {
      var p = i / (n - 1);
      var sw = 0.9 * (1.42 - 1.04 * p) * ws * (100 / 256) * 2.4 * w;
      var op = Math.min(1, 0.38 * (0.78 - 0.3 * p) * (small ? 1.35 : 1) * 2.3);
      var tn = ((((i * 7) % 13) - 6) * 0.55).toFixed(2);
      var sc = (1 + (((i * 11) % 9) - 4) * 0.0035 * 2).toFixed(4);
      s += '<path class="lf" d="' + PATH + '" stroke="' + (i % 4 === 2 ? '#006FD1' : 'url(#' + id + ')') + '" stroke-width="' + sw.toFixed(3) + '" stroke-opacity="' + op.toFixed(3) + '" style="--ph:' + PH[i % PH.length] + 's;--tn:' + tn + 'deg;--sc:' + sc + '"/>';
    }
    return s + '</g></svg>';
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-vivo]'), function (el) {
    var small = el.getAttribute('data-vivo') === 'small';
    var w = parseFloat(el.getAttribute('data-weight') || '1');
    var fb = el.querySelector('.vivo-fallback');
    if (fb) fb.parentNode.removeChild(fb);
    el.insertAdjacentHTML('afterbegin', vivoSVG(small, w));
  });

  /* ---------- reveal on scroll ---------- */
  var items = document.querySelectorAll('.rv, [data-in]');
  if (isStatic || !('IntersectionObserver' in window)) {
    Array.prototype.forEach.call(items, function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
    Array.prototype.forEach.call(items, function (el) { io.observe(el); });
  }

  /* ---------- hero: thousands of dots ---------- */
  function heroField(box) {
    var cv = box.querySelector('canvas');
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d');
    var halo = box.querySelector('.halo'), tag = box.querySelector('.tag');
    var R = rng(39), dots = [], W, H, dpr, t0 = null;
    var COUNT = 3200;
    for (var i = 0; i < COUNT; i++) {
      var x, y, ok = false;
      while (!ok) {
        x = R(); y = R();
        var dens = .55 + .45 * Math.sin(x * 7.3 + 1.1) * Math.cos(y * 5.9 - .4);
        var edge = Math.min(x, 1 - x, y, 1 - y);
        ok = R() < dens * clamp(edge * 9, .15, 1);
      }
      dots.push({ x: x, y: y, r: .7 + R() * .75, a: .22 + R() * .32, d: R(), az: 0 });
    }
    /* the few that touch your strategy: they gather loosely toward the middle third */
    var picked = 0;
    while (picked < 42) {
      var k = Math.floor(R() * COUNT), dt = dots[k];
      if (dt.az || dt.x < .14 || dt.x > .9 || dt.y < .12 || dt.y > .88) continue;
      dt.az = 1; dt.tx = .5 + (dt.x - .5) * .62; dt.ty = .5 + (dt.y - .5) * .62; picked++;
    }
    var red = { x: .66, y: .36 };

    function size() {
      var r = box.getBoundingClientRect();
      W = r.width; H = r.height; dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      if (halo) { halo.style.left = (red.x * 100) + '%'; halo.style.top = (red.y * 100) + '%'; }
      if (tag) {
        var flip = W < 560;
        tag.classList.toggle('flip', flip);
        tag.style.left = flip ? 'auto' : 'calc(' + (red.x * 100) + '% + 16px)';
        tag.style.right = flip ? 'calc(' + ((1 - red.x) * 100) + '% + 16px)' : 'auto';
        tag.style.top = 'calc(' + (red.y * 100) + '% - 11px)';
      }
    }
    function draw(p) {
      /* p from 0 to 1: 0 = noise appears, 1 = settled */
      var pIn = clamp(p / .35, 0, 1), pSort = ease(clamp((p - .3) / .7, 0, 1));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#141B24';
      var j, d, a;
      for (j = 0; j < COUNT; j++) {
        d = dots[j]; if (d.az) continue;
        a = d.a * clamp(pIn * 1.6 - d.d * .6, 0, 1) * (1 - .55 * pSort);
        if (a < .01) continue;
        ctx.globalAlpha = a;
        ctx.beginPath(); ctx.arc(d.x * W, d.y * H, d.r, 0, 6.2832); ctx.fill();
      }
      for (j = 0; j < COUNT; j++) {
        d = dots[j]; if (!d.az) continue;
        var x = d.x + (d.tx - d.x) * pSort * .5, y = d.y + (d.ty - d.y) * pSort * .5;
        a = d.a * clamp(pIn * 1.6 - d.d * .6, 0, 1);
        ctx.globalAlpha = Math.max(a * (1 - pSort), .9 * pSort);
        ctx.fillStyle = pSort > .02 ? 'rgb(' + Math.round(20 + (0 - 20) * pSort) + ',' + Math.round(27 + (130 - 27) * pSort) + ',' + Math.round(36 + (230 - 36) * pSort) + ')' : '#141B24';
        ctx.beginPath(); ctx.arc(x * W, y * H, d.r + 1.1 * pSort, 0, 6.2832); ctx.fill();
      }
      ctx.globalAlpha = clamp((p - .7) / .3, 0, 1);
      ctx.fillStyle = '#D2452F';
      ctx.beginPath(); ctx.arc(red.x * W, red.y * H, 4.2, 0, 6.2832); ctx.fill();
      ctx.globalAlpha = 1;
    }
    function frame(ts) {
      if (t0 === null) t0 = ts;
      var p = clamp((ts - t0) / 3400, 0, 1);
      draw(p);
      if (p < 1) requestAnimationFrame(frame); else box.classList.add('ready');
    }
    size();
    if (isStatic) { draw(1); box.classList.add('ready'); }
    else { draw(0); setTimeout(function () { requestAnimationFrame(frame); }, 250); }
    var rt;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { size(); draw(box.classList.contains('ready') ? 1 : 0); }, 120); });
  }
  var hf = document.querySelector('.field');
  if (hf) heroField(hf);

  /* explainer thumbnail: a quiet still of the same field */
  Array.prototype.forEach.call(document.querySelectorAll('.thumb canvas'), function (cv) {
    var ctx = cv.getContext && cv.getContext('2d'); if (!ctx) return;
    var r = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = r.width * dpr; cv.height = r.height * dpr; ctx.scale(dpr, dpr);
    var R = rng(7);
    for (var i = 0; i < 700; i++) {
      var x = R() * r.width, y = R() * r.height, near = Math.hypot(x - r.width * .5, y - r.height * .5) < 34;
      ctx.globalAlpha = near ? .0 : .18 + R() * .3;
      ctx.fillStyle = R() < .04 ? '#3FA0FA' : '#C9D3DD';
      ctx.beginPath(); ctx.arc(x, y, .5 + R() * .6, 0, 6.2832); ctx.fill();
    }
  });

  /* ---------- exhibit 2: the Ambition pulls the news that matters ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('svg.dots'), function (svg) {
    var NS = 'http://www.w3.org/2000/svg', R = rng(105), html = '';
    for (var i = 0; i < 240; i++) {
      var ang = R() * Math.PI * 2, rad = 36 + Math.pow(R(), .8) * 16;
      var x = 50 + Math.cos(ang) * rad, y = 50 + Math.sin(ang) * rad;
      if (x < 1 || x > 99 || y < 1 || y > 99) { i--; continue; }
      var hit = i % 17 === 0;
      var tx = 0, ty = 0;
      if (hit) { var tr = 31.6; tx = (50 + Math.cos(ang) * tr) - x; ty = (50 + Math.sin(ang) * tr) - y; }
      html += '<circle cx="' + x.toFixed(2) + '" cy="' + y.toFixed(2) + '" r="' + (hit ? .95 : .5 + R() * .35).toFixed(2) + '"' +
        (hit ? ' class="hit" data-tx="' + tx.toFixed(2) + '" data-ty="' + ty.toFixed(2) + '" fill="#0082E6"' : ' fill="#141B24" opacity="' + (.16 + R() * .22).toFixed(2) + '"') + '/>';
    }
    svg.innerHTML = html;
    var host = svg.closest('[data-in]') || svg;
    function pull() {
      Array.prototype.forEach.call(svg.querySelectorAll('.hit'), function (c) {
        c.style.transform = 'translate(' + c.getAttribute('data-tx') + 'px,' + c.getAttribute('data-ty') + 'px)';
      });
    }
    if (isStatic) pull();
    else {
      var mo = new MutationObserver(function () { if (host.classList.contains('in')) { setTimeout(pull, 250); mo.disconnect(); } });
      mo.observe(host, { attributes: true, attributeFilter: ['class'] });
      if (host.classList.contains('in')) pull();
    }
  });
})();
