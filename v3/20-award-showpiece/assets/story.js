/* The story canvas: one particle system, six stages, driven by scroll.
   0 field of sources, 1 the 52 Thursdays, 2 the radar, 3 Vivo's ring holding the Ambition,
   4 the inbox sort, 5 the decision drawn in dots.
   Motion mode (.fx): one sticky canvas, cursor and scroll aware.
   Still mode (.still: reduced motion or ?static=1): every stage drawn once in its own frame.
   No JS: the page shows pre-rendered PNG frames instead. */
(function(){
  var root = document.documentElement;
  var still = root.classList.contains('still');
  var story = document.getElementById('story');
  if (!story) return;
  var test = document.createElement('canvas');
  if (!test.getContext || !test.getContext('2d')){ root.className = root.className.replace(/\b(fx|still)\b/, 'nojs'); return; }

  var steps = Array.prototype.slice.call(story.querySelectorAll('.step'));
  var NST = 6;

  /* ---------- helpers ---------- */
  function mulberry32(a){ return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function clamp(v, a, b){ return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t){ return a + (b - a) * t; }
  function ease(t){ return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function hex(h){ return [parseInt(h.substr(1,2),16), parseInt(h.substr(3,2),16), parseInt(h.substr(5,2),16)]; }
  function rgb(c){ return 'rgb(' + (c[0]|0) + ',' + (c[1]|0) + ',' + (c[2]|0) + ')'; }
  var STOPS = [[0, hex('#A9D6FF')], [0.3, hex('#3FA0FA')], [0.72, hex('#0082E6')], [1, hex('#004288')]];
  function grad(t){
    for (var i = 1; i < STOPS.length; i++){
      if (t <= STOPS[i][0]){ var a = STOPS[i-1], b = STOPS[i], k = (t - a[0]) / (b[0] - a[0]);
        return [lerp(a[1][0], b[1][0], k), lerp(a[1][1], b[1][1], k), lerp(a[1][2], b[1][2], k)]; }
    }
    return STOPS[3][1];
  }

  /* palette: fixed colours, then 8 steps of the Vivo gradient */
  var INK = 0, GREY = 1, UI = 2, RED = 3, RING = 4, NRING = 8;
  var PAL = [rgb(hex('#DDE5EC')), rgb(hex('#56616C')), rgb(hex('#3FA0FA')), rgb(hex('#FF5B3F'))];
  for (var g = 0; g < NRING; g++) PAL.push(rgb(grad(g / (NRING - 1))));
  var ALEV = 10;

  var MONO = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
  var SANS = 'Inter, system-ui, -apple-system, "Segoe UI", sans-serif';
  function fMono(s){ return '400 ' + s + 'px ' + MONO; }
  function fMonoB(s){ return '500 ' + s + 'px ' + MONO; }
  function fSans(s, w){ return (w || 500) + ' ' + s + 'px ' + SANS; }
  function wrap(ctx, text, maxW){
    var words = text.split(' '), lines = [], line = '';
    for (var i = 0; i < words.length; i++){
      var t = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(t).width > maxW && line){ lines.push(line); line = words[i]; } else line = t;
    }
    if (line) lines.push(line);
    return lines;
  }
  function spaced(ctx, text, x, y, track){ /* letter-spaced mono labels */
    var cx = x;
    for (var i = 0; i < text.length; i++){ ctx.fillText(text[i], cx, y); cx += ctx.measureText(text[i]).width + track; }
    return cx - x;
  }
  function spacedW(ctx, text, track){ var w = 0; for (var i = 0; i < text.length; i++) w += ctx.measureText(text[i]).width + track; return w; }

  /* ---------- particle pool ---------- */
  var vw = window.innerWidth;
  var N = vw < 600 ? 2400 : vw < 1100 ? 4200 : 8000;
  var rand = mulberry32(20261216);
  var U = []; for (var q = 0; q < 6; q++){ U.push(new Float32Array(N)); for (var i = 0; i < N; i++) U[q][i] = rand(); }
  var u1 = U[0], u2 = U[1], u3 = U[2], u4 = U[3], u5 = U[4], u6 = U[5];

  /* ---------- a Scene owns one canvas and its stage targets ---------- */
  function Scene(canvas, opts){
    this.c = canvas; this.ctx = canvas.getContext('2d');
    this.fixed = opts.fixed; /* stage index for still frames, or undefined for the live canvas */
    this.live = opts.live;
    var n = N;
    this.tx = []; this.ty = []; this.ta = []; this.ts = []; this.tc = [];
    for (var k = 0; k < NST; k++){ this.tx.push(new Float32Array(n)); this.ty.push(new Float32Array(n)); this.ta.push(new Float32Array(n)); this.ts.push(new Float32Array(n)); this.tc.push(new Uint8Array(n)); }
    this.ringR = new Uint8Array(n); /* 1 if the particle sits on Vivo's ring in stage 3 */
    this.ox = new Float32Array(n); this.oy = new Float32Array(n);
    this.paths = []; this.big = [];
  }

  Scene.prototype.size = function(){
    var c = this.c, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var W = c.clientWidth, H = c.clientHeight;
    if (!W || !H) return false;
    this.W = W; this.H = H; this.dpr = dpr;
    c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    this.phone = (this.live ? window.innerWidth : W) < 900;
    var head = 68;
    if (this.live){
      if (!this.phone){
        this.art = {x: W * 0.12, y: H * 0.315, w: W * 0.76, h: H * 0.475};
      } else {
        this.art = {x: 16, y: Math.max(200, H * 0.25), w: W - 32, h: H * 0.47};
      }
      this.field = {x: 0, y: 0, w: W, h: H};
    } else {
      var p = Math.max(14, W * 0.045);
      this.art = {x: p, y: p, w: W - 2 * p, h: H - 2 * p};
      this.field = {x: 0, y: 0, w: W, h: H};
    }
    this.layout();
    return true;
  };

  Scene.prototype.set = function(k, i, x, y, a, s, c){ this.tx[k][i] = x; this.ty[k][i] = y; this.ta[k][i] = a; this.ts[k][i] = s; this.tc[k][i] = c; };

  Scene.prototype.layout = function(){
    var A = this.art, F = this.field, ph = this.phone, i, k;
    var ctx = this.ctx;
    var dot = ph ? 1.6 : 1.9;

    /* stage 0: the field of sources */
    for (i = 0; i < N; i++){
      var fx = F.x + u1[i] * F.w, fy = F.y + u2[i] * F.h;
      this.set(0, i, fx, fy, 0.16 + 0.6 * u3[i] * u3[i] + 0.12, dot, INK);
    }
    var redX = this.live && !ph ? F.w * 0.76 : F.x + F.w * 0.7, redY = this.live && !ph ? F.h * 0.4 : F.y + F.h * 0.3;
    if (this.live && ph){ redX = F.w * 0.74; redY = F.h * 0.2; }
    this.set(0, 0, redX, redY, 1, ph ? 6 : 7, RED);

    /* ghost helper: particle stays in the field, very faint */
    var self = this;
    function ghost(k, i, a){ self.set(k, i, self.tx[0][i], self.ty[0][i], a == null ? 0.045 : a, dot * 0.9, GREY); }

    /* stage 1: two rows of 52 weeks */
    var colW = A.w / 52, p = clamp(Math.floor(colW * 0.36), ph ? 2.6 : 3.2, 6);
    if (ph) p = Math.max(2.6, Math.min(4, A.h / 120));
    var wide = colW >= 10 ? 2 : 1;
    var rowH = A.h * 0.27;
    var y1 = A.y + A.h * (ph ? 0.43 : 0.42), y2 = A.y + A.h * (ph ? 0.88 : 0.86);
    var tall1 = Math.floor(rowH / p), stub = 3;
    var row1 = 51 * stub * wide + tall1 * wide;
    var c2 = Math.min(Math.floor((rowH * 0.85) / p), Math.floor((N * 0.85 - row1) / (52 * wide)));
    this.wk = {colW: colW, p: p, y1: y1, y2: y2, tall1: tall1, c2: c2, wide: wide};
    i = 1;
    function colX(w){ return A.x + (w - 0.5) * colW; }
    for (var w = 1; w <= 52; w++){
      var h1 = w === 52 ? tall1 : stub;
      for (var r = 0; r < h1; r++) for (var s = 0; s < wide; s++){ if (i >= N) break;
        this.set(1, i, colX(w) + (s - (wide - 1) / 2) * p, y1 - r * p, w === 52 ? 0.95 : 0.35, dot + 0.5, w === 52 ? INK : GREY); i++; }
    }
    for (w = 1; w <= 52; w++){
      for (r = 0; r < c2; r++) for (s = 0; s < wide; s++){ if (i >= N) break;
        this.set(1, i, colX(w) + (s - (wide - 1) / 2) * p, y2 - r * p, w === 9 ? 1 : 0.62 + 0.3 * (r / c2), dot + 0.5, UI); i++; }
    }
    for (; i < N; i++) ghost(1, i);
    this.set(1, 0, colX(9), y1 - stub * p - 12, 1, ph ? 6 : 7, RED);

    /* stage 2: the radar, signals placed by relevance to the Ambition */
    var cx = A.x + A.w / 2, cy = A.y + A.h / 2, R = Math.min(A.w * 0.5, A.h * (this.live ? 0.56 : 0.47)) * (ph ? 0.92 : 1);
    this.rad = {cx: cx, cy: cy, R: R};
    var S = Math.round(N * 0.022);
    this.angle2 = new Float32Array(N);
    for (i = 1; i < N; i++){
      var ang = u5[i] * Math.PI * 2;
      this.angle2[i] = ang;
      if (i <= S){
        var rr = R * (0.14 + 0.84 * Math.pow(u4[i], 0.75));
        this.set(2, i, cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr, 0.55 + 0.45 * (1 - rr / R), ph ? 3 : 3.4, UI);
      } else if (u6[i] < 0.1){
        var ri = R * (0.3 + 0.68 * Math.sqrt(u4[i]));
        this.set(2, i, cx + Math.cos(ang) * ri, cy + Math.sin(ang) * ri, 0.1, dot, GREY);
      } else {
        var ro = R * (1.06 + 0.62 * Math.pow(u4[i], 1.4));
        this.set(2, i, cx + Math.cos(ang) * ro, cy + Math.sin(ang) * ro, 0.08 + 0.3 * u3[i] * (1.5 - ro / R / 1.4), dot, INK);
      }
    }
    this.set(2, 0, cx + Math.cos(-0.75) * R * 0.2, cy + Math.sin(-0.75) * R * 0.2, 1, ph ? 6 : 7, RED);

    /* stage 3: Vivo's ring (positions computed per frame, it slowly turns) */
    var RR = Math.min(A.w * 0.5, A.h * 0.5) * (ph ? 0.84 : 0.82);
    this.ring = {cx: cx, cy: cy, R: RR, th: RR * 0.15};
    for (i = 1; i < N; i++){
      this.ringR[i] = u6[i] < 0.86 ? 1 : 0;
      if (!this.ringR[i]) ghost(3, i, 0.035);
      else this.set(3, i, cx, cy, 0.5 + 0.45 * u5[i], ph ? 1.8 : 2.1, RING);
    }
    this.ringR[0] = 0;
    this.set(3, 0, cx + Math.cos(-0.62) * RR, cy + Math.sin(-0.62) * RR, 1, ph ? 7 : 8, RED);

    /* stage 4: the inbox, sorted into three cards, noise filtered below */
    var gap = A.h * 0.03, cardH = A.h * (ph ? 0.22 : 0.215), top = A.y + A.h * 0.02;
    this.cards = [];
    var kinds = [UI, INK, GREY], alphas = [0.95, 0.85, 0.42];
    i = 1;
    for (var cI = 0; cI < 3; cI++){
      var cy0 = top + cI * (cardH + gap);
      var IW = Math.min(A.w, ph ? A.w : 860), IX = A.x + (A.w - IW) / 2;
      var card = {x: IX, y: cy0, w: IW, h: cardH};
      this.cards.push(card);
      var wx0 = card.x + card.w * (ph ? 0.7 : 0.64), wx1 = card.x + card.w - (ph ? 12 : 22);
      var wy0 = card.y + (ph ? 14 : 22), wy1 = card.y + card.h - (ph ? 14 : 22);
      var pp = ph ? 4.2 : 5.4;
      for (var yy = wy0; yy <= wy1; yy += pp) for (var xx = wx0; xx <= wx1; xx += pp){ if (i >= N) break;
        this.set(4, i, xx, yy, alphas[cI] * (0.7 + 0.3 * u3[i]), ph ? 2.2 : 2.8, kinds[cI]); i++; }
    }
    var fy0 = top + 3 * (cardH + gap) + gap * 1.2, fy1 = A.y + A.h - 4;
    var IW2 = Math.min(A.w, ph ? A.w : 860), IX2 = A.x + (A.w - IW2) / 2;
    this.filt = {y0: fy0, y1: fy1, x: IX2, w: IW2};
    for (; i < N; i++){
      this.set(4, i, IX2 + u1[i] * IW2, fy0 + 26 + Math.pow(u2[i], 0.7) * Math.max(10, fy1 - fy0 - 26), 0.07 + 0.2 * u3[i], dot * 0.9, GREY);
    }
    var c0 = this.cards[0];
    this.set(4, 0, c0.x + 20, c0.y + c0.h / 2, 1, 0.01, RED); /* hidden: a red bar is drawn instead */
    this.set(4, 0, c0.x + c0.w * (ph ? 0.7 : 0.64) - (ph ? 12 : 18), c0.y + (ph ? 15 : 24), 1, ph ? 6 : 7, RED);

    /* stage 5: the decision, the number drawn in dots */
    var numY = A.y + A.h * (ph ? 0.47 : 0.5), numH = A.h * (ph ? 0.2 : 0.24);
    var off = document.createElement('canvas');
    var octx = off.getContext('2d');
    var label = 'SDS-2026-014';
    var fs = 100; octx.font = fMonoB(fs);
    var tw = octx.measureText(label).width;
    fs = Math.min(fs * (A.w * 0.98) / tw, numH * 1.25);
    octx.font = fMonoB(fs); tw = octx.measureText(label).width;
    off.width = Math.ceil(tw) + 4; off.height = Math.ceil(fs * 1.2);
    octx.font = fMonoB(fs); octx.textBaseline = 'middle'; octx.fillStyle = '#000';
    octx.fillText(label, 2, off.height / 2);
    var img = octx.getImageData(0, 0, off.width, off.height).data;
    var step = 2, pts;
    for (;;){
      pts = [];
      for (var py = 0; py < off.height; py += step) for (var px = 0; px < off.width; px += step){
        if (img[(py * off.width + px) * 4 + 3] > 140) pts.push(px, py);
      }
      if (pts.length / 2 <= N * 0.82 || step > 10) break;
      step += 0.5; step = Math.round(step * 2) / 2;
      if (step % 1){ step = Math.ceil(step); }
    }
    var ox0 = A.x + (A.w - off.width) / 2, oy0 = numY - off.height / 2;
    this.num = {x: ox0, y: oy0, w: off.width, h: off.height, fs: fs};
    var order = []; for (i = 0; i < pts.length / 2; i++) order.push(i);
    var rr2 = mulberry32(14); for (i = order.length - 1; i > 0; i--){ var j = Math.floor(rr2() * (i + 1)); var t = order[i]; order[i] = order[j]; order[j] = t; }
    var M = Math.min(order.length, N - 1);
    for (i = 1; i < N; i++){
      if (i - 1 < M){ var o = order[i - 1]; this.set(5, i, ox0 + pts[o * 2], oy0 + pts[o * 2 + 1], 0.78 + 0.22 * u3[i], Math.max(1.6, step * 0.82), UI); }
      else ghost(5, i, 0.04);
    }
    this.set(5, 0, ox0 + off.width + Math.max(6, step * 2), oy0 + off.height * 0.72, 1, 0.01, UI);
    if (M > 0){ var o0 = order[0]; this.set(5, 0, ox0 + pts[o0 * 2], oy0 + pts[o0 * 2 + 1], 1, Math.max(1.6, step * 0.82), UI); }
    this.dec = {numY: numY, numH: off.height};
  };

  /* ring position for particle i at time T */
  Scene.prototype.ringPos = function(i, T, out){
    var r = this.ring;
    var a = u1[i] * Math.PI * 2 + T * 0.06 * (u2[i] < 0.5 ? 1 : 0.8);
    var wob = 1 + 0.035 * Math.sin(2 * a + 0.9 + T * 0.25) + 0.02 * Math.sin(3 * a - T * 0.4);
    var g = (u2[i] + u3[i] + u4[i] - 1.5) / 1.5;
    var rad = r.R * wob + g * r.th;
    var x = r.cx + Math.cos(a) * rad, y = r.cy + Math.sin(a) * rad;
    out[0] = x; out[1] = y;
    var t = clamp(0.5 + ((x - r.cx) + (y - r.cy)) / (2.5 * r.R), 0, 1);
    out[2] = RING + Math.round(t * (NRING - 1));
  };

  /* ---------- drawing ---------- */
  var tmpA = [0, 0, 0], tmpB = [0, 0, 0];
  Scene.prototype.draw = function(sv, T, ptr, pulses){
    var ctx = this.ctx, dpr = this.dpr, W = this.W, H = this.H;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    var k = Math.floor(sv); if (k >= NST - 1) k = NST - 2; if (k < 0) k = 0;
    var f = clamp(sv - k, 0, 1);
    var still = !this.live;

    /* overlays under the dots */
    for (var st = 0; st < NST; st++){
      var vis = clamp(1 - Math.abs(sv - st) / 0.42, 0, 1);
      if (vis > 0.01) this.under(st, vis, T);
    }

    var paths = this.paths; for (var b = 0; b < PAL.length * ALEV; b++) paths[b] = null;
    var big = this.big; big.length = 0;
    var txA = this.tx[k], tyA = this.ty[k], taA = this.ta[k], tsA = this.ts[k], tcA = this.tc[k];
    var txB = this.tx[k + 1], tyB = this.ty[k + 1], taB = this.ta[k + 1], tsB = this.ts[k + 1], tcB = this.tc[k + 1];
    var ringA = k === 3, ringB = k + 1 === 3;
    var drift = still ? 0 : (k === 0 ? (1 - f) : 0) * 2.6 + 0.5;
    var px = ptr && ptr.on ? ptr.x : -9999, py = ptr && ptr.on ? ptr.y : -9999, PR = this.phone ? 70 : 92, PR2 = PR * PR;
    var ox = this.ox, oy = this.oy;
    var sweep = (T * 0.9) % (Math.PI * 2);
    var radarVis = k === 2 ? 1 - f : (k + 1 === 2 ? f : 0);

    for (var i = 0; i < N; i++){
      var t = still ? f : ease(clamp((f - 0.1 - u3[i] * 0.3) / 0.5, 0, 1));
      var ax, ay, bx, by, ca, cb;
      if (ringA && this.ringR[i]){ this.ringPos(i, T, tmpA); ax = tmpA[0]; ay = tmpA[1]; ca = tmpA[2]; } else { ax = txA[i]; ay = tyA[i]; ca = tcA[i]; }
      if (ringB && this.ringR[i]){ this.ringPos(i, T, tmpB); bx = tmpB[0]; by = tmpB[1]; cb = tmpB[2]; } else { bx = txB[i]; by = tyB[i]; cb = tcB[i]; }
      var x, y;
      if (t <= 0){ x = ax; y = ay; } else if (t >= 1){ x = bx; y = by; }
      else {
        var dx = bx - ax, dy = by - ay, arc = Math.sin(Math.PI * t) * (u4[i] - 0.5) * 0.55;
        x = ax + dx * t - dy * arc; y = ay + dy * t + dx * arc;
      }
      if (drift){ x += Math.sin(T * (0.4 + u4[i] * 0.6) + u5[i] * 20) * drift; y += Math.cos(T * (0.35 + u1[i] * 0.5) + u2[i] * 20) * drift; }
      var a = taA[i] + (taB[i] - taA[i]) * t, sz = tsA[i] + (tsB[i] - tsA[i]) * t, c = t < 0.5 ? ca : cb;

      /* radar sweep: signals brighten as the beam passes */
      if (radarVis > 0 && c === UI && !still){
        var an = this.angle2[i], d = sweep - an; d = ((d % 6.2832) + 6.2832) % 6.2832;
        if (d < 0.9) a = Math.min(1, a + (1 - d / 0.9) * 0.6 * radarVis), sz += (1 - d / 0.9) * 1.6 * radarVis;
      }

      /* cursor pushes dots aside, click sends a ripple */
      if (this.live){
        var tx = 0, ty = 0, ddx = x - px, ddy = y - py, d2 = ddx * ddx + ddy * ddy;
        if (ptr && ptr.down){
          var GR = PR * 2.6;
          if (d2 < GR * GR && d2 > 0.01){ var gd = Math.sqrt(d2), gf = (1 - gd / GR); gf = Math.min(gd * 0.85, gf * gf * 150 + 10 * gf); tx = -ddx / gd * gf; ty = -ddy / gd * gf; }
        } else if (d2 < PR2 && d2 > 0.01){ var dd = Math.sqrt(d2), fo = (1 - dd / PR); fo = fo * fo * 34; tx = ddx / dd * fo; ty = ddy / dd * fo; }
        for (var pI = 0; pI < pulses.length; pI++){
          var P = pulses[pI], qx = x - P.x, qy = y - P.y, qd = Math.sqrt(qx * qx + qy * qy) + 0.001, front = (T - P.t) * 620, band = qd - front;
          if (band > -90 && band < 90){ var amp = Math.exp(-band * band / 1800) * 26 * Math.max(0, 1 - (T - P.t) / 1.4); tx += qx / qd * amp; ty += qy / qd * amp; }
        }
        var ke = ptr && ptr.down ? 0.08 : 0.14; ox[i] += (tx - ox[i]) * ke; oy[i] += (ty - oy[i]) * ke;
        x += ox[i]; y += oy[i];
      }

      if (a < 0.02) continue;
      if (sz >= 4.5){ big.push(x, y, sz, c, a); continue; }
      var key = c * ALEV + Math.min(ALEV - 1, Math.round(a * (ALEV - 1)));
      var path = paths[key] || (paths[key] = new Path2D());
      path.rect(x - sz / 2, y - sz / 2, sz, sz);
    }
    for (b = 0; b < paths.length; b++){
      if (!paths[b]) continue;
      ctx.globalAlpha = (b % ALEV) / (ALEV - 1);
      var pc = Math.floor(b / ALEV);
      ctx.globalCompositeOperation = pc >= RING ? 'lighter' : 'source-over';
      ctx.fillStyle = PAL[pc];
      ctx.fill(paths[b]);
    }
    ctx.globalCompositeOperation = 'source-over';
    for (b = 0; b < big.length; b += 5){
      ctx.globalAlpha = big[b + 4]; ctx.fillStyle = PAL[big[b + 3]];
      ctx.beginPath(); ctx.arc(big[b], big[b + 1], big[b + 2] / 2, 0, 6.2832); ctx.fill();
      if (big[b + 3] === RED && !still){ /* the signal we follow pulses gently */
        ctx.globalAlpha = 0.25 * (0.5 + 0.5 * Math.sin(T * 3)); ctx.beginPath(); ctx.arc(big[b], big[b + 1], big[b + 2] * 1.3, 0, 6.2832); ctx.fill();
      }
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';

    for (st = 0; st < NST; st++){
      vis = clamp(1 - Math.abs(sv - st) / 0.42, 0, 1);
      if (vis > 0.01) this.over(st, vis, T);
    }
  };

  /* drawings beneath the dots */
  Scene.prototype.under = function(st, vis, T){
    var ctx = this.ctx, A = this.art, ph = this.phone;
    ctx.save(); ctx.globalAlpha = vis;
    if (st === 2){
      var r = this.rad;
      ctx.strokeStyle = 'rgba(63,160,250,0.3)'; ctx.lineWidth = 1;
      for (var q = 1; q <= 4; q++){ ctx.beginPath(); ctx.arc(r.cx, r.cy, r.R * q / 4, 0, 6.2832); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(63,160,250,0.16)';
      ctx.beginPath(); ctx.moveTo(r.cx - r.R, r.cy); ctx.lineTo(r.cx + r.R, r.cy); ctx.moveTo(r.cx, r.cy - r.R); ctx.lineTo(r.cx, r.cy + r.R); ctx.stroke();
      if (this.live && ctx.createConicGradient){
        var sw = (T * 0.9) % 6.2832;
        var cg = ctx.createConicGradient(sw - 0.9, r.cx, r.cy);
        cg.addColorStop(0, 'rgba(0,130,230,0)'); cg.addColorStop(0.143, 'rgba(63,160,250,0.22)'); cg.addColorStop(0.144, 'rgba(0,130,230,0)'); cg.addColorStop(1, 'rgba(0,130,230,0)');
        ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(r.cx, r.cy, r.R, 0, 6.2832); ctx.fill();
      }
      /* the Ambition at the centre */
      var g = ctx.createLinearGradient(r.cx - 14, r.cy - 14, r.cx + 14, r.cy + 14);
      g.addColorStop(0, '#A9D6FF'); g.addColorStop(0.3, '#3FA0FA'); g.addColorStop(0.72, '#0082E6'); g.addColorStop(1, '#004288');
      ctx.strokeStyle = g; ctx.lineWidth = ph ? 3 : 4; ctx.beginPath(); ctx.arc(r.cx, r.cy, ph ? 10 : 13, 0, 6.2832); ctx.stroke();
    }
    if (st === 3){
      var rg = this.ring, gl = ctx.createRadialGradient(rg.cx, rg.cy, rg.R * 0.55, rg.cx, rg.cy, rg.R * 1.45);
      gl.addColorStop(0, 'rgba(0,130,230,0)'); gl.addColorStop(0.42, 'rgba(0,130,230,0.26)'); gl.addColorStop(0.62, 'rgba(63,160,250,0.1)'); gl.addColorStop(1, 'rgba(0,66,136,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(rg.cx, rg.cy, rg.R * 1.45, 0, 6.2832); ctx.fill();
      var gi = ctx.createRadialGradient(rg.cx, rg.cy, 0, rg.cx, rg.cy, rg.R * 0.8);
      gi.addColorStop(0, 'rgba(5,8,12,0.75)'); gi.addColorStop(1, 'rgba(5,8,12,0)');
      ctx.fillStyle = gi; ctx.beginPath(); ctx.arc(rg.cx, rg.cy, rg.R * 0.8, 0, 6.2832); ctx.fill();
    }
    if (st === 4){
      for (var c = 0; c < this.cards.length; c++){
        var cd = this.cards[c];
        ctx.fillStyle = 'rgba(14,20,28,0.94)';
        ctx.strokeStyle = c === 0 ? 'rgba(63,160,250,0.6)' : 'rgba(230,235,240,0.16)'; ctx.lineWidth = 1;
        roundRect(ctx, cd.x + 0.5, cd.y + 0.5, cd.w - 1, cd.h - 1, 6); ctx.fill(); ctx.stroke();
        ctx.fillStyle = ['#3FA0FA', '#E6EBF0', '#56616C'][c];
        ctx.fillRect(cd.x, cd.y + 8, 3, cd.h - 16);
      }
      var f = this.filt;
      ctx.strokeStyle = 'rgba(230,235,240,0.22)'; ctx.setLineDash([3, 4]);
      roundRect(ctx, f.x + 0.5, f.y0 + 0.5, f.w - 1, f.y1 - f.y0 - 1, 6); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.restore();
  };
  function roundRect(ctx, x, y, w, h, r){ ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

  /* labels and text above the dots */
  Scene.prototype.over = function(st, vis, T){
    var ctx = this.ctx, A = this.art, ph = this.phone, F = this.field;
    ctx.save(); ctx.globalAlpha = vis; ctx.textBaseline = 'alphabetic';
    var ms = ph ? 9.5 : 11, tr = ph ? 0.9 : 1.4;
    if (st === 0 && !(this.live && ph)){
      ctx.font = fMono(ms); ctx.fillStyle = '#8A949E';
      var lab = 'THOUSANDS OF SOURCES · ONE MATTERS TO YOU';
      var lw = spacedW(ctx, lab, tr);
      var lx = this.live ? F.w - lw - 40 : F.x + F.w - lw - 16, ly = this.live ? 68 + 44 : F.h - 16;
      if (this.live){ ctx.fillStyle = 'rgba(5,8,12,0.86)'; ctx.fillRect(lx - 10, ly - 16, lw + 20, 24); ctx.fillStyle = '#8A949E'; }
      spaced(ctx, lab, lx, ly, tr);
      /* a hint next to the red dot */
      var rx = this.tx[0][0], ry = this.ty[0][0];
      ctx.strokeStyle = 'rgba(255,91,63,0.6)'; ctx.lineWidth = 1;
      ctx.font = fMono(ms); ctx.fillStyle = '#FF5B3F';
      var hint = 'THIS ONE', hw = spacedW(ctx, hint, tr);
      if (rx + 60 + hw <= F.x + F.w - 12){ ctx.beginPath(); ctx.moveTo(rx + 9, ry - 9); ctx.lineTo(rx + 34, ry - 34); ctx.lineTo(rx + 52, ry - 34); ctx.stroke(); }
      var hx = rx + 60, rEdge = F.x + F.w - 12;
      if (hx + hw > rEdge){ hx = rx - 60 - hw; ctx.beginPath(); ctx.moveTo(rx - 9, ry - 9); ctx.lineTo(rx - 34, ry - 34); ctx.lineTo(rx - 52, ry - 34); ctx.stroke(); }
      ctx.fillStyle = 'rgba(5,8,12,0.86)'; ctx.fillRect(hx - 6, ry - 46, hw + 12, 20);
      ctx.fillStyle = '#FF5B3F'; spaced(ctx, hint, hx, ry - 31, tr);
    }
    if (st === 1){
      var wk = this.wk, colW = wk.colW;
      var cx = function(w){ return A.x + (w - 0.5) * colW; };
      ctx.font = fMono(ms); ctx.fillStyle = '#A3ADB7';
      spaced(ctx, 'ONCE A YEAR', A.x, wk.y1 - wk.tall1 * wk.p - 14, tr);
      ctx.fillStyle = '#5DB0FF';
      spaced(ctx, 'EVERY WEEK', A.x, wk.y2 - wk.c2 * wk.p - 14, tr);
      /* week 9 to week 52 */
      var yb = wk.y1 + (ph ? 14 : 18);
      ctx.strokeStyle = '#FF5B3F'; ctx.lineWidth = 1.2; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(cx(9), yb); ctx.lineTo(cx(52), yb); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(cx(9), yb - 5); ctx.lineTo(cx(9), yb + 5); ctx.moveTo(cx(52), yb - 5); ctx.lineTo(cx(52), yb + 5); ctx.stroke();
      ctx.font = fSans(ph ? 12 : 14, 500); ctx.fillStyle = '#E6EBF0';
      var t1 = 'Waits 43 weeks for the review';
      var t1w = ctx.measureText(t1).width;
      ctx.fillText(t1, (cx(9) + cx(52)) / 2 - t1w / 2, yb + (ph ? 18 : 24));
      ctx.font = fSans(ph ? 12 : 14, 500); ctx.fillStyle = '#FF5B3F';
      ctx.fillText('Change spotted, week 9', cx(9) + 12, this.ty[1][0] + 5);
      /* weekly row: on the agenda that Thursday */
      var top9 = wk.y2 - wk.c2 * wk.p;
      ctx.strokeStyle = '#FF5B3F'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(cx(9), top9 - 8, ph ? 5 : 6, 0, 6.2832); ctx.stroke();
      ctx.fillStyle = '#5DB0FF'; ctx.font = fSans(ph ? 12 : 14, 500);
      ctx.fillText('On the agenda that Thursday', cx(9) + 12, top9 - 3);
      ctx.font = fMono(ph ? 9 : 10); ctx.fillStyle = '#8A949E';
      var yl = wk.y2 + (ph ? 16 : 20);
      spaced(ctx, 'WK 1', cx(1) - 3, yl, 0.6); spaced(ctx, 'WK 9', cx(9) - 3, yl, 0.6);
      var l52 = spacedW(ctx, 'WK 52', 0.6); spaced(ctx, 'WK 52', cx(52) - l52 + 3, yl, 0.6);
    }
    if (st === 2){
      var r = this.rad;
      ctx.font = fMono(ms); ctx.fillStyle = '#5DB0FF';
      var am = 'YOUR AMBITION', aw = spacedW(ctx, am, tr);
      spaced(ctx, am, r.cx - aw / 2, r.cy + (ph ? 26 : 34), tr);
      ctx.fillStyle = '#8A949E';
      var nz = 'NOISE STAYS OUT HERE', nw = spacedW(ctx, nz, tr);
      var nx = Math.min(A.x + A.w - nw, r.cx + r.R * 0.78), ny = r.cy + r.R * 1.02 + 6;
      ctx.fillStyle = 'rgba(5,8,12,0.86)'; ctx.fillRect(nx - 8, ny - 14, nw + 16, 21);
      ctx.fillStyle = '#8A949E'; spaced(ctx, nz, nx, ny, tr);
      /* call-out for the rival signal */
      var sx = this.tx[2][0], sy = this.ty[2][0];
      var ex = Math.min(sx + r.R * 0.55, A.x + A.w - (ph ? 186 : 252)), ey = sy - r.R * 0.32;
      ctx.strokeStyle = 'rgba(255,91,63,0.7)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(sx + 6, sy - 6); ctx.lineTo(ex, ey); ctx.lineTo(ex + 14, ey); ctx.stroke();
      var bw = ph ? 170 : 236;
      ctx.font = fSans(ph ? 12 : 14, 500);
      var lines = wrap(ctx, 'Rival offers free remote monitoring with every contract', bw - 20);
      var lh = ph ? 15 : 18, bh = 30 + lines.length * lh + (ph ? 2 : 6);
      ctx.fillStyle = 'rgba(12,17,24,0.94)'; ctx.strokeStyle = 'rgba(255,91,63,0.5)';
      roundRect(ctx, ex + 14, ey - 18, bw, bh, 5); ctx.fill(); ctx.stroke();
      ctx.font = fMono(ph ? 9 : 10); ctx.fillStyle = '#FF5B3F'; spaced(ctx, ph ? 'CLOSE TO THE MIDDLE' : 'SIGNAL · CLOSE TO THE MIDDLE', ex + 24, ey, ph ? 0.5 : 1);
      ctx.font = fSans(ph ? 12 : 14, 500); ctx.fillStyle = '#E6EBF0';
      for (var li = 0; li < lines.length; li++) ctx.fillText(lines[li], ex + 24, ey + 20 + li * lh);
    }
    if (st === 3){
      var rg = this.ring;
      var inner = rg.R - rg.th * 1.3;
      ctx.font = fMono(ms); ctx.fillStyle = '#5DB0FF';
      var t3 = 'AMBITION', t3w = spacedW(ctx, t3, tr);
      var fs = clamp(inner * 0.16, 15, 34);
      ctx.font = fSans(fs, 500);
      var al = wrap(ctx, 'By 2030, earn half of our profit from service contracts.', inner * 1.5);
      var blockH = 22 + al.length * fs * 1.15 + 24;
      var y0 = rg.cy - blockH / 2 + 8;
      ctx.font = fMono(ms); ctx.fillStyle = '#5DB0FF'; spaced(ctx, t3, rg.cx - t3w / 2, y0, tr);
      ctx.font = fSans(fs, 500); ctx.fillStyle = '#FFFFFF';
      for (var a = 0; a < al.length; a++){ var w = ctx.measureText(al[a]).width; ctx.fillText(al[a], rg.cx - w / 2, y0 + 14 + fs + a * fs * 1.15); }
      ctx.font = fMono(ph ? 9 : 10); ctx.fillStyle = '#8A949E';
      var fp = 'FENNOWICK PUMPS', fpw = spacedW(ctx, fp, tr);
      spaced(ctx, fp, rg.cx - fpw / 2, y0 + 14 + fs + al.length * fs * 1.15 + 10, tr);
      /* where the signal touches the ring */
      var sx3 = this.tx[3][0], sy3 = this.ty[3][0];
      ctx.strokeStyle = 'rgba(255,91,63,0.7)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(sx3 + 7, sy3 - 7); ctx.lineTo(sx3 + 30, sy3 - 30); ctx.stroke();
      ctx.font = fMono(ms); ctx.fillStyle = '#FF5B3F';
      var tl = ph ? 'TOUCHES IT' : 'THIS SIGNAL TOUCHES IT', tlw = spacedW(ctx, tl, tr);
      var tlx = Math.min(sx3 + 34, A.x + A.w - tlw);
      ctx.fillStyle = 'rgba(5,8,12,0.86)'; ctx.fillRect(tlx - 6, sy3 - 46, tlw + 12, 20);
      ctx.fillStyle = '#FF5B3F'; spaced(ctx, tl, tlx, sy3 - 31, tr);
    }
    if (st === 4){
      var data = [
        ['RELEVANT', '#5DB0FF', 'Rival offers free remote monitoring', 'Goes to your next session, linked to a Success Criterion'],
        ['WATCHING', '#E6EBF0', 'Steel price rises 9% in a quarter', 'Comes back on its date: 12 Jan'],
        ['DISMISSED', '#8A949E', 'Pump maker opens a Texas plant', 'Not our market. Can be brought back any time']
      ];
      for (var c = 0; c < 3; c++){
        var cd = this.cards[c], d = data[c];
        var tx = cd.x + (ph ? 14 : 24), tw = cd.w * (ph ? 0.7 : 0.64) - (ph ? 34 : 48);
        var hs = ph ? 13.5 : clamp(cd.h * 0.13, 15, 20), os = ph ? 11.5 : clamp(cd.h * 0.1, 12.5, 15);
        ctx.font = fSans(hs, 500); var hl = wrap(ctx, d[2], tw);
        ctx.font = fSans(os, 400); var ol = wrap(ctx, d[3], tw);
        var totalH = 14 + hl.length * hs * 1.2 + 6 + ol.length * os * 1.3;
        var yy = cd.y + (cd.h - totalH) / 2 + 9;
        ctx.font = fMono(ph ? 9 : 10.5); ctx.fillStyle = d[1]; spaced(ctx, d[0], tx, yy, tr);
        ctx.font = fSans(hs, 500); ctx.fillStyle = '#FFFFFF';
        for (var h = 0; h < hl.length; h++) ctx.fillText(hl[h], tx, yy + 8 + hs + h * hs * 1.2);
        ctx.font = fSans(os, 400); ctx.fillStyle = '#A3ADB7';
        var oy = yy + 8 + hl.length * hs * 1.2 + 6;
        for (h = 0; h < ol.length; h++) ctx.fillText(ol[h], tx, oy + os + h * os * 1.3);
      }
      var f = this.filt;
      ctx.font = fMono(ph ? 9 : 10.5); ctx.fillStyle = '#8A949E';
      spaced(ctx, ph ? 'FILTERED · NOISE, SCREENED OUT BY VIVO' : 'FILTERED · NOISE VIVO SCREENED OUT BEFORE YOUR TEAM SAW IT', f.x + (ph ? 14 : 24), f.y0 + 20, ph ? 0.6 : tr);
    }
    if (st === 5){
      var n = this.num, dcy = this.dec;
      /* the question */
      ctx.font = fMono(ms); ctx.fillStyle = '#A3ADB7';
      var qq = 'SHOULD WE ADD REMOTE MONITORING TOO?';
      var qw = spacedW(ctx, qq, tr);
      spaced(ctx, qq, A.x + (A.w - qw) / 2, A.y + A.h * (ph ? 0.06 : 0.1), tr);
      /* the five answers */
      var words = ['Hold', 'Adapt', 'Pivot', 'Take advantage', 'Not yet'];
      var ws = ph ? 22 : clamp(A.w * 0.048, 20, 46), gapW = ws * 0.75;
      ctx.font = fSans(100, 500);
      if (!ph){ var tot = 0; for (var wq = 0; wq < words.length; wq++) tot += ctx.measureText(words[wq]).width; ws = Math.min(ws, (A.w * 0.98) / (tot / 100 + 0.75 * 4)); gapW = ws * 0.75; }
      ctx.font = fSans(ws, 500);
      var rows = [[]], rw = [0];
      for (var wi = 0; wi < words.length; wi++){
        var wwid = ctx.measureText(words[wi]).width;
        var cur = rows.length - 1;
        if (rw[cur] + wwid + (rows[cur].length ? gapW : 0) > A.w && rows[cur].length){ rows.push([]); rw.push(0); cur++; }
        rw[cur] += wwid + (rows[cur].length ? gapW : 0); rows[cur].push([words[wi], wwid]);
      }
      var wy = A.y + A.h * (ph ? 0.15 : 0.22);
      for (var ri = 0; ri < rows.length; ri++){
        var xx = A.x + (A.w - rw[ri]) / 2;
        for (var wj = 0; wj < rows[ri].length; wj++){
          var wd = rows[ri][wj];
          var on = wd[0] === 'Adapt';
          ctx.fillStyle = on ? '#5DB0FF' : 'rgba(230,235,240,0.3)';
          ctx.fillText(wd[0], xx, wy + ri * ws * 1.25);
          if (on){ ctx.fillRect(xx, wy + ri * ws * 1.25 + ws * 0.22, wd[1], Math.max(2, ws * 0.07)); }
          xx += wd[1] + gapW;
        }
      }
      /* the record */
      var by = dcy.numY + dcy.numH / 2 + (ph ? 26 : 40);
      ctx.font = fMono(ms); ctx.fillStyle = '#5DB0FF';
      var rec = 'ADAPT · CONFIRMED · ON THE RECORD', rcw = spacedW(ctx, rec, tr);
      spaced(ctx, rec, A.x + (A.w - rcw) / 2, by, tr);
      var ds = ph ? 14 : clamp(A.w * 0.022, 15, 20);
      ctx.font = fSans(ds, 400); ctx.fillStyle = '#E6EBF0';
      var dl = wrap(ctx, 'Keep the 15% target. Bundle remote monitoring into every new service contract from Q1.', Math.min(A.w, 560));
      for (var l = 0; l < dl.length; l++){ var lw2 = ctx.measureText(dl[l]).width; ctx.fillText(dl[l], A.x + (A.w - lw2) / 2, by + 14 + ds * 1.1 + l * ds * 1.4); }
    }
    ctx.restore();
  };

  /* ---------- run ---------- */
  function ready(fn){ var go = function(){ fn(); }; if (document.fonts && document.fonts.ready) document.fonts.ready.then(go, go); else setTimeout(go, 60); }

  if (still){
    var scenes = [];
    steps.forEach(function(step, k){
      var fig = step.querySelector('.frame'); if (!fig) return;
      var cv = document.createElement('canvas');
      cv.setAttribute('aria-hidden', 'true');
      var img = fig.querySelector('img');
      if (img){ cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', img.alt); img.remove(); }
      cv.style.width = '100%';
      cv.style.aspectRatio = window.innerWidth < 900 ? (k === 4 ? '0.82' : k === 0 ? '1.1' : '0.95') : (k === 0 ? '1.2' : k === 4 ? '1.75' : '2.05');
      fig.appendChild(cv);
      scenes.push({s: new Scene(cv, {fixed: k, live: false}), k: k});
    });
    var paint = function(){ scenes.forEach(function(o){ if (o.s.size()) o.s.draw(o.k, 0, null, []); }); };
    ready(paint);
    var rt; window.addEventListener('resize', function(){ clearTimeout(rt); rt = setTimeout(paint, 150); });
    window.__frames = function(){ return scenes.map(function(o){ return o.s.c.toDataURL('image/png'); }); };
    return;
  }

  var canvas = document.getElementById('field');
  var stageEl = canvas.parentNode;
  /* captions live inside the pinned stage, one title card per stage */
  var caps = steps.map(function(st){ var c = st.querySelector('.cap'); if (c) stageEl.appendChild(c); return c; });
  var scene = new Scene(canvas, {live: true});
  var rail = document.getElementById('rail'), railLinks = rail ? Array.prototype.slice.call(rail.querySelectorAll('a')) : [];
  var hudN = document.getElementById('hudN'), hudL = document.getElementById('hudL'), hudBar = document.getElementById('hudBar'), hud = document.getElementById('hud');
  var LABELS = ['Thousands of sources', 'A year of Thursdays', 'The radar', 'Vivo holds the Ambition', 'The inbox', 'The decision'];
  var cursor = document.getElementById('cursor');
  var anchors = [], sTarget = 0, sCur = 0, last = 0, inView = true, vh = window.innerHeight, act = -1;
  var ptr = {x: 0, y: 0, on: false, down: false}, pulses = [];
  var fine = window.matchMedia && matchMedia('(pointer: fine)').matches;
  var SKIP = 'a,button,.site-head,.rail,.hero-trust,.hit,.hud';

  function measure(){
    vh = window.innerHeight;
    var top = story.getBoundingClientRect().top + window.scrollY;
    anchors = steps.map(function(st, k){
      var r = st.getBoundingClientRect(), y = r.top + window.scrollY - top;
      return k === 0 ? 0 : y + (r.height - vh) / 2;
    });
    story._top = top; story._h = story.offsetHeight;
  }
  function stageFromScroll(){
    var y = window.scrollY - story._top;
    if (y <= anchors[0]) return 0;
    for (var k = 0; k < anchors.length - 1; k++){
      if (y < anchors[k + 1]) return k + (y - anchors[k]) / (anchors[k + 1] - anchors[k]);
    }
    return anchors.length - 1;
  }
  function onScroll(){
    sTarget = stageFromScroll();
    var y = window.scrollY;
    inView = y < story._top + story._h && y + vh > story._top;
    var a = Math.round(sTarget);
    if (a !== act){
      act = a;
      steps.forEach(function(st, k){ st.classList.toggle('on', k === a); });
      caps.forEach(function(c, k){ if (c) c.classList.toggle('on', k === a); });
      railLinks.forEach(function(l, k){ l.classList.toggle('on', k === a); });
      if (hudN) hudN.textContent = '0' + (a + 1);
      if (hudL) hudL.textContent = LABELS[a];
    }
    if (hudBar) hudBar.style.transform = 'scaleX(' + clamp(sTarget / (NST - 1), 0, 1).toFixed(4) + ')';
    if (hud) hud.classList.toggle('on', sTarget > 0.35);
    if (rail) rail.classList.toggle('on', y > vh * 0.4 && y < story._top + story._h - vh * 0.8);
  }
  function resize(){ scene.size(); measure(); onScroll(); }

  window.addEventListener('scroll', onScroll, {passive: true});
  var rto; window.addEventListener('resize', function(){ clearTimeout(rto); rto = setTimeout(resize, 120); });

  /* pointer: move pushes dots away, press and hold gathers them, release sends a ripple */
  window.addEventListener('pointermove', function(e){
    ptr.x = e.clientX; ptr.y = e.clientY;
    var overStory = inView && e.clientY > 60 && !(e.target.closest && e.target.closest(SKIP));
    ptr.on = overStory || ptr.down;
    if (cursor && fine){ cursor.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)'; cursor.classList.toggle('on', overStory); }
  }, {passive: true});
  document.addEventListener('pointerleave', function(){ ptr.on = false; ptr.down = false; if (cursor) cursor.classList.remove('on', 'down'); });
  window.addEventListener('pointerdown', function(e){
    if (!inView || (e.target.closest && e.target.closest(SKIP))) return;
    ptr.down = true; ptr.on = true; ptr.x = e.clientX; ptr.y = e.clientY;
    if (cursor) cursor.classList.add('down');
  });
  window.addEventListener('pointerup', function(e){
    if (!ptr.down) return;
    ptr.down = false; if (cursor) cursor.classList.remove('down');
    pulses.push({x: e.clientX, y: e.clientY, t: performance.now() / 1000});
    if (pulses.length > 3) pulses.shift();
  });
  railLinks.forEach(function(a, k){
    a.addEventListener('click', function(e){ e.preventDefault(); window.scrollTo({top: story._top + anchors[k], behavior: 'smooth'}); });
  });

  function frame(now){
    requestAnimationFrame(frame);
    var T = now / 1000, dt = Math.min(0.05, T - (last || T)); last = T;
    if (!inView) return;
    sCur += (sTarget - sCur) * Math.min(1, dt * 5.5);
    if (Math.abs(sTarget - sCur) < 0.0005) sCur = sTarget;
    pulses = pulses.filter(function(p){ return T - p.t < 1.5; });
    scene.draw(sCur, T, ptr, pulses);
  }
  window.__settle = function(){ sCur = sTarget; };
  ready(function(){ resize(); sCur = sTarget; requestAnimationFrame(frame); });
  resize();
})();
