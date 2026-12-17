/* Strapivo Living Vivo 2D Engine: exact orb.js SVG rings + seeded 2D Canvas fallback stages */
(function () {
  'use strict';

  var PHASES = [
    -0.53, -0.89, -1.28, -1.73, -2.61, -3.15,
    -3.62, -4.18, -5.15, -5.69, -6.10, -6.46,
    -6.91, -7.88, -8.13, -8.93, -9.29, -10.07,
    -10.92, -10.92, -11.68, -12.17, -12.95, -13.59
  ];

  var SHAPE = "M89.97 50.89C90.30 53.81 90.18 56.98 89.60 59.89C89.02 62.80 87.91 65.77 86.48 68.37C85.05 70.98 83.10 73.41 81.03 75.50C78.97 77.58 76.53 79.36 74.09 80.88C71.66 82.40 69.05 83.65 66.43 84.63C63.81 85.62 61.08 86.33 58.38 86.81C55.67 87.28 52.91 87.48 50.18 87.47C47.45 87.47 44.65 87.36 41.99 86.79C39.32 86.22 36.62 85.30 34.20 84.07C31.78 82.83 29.45 81.20 27.46 79.39C25.46 77.57 23.76 75.37 22.23 73.18C20.70 70.99 19.44 68.64 18.29 66.25C17.14 63.86 16.12 61.41 15.32 58.85C14.51 56.29 13.84 53.63 13.47 50.89C13.10 48.15 12.89 45.28 13.07 42.42C13.26 39.56 13.68 36.56 14.55 33.74C15.42 30.91 16.64 27.97 18.30 25.47C19.96 22.97 22.15 20.57 24.53 18.73C26.92 16.89 29.78 15.38 32.61 14.41C35.44 13.44 38.58 12.97 41.51 12.91C44.44 12.85 47.45 13.34 50.18 14.05C52.91 14.76 55.47 16.02 57.88 17.16C60.28 18.31 62.43 19.65 64.61 20.93C66.79 22.21 68.85 23.44 70.96 24.84C73.07 26.23 75.24 27.59 77.26 29.30C79.28 31.00 81.34 32.88 83.06 35.06C84.78 37.23 86.45 39.71 87.60 42.35C88.75 44.99 89.63 47.97 89.97 50.89Z";

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var seq = 0;

  function mulberry32(seed) {
    return function () {
      var t = seed += 0x6D2B79F5;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function svgEl(tag, attrs) {
    var node = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs || {}).forEach(function (k) {
      node.setAttribute(k, attrs[k]);
    });
    return node;
  }

  /* 1. Render exact Strapivo animated SVG logo rings */
  function renderSvgRing(svg) {
    var mount = svg.querySelector('[data-ov-waves]');
    if (!mount) return;
    var rect = svg.getBoundingClientRect();
    var size = Math.max(rect.width, rect.height) || Number(svg.getAttribute('width')) || 80;
    var small = size <= 48;
    var count = small ? 6 : 24;
    if (mount.dataset.lineCount === String(count)) return;

    mount.replaceChildren();
    mount.dataset.lineCount = String(count);
    svg.classList.add('strapivo-orb');

    var gradId = 'vivo-grad-' + (++seq);
    var defs = svgEl('defs');
    var grad = svgEl('linearGradient', {
      id: gradId,
      x1: '15', y1: '13', x2: '86', y2: '87',
      gradientUnits: 'userSpaceOnUse'
    });
    var stops = [
      { offset: '0%', color: '#A9D6FF' },
      { offset: '30%', color: '#3FA0FA' },
      { offset: '72%', color: '#0082E6' },
      { offset: '100%', color: '#004288' }
    ];
    stops.forEach(function (s) {
      grad.appendChild(svgEl('stop', { offset: s.offset, 'stop-color': s.color }));
    });
    defs.appendChild(grad);
    mount.appendChild(defs);

    var rot = svgEl('g', { class: 'logo__field-rotation' });
    var lines = svgEl('g', { class: 'logo__field-lines' });

    for (var i = 0; i < count; i++) {
      var p = count > 1 ? i / (count - 1) : 0;
      var stroke = 0.9 * (1.45 - 1.02 * p) * (small ? 1.85 : 1.08) * (100 / 256);
      var opacity = 0.42 * (0.84 - 0.3 * p) * (small ? 1.38 : 1.05);
      var turn = (((i * 7) % 13) - 6) * 0.55;
      var scale = 1 + (((i * 11) % 9) - 4) * 0.0035;
      lines.appendChild(svgEl('path', {
        class: 'logo__field logo__field--ambient',
        d: SHAPE,
        stroke: i % 4 === 2 ? '#005DBD' : 'url(#' + gradId + ')',
        style:
          '--logo-field-phase:' + PHASES[i] + 's;' +
          '--logo-field-stroke:' + stroke.toFixed(3) + ';' +
          '--logo-field-opacity:' + opacity.toFixed(3) + ';' +
          '--logo-field-turn:' + turn.toFixed(2) + 'deg;' +
          '--logo-field-scale:' + scale.toFixed(3)
      }));
    }
    rot.appendChild(lines);
    mount.appendChild(rot);
  }

  function renderAllSvgRings() {
    document.querySelectorAll('svg [data-ov-waves]').forEach(function (m) {
      if (m.ownerSVGElement) renderSvgRing(m.ownerSVGElement);
    });
  }

  /* 2. Organic 24-filament Vivo ring drawer on 2D Canvas (matches orb.js silhouette) */
  function drawVivoRing2D(ctx, cx, cy, baseR, opts) {
    opts = opts || {};
    var strands = opts.strands || 24;
    var tiltY = opts.tiltY !== undefined ? opts.tiltY : 1;
    var spread = opts.spread !== undefined ? opts.spread : 1;
    var t = opts.time || 0;
    var zOffset = opts.zOffset || 0;

    var grad = ctx.createLinearGradient(cx - baseR, cy - baseR, cx + baseR, cy + baseR);
    grad.addColorStop(0.0, '#A9D6FF');
    grad.addColorStop(0.32, '#3FA0FA');
    grad.addColorStop(0.72, '#0082E6');
    grad.addColorStop(1.0, '#004288');

    ctx.save();
    for (var i = 0; i < strands; i++) {
      var prog = i / Math.max(1, strands - 1);
      var phase = PHASES[i % PHASES.length] + t * 0.55;
      var lineW = Math.max(0.75, (1.95 - 1.25 * prog) * (baseR / 140));
      var alpha = (0.48 - 0.22 * prog) * (opts.alphaMul || 1);
      var turn = (((i * 7) % 13) - 6) * 0.015 * spread;
      var scale = 1 + (((i * 11) % 9) - 4) * 0.012 * spread;
      var oy = (prog - 0.5) * zOffset;

      ctx.beginPath();
      var steps = 96;
      for (var s = 0; s <= steps; s++) {
        var a = (s / steps) * Math.PI * 2;
        var w1 = Math.sin(a * 2 + phase * 0.65) * 0.036 * spread;
        var w2 = Math.cos(a * 3 - phase * 0.45) * 0.022 * spread;
        var w3 = Math.sin(a * 4 + phase * 0.9) * 0.012 * spread;
        var r = baseR * scale * (1 + w1 + w2 + w3);
        var x = cx + Math.cos(a + turn) * r;
        var y = cy + oy + Math.sin(a + turn) * r * tiltY;
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = i % 4 === 2 ? 'rgba(0, 93, 189, ' + (alpha * 0.92).toFixed(3) + ')' : grad;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = lineW;
      ctx.stroke();
    }
    ctx.restore();
  }

  /* 3. Seeded stage drawings for 2D fallback, mobile, and static snapshots */
  function drawStage2D(canvas, mode) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var rect = canvas.getBoundingClientRect();
    var w = Math.max(80, Math.round(rect.width));
    var h = Math.max(80, Math.round(rect.height));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    var rand = mulberry32(mode === 'hero' ? 39015 : mode.length * 1973 + 91);
    var isWide = w > 720;
    var cx = mode === 'hero' ? (isWide ? w * 0.72 : w * 0.5) : w * 0.5;
    var cy = mode === 'hero' ? (isWide ? h * 0.49 : h * 0.72) : h * 0.5;
    var baseR = Math.min(w, h) * (mode === 'hero' ? (isWide ? 0.30 : 0.25) : 0.32);

    if (mode === 'hero' || mode === 'hero-card') {
      var isCard = mode === 'hero-card';
      var cxH = isCard ? w * 0.5 : (isWide ? w * 0.72 : w * 0.5);
      var cyH = isCard ? h * 0.45 : (isWide ? h * 0.49 : h * 0.52);
      var rH = Math.min(w, h) * (isCard ? 0.34 : (isWide ? 0.30 : 0.25));
      var dotCount = isCard ? 460 : (isWide ? 1650 : 620);
      for (var i = 0; i < dotCount; i++) {
        var x = rand() * w;
        var y = rand() * h;
        var dx = x - cxH;
        var dy = y - cyH;
        var dist = Math.hypot(dx, dy);
        var fade = dist < rH * 0.72 ? 0.08 : 1.0;
        var isAz = dist > rH * 0.92 && dist < rH * 1.45 && rand() < 0.11;
        ctx.beginPath();
        ctx.arc(x, y, isAz ? 1.85 : 1.15, 0, Math.PI * 2);
        ctx.fillStyle = isAz
          ? 'rgba(0, 111, 209, ' + (0.48 + rand() * 0.42).toFixed(2) + ')'
          : 'rgba(20, 27, 36, ' + ((0.12 + rand() * 0.34) * fade).toFixed(2) + ')';
        ctx.fill();
      }
      drawVivoRing2D(ctx, cxH, cyH, rH, { strands: 24, spread: 1.05, time: 1.2, alphaMul: 1.18 });
      /* Single warm red danger-zone dot */
      var rx = cxH + rH * 0.96;
      var ry = cyH - rH * 0.48;
      ctx.beginPath();
      ctx.arc(rx, ry, 11, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(210, 69, 47, 0.18)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(rx, ry, 4.6, 0, Math.PI * 2);
      ctx.fillStyle = '#D2452F';
      ctx.fill();
      return;
    }

    if (mode === 'pain') {
      /* Tilted 52-week orbital ring: week 9 red, 43 pale dormant weeks */
      for (var p = 0; p < 480; p++) {
        ctx.beginPath();
        ctx.arc(rand() * w, rand() * h, 1.15, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(20, 27, 36, ' + (0.06 + rand() * 0.16).toFixed(2) + ')';
        ctx.fill();
      }
      drawVivoRing2D(ctx, cx, cy, baseR * 1.08, { strands: 20, tiltY: 0.44, spread: 0.9, time: 0.4, alphaMul: 0.85 });
      for (var wk = 0; wk < 52; wk++) {
        var ang = -Math.PI * 0.5 + (wk / 52) * Math.PI * 2;
        var tx = cx + Math.cos(ang) * baseR * 1.28;
        var ty = cy + Math.sin(ang) * baseR * 1.28 * 0.48;
        ctx.beginPath();
        var isW9 = wk === 8;
        var isW52 = wk === 51;
        ctx.arc(tx, ty, isW9 ? 5.5 : isW52 ? 4 : 2.1, 0, Math.PI * 2);
        ctx.fillStyle = isW9 ? '#D2452F' : isW52 ? '#0A0A0A' : (wk > 8 ? 'rgba(20, 27, 36, 0.16)' : 'rgba(0, 111, 209, 0.48)');
        ctx.fill();
      }
      return;
    }

    if (mode === 'magnet') {
      /* Thousands of dots streaming in; noise deflects, relevant azure & 1 red pulled to rim */
      for (var m = 0; m < 720; m++) {
        var mx = rand() * w;
        var my = rand() * h;
        var md = Math.hypot(mx - cx, my - cy);
        if (md < baseR * 0.78) continue;
        var nearRim = md < baseR * 1.38;
        var azHit = nearRim && rand() < 0.24;
        ctx.beginPath();
        ctx.arc(mx, my, azHit ? 2.2 : 1.15, 0, Math.PI * 2);
        ctx.fillStyle = azHit
          ? 'rgba(0, 111, 209, ' + (0.52 + rand() * 0.42).toFixed(2) + ')'
          : 'rgba(20, 27, 36, ' + (nearRim ? 0.18 : 0.08 + rand() * 0.14).toFixed(2) + ')';
        ctx.fill();
      }
      /* Magnetic arc lines pulling signals in */
      ctx.save();
      ctx.strokeStyle = 'rgba(0, 111, 209, 0.22)';
      ctx.lineWidth = 1;
      for (var k = 0; k < 5; k++) {
        var ka = -0.75 + k * 0.38;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ka) * baseR * 1.72, cy + Math.sin(ka) * baseR * 1.55);
        ctx.quadraticCurveTo(cx + Math.cos(ka + 0.18) * baseR * 1.32, cy + Math.sin(ka + 0.18) * baseR * 1.22, cx + Math.cos(ka) * baseR * 1.03, cy + Math.sin(ka) * baseR * 1.03);
        ctx.stroke();
      }
      ctx.restore();
      drawVivoRing2D(ctx, cx, cy, baseR * 1.12, { strands: 24, spread: 1.1, time: 2.1, alphaMul: 1.25 });
      /* Red threat dot captured on upper-right rim */
      var mxRed = cx + Math.cos(-0.45) * baseR * 1.14;
      var myRed = cy + Math.sin(-0.45) * baseR * 1.14;
      ctx.beginPath();
      ctx.arc(mxRed, myRed, 14, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(210, 69, 47, 0.18)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(mxRed, myRed, 5.4, 0, Math.PI * 2);
      ctx.fillStyle = '#D2452F';
      ctx.fill();
      return;
    }

    if (mode === 'inbox') {
      /* Noise drops below (Filtered); 3 crisp orbital tracks peel off */
      for (var b = 0; b < 420; b++) {
        var bx = rand() * w;
        var by = h * 0.62 + rand() * h * 0.36;
        ctx.beginPath();
        ctx.arc(bx, by, 1.15, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(20, 27, 36, ' + (0.06 + rand() * 0.12).toFixed(2) + ')';
        ctx.fill();
      }
      drawVivoRing2D(ctx, cx, cy - h * 0.05, baseR * 0.96, { strands: 22, spread: 0.92, time: 3.4, alphaMul: 1.05 });
      var lanes = [
        { angle: -0.55, color: '#006FD1', r: 5.5 },
        { angle: 0.05, color: '#0A0A0A', r: 4.5 },
        { angle: 0.65, color: '#7B8591', r: 4.0 }
      ];
      lanes.forEach(function (ln) {
        var lx = cx + Math.cos(ln.angle) * baseR * 1.24;
        var ly = cy - h * 0.05 + Math.sin(ln.angle) * baseR * 1.24;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(ln.angle) * baseR * 0.98, cy - h * 0.05 + Math.sin(ln.angle) * baseR * 0.98);
        ctx.lineTo(lx, ly);
        ctx.strokeStyle = ln.color;
        ctx.globalAlpha = 0.4;
        ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.arc(lx, ly, ln.r, 0, Math.PI * 2);
        ctx.fillStyle = ln.color;
        ctx.fill();
      });
      return;
    }

    if (mode === 'decision') {
      /* Tight focused ring locking SDS-2026-014 in Azure */
      for (var d = 0; d < 240; d++) {
        var da = rand() * Math.PI * 2;
        var dr = baseR * (1.2 + rand() * 0.9);
        ctx.beginPath();
        ctx.arc(cx + Math.cos(da) * dr, cy + Math.sin(da) * dr, 1.1, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(20, 27, 36, 0.12)';
        ctx.fill();
      }
      /* Subtle concentric confirmation halo */
      ctx.beginPath();
      ctx.arc(cx, cy, baseR * 1.26, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(0, 111, 209, 0.16)';
      ctx.lineWidth = 1;
      ctx.stroke();
      drawVivoRing2D(ctx, cx, cy, baseR * 1.04, { strands: 24, spread: 0.45, time: 4.6, alphaMul: 1.35 });
      return;
    }

    if (mode === 'memory') {
      /* Layered Z-depth historical rings stacked calmly in perspective */
      for (var g = 0; g < 320; g++) {
        ctx.beginPath();
        ctx.arc(rand() * w, rand() * h, 1.1, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(20, 27, 36, 0.10)';
        ctx.fill();
      }
      for (var layer = 3; layer >= 0; layer--) {
        drawVivoRing2D(ctx, cx, cy + (layer - 1.5) * 18, baseR * (1.06 - layer * 0.08), {
          strands: layer === 0 ? 20 : 8,
          tiltY: 0.56,
          spread: 0.65,
          time: layer * 1.3,
          alphaMul: layer === 0 ? 1.25 : 0.42
        });
      }
      return;
    }

    if (mode === 'pricing') {
      for (var q = 0; q < 110; q++) {
        ctx.beginPath();
        ctx.arc(rand() * w, rand() * h, 1.0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(20, 27, 36, ' + (0.08 + rand() * 0.22).toFixed(2) + ')';
        ctx.fill();
      }
      drawVivoRing2D(ctx, w * 0.5, h * 0.5, Math.min(w, h) * 0.36, { strands: 20, spread: 0.92, time: 1.4, alphaMul: 1.2 });
      return;
    }

    /* Default / About page dot-field + Vivo ring */
    for (var j = 0; j < 520; j++) {
      ctx.beginPath();
      ctx.arc(rand() * w, rand() * h, 1.25, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(20, 27, 36, ' + (0.10 + rand() * 0.28).toFixed(2) + ')';
      ctx.fill();
    }
    drawVivoRing2D(ctx, cx, cy, baseR * 0.92, { strands: 24, spread: 0.95, time: 0.9, alphaMul: 1.1 });
  }

  function renderAll2DStages() {
    document.querySelectorAll('canvas[data-canvas-stage]').forEach(function (canvas) {
      drawStage2D(canvas, canvas.getAttribute('data-canvas-stage'));
    });
  }

  window.StrapivoVivo2D = {
    renderRings: renderAllSvgRings,
    renderStages: renderAll2DStages,
    drawStage: drawStage2D
  };

  function boot() {
    renderAllSvgRings();
    renderAll2DStages();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  var resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(boot, 140);
  });
}());
