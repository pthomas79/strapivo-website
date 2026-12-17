/* Strapivo v3 . 14 Swiss grid . shared behaviour. Everything renders without this file. */
(function(){
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isStatic = /[?&]static=1/.test(location.search) || reduce;
  root.classList.add('js');
  if (isStatic) root.classList.add('static');

  /* ---------- grid overlay: press G ---------- */
  var gl = document.createElement('div');
  gl.className = 'gridlines';
  gl.setAttribute('aria-hidden', 'true');
  gl.innerHTML = '<div class="wrap"><div class="grid">' + new Array(13).join('<span></span>') + '</div></div>';
  document.body.appendChild(gl);
  function toggleGrid(){ root.classList.toggle('show-grid'); }
  document.addEventListener('keydown', function(e){
    if ((e.key === 'g' || e.key === 'G') && !/input|textarea|select/i.test(e.target.tagName) && !e.metaKey && !e.ctrlKey) toggleGrid();
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-grid-toggle]'), function(b){ b.addEventListener('click', toggleGrid); });
  if (/[?&]grid=1/.test(location.search)) root.classList.add('show-grid');

  /* ---------- Vivo: the animated logo ---------- */
  var PH = [-0.53,-0.89,-1.28,-1.73,-2.61,-3.15,-3.62,-4.18,-5.15,-5.69,-6.1,-6.46,-6.91,-7.88,-8.13,-8.93,-9.29,-10.07,-10.92,-10.92,-11.68,-12.17,-12.95,-13.59];
  var PATH = 'M89.97 50.89C90.30 53.81 90.18 56.98 89.60 59.89C89.02 62.80 87.91 65.77 86.48 68.37C85.05 70.98 83.10 73.41 81.03 75.50C78.97 77.58 76.53 79.36 74.09 80.88C71.66 82.40 69.05 83.65 66.43 84.63C63.81 85.62 61.08 86.33 58.38 86.81C55.67 87.28 52.91 87.48 50.18 87.47C47.45 87.47 44.65 87.36 41.99 86.79C39.32 86.22 36.62 85.30 34.20 84.07C31.78 82.83 29.45 81.20 27.46 79.39C25.46 77.57 23.76 75.37 22.23 73.18C20.70 70.99 19.44 68.64 18.29 66.25C17.14 63.86 16.12 61.41 15.32 58.85C14.51 56.29 13.84 53.63 13.47 50.89C13.10 48.15 12.89 45.28 13.07 42.42C13.26 39.56 13.68 36.56 14.55 33.74C15.42 30.910 16.64 27.97 18.30 25.47C19.96 22.97 22.15 20.57 24.53 18.73C26.92 16.89 29.78 15.38 32.61 14.41C35.44 13.44 38.58 12.97 41.51 12.91C44.44 12.85 47.45 13.34 50.18 14.05C52.91 14.76 55.47 16.020 57.88 17.16C60.28 18.31 62.43 19.65 64.61 20.93C66.79 22.21 68.85 23.44 70.96 24.84C73.07 26.23 75.24 27.59 77.26 29.30C79.28 31.00 81.34 32.88 83.06 35.06C84.78 37.23 86.45 39.71 87.60 42.35C88.75 44.99 89.63 47.97 89.97 50.89Z';
  var vid = 0;
  Array.prototype.forEach.call(document.querySelectorAll('[data-vivo]'), function(el){
    var weight = parseFloat(el.getAttribute('data-vivo')) || 1;
    var id = 'vg' + (vid++);
    var n = 24, out = '<svg class="vivo" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="15" y1="13" x2="86" y2="87" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#A9D6FF"/><stop offset=".3" stop-color="#3FA0FA"/><stop offset=".72" stop-color="#0082E6"/><stop offset="1" stop-color="#004288"/></linearGradient></defs>';
    for (var i = 0; i < n; i++) {
      var pr = i / (n - 1);
      var sw = 0.9 * (1.42 - 1.04 * pr) * (100 / 256) * 1.35 * weight;
      var op = Math.min(1, 0.38 * (0.78 - 0.3 * pr) * 2.6);
      var turn = (((i * 7) % 13) - 6) * 0.55;
      var sc = 1 + (((i * 11) % 9) - 4) * 0.0035;
      var dur = 18 + (i % 5) * 3;
      out += '<path d="' + PATH + '" stroke="' + (i % 4 === 2 ? '#3FA0FA' : 'url(#' + id + ')') + '" stroke-width="' + sw.toFixed(3) + '" stroke-opacity="' + op.toFixed(3) + '" style="--turn:' + (turn * 6).toFixed(1) + 'deg;--sc:' + sc.toFixed(4) + ';--dur:' + dur + 's;--ph:' + PH[i] + 's"/>';
    }
    out += '</svg>';
    el.insertAdjacentHTML('afterbegin', out);
  });

  /* ---------- reveal on scroll ---------- */
  var rv = document.querySelectorAll('.rv, [data-play]');
  if (isStatic || !('IntersectionObserver' in window)) {
    Array.prototype.forEach.call(rv, function(el){ el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
    Array.prototype.forEach.call(rv, function(el){ io.observe(el); });
  }

  /* ---------- stance picker: cycles, then settles on the chosen one ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('[data-stances]'), function(list){
    var items = list.querySelectorAll('.stance');
    var target = parseInt(list.getAttribute('data-stances'), 10) || 0;
    var recEl = document.querySelector(list.getAttribute('data-record'));
    if (isStatic || !('IntersectionObserver' in window)) { if (recEl) recEl.classList.add('in'); return; }
    items[target].classList.remove('on');
    var o = new IntersectionObserver(function(es){
      if (!es[0].isIntersecting) return;
      o.disconnect();
      var seq = [0, 1, 2, 3, 4, 2, 1], k = 0;
      (function step(){
        Array.prototype.forEach.call(items, function(it){ it.classList.remove('hint'); });
        if (k < seq.length) { items[seq[k]].classList.add('hint'); k++; setTimeout(step, 260); }
        else { items[target].classList.add('on'); var rec = document.querySelector(list.getAttribute('data-record')); if (rec) rec.classList.add('in'); }
      })();
    }, { threshold: 0.5 });
    o.observe(list);
  });

  /* ---------- hero field: thousands of dots resolve onto the grid ---------- */
  var cv = document.getElementById('field');
  if (!cv || !cv.getContext) return;
  var ctx = cv.getContext('2d');
  if (!ctx) return;
  root.classList.add('field-on');

  function mulberry(a){ return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function clamp(v, a, b){ return v < a ? a : v > b ? b : v; }
  function ease(t){ return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function lerp(a, b, t){ return a + (b - a) * t; }

  var W, H, dpr, N, X, Y, R, D, picks, red, colW, gap, STEP = 12, COUNTS = [22, 14, 9], start = 0, done = false;

  function build(){
    W = cv.clientWidth; H = cv.clientHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    gap = parseFloat(getComputedStyle(root).getPropertyValue('--gap')) || 24;
    colW = (W - 11 * gap) / 12;
    var rnd = mulberry(2026014);
    N = Math.round(clamp(W * H / 140, 1600, 3400));
    X = new Float32Array(N); Y = new Float32Array(N); R = new Float32Array(N); D = new Float32Array(N);
    var top = 8, bottom = H - 8, i = 0;
    while (i < N) {
      var x = rnd(), y = rnd();
      var dens = 0.62 + 0.38 * Math.sin(x * 8.3 + 0.9) * Math.cos(y * 6.1 - 0.4);
      if (rnd() < dens) { X[i] = 4 + x * (W - 8); Y[i] = top + y * (bottom - top); R[i] = 0.85 + rnd() * 0.8; D[i] = rnd() * 0.5; i++; }
    }
    /* the few that matter settle in stacks, one stack per success criterion, each four grid columns wide */
    picks = [];
    var grpW = 4 * colW + 3 * gap;
    var used = {}, s = STEP = clamp(grpW / 21, 8, 20), per = Math.min(8, Math.floor((grpW - 12) / s));
    for (var c = 0; c < 3; c++) {
      var cx0 = c * 4 * (colW + gap);           /* left edge of the four-column group */
      for (var n = 0; n < COUNTS[c]; n++) {
        var k; do { k = Math.floor(rnd() * N); } while (used[k] || Y[k] > H * 0.8);
        used[k] = 1;
        var row = Math.floor(n / per), col = n % per;
        picks.push({ i: k, c: c, tx: cx0 + 6 + col * s + s / 2, ty: H - 18 - row * s, d: rnd() * 0.4, top: false });
      }
    }
    /* the one red dot: the newest signal on the first stack */
    red = picks[COUNTS[0] - 1]; red.top = true;
    red.tx = picks[0].tx + (per) * s + s * 0.9;
    red.ty = H - 18 - Math.floor((COUNTS[0] - 1) / per) * s - s * 2.6;
  }

  function draw(t){
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    var a = ease(clamp(t / 0.9, 0, 1));           /* noise arrives */
    var g = clamp((t - 0.9) / 1.3, 0, 1);         /* most fade to grey */
    var m = clamp((t - 1.7) / 2.0, 0, 1);         /* the few travel to the grid */
    var r = ease(clamp((t - 3.7) / 0.9, 0, 1));   /* one turns red */
    var lab = ease(clamp((t - 4.3) / 0.7, 0, 1));

    /* grid columns appear under the field */
    var gc = ease(clamp((t - 1.4) / 1.4, 0, 1));
    if (gc > 0) {
      for (var c = 0; c < 12; c++) {
        ctx.fillStyle = 'rgba(0,111,209,' + (0.035 * gc).toFixed(3) + ')';
        ctx.fillRect(c * (colW + gap), 0, colW, H);
      }
    }

    var isPick = {};
    for (var p = 0; p < picks.length; p++) isPick[picks[p].i] = 1;
    ctx.fillStyle = '#0A0A0A';
    var BK = 24, buckets = [];
    for (var j = 0; j < N; j++) {
      if (isPick[j]) continue;
      var f = clamp(g * 1.6 - D[j], 0, 1);
      var al = a * lerp(0.6, 0.2, f);
      var b = Math.round(al * BK);
      (buckets[b] || (buckets[b] = [])).push(j);
    }
    for (var bb = 1; bb <= BK; bb++) {
      var L = buckets[bb]; if (!L) continue;
      ctx.globalAlpha = bb / BK;
      ctx.beginPath();
      for (var q = 0; q < L.length; q++) { var ii = L[q]; ctx.moveTo(X[ii] + R[ii], Y[ii]); ctx.arc(X[ii], Y[ii], R[ii], 0, 6.2832); }
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    for (var z = 0; z < picks.length; z++) {
      var pk = picks[z], i0 = pk.i;
      var u = ease(clamp(m * 1.5 - pk.d, 0, 1));
      var col0 = clamp(m * 3 - pk.d * 2, 0, 1);
      var x = lerp(X[i0], pk.tx, u), y = lerp(Y[i0], pk.ty, u);
      var rad = lerp(R[i0], pk.top ? lerp(4.6, 8, r) : (STEP * 0.32), u);
      if (pk.top && r > 0) {
        ctx.fillStyle = 'rgb(' + Math.round(lerp(0, 210, r)) + ',' + Math.round(lerp(111, 69, r)) + ',' + Math.round(lerp(209, 47, r)) + ')';
      } else {
        ctx.fillStyle = col0 > 0.5 ? '#006FD1' : 'rgba(10,10,10,' + (a * 0.6).toFixed(3) + ')';
        if (col0 > 0 && col0 <= 0.5) ctx.fillStyle = 'rgba(0,111,209,' + (0.4 + col0).toFixed(3) + ')';
      }
      ctx.beginPath(); ctx.arc(x, y, rad, 0, 6.2832); ctx.fill();
      if (pk.top && lab > 0) {
        /* leader and decision number */
        var lx = x + 14, ly = y;
        ctx.strokeStyle = 'rgba(10,10,10,' + lab + ')'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x + 9, y); ctx.lineTo(x + 9 + 34 * lab, y); ctx.stroke();
        ctx.globalAlpha = lab;
        var fs = W < 520 ? 12 : 14;
        ctx.font = '500 ' + fs + 'px "JetBrains Mono", ui-monospace, Menlo, monospace';
        ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
        var tx = x + 50, label = 'SDS-2026-014', tw = ctx.measureText(label).width;
        ctx.fillStyle = '#0A0A0A';
        ctx.fillRect(tx - 8, y - fs, tw + 16, fs * 2);
        ctx.fillStyle = '#F6F9FB';
        ctx.fillText(label, tx, y + 1);
        ctx.fillStyle = '#0A0A0A';
        ctx.font = '500 ' + (fs - 2) + 'px "JetBrains Mono", ui-monospace, Menlo, monospace';
        ctx.fillText('NEEDS A DECISION', tx - 8, y + fs + 14);
        ctx.globalAlpha = 1;
      }
    }
  }

  function loop(now){
    if (!start) start = now;
    var t = (now - start) / 1000;
    draw(t);
    if (t < 5.2) requestAnimationFrame(loop); else done = true;
  }
  build();
  if (isStatic) { draw(99); done = true; }
  else requestAnimationFrame(loop);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ if (done) draw(99); });
  var rt;
  window.addEventListener('resize', function(){ clearTimeout(rt); rt = setTimeout(function(){ var w = cv.clientWidth, h = cv.clientHeight; if (w === W && h === H) return; build(); draw(done ? 99 : 0); }, 120); });
})();
