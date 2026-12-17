/* The Ambition magnet.
   Dust: every dot is a source drifting in. Most of it hits the edge of the Ambition's field, slides round it and falls away.
   Signals: labelled headlines. Relevant ones are pulled in and settle into orbit. Noise is pushed out. All of them can be dragged and flung. */
(function () {
  'use strict';
  var hero = document.getElementById('hero'), cv = document.getElementById('field'), ctx = cv && cv.getContext('2d');
  if (!ctx || !window.Vivo) return;
  var arena = document.getElementById('arena'), amb = document.getElementById('amb'), verdict = document.getElementById('verdict');
  var still = Vivo.still, TAU = Math.PI * 2;
  var seed = 19; function rnd() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function wrap(a) { return Math.atan2(Math.sin(a), Math.cos(a)); }

  var G1 = 'grow service contracts by 15% a year', G2 = 'keep gross margin on new pumps above 32%', G3 = 'win two water utilities outside Denmark';
  var T1 = 'Goal: 15% more service contracts a year', T2 = 'Goal: margin above 32%', T3 = 'Goal: win two new water utilities';
  var REL = [
    { t: 'Rival bundles remote monitoring', s: 'Rival bundles monitoring', c: G1, g: T1, red: 1 },
    { t: 'Steel price up 9%', s: 'Steel price up 9%', c: G2, g: T2 },
    { t: 'EU tightens water reuse rules', s: 'EU water reuse rules', c: G3, g: T3 },
    { t: 'Food plants outsource maintenance', s: 'Plants outsource service', c: G1, g: T1 },
    { t: 'Swedish utility opens a tender', s: 'Swedish utility tender', c: G3, g: T3 },
    { t: 'Pump sensors get cheaper', s: 'Pump sensors get cheaper', c: G1, g: T1 }
  ];
  var JUNK = ['Celebrity gossip', 'Football transfer news', 'Ten tidy garden tips', 'Film awards shortlist', 'New phone rumours', 'Weekend weather', 'Viral cat video', 'Royal wedding photos'];

  var W, H, dpr, cx, cy, R, rx, ry, bx, by, narrow, masks = [], dust = [], sig = [], T = 20, junkN = 0, rip = [], foc = null, focT = 0, focI = 0;
  var ring = { ang: 0, amp: 0, av: 0, to: 0, scale: 1, sv: 0 };
  var ptr = { x: -999, y: -999, vx: 0, vy: 0 };

  /* ---------- layout ---------- */
  function layout() {
    var h = hero.getBoundingClientRect(), a = arena.getBoundingClientRect();
    W = hero.clientWidth; cx = W / 2; narrow = W <= 900; H = narrow ? Math.round(a.bottom - h.top) : hero.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2);
    cv.style.height = H + 'px'; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    R = narrow ? clamp(W * .355, 120, 170) : clamp((a.height - 164) / 2, 136, 188);
    var mid = narrow ? R + 104 : a.height / 2 + 6; cy = a.top - h.top + mid; amb.style.top = mid + 'px';
    if (narrow) { rx = Math.min(W * .3, 190); ry = R + 46; bx = R + 30; by = R + 96; }
    else { rx = clamp(W * .275, 290, 520); ry = R + 56; bx = rx + 84; by = ry + 34; }
    amb.style.width = (narrow ? R * 1.46 : R * 1.5) + 'px';
    if (!narrow) amb.querySelector('b').style.fontSize = (R * .143).toFixed(1) + 'px'; else amb.querySelector('b').style.fontSize = '';
    masks = ['h1', 'say', 'verdict', 'explainer'].map(function (id) {
      var r = document.getElementById(id).getBoundingClientRect(), p = id === 'h1' ? -4 : 8;
      return [r.left - h.left - p, r.top - h.top - p, r.right - h.left + p, r.bottom - h.top + p];
    });
    masks.push([0, 0, W, narrow ? 56 : 66]);
    sig.forEach(function (s) { label(s); });
  }
  function clear(x, y) { /* 0 over text, 1 in the open */
    var k = 1;
    for (var i = 0; i < masks.length; i++) {
      var m = masks[i], dx = Math.max(m[0] - x, 0, x - m[2]), dy = Math.max(m[1] - y, 0, y - m[3]), d = Math.sqrt(dx * dx + dy * dy) / 34;
      if (d < k) k = d;
    }
    return k;
  }
  function nd(x, y, a, b) { x = (x - cx) / a; y = (y - cy) / b; return Math.sqrt(x * x + y * y); }

  /* ---------- dust ---------- */
  function born(p, edge) {
    p.mode = 0; p.life = edge ? 0 : 1; p.vx = p.vy = 0; p.rel = rnd() < .035; p.ph = rnd() * TAU; p.sp = 15 + rnd() * 17; p.r = .8 + rnd() * .95; p.a = .34 + rnd() * .56;
    if (edge) { var q = rnd() * (2 * W + 2 * H); if (q < W) { p.x = q; p.y = -8; } else if (q < 2 * W) { p.x = q - W; p.y = H + 8; } else if (q < 2 * W + H) { p.x = -8; p.y = q - 2 * W; } else { p.x = W + 8; p.y = q - 2 * W - H; } }
    else { p.x = rnd() * W; p.y = rnd() * H; if (nd(p.x, p.y, bx, by) < 1) { p.x = rnd() < .5 ? rnd() * W * .2 : W - rnd() * W * .2; } }
    return p;
  }
  function orbiter(p, a) { p.mode = 2; p.life = 1; p.an = a; p.u = rnd(); p.age = rnd() * 26; p.w = (.16 + .1 * (1 - p.u)); p.r = 1.3 + rnd() * 1.2; return p; }
  function seedDust() {
    var n = narrow ? 560 : Math.min(3000, Math.round(W * H / 470)), m = narrow ? 42 : 96, i; dust = [];
    for (i = 0; i < n; i++) dust.push(born({}, false));
    for (i = 0; i < m; i++) dust.push(orbiter(born({}, false), rnd() * TAU));
  }
  function stepDust(dt) {
    for (var i = 0; i < dust.length; i++) {
      var p = dust[i], dx, dy, d, e;
      if (p.mode === 2) {
        p.an += p.w * dt; p.age += dt;
        var sink = clamp((p.age - 26) / 5, 0, 1), k = p.u * (1 - sink);
        var tx = cx + Math.cos(p.an) * (R * 1.1 + (rx * (narrow ? 1.18 : 1) - R * 1.1) * k), ty = cy + Math.sin(p.an) * (R * 1.1 + (ry - R * 1.1) * k);
        e = Math.min(1, dt * 2.2); p.x += (tx - p.x) * e; p.y += (ty - p.y) * e; p.vx = p.vy = 0;
        p.life = 1 - sink; if (sink >= 1) born(p, true);
        continue;
      }
      dx = cx - p.x; dy = cy - p.y; d = Math.sqrt(dx * dx + dy * dy) || 1; dx /= d; dy /= d;
      e = nd(p.x, p.y, bx, by);
      if (p.mode === 0) {
        if (p.life < 1) p.life = Math.min(1, p.life + dt * .9);
        var wob = Math.sin(T * .5 + p.ph) * 7, pull = p.rel && e < 1.7 ? 3 : 1;
        var gx = dx * p.sp * pull - dy * (p.sp * .55 + wob), gy = dy * p.sp * pull + dx * (p.sp * .55 + wob), q = Math.min(1, dt * 1.8);
        p.vx += (gx - p.vx) * q; p.vy += (gy - p.vy) * q;
        if (e < 1.01) { if (p.rel) { orbiter(p, Math.atan2((p.y - cy) / ry, (p.x - cx) / rx)); p.age = 0; } else { p.mode = 1; p.fall = 1.5 + rnd() * 1.9; p.left = p.fall; } }
      } else {
        p.vy += 92 * dt; p.vx *= 1 - .25 * dt; p.left -= dt; p.life = clamp(p.left / p.fall * 1.25, 0, 1);
        if (e < 1) { /* slide round the field, never through it */
          var nx = (p.x - cx) / (bx * bx), ny = (p.y - cy) / (by * by), nl = Math.sqrt(nx * nx + ny * ny) || 1; nx /= nl; ny /= nl;
          var vn = p.vx * nx + p.vy * ny; if (vn < 6) { p.vx += (6 - vn) * nx; p.vy += (6 - vn) * ny; }
          if (Math.abs(p.vx) < 14 && p.y < cy) p.vx += (p.x < cx ? -60 : 60) * dt;
          p.x = cx + (p.x - cx) / e; p.y = cy + (p.y - cy) / e;
        }
        if (p.left <= 0 || p.y > H + 10) { born(p, true); continue; }
      }
      dx = p.x - ptr.x; dy = p.y - ptr.y; d = dx * dx + dy * dy;
      if (d < 9000) { d = Math.sqrt(d) || 1; e = (1 - d / 95) * 520 * dt; p.vx += dx / d * e + ptr.vx * dt * .9 * (1 - d / 95); p.vy += dy / d * e + ptr.vy * dt * .9 * (1 - d / 95); }
      p.x += p.vx * dt; p.y += p.vy * dt;
    }
  }

  /* ---------- labelled signals ---------- */
  function label(s) {
    s.el.innerHTML = '<span class="x"><span class="h"></span><span class="g"></span></span>';
    var head = s.el.querySelector('.h'), sub = s.el.querySelector('.g');
    head.textContent = narrow ? (s.d.s || s.d.t) : s.d.t; sub.textContent = s.noise ? 'Screened out' : s.d.g; s.el.setAttribute('aria-label', s.d.t + '. ' + (s.noise ? 'Noise' : 'Relevant') + '. Press Enter to send it to Vivo.');
    s.w = (Math.max(head.offsetWidth, sub.scrollWidth) + (narrow ? 45 : 47)) / 2; s.h = 20;
  }
  function make(d, noise, i) {
    var el = document.createElement('button'); el.type = 'button'; el.className = 'sig' + (noise ? ' noise' : '') + (d.red ? ' red' : '');
    hero.appendChild(el);
    var s = { el: el, d: d, noise: noise, i: i, x: 0, y: 0, vx: 0, vy: 0, o: 0, rot: 0, k: 1, st: 'in', wait: 0 };
    label(s); bind(s); sig.push(s); return s;
  }
  function slot(s) { /* where a relevant signal sits, as an angle and a radius on the orbit */
    if (!narrow) { var a = -2.36 + s.i / 6 * TAU + (still ? 0 : (T - 20) * .045); return [a, 1]; }
    var side = Math.min(W / 2, R + 120) - s.w - 12, P = [[-side, -(R + 64)], [side, -(R + 12)], [-side, R + 12], [side, R + 64]][s.i], sway = still ? 0 : Math.sin(T * .7 + s.i * 1.7);
    var u = (P[0] + sway * 3) / rx, v = (P[1] + sway * 4) / ry; return [Math.atan2(v, u), Math.sqrt(u * u + v * v)];
  }
  function spawn(s, first) {
    var L = s.i % 2 === 0;
    s.st = 'in'; s.o = 0; s.rot = 0; s.vx = s.vy = 0; s.el.classList.remove('out');
    if (s.noise) {
      s.d = { t: JUNK[junkN++ % JUNK.length] }; label(s);
      if (narrow) { s.x = L ? -s.w : W + s.w; s.y = cy + R + 114; s.tx = L ? s.w + 12 : W - s.w - 12; }
      else { s.x = L ? -s.w : W + s.w; s.y = cy + [-150, -60, 60, 120][s.i % 4] + (rnd() - .5) * 50; s.tx = cx; }
    } else { var a = slot(s)[0]; s.x = cx + Math.cos(a) * W * .62; s.y = cy + Math.sin(a) * H * .5; }
    s.k = 1; s.wait = first ? (s.noise ? 1.4 + s.i * 1.5 : .2 + s.i * .32) : 1.2 + rnd() * 2.4;
    if (still && !first) pose([s]);
  }
  function tell(a, b, yes) { verdict.innerHTML = '<b></b><span></span>'; verdict.firstChild.textContent = a; verdict.lastChild.textContent = b; verdict.classList.toggle('yes', !!yes); tell.at = T; }
  function kick(s, v) { ring.sv += v; ring.ang = Math.atan2(s.y - cy, s.x - cx); }
  /* one relevant signal at a time shows the goal it touches */
  function focus(s, secs) { if (foc && foc !== s) foc.el.classList.remove('on'); foc = s; focT = secs; if (s) s.el.classList.add('on'); }
  function nextFocus() {
    for (var i = 0, o = sig.filter(function (s) { return !s.noise; }); i < o.length; i++) { var s = o[focI++ % o.length]; if (s.st === 'orbit' && s !== foc) { focus(s, 4.6); return; } }
    focT = 1;
  }
  /* reach the ring, sink in, pulse, then come out into orbit with the goal attached */
  function capture(s, loud) {
    if (loud) focus(null, 9);
    s.loud = loud; if (still) { join(s); return; }
    s.st = 'sink'; s.p = 0; s.x0 = s.x; s.y0 = s.y; s.a = Math.atan2(s.y - cy, s.x - cx);
  }
  function join(s) {
    var loud = s.loud; s.st = 'orbit'; s.vx = Math.cos(s.a || 0) * 260; s.vy = Math.sin(s.a || 0) * 260; var u = (s.x - cx) / rx, v = (s.y - cy) / ry; s.a = Math.atan2(v, u); s.q = Math.max(.3, Math.sqrt(u * u + v * v));
    s.va = clamp((-Math.sin(s.a) * s.vx / rx + Math.cos(s.a) * s.vy / ry) / s.q, -3, 3); s.vq = clamp(Math.cos(s.a) * s.vx / rx + Math.sin(s.a) * s.vy / ry, -4, 2);
    ring.av += loud ? 120 : 40; kick(s, loud ? 1.5 : .35);
    if (!still) rip.push({ t: 0, big: loud });
    if (loud || (s.i === 0 && !foc)) focus(s, loud ? 7 : 5);
    if (loud) tell('This one matters.', 'It touches your goal to ' + s.d.c + '.', true);
  }
  function reject(s, loud) {
    var dx = (s.x - cx) / bx, dy = (s.y - cy) / by, d = Math.sqrt(dx * dx + dy * dy) || 1; dx /= d; dy /= d;
    s.st = 'fall'; s.left = 2.7; s.el.classList.add('out');
    if (loud) { s.vx = dx * 240; s.vy = dy * 90; ring.av -= 130; kick(s, -.7); tell('That’s just noise.', 'It has nothing to do with your strategy, so Vivo screens it out.'); }
    else { s.vx += dx * 30; s.vy += dy * 12; }
    s.vr = (dx > 0 ? 1 : -1) * (loud ? 13 : 6);
  }
  function stepSig(s, dt) {
    if (s.st === 'drag') {
      var px = s.px, py = s.py, e = nd(px, py, R + (s.noise ? s.w * .8 + 20 : 0), R + (s.noise ? 34 : 0));
      if (s.noise && e < 1) { var ux = s.x - cx, uy = s.y - cy, ue = nd(s.x, s.y, R + s.w * .8 + 20, R + 34) || .01; px = cx + ux / ue + (px - cx) * .25 + Math.sin(T * 46) * 2.2; py = cy + uy / ue + (py - cy) * .1; }
      var f = Math.min(1, dt * 26), ox = s.x, oy = s.y; s.x += (px - s.x) * f; s.y += (py - s.y) * f;
      s.vx += ((s.x - ox) / dt - s.vx) * .35; s.vy += ((s.y - oy) / dt - s.vy) * .35; s.o = 1;
      s.rot += (clamp(s.vx * .012, -9, 9) - s.rot) * .2;
      var near = clamp(1.5 - (nd(s.x, s.y, R, R) - 1) / 1.1, 0, 1); ring.ang = Math.atan2(s.y - cy, s.x - cx); ring.to = near * (s.noise ? -7 : 8.5);
      return;
    }
    if (s.wait > 0) { s.wait -= dt; return; }
    if (s.st === 'orbit') {
      var t = slot(s), da = wrap(t[0] - s.a);
      s.va += (da * 5.5 - s.va * 3.6) * dt; s.vq += ((t[1] - s.q) * 26 - s.vq * 5.2) * dt; s.a += s.va * dt; s.q += s.vq * dt;
      s.x = cx + Math.cos(s.a) * s.q * rx; s.y = cy + Math.sin(s.a) * s.q * ry; if (narrow) s.x = clamp(s.x, s.w + 10, W - s.w - 10); s.o = Math.min(1, s.o + dt * 2); s.k += (1 - s.k) * Math.min(1, dt * 5); s.rot *= 1 - Math.min(1, dt * 6);
      return;
    }
    if (s.st === 'sink') {
      s.p = Math.min(1, s.p + dt / .3); var z = s.p * s.p, ex = cx + Math.cos(s.a) * R, ey = cy + Math.sin(s.a) * R;
      s.x = s.x0 + (ex - s.x0) * z; s.y = s.y0 + (ey - s.y0) * z; s.k = 1 - .45 * z; s.o = 1; s.rot *= .9; ring.ang = s.a; ring.to = 7 * s.p;
      if (s.p >= 1) { ring.to = 0; join(s); }
      return;
    }
    var n = nd(s.x, s.y, bx, by);
    if (s.st === 'fall') {
      if (s.left > 1.75) s.vy *= 1 - 2 * dt; else s.vy += 210 * dt; s.vx *= 1 - 1.6 * dt; s.left -= dt; s.o = clamp(s.left / 1.2, 0, 1) * (s.y > cy ? clamp(clear(s.x, s.y + 14) * 1.6, 0, 1) : 1); s.rot += s.vr * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      if (n < 1 && s.vx * (s.x - cx) < 60) s.vx += (s.x > cx ? 1 : -1) * 260 * dt;
      if (s.left <= 0 || s.y > H + 40) spawn(s);
      return;
    }
    s.o = Math.min(1, s.o + dt * 1.3); s.rot *= 1 - Math.min(1, dt * 4);
    if (s.noise) {
      if (s.st === 'free') {
        var f2 = 1 - .9 * dt; s.vx *= f2; s.vy *= f2;
        if (nd(s.x, s.y, R + s.w * .75 + 26, R + 42) < 1) { reject(s, true); return; }
        s.free -= dt; if (s.free <= 0) { reject(s, false); return; }
        if (s.x < -s.w - 60 || s.x > W + s.w + 60 || s.y < -60 || s.y > H + 60) { spawn(s); tell('Gone.', 'That one was noise anyway.'); return; }
      } else {
        var gx = narrow ? (s.tx - s.x) * .9 : (s.tx > s.x ? 25 : -25), gy = Math.sin(T * .8 + s.i * 2) * 7;
        s.vx += (gx - s.vx) * dt * 2; s.vy += (gy - s.vy) * dt * 2; s.hold = (s.hold || 0) + dt;
        var edge = s.x + (s.x < cx ? s.w : -s.w) * .55;
        if (narrow ? s.hold > 8 + s.i * 3 : nd(edge, s.y, bx, by) < 1) { s.hold = 0; reject(s, false); return; }
      }
    } else {
      var dx = cx - s.x, dy = cy - s.y, d = Math.sqrt(dx * dx + dy * dy) || 1, pull = 900;
      s.vx += dx / d * pull * dt; s.vy += dy / d * pull * dt; s.vx *= 1 - 1.5 * dt; s.vy *= 1 - 1.5 * dt;
      if (nd(s.x, s.y, rx, ry) < (narrow ? 1.9 : 1.32)) { capture(s, s.st === 'free'); return; }
      if (s.st === 'free') { if (s.x < s.w && s.vx < 0) s.vx *= -.5; if (s.x > W - s.w && s.vx > 0) s.vx *= -.5; if (s.y < 80 && s.vy < 0) s.vy *= -.5; if (s.y > H - 20 && s.vy > 0) s.vy *= -.5; }
    }
    s.x += s.vx * dt; s.y += s.vy * dt;
  }
  function bind(s) {
    var el = s.el, gx = 0, gy = 0, r;
    s.grab = function (e) { r = hero.getBoundingClientRect();
      gx = s.x - (e.clientX - r.left); gy = s.y - (e.clientY - r.top); s.px = s.x; s.py = s.y; s.st = 'drag'; s.vx = s.vy = 0; s.wait = 0; el.classList.add('held'); el.classList.remove('out'); s.k = 1; focus(null, 9); wake(); };
    s.move = function (e) { if (s.st !== 'drag') return; r = hero.getBoundingClientRect(); s.px = e.clientX - r.left + gx; s.py = e.clientY - r.top + gy; };
    s.drop = function () {
      if (s.st !== 'drag') return; el.classList.remove('held'); ring.to = 0; s.st = 'free'; s.free = 2.4; s.vx = clamp(s.vx, -1900, 1900); s.vy = clamp(s.vy, -1900, 1900);
      if (s.noise && nd(s.x, s.y, R + s.w * .8 + 42, R + 62) < 1) reject(s, true);
      else if (!s.noise && nd(s.x, s.y, rx, ry) < 1.5) capture(s, true);
    };
    el.addEventListener('pointerdown', function (e) { if (e.button) return; el.setPointerCapture(e.pointerId); s.grab(e); });
    el.addEventListener('pointermove', s.move); el.addEventListener('pointerup', s.drop); el.addEventListener('pointercancel', s.drop);
    el.addEventListener('keydown', function (e) { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); wake(); if (s.noise) reject(s, true); else capture(s, true); });
  }

  /* ---------- draw ---------- */
  function paint() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    var i, p, b, B = [[], [], [], [], [], []], Z = [];
    for (i = 0; i < dust.length; i++) { p = dust[i]; if (p.mode === 2) { Z.push(p); continue; } b = p.a * p.life * clear(p.x, p.y); if (b > .03) (p.rel && nd(p.x, p.y, bx, by) < 1.6 ? Z : B[Math.min(5, b * 7.5 | 0)]).push(p); }
    ctx.lineCap = 'round'; ctx.strokeStyle = '#0A0A0A';
    for (i = 0; i < 6; i++) for (var z = 0; z < 2; z++) {
      ctx.globalAlpha = (i + .6) / 7.5; ctx.lineWidth = z ? 3 : 2.1; ctx.beginPath();
      for (b = 0; b < B[i].length; b++) { p = B[i][b]; if ((p.r > 1.2) != z) continue; var k = p.mode ? .055 : 0; ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * k + .01, p.y - p.vy * k); }
      ctx.stroke();
    }
    /* orbit */
    ctx.globalAlpha = 1;
    if (!narrow) { ctx.strokeStyle = '#C4E1FA'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.stroke(); }
    ctx.fillStyle = '#3FA0FA';
    for (i = 0; i < Z.length; i++) { p = Z[i]; ctx.globalAlpha = p.life * (p.mode === 2 ? .9 : 1); ctx.beginPath(); ctx.arc(p.x, p.y, p.mode === 2 ? p.r : 2, 0, TAU); ctx.fill(); }
    /* the pull, drawn while a relevant signal is held */
    for (i = 0; i < sig.length; i++) { p = sig[i]; if (p.st !== 'drag' || p.noise) continue; var a = Math.atan2(p.y - cy, p.x - cx); ctx.globalAlpha = .9; ctx.strokeStyle = '#006FD1'; ctx.lineWidth = 2; ctx.setLineDash([1, 7]); ctx.lineDashOffset = T * 40; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); ctx.stroke(); ctx.setLineDash([]); }
    ctx.globalAlpha = 1;
    for (i = 0; i < rip.length; i++) {
      p = rip[i]; k = 1 - Math.pow(1 - p.t, 3); a = 1 - p.t;
      if (p.big) { ctx.globalAlpha = a * .95; ctx.fillStyle = '#CFE6FB'; ctx.beginPath(); ctx.arc(cx, cy, R * .93, 0, TAU); ctx.fill(); }
      ctx.globalAlpha = a * (p.big ? .85 : .3); ctx.strokeStyle = '#3FA0FA'; ctx.lineWidth = (p.big ? 7 : 3) * a + .5; ctx.beginPath(); ctx.arc(cx, cy, R * (1.02 + (p.big ? .5 : .22) * k), 0, TAU); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    Vivo.draw(ctx, cx, cy, R / .385, still ? 4 : T - 16, { ang: ring.ang, amp: ring.amp, scale: ring.scale, strength: 2.1 });
    for (i = 0; i < sig.length; i++) { p = sig[i]; p.el.style.transform = 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px) translate(-50%,-50%) rotate(' + p.rot.toFixed(2) + 'deg) scale(' + p.k.toFixed(3) + ')'; p.el.style.opacity = p.wait > 0 ? 0 : p.o.toFixed(2); p.el.style.pointerEvents = p.wait > 0 || p.o < .3 ? 'none' : ''; }
  }
  function step(dt) {
    T += dt;
    ring.av += ((ring.to - ring.amp) * 120 - ring.av * 9) * dt; ring.amp += ring.av * dt; ring.sv += ((1 - ring.scale) * 130 - ring.sv * 9) * dt; ring.scale += ring.sv * dt;
    if (!still) stepDust(dt);
    for (var i = 0; i < sig.length; i++) stepSig(sig[i], dt);
    for (i = rip.length; i--;) { rip[i].t += dt / (rip[i].big ? 1.1 : .7); if (rip[i].t >= 1) rip.splice(i, 1); }
    focT -= dt; if (focT <= 0 && !still && T > 23) nextFocus();
    ptr.vx *= .9; ptr.vy *= .9;
    if (tell.at && T - tell.at > 6) { tell('Go on, try it. Drag a headline to the ring.', 'Vivo keeps what matters and screens out the rest.'); tell.at = 0; }
  }

  /* ---------- run ---------- */
  var raf = 0, last = 0, seen = true, calm = 0;
  function loop(now) {
    raf = 0; var dt = Math.min(.034, (now - last) / 1000 || .016); last = now;
    step(dt); paint();
    if (still) { calm = sig.some(function (s) { return s.st === 'drag'; }) ? 0 : calm + dt; if (calm > 4) return; }
    if (seen && !document.hidden) raf = requestAnimationFrame(loop);
  }
  function wake() { calm = 0; if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  function settle() { /* a composed frame for reduced motion, screenshots and first paint */
    var keep = still; still = false; for (var i = 0; i < 420; i++) { T += 1 / 30; stepDust(1 / 30); } T = 20; still = keep;
  }
  function pose(some) {
    if (!some && sig[0]) focus(sig[0], 9);
    (some || sig).forEach(function (s) {
      s.wait = 0; s.o = 1; s.k = 1;
      if (!s.noise) { var t = slot(s); s.st = 'orbit'; s.a = t[0]; s.q = t[1]; s.va = s.vq = 0; s.x = cx + Math.cos(s.a) * s.q * rx; s.y = cy + Math.sin(s.a) * s.q * ry; return; }
      s.st = 'posed'; s.rot = 0;
      if (narrow) { s.x = s.i ? W - s.w - 14 : s.w + 14; s.y = cy + R + (s.i ? 128 : 112); if (s.i) { s.rot = 5; s.o = .75; s.el.classList.add('out'); } }
      else { var P = [[s.w + 34, cy - 96], [W - s.w - 34, cy - 150], [s.w + 70, cy + 168], [W - s.w - 96, cy + 176]][s.i]; s.x = P[0]; s.y = P[1]; if (s.i > 1) { s.rot = s.i === 2 ? -6 : 7; s.o = .8; s.el.classList.add('out'); } }
    });
  }
  var stepReal = stepSig; stepSig = function (s, dt) { if (s.st !== 'posed') stepReal(s, dt); };

  function build() {
    sig.forEach(function (s) { s.el.remove(); }); sig = []; foc = null; focT = 9; focI = 1; rip = []; layout(); seedDust(); settle();
    REL.slice(0, narrow ? 4 : 6).forEach(function (d, i) { make(d, false, i); });
    for (var i = 0; i < (narrow ? 2 : 4); i++) make({ t: JUNK[i] }, true, i);
    junkN = 0; sig.forEach(function (s) { spawn(s, true); });
    if (still) { pose(); paint(); } else wake();
  }
  var bw = 0, tm;
  function ready() { bw = innerWidth; build(); }
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(ready);
  addEventListener('resize', function () { clearTimeout(tm); tm = setTimeout(function () { if (innerWidth !== bw) ready(); else { layout(); if (still) { pose(); paint(); } } }, 120); });
  hero.addEventListener('pointermove', function (e) { if (e.pointerType === 'touch') return; var r = hero.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (ptr.x > -900) { ptr.vx += (x - ptr.x) * 6; ptr.vy += (y - ptr.y) * 6; } ptr.x = x; ptr.y = y; });
  /* Touch on the canvas: near a headline it picks it up, anywhere else it scrolls the page like normal. */
  var got = null, sy = 0, sv = 0, st = 0;
  cv.addEventListener('pointerdown', function (e) {
    if (e.button) return; var r = hero.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, best = null, d;
    sig.forEach(function (s) { if (s.wait > 0 || s.o < .5 || s.st === 'fall' || s.st === 'sink') return; d = Math.max(Math.abs(x - s.x) - s.w, 0) + Math.max(Math.abs(y - s.y) - 20, 0); if (d < 24 && (!best || d < best[1])) best = [s, d]; });
    if (!best && e.pointerType !== 'touch') return;
    cv.setPointerCapture(e.pointerId); got = best ? best[0] : 'page'; sy = e.clientY; sv = 0; st = e.timeStamp; if (best) got.grab(e);
  });
  cv.addEventListener('pointermove', function (e) {
    if (!got) return; if (got !== 'page') { got.move(e); return; }
    var d = sy - e.clientY, q = Math.max(1, e.timeStamp - st); sy = e.clientY; st = e.timeStamp; sv += (d / q - sv) * .5; scrollBy({ top: d, behavior: 'instant' });
  });
  function letGo() {
    var g = got; got = null; if (!g) return; if (g !== 'page') { g.drop(); return; }
    var was = performance.now(); if (Math.abs(sv) > .15) requestAnimationFrame(function glide(n) { if (got) return; scrollBy({ top: sv * (n - was), behavior: 'instant' }); sv *= Math.exp(-(n - was) / 325); was = n; if (Math.abs(sv) > .03) requestAnimationFrame(glide); });
  }
  cv.addEventListener('pointerup', letGo); cv.addEventListener('pointercancel', letGo);
  hero.addEventListener('pointerleave', function () { ptr.x = ptr.y = -999; });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; if (seen && !still && sig.length) wake(); }).observe(hero);
  document.addEventListener('visibilitychange', function () { if (!document.hidden && !still && sig.length) wake(); });
}());
