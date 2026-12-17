/* Strapivo v3 - 16 Product Tour interactions
   Progressive enhancement: all pages render completely without JS. */
(function () {
  'use strict';

  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isStatic = window.location.search.indexOf('static=1') !== -1;

  /* 1. Seeded PRNG for stable, restrained thousands-of-dots canvas */
  function mulberry32(seed) {
    return function () {
      var t = (seed += 0x6D2B79F5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function initDotsCanvas(canvas) {
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var mode = canvas.dataset.dotsMode || 'hero';
    var rng = mulberry32(mode === 'about' ? 4019 : 202614);

    var total = mode === 'about' ? 950 : 1550;
    var dots = [];
    for (var i = 0; i < total; i++) {
      var x = rng();
      var y = rng();
      var a = 0.16 + rng() * 0.42;
      var r = 0.85 + rng() * 0.7;
      var drift = (rng() - 0.5) * 0.008;
      var phase = rng() * Math.PI * 2;
      dots.push({ x: x, y: y, a: a, r: r, drift: drift, phase: phase });
    }

    /* Azure cluster dots for hero (around 3 focus areas of Fennowick Pumps) */
    var clusters = [
      { cx: 0.28, cy: 0.34, label: 'SERVICE +15%' },
      { cx: 0.34, cy: 0.72, label: 'PUMP MARGIN >32%' },
      { cx: 0.68, cy: 0.64, label: 'UTILITIES OUTSIDE DK' }
    ];
    var azureDots = [];
    if (mode === 'hero') {
      for (var c = 0; c < clusters.length; c++) {
        for (var k = 0; k < 10; k++) {
          var ang = rng() * Math.PI * 2;
          var dist = 0.015 + rng() * 0.068;
          azureDots.push({
            x: clusters[c].cx + Math.cos(ang) * dist,
            y: clusters[c].cy + Math.sin(ang) * dist * 1.15,
            r: 1.9 + rng() * 0.9
          });
        }
      }
    }

    var redDot = { x: 0.81, y: 0.24 };

    function draw(t) {
      var rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = Math.round(rect.width * dpr);
      var h = Math.round(rect.height * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.save();
      ctx.scale(dpr, dpr);
      var W = rect.width;
      var H = rect.height;
      ctx.clearRect(0, 0, W, H);

      /* Subtle paper background */
      ctx.fillStyle = '#F6F9FB';
      ctx.fillRect(0, 0, W, H);

      /* Restrained crosshair grid for hero */
      if (mode === 'hero') {
        ctx.strokeStyle = 'rgba(10, 10, 10, 0.06)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(W * 0.5, 16);
        ctx.lineTo(W * 0.5, H - 16);
        ctx.moveTo(16, H * 0.5);
        ctx.lineTo(W - 16, H * 0.5);
        ctx.stroke();

        /* Faint top-right danger zone tint */
        ctx.fillStyle = 'rgba(210, 69, 47, 0.045)';
        ctx.fillRect(W * 0.5, 16, W * 0.5 - 16, H * 0.5 - 16);
      }

      /* Draw thousands of ink noise dots */
      var pad = 16;
      var innerW = W - pad * 2;
      var innerH = H - pad * 2;
      for (var i = 0; i < dots.length; i++) {
        var d = dots[i];
        var dx = (!prefersReduced && !isStatic) ? Math.sin(t * 0.00045 + d.phase) * d.drift * innerW : 0;
        var dy = (!prefersReduced && !isStatic) ? Math.cos(t * 0.00038 + d.phase) * d.drift * innerH : 0;
        var px = pad + d.x * innerW + dx;
        var py = pad + d.y * innerH + dy;
        ctx.fillStyle = 'rgba(20, 27, 36, ' + d.a.toFixed(2) + ')';
        ctx.beginPath();
        ctx.arc(px, py, d.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (mode === 'hero') {
        /* Subtle dashed rings around the 3 focus clusters */
        ctx.save();
        ctx.setLineDash([2, 4]);
        ctx.strokeStyle = 'rgba(0, 111, 209, 0.28)';
        ctx.lineWidth = 1;
        for (var c = 0; c < clusters.length; c++) {
          ctx.beginPath();
          ctx.arc(pad + clusters[c].cx * innerW, pad + clusters[c].cy * innerH, Math.min(W, H) * 0.095, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();

        /* Azure cluster dots */
        ctx.fillStyle = '#006FD1';
        for (var j = 0; j < azureDots.length; j++) {
          var ad = azureDots[j];
          ctx.beginPath();
          ctx.arc(pad + ad.x * innerW, pad + ad.y * innerH, ad.r, 0, Math.PI * 2);
          ctx.fill();
        }

        /* Single warm red dot in top right */
        var rx = pad + redDot.x * innerW;
        var ry = pad + redDot.y * innerH;

        ctx.save();
        ctx.setLineDash([3, 4]);
        ctx.strokeStyle = 'rgba(210, 69, 47, 0.55)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(pad + 0.65 * innerW, pad + 0.39 * innerH);
        ctx.lineTo(rx, ry);
        ctx.stroke();
        ctx.restore();

        /* Soft halo around the single red dot */
        ctx.fillStyle = 'rgba(210, 69, 47, 0.16)';
        ctx.beginPath();
        ctx.arc(rx, ry, 11, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#D2452F';
        ctx.beginPath();
        ctx.arc(rx, ry, 5.5, 0, Math.PI * 2);
        ctx.fill();

        /* Crisp pill badge next to red dot so label reads unmistakably clear */
        var label = 'PRIMARY SOURCE';
        var fontSize = W < 360 ? 10 : 11;
        ctx.font = '500 ' + fontSize + 'px "JetBrains Mono", monospace';
        var textW = ctx.measureText(label).width;
        var padX = 9;
        var pillH = fontSize + 11;
        var pillW = textW + padX * 2;
        var pillX = rx - 16 - pillW;
        var pillY = ry - pillH * 0.5;

        ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
        ctx.strokeStyle = 'rgba(210, 69, 47, 0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(pillX, pillY, pillW, pillH, 4);
        } else {
          ctx.rect(pillX, pillY, pillW, pillH);
        }
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#0A0A0A';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, pillX + padX, ry + 0.5);
        ctx.textBaseline = 'alphabetic';
      }

      ctx.restore();
    }

    draw(0);

    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { draw(0); }, 100);
    });

    if (!prefersReduced && !isStatic && mode === 'hero') {
      var running = true;
      function tick(now) {
        if (!running) return;
        draw(now);
        requestAnimationFrame(tick);
      }
      if ('IntersectionObserver' in window) {
        var io = new IntersectionObserver(function (entries) {
          running = entries[0].isIntersecting;
          if (running) requestAnimationFrame(tick);
        }, { threshold: 0.05 });
        io.observe(canvas);
      } else {
        requestAnimationFrame(tick);
      }
    }
  }

  /* 2. Sticky Product Tour Scrollspy */
  function initTourScrollspy() {
    var steps = Array.prototype.slice.call(document.querySelectorAll('.tour-step[id]'));
    if (!steps.length) return;
    var railLinks = Array.prototype.slice.call(document.querySelectorAll('.tour-rail__link'));
    var pillLinks = Array.prototype.slice.call(document.querySelectorAll('.tour-pill'));

    function setActive(id) {
      railLinks.forEach(function (a) {
        a.classList.toggle('is-active', a.getAttribute('href') === '#' + id);
      });
      pillLinks.forEach(function (a) {
        a.classList.toggle('is-active', a.getAttribute('href') === '#' + id);
      });
    }

    if (isStatic) {
      setActive('step-01');
      return;
    }

    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        });
      }, { rootMargin: '-22% 0px -60% 0px', threshold: 0 });
      steps.forEach(function (s) { observer.observe(s); });
    }
  }

  /* 3. Interactive Inbox filter tabs in Step 3 */
  function initInboxTabs() {
    var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-inbox-tab]'));
    var rows = Array.prototype.slice.call(document.querySelectorAll('[data-inbox-row]'));
    if (!tabs.length || !rows.length) return;

    tabs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var filter = btn.getAttribute('data-inbox-tab');
        tabs.forEach(function (t) {
          var active = t === btn;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        rows.forEach(function (row) {
          if (filter === 'all') {
            row.classList.remove('is-dimmed');
          } else {
            row.classList.toggle('is-dimmed', row.getAttribute('data-inbox-row') !== filter);
          }
        });
      });
    });
  }

  /* 4. Interactive Five Stances selector in Step 5 */
  function initStances() {
    var buttons = Array.prototype.slice.call(document.querySelectorAll('[data-stance]'));
    var explain = document.getElementById('stance-explain');
    if (!buttons.length || !explain) return;

    var notes = {
      'hold': 'Hold: keep your current course. Record why no change is needed yet.',
      'adapt': 'Adapt (chosen by Fennowick Pumps): keep the 15% target and adjust the offer to include remote monitoring.',
      'pivot': 'Pivot: change direction on a model, segment, or Success Criterion.',
      'take-advantage': 'Take advantage: act on an external opening before competitors move.',
      'not-yet': 'Not yet: park the item with a clear trigger, or let it go with a reason.'
    };

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-stance');
        buttons.forEach(function (b) {
          var selected = b === btn;
          b.classList.toggle('is-selected', selected);
          b.setAttribute('aria-pressed', selected ? 'true' : 'false');
        });
        if (notes[key]) explain.textContent = notes[key];
      });
    });
  }

  /* 5. Explainer coming-soon thumbnail toggle */
  function initExplainerToggle() {
    var btn = document.getElementById('explainer-trigger');
    var note = document.getElementById('explainer-note');
    if (!btn || !note) return;
    btn.addEventListener('click', function () {
      var hidden = note.hasAttribute('hidden');
      if (hidden) {
        note.removeAttribute('hidden');
        btn.setAttribute('aria-expanded', 'true');
      } else {
        note.setAttribute('hidden', '');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('canvas[data-dots]').forEach(initDotsCanvas);
    initTourScrollspy();
    initInboxTabs();
    initStances();
    initExplainerToggle();
  });
}());
