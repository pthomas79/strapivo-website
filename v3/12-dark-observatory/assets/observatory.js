/* Strapivo v3: 12 Dark Observatory
   Dense drifting night sky, faint Azure Milky Way, scroll narrowing, interactive controls. */
(function () {
  'use strict';

  var params = new URLSearchParams(window.location.search);
  var isStatic = params.get('static') === '1';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function mulberry32(seed) {
    return function () {
      seed |= 0;
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  /* Helper: paint a faint diagonal Milky Way band in Azure light */
  function paintMilkyWay(ctx, W, H, intensity) {
    ctx.save();
    ctx.translate(W * 0.52, H * 0.48);
    ctx.rotate(-0.46);
    var span = Math.hypot(W, H);
    var bandH = Math.min(W, H) * 0.44;

    var g1 = ctx.createRadialGradient(0, 0, bandH * 0.05, 0, 0, span * 0.62);
    g1.addColorStop(0, 'rgba(63, 160, 250, ' + (0.14 * intensity).toFixed(3) + ')');
    g1.addColorStop(0.32, 'rgba(0, 111, 209, ' + (0.10 * intensity).toFixed(3) + ')');
    g1.addColorStop(0.66, 'rgba(0, 66, 136, ' + (0.045 * intensity).toFixed(3) + ')');
    g1.addColorStop(1, 'rgba(4, 7, 14, 0)');
    ctx.scale(1.45, 0.36);
    ctx.fillStyle = g1;
    ctx.beginPath();
    ctx.arc(0, 0, span * 0.62, 0, 6.2832);
    ctx.fill();

    // Inner bright starlight core ribbon
    var g2 = ctx.createRadialGradient(span * 0.08, -bandH * 0.1, 4, span * 0.08, -bandH * 0.1, span * 0.40);
    g2.addColorStop(0, 'rgba(169, 214, 255, ' + (0.10 * intensity).toFixed(3) + ')');
    g2.addColorStop(0.45, 'rgba(63, 160, 250, ' + (0.045 * intensity).toFixed(3) + ')');
    g2.addColorStop(1, 'rgba(4, 7, 14, 0)');
    ctx.fillStyle = g2;
    ctx.beginPath();
    ctx.arc(span * 0.08, -bandH * 0.1, span * 0.40, 0, 6.2832);
    ctx.fill();
    ctx.restore();
  }

  /* 1. Progressive scroll reveal (skipped in ?static=1 or reduced motion) */
  if (!isStatic && !reduced && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-reveal');
    var items = document.querySelectorAll('[data-reveal]');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* 2. Continuous fixed night sky + diagonal Milky Way across ALL pages
        On Home, visibly narrows as the visitor scrolls into Beat 3 (#ambition-beat). */
  function initGlobalSky() {
    var canvas = document.getElementById('sky-ambient');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var rnd = mulberry32(4212);
    var isPhone = window.innerWidth < 720;
    var count = isPhone ? 900 : 2100;
    var ambitionSec = document.getElementById('ambition-beat');

    var stars = [];
    for (var i = 0; i < count; i++) {
      // Cluster ~40% of stars softly along the diagonal Milky Way axis
      var inBand = i < count * 0.42;
      var x, y;
      if (inBand) {
        var t = rnd();
        var spread = (rnd() + rnd() - 1) * 0.22;
        x = clamp(t + spread * 0.35, 0, 1);
        y = clamp(0.82 - t * 0.68 + spread, 0, 1);
      } else {
        x = rnd();
        y = rnd();
      }
      var keepLit = i < (isPhone ? 24 : 52);
      stars.push({
        x: x,
        y: y,
        r: keepLit ? (1.35 + rnd() * 1.1) : (0.55 + rnd() * 1.0),
        a: keepLit ? (0.52 + rnd() * 0.42) : (0.14 + rnd() * 0.44),
        vx: (rnd() - 0.45) * 0.000014,
        vy: -0.000008 - rnd() * 0.000016,
        twinkle: rnd() < 0.10,
        phase: rnd() * 6.28,
        az: keepLit || (inBand && rnd() < 0.32),
        keepLit: keepLit
      });
    }

    var W = 0, H = 0, dpr = 1;
    function resize() {
      W = window.innerWidth;
      H = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      draw(0, 0);
    }

    function getNarrowFactor() {
      if (!ambitionSec || isStatic) return 0;
      var rect = ambitionSec.getBoundingClientRect();
      var vh = window.innerHeight || 900;
      // Peaks near 1 when Beat 3 is centered in viewport, eases out above and below
      var distFromCenter = Math.abs((rect.top + rect.height * 0.45) - vh * 0.5);
      var raw = 1 - clamp(distFromCenter / (vh * 0.95), 0, 1);
      return easeCubic(raw);
    }

    function draw(dt, time) {
      var narrow = getNarrowFactor();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      paintMilkyWay(ctx, W, H, lerp(0.95, 0.35, narrow));

      for (var j = 0; j < stars.length; j++) {
        var s = stars[j];
        if (dt) {
          s.x = (s.x + s.vx * dt + 1) % 1;
          s.y = (s.y + s.vy * dt + 1) % 1;
        }
        var tw = (dt && s.twinkle) ? (0.55 + 0.45 * Math.sin(time * 0.0028 + s.phase)) : 1;
        var dimFactor = s.keepLit ? lerp(1, 1.25, narrow) : lerp(1, 0.16, narrow);
        var a = clamp(s.a * tw * dimFactor, 0.02, 0.95);
        var px = s.x * W;
        var py = s.y * H;

        if (s.az) {
          ctx.fillStyle = 'rgba(169,214,255,' + a.toFixed(3) + ')';
          ctx.beginPath();
          ctx.arc(px, py, s.r, 0, 6.2832);
          ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(236,244,255,' + a.toFixed(3) + ')';
          ctx.fillRect(px, py, s.r * 1.35, s.r * 1.35);
        }
      }
    }

    resize();
    window.addEventListener('resize', resize);

    if (!isStatic && !reduced) {
      var last = performance.now();
      function tick(now) {
        var dt = Math.min(now - last, 48);
        last = now;
        draw(dt, now);
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
  }

  /* 3. Hero Full-Viewport Observatory Sky: Concept-39 density
        + faint Azure Milky Way + drifting stars + gentle twinkle + Azure filaments */
  function initHeroSky() {
    var canvas = document.getElementById('hero-sky');
    var hero = document.querySelector('.hero-observatory');
    if (!canvas || !canvas.getContext || !hero) return;
    var ctx = canvas.getContext('2d');
    var rnd = mulberry32(3900);
    var isPhone = window.innerWidth < 720;
    var N = isPhone ? 1750 : 3950;

    var dots = [];
    for (var i = 0; i < N; i++) {
      var inMilky = i < N * 0.46;
      var x, y;
      if (inMilky) {
        var u = rnd();
        var spread = (rnd() + rnd() + rnd() - 1.5) * 0.18;
        x = clamp(u + spread * 0.3, 0, 1);
        y = clamp(0.88 - u * 0.78 + spread, 0, 1);
      } else {
        x = rnd();
        y = rnd();
      }
      var isAz = i < (isPhone ? 58 : 112);
      var isTwinkle = rnd() < 0.075;
      dots.push({
        x: x,
        y: y,
        r: isAz ? (1.35 + rnd() * 1.25) : (0.6 + rnd() * 0.95),
        a: isAz ? (0.48 + rnd() * 0.46) : (0.14 + rnd() * 0.52),
        vx: (rnd() - 0.46) * (isAz ? 0.000026 : 0.000014),
        vy: (rnd() - 0.54) * (isAz ? 0.000022 : 0.000012),
        phase: rnd() * 6.28,
        twinkle: isTwinkle,
        az: isAz,
        ice: isAz && rnd() < 0.42
      });
    }

    var W = 0, H = 0, dpr = 1;
    var mx = 0, my = 0;

    function resize() {
      W = hero.clientWidth;
      H = hero.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      hero.classList.add('hero-canvas-live');
      draw(0, 0);
    }

    function draw(dt, time) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      var wide = W >= 960;
      var cx = wide ? W * 0.71 : W * 0.5;
      var cy = wide ? H * 0.46 : H * 0.64;
      var rad = Math.min(W, H) * (wide ? 0.36 : 0.34);

      // Diagonal faint Azure Milky Way sweep
      paintMilkyWay(ctx, W, H, 1.25);

      // Soft Azure glow behind the monumental Vivo observatory dome
      var glow = ctx.createRadialGradient(cx, cy, rad * 0.12, cx, cy, rad * 1.45);
      glow.addColorStop(0, 'rgba(0, 130, 230, 0.22)');
      glow.addColorStop(0.42, 'rgba(0, 111, 209, 0.10)');
      glow.addColorStop(0.75, 'rgba(0, 66, 136, 0.03)');
      glow.addColorStop(1, 'rgba(4, 7, 14, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      // Subtle celestial meridian arcs across the whole observatory dome
      ctx.strokeStyle = 'rgba(169, 214, 255, 0.06)';
      ctx.lineWidth = 1;
      [0.85, 1.28, 1.75].forEach(function (m) {
        ctx.beginPath();
        ctx.arc(cx, cy, rad * m, 0, 6.2832);
        ctx.stroke();
      });

      // Draw dense drifting star dots
      for (var i = 0; i < dots.length; i++) {
        var d = dots[i];
        if (dt) {
          d.x = (d.x + d.vx * dt + 1) % 1;
          d.y = (d.y + d.vy * dt + 1) % 1;
        }
        var px = d.x * W + mx * (d.az ? 14 : 5);
        var py = d.y * H + my * (d.az ? 14 : 5);
        var tw = (dt && d.twinkle) ? (0.42 + 0.58 * Math.sin(time * 0.0032 + d.phase)) : 1;
        var a = d.a * tw;

        if (d.az) {
          ctx.fillStyle = d.ice
            ? 'rgba(169, 214, 255, ' + a.toFixed(3) + ')'
            : 'rgba(63, 160, 250, ' + a.toFixed(3) + ')';
          ctx.beginPath();
          ctx.arc(px, py, d.r, 0, 6.2832);
          ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(228, 239, 252, ' + a.toFixed(3) + ')';
          ctx.fillRect(px, py, d.r * 1.4, d.r * 1.4);
        }
      }

      // Subtle Azure constellation lines linking nearby active stars toward the lens rim
      ctx.strokeStyle = 'rgba(63, 160, 250, 0.14)';
      ctx.lineWidth = 1;
      for (var k = 0; k < 22; k++) {
        var s = dots[k];
        var sx = s.x * W + mx * 14;
        var sy = s.y * H + my * 14;
        var dist = Math.hypot(sx - cx, sy - cy);
        if (dist < rad * 1.48 && dist > rad * 0.62) {
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(cx + (sx - cx) * (rad * 0.72 / dist), cy + (sy - cy) * (rad * 0.72 / dist));
          ctx.stroke();
        }
      }
    }

    resize();
    window.addEventListener('resize', resize);

    if (!isStatic && !reduced) {
      hero.addEventListener('mousemove', function (e) {
        var r = hero.getBoundingClientRect();
        mx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        my = ((e.clientY - r.top) / r.height - 0.5) * 2;
      });
      var last = performance.now();
      function loop(now) {
        var dt = Math.min(now - last, 48);
        last = now;
        draw(dt, now);
        requestAnimationFrame(loop);
      }
      requestAnimationFrame(loop);
    }
  }

  /* 4. Cinematic Beat 3 Narrowing Stage:
        Outer stars fade to faint dust while Azure signals converge into Vivo's lens
        and project luminous optical lines to the 3 Fennowick focus signals. */
  function initNarrowPanorama() {
    var canvas = document.getElementById('narrow-sky');
    var stage = document.querySelector('.narrow-panorama');
    if (!canvas || !canvas.getContext || !stage) return;
    var ctx = canvas.getContext('2d');
    var rnd = mulberry32(2030);
    var total = window.innerWidth < 720 ? 520 : 1200;

    var field = [];
    for (var i = 0; i < total; i++) {
      var keep = i < 54;
      var ang = rnd() * Math.PI * 2;
      var dist = keep ? (0.20 + rnd() * 0.28) : (0.10 + rnd() * 0.85);
      field.push({
        hx: rnd(),
        hy: rnd(),
        ang: ang,
        dist: dist,
        speed: (0.000035 + rnd() * 0.000065) * (rnd() < 0.5 ? 1 : -1),
        r: keep ? (1.7 + rnd() * 1.1) : (0.65 + rnd() * 0.85),
        keep: keep,
        ice: keep && rnd() < 0.45
      });
    }

    var W = 0, H = 0, dpr = 1;
    function resize() {
      W = stage.clientWidth;
      H = stage.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      draw(0);
    }

    function getStageProgress() {
      if (isStatic || reduced) return 1;
      var rect = stage.getBoundingClientRect();
      var vh = window.innerHeight || 900;
      var raw = (vh * 0.92 - rect.top) / (vh * 0.65);
      return easeCubic(clamp(raw, 0, 1));
    }

    function draw(dt) {
      var p = getStageProgress();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      var wide = W >= 860;
      var cx = wide ? W * 0.28 : W * 0.5;
      var cy = wide ? H * 0.48 : 168;
      var ringR = wide ? 185 : 132;

      // Concentric calibrated telescope reticle rings around Vivo's Ambition
      ctx.strokeStyle = 'rgba(169, 214, 255, ' + (0.06 + 0.08 * p).toFixed(3) + ')';
      ctx.lineWidth = 1;
      [1.18, 1.56, 2.02].forEach(function (m, idx) {
        ctx.setLineDash(idx === 1 ? [3, 6] : []);
        ctx.beginPath();
        ctx.arc(cx, cy, ringR * m, 0, 6.2832);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Draw noise dots fading down to faint dust + Azure focus stars gathering around lens
      for (var i = 0; i < field.length; i++) {
        var f = field[i];
        if (dt) f.ang += f.speed * dt;
        var x0 = f.hx * W;
        var y0 = f.hy * H;
        if (!f.keep) {
          var noiseAlpha = lerp(0.38, 0.075, p);
          ctx.fillStyle = 'rgba(200, 218, 238, ' + noiseAlpha.toFixed(3) + ')';
          ctx.fillRect(x0, y0, f.r * 1.2, f.r * 1.2);
        } else {
          var tx = cx + Math.cos(f.ang) * (ringR * (0.95 + f.dist * 1.8));
          var ty = cy + Math.sin(f.ang) * (ringR * (0.95 + f.dist * 1.8));
          var x = lerp(x0, tx, p);
          var y = lerp(y0, ty, p);
          var alpha = lerp(0.34, 0.88, p);
          ctx.fillStyle = f.ice
            ? 'rgba(169, 214, 255, ' + alpha.toFixed(3) + ')'
            : 'rgba(63, 160, 250, ' + alpha.toFixed(3) + ')';
          ctx.beginPath();
          ctx.arc(x, y, f.r, 0, 6.2832);
          ctx.fill();
        }
      }

      // Luminous optical beams connecting Vivo's lens to the 3 matching signals on desktop
      if (wide && p > 0.15) {
        var targets = [
          { x: W * 0.535, y: H * 0.22, red: true },
          { x: W * 0.535, y: H * 0.50, red: false },
          { x: W * 0.535, y: H * 0.77, red: false }
        ];
        targets.forEach(function (t) {
          var ang = Math.atan2(t.y - cy, t.x - cx);
          var sx = cx + Math.cos(ang) * (ringR * 0.88);
          var sy = cy + Math.sin(ang) * (ringR * 0.88);
          var grad = ctx.createLinearGradient(sx, sy, t.x, t.y);
          if (t.red) {
            grad.addColorStop(0, 'rgba(63, 160, 250, ' + (0.62 * p).toFixed(3) + ')');
            grad.addColorStop(1, 'rgba(210, 69, 47, ' + (0.85 * p).toFixed(3) + ')');
          } else {
            grad.addColorStop(0, 'rgba(169, 214, 255, ' + (0.48 * p).toFixed(3) + ')');
            grad.addColorStop(1, 'rgba(63, 160, 250, ' + (0.42 * p).toFixed(3) + ')');
          }
          ctx.strokeStyle = grad;
          ctx.lineWidth = t.red ? 1.5 : 1;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(t.x, t.y);
          ctx.stroke();

          // Luminous node at lens perimeter
          ctx.fillStyle = t.red ? '#D2452F' : '#A9D6FF';
          ctx.beginPath();
          ctx.arc(sx, sy, t.red ? 4.2 : 2.8, 0, 6.2832);
          ctx.fill();
        });
      }
    }

    resize();
    window.addEventListener('resize', resize);

    if (!isStatic && !reduced) {
      var last = performance.now();
      function tick(now) {
        var dt = Math.min(now - last, 48);
        last = now;
        draw(dt);
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
  }

  /* 5. Beat 4 Inbox stage switcher */
  function initInboxSwitcher() {
    var deck = document.querySelector('.inbox-deck');
    if (!deck) return;
    var tabs = deck.querySelectorAll('.inbox-tab');
    tabs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var step = btn.getAttribute('data-step');
        deck.setAttribute('data-step', step);
        tabs.forEach(function (t) {
          var active = t === btn;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
      });
    });
  }

  /* 6. Beat 5 Five Stances interactive readout */
  function initStances() {
    var container = document.querySelector('[data-stances]');
    if (!container) return;
    var btns = container.querySelectorAll('.stance-btn');
    var note = container.querySelector('[data-stance-note]');
    var descriptions = {
      'Hold': 'Keep your current plan. The signal is noted, and no change is needed right now.',
      'Adapt': 'Keep your ambition and target, then adjust how you deliver it. Confirmed for Fennowick as SDS-2026-014.',
      'Pivot': 'Change direction on a core assumption once an owner approves the new wording.',
      'Take advantage': 'An opening appeared in your market. Move to capture it before others do.',
      'Not yet': 'Park the question with a revisit trigger, or let it go with a recorded reason.'
    };
    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var stance = btn.getAttribute('data-stance');
        btns.forEach(function (b) {
          var chosen = b === btn;
          b.classList.toggle('is-chosen', chosen);
          b.setAttribute('aria-pressed', chosen ? 'true' : 'false');
        });
        if (note && descriptions[stance]) {
          note.textContent = stance + ': ' + descriptions[stance];
        }
      });
    });
  }

  /* 7. Explainer coming soon modal */
  function initExplainerModal() {
    var trigger = document.getElementById('open-explainer');
    var modal = document.getElementById('explainer-modal');
    if (!trigger || !modal) return;
    var closeBtn = modal.querySelector('[data-close-modal]');

    function open() {
      modal.hidden = false;
      if (closeBtn) closeBtn.focus();
    }
    function close() {
      modal.hidden = true;
      trigger.focus();
    }

    trigger.addEventListener('click', open);
    if (closeBtn) closeBtn.addEventListener('click', close);
    modal.addEventListener('click', function (e) {
      if (e.target === modal) close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !modal.hidden) close();
    });
  }

  function boot() {
    initGlobalSky();
    initHeroSky();
    initNarrowPanorama();
    initInboxSwitcher();
    initStances();
    initExplainerModal();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
}());
