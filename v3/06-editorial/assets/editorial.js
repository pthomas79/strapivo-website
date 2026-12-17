/* Strapivo v3, version 06: Editorial long-read. Masthead field, thumbnail, reveals, running head. */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isStatic = root.classList.contains('static');

  /* seeded generator, so the field is the same on every visit */
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function seg(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- masthead: thousands of dots ---------- */
  function Field(box) {
    var canvas = box.querySelector('canvas');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var tagFew = box.querySelector('.t-few'), tagOne = box.querySelector('.t-one');
    var cov = false, W, H, dpr, N, xs, ys, rs, ds, cand, red, C, R, RP, t = 0, raf = 0;

    function build() {
      W = box.clientWidth; H = box.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      var rnd = mulberry32(39);
      var isCov = box.classList.contains('cover-field') && W > 1100;
      N = Math.round(clamp(W * H / (isCov ? 110 : 92), 900, isCov ? 9000 : 4400));
      xs = new Float32Array(N); ys = new Float32Array(N); rs = new Float32Array(N); ds = new Float32Array(N);
      var i = 0;
      while (i < N) {
        var x = rnd(), y = rnd();
        var d = .62 + .38 * Math.sin(x * 8.3 + 1.1) * Math.cos(y * 6.1 - .4);
        if (rnd() < d) { xs[i] = x * W; ys[i] = y * H; rs[i] = .75 + rnd() * .7; ds[i] = rnd(); i++; }
      }
      var wide = W > 700;
      cov = isCov;
      C = cov ? { x: W * .76, y: H * .44 } : { x: W * (wide ? .70 : .66), y: H * (wide ? .58 : .60) };
      R = Math.min(W, H) * (wide ? .2 : .19);
      RP = cov ? { x: W * .905, y: H * .15 } : { x: W * (wide ? .875 : .86), y: H * (wide ? .27 : .25) };
      /* candidates: dots on the right half that will gather and turn Azure */
      cand = []; red = -1;
      var want = wide ? 46 : 30, guard = 0, used = {};
      while (cand.length < want && guard++ < 20000) {
        var k = Math.floor(rnd() * N);
        if (used[k] || xs[k] < W * .38) continue;
        used[k] = 1;
        var a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * R;
        cand.push({ i: k, tx: C.x + Math.cos(a) * rr * 1.25, ty: C.y + Math.sin(a) * rr * .8, d: rnd() * .25 });
      }
      /* the one red dot: the nearest dot to its target */
      var best = 1e9;
      for (var j = 0; j < N; j++) {
        if (used[j]) continue;
        var dx = xs[j] - RP.x, dy = ys[j] - RP.y, dd = dx * dx + dy * dy;
        if (dd < best) { best = dd; red = j; }
      }
      used[red] = 1;
      box._used = used;
      placeTags();
    }

    function placeTags() {
      if (tagFew && cov) {
        tagFew.style.right = 'auto';
        tagFew.style.left = (C.x - R * 1.25 - 14) + 'px';
        tagFew.style.top = (C.y - R * .8 - 52) + 'px';
      } else if (tagFew) {
        tagFew.style.left = '';
        var rr = Math.max(8, W - (C.x - R * 1.25 - 18));
        if (W - rr - tagFew.offsetWidth < 0) { rr = Math.max(0, W - tagFew.offsetWidth); }
        tagFew.style.right = rr + 'px';
        tagFew.style.top = (C.y + R * .35) + 'px';
      }
      if (tagOne) {
        tagOne.style.right = Math.max(8, W - (RP.x - 22)) + 'px';
        tagOne.style.top = (RP.y - 12) + 'px';
      }
    }

    function draw(p) {
      var used = box._used;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      var fade = seg(p, 0, .55), move = seg(p, .25, .85), hot = seg(p, .65, 1);
      /* the noise: ink dots that settle to a faint grey, bucketed by alpha */
      var B = 24, paths = [];
      for (var b = 0; b <= B; b++) paths[b] = null;
      for (var i = 0; i < N; i++) {
        if (used[i]) continue;
        var f = clamp(fade * 1.6 - ds[i] * .6, 0, 1);
        var a = lerp(.62, cov ? .3 : .2, f);
        var q = Math.round(a * B);
        (paths[q] || (paths[q] = [])).push(i);
      }
      ctx.fillStyle = '#0A0A0A';
      for (var bb = 0; bb <= B; bb++) {
        var list = paths[bb]; if (!list) continue;
        ctx.globalAlpha = bb / B; ctx.beginPath();
        for (var m = 0; m < list.length; m++) {
          var n = list[m], r = rs[n];
          ctx.moveTo(xs[n] + r, ys[n]); ctx.arc(xs[n], ys[n], r, 0, 6.2832);
        }
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      /* the few: gather and turn Azure */
      for (var c = 0; c < cand.length; c++) {
        var o = cand[c], e = clamp((move - o.d) / (1 - o.d), 0, 1);
        var x = lerp(xs[o.i], o.tx, e), y = lerp(ys[o.i], o.ty, e);
        var rad = lerp(rs[o.i], 2.3, e);
        ctx.fillStyle = e > .02 ? 'rgba(0,111,209,' + lerp(.6, .95, e).toFixed(3) + ')' : 'rgba(10,10,10,.6)';
        ctx.beginPath(); ctx.arc(x, y, rad, 0, 6.2832); ctx.fill();
      }
      /* a quiet guide around the cluster */
      if (move > .5) {
        ctx.save();
        ctx.globalAlpha = (move - .5) * 2 * .55;
        ctx.strokeStyle = '#006FD1'; ctx.lineWidth = 1; ctx.setLineDash([2, 4]);
        ctx.beginPath(); ctx.ellipse(C.x, C.y, R * 1.25 + 14, R * .8 + 12, 0, 0, 6.2832); ctx.stroke();
        ctx.restore();
      }
      /* the one: red, with a ring */
      var rx = xs[red], ry = ys[red];
      ctx.fillStyle = hot > .02 ? 'rgba(210,69,47,' + lerp(.6, 1, hot).toFixed(3) + ')' : 'rgba(10,10,10,.6)';
      ctx.beginPath(); ctx.arc(rx, ry, lerp(rs[red], 4.6, hot), 0, 6.2832); ctx.fill();
      if (hot > 0) {
        ctx.strokeStyle = 'rgba(210,69,47,' + (.5 * hot).toFixed(3) + ')'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(rx, ry, 4.6 + 9 * hot, 0, 6.2832); ctx.stroke();
      }
    }

    function run() {
      var start = null, dur = 3000, delay = 350;
      function frame(ts) {
        if (start === null) start = ts;
        t = clamp((ts - start - delay) / dur, 0, 1);
        draw(t);
        if (t < 1) raf = requestAnimationFrame(frame);
        else box.classList.add('done');
      }
      raf = requestAnimationFrame(frame);
    }

    build();
    if (isStatic || reduce) { t = 1; draw(1); box.classList.add('done'); }
    else { draw(0); run(); }

    var rt;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () {
        if (Math.abs(box.clientWidth - W) < 2 && Math.abs(box.clientHeight - H) < 2) return;
        build(); draw(t);
      }, 120);
    });
  }

  /* ---------- explainer thumbnail ---------- */
  function Thumb(box) {
    var canvas = box.querySelector('canvas');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    function paint() {
      var W = box.clientWidth, H = box.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      var rnd = mulberry32(14), n = Math.round(W * H / 26);
      for (var i = 0; i < n; i++) {
        var x = rnd() * W, y = rnd() * H, r = .5 + rnd() * .55;
        var dx = x - W / 2, dy = y - H / 2, dist = Math.sqrt(dx * dx + dy * dy);
        var near = dist < H * .44;
        ctx.fillStyle = near && rnd() < .3 ? 'rgba(0,111,209,.75)' : 'rgba(10,10,10,' + (.12 + rnd() * .22).toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
      }
    }
    paint();
    window.addEventListener('resize', paint);
  }

  /* ---------- reveals ---------- */
  function reveals() {
    var els = document.querySelectorAll('.fig, .rv');
    if (isStatic || reduce || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -18% 0px', threshold: .08 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- running head and reading progress ---------- */
  function runningHead() {
    var head = document.querySelector('.runhead');
    if (!head) return;
    var bar = head.querySelector('.progress'), label = head.querySelector('.rh-sec');
    var trigger = document.querySelector('[data-runhead-after]');
    var secs = Array.prototype.slice.call(document.querySelectorAll('[data-title]'));
    var ticking = false;
    function update() {
      ticking = false;
      var y = window.pageYOffset || document.documentElement.scrollTop;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      if (bar) bar.style.width = (max > 0 ? clamp(y / max, 0, 1) * 100 : 0) + '%';
      var show = trigger ? trigger.getBoundingClientRect().bottom < 0 : y > 400;
      head.classList.toggle('on', show);
      var cur = null;
      for (var i = 0; i < secs.length; i++) if (secs[i].getBoundingClientRect().top < 140) cur = secs[i];
      if (label) label.innerHTML = cur ? '<b>' + cur.getAttribute('data-num') + '</b>&nbsp;&nbsp;' + cur.getAttribute('data-title') : (label.getAttribute('data-default') || '');
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  function init() {
    document.querySelectorAll('.field').forEach(Field);
    document.querySelectorAll('.thumb').forEach(Thumb);
    reveals();
    runningHead();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
}());
