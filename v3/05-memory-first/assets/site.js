(function () {
  'use strict';

  var params = new URLSearchParams(window.location.search);
  var isStatic = params.get('static') === '1' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (isStatic) {
    document.documentElement.classList.add('static-mode');
  }

  /* 1. Concept 39 seeded thousands-of-dots hero header */
  var canvas = document.getElementById('hero-dots');
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var seed = 39021;
    function rand() {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    }

    var count = window.innerWidth < 720 ? 1150 : 2800;
    var dots = [];
    for (var i = 0; i < count; i++) {
      var x = rand();
      var y = rand();
      var alpha = 0.16 + rand() * 0.34;
      var radius = 0.9 + rand() * 0.95;
      var azure = i < 64;
      dots.push({
        x: x,
        y: y,
        a: alpha,
        r: radius,
        az: azure,
        dx: (rand() - 0.5) * 0.00004,
        dy: (rand() - 0.5) * 0.00004
      });
    }

    function getRedPos(w) {
      return w < 720 ? { x: 0.91, y: 0.035 } : { x: 0.945, y: 0.11 };
    }

    function resizeAndDraw() {
      var rect = canvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = Math.max(1, Math.floor(rect.width));
      var h = Math.max(1, Math.floor(rect.height));
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      for (var i = 0; i < dots.length; i++) {
        var d = dots[i];
        ctx.beginPath();
        ctx.arc(d.x * w, d.y * h, d.r, 0, Math.PI * 2);
        if (d.az) {
          ctx.fillStyle = 'rgba(0, 111, 209, ' + (d.a + 0.16).toFixed(2) + ')';
        } else {
          ctx.fillStyle = 'rgba(10, 10, 10, ' + d.a.toFixed(2) + ')';
        }
        ctx.fill();
      }

      /* Single warm red dot #D2452F in open upper-right dot field */
      var rp = getRedPos(w);
      var rx = rp.x * w;
      var ry = rp.y * h;
      ctx.beginPath();
      ctx.arc(rx, ry, 13, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(210, 69, 47, 0.15)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(rx, ry, 4.6, 0, Math.PI * 2);
      ctx.fillStyle = '#D2452F';
      ctx.fill();
    }

    resizeAndDraw();
    window.addEventListener('resize', resizeAndDraw);

    if (!isStatic) {
      var lastTime = 0;
      function tick(ts) {
        if (ts - lastTime > 48) {
          lastTime = ts;
          for (var i = 0; i < dots.length; i++) {
            var d = dots[i];
            d.x += d.dx;
            d.y += d.dy;
            if (d.x < 0) d.x = 1;
            if (d.x > 1) d.x = 0;
            if (d.y < 0) d.y = 1;
            if (d.y > 1) d.y = 0;
          }
          resizeAndDraw();
        }
        window.requestAnimationFrame(tick);
      }
      window.requestAnimationFrame(tick);
    }
  }

  /* 2. Seeded filings around Vivo's Ambition ring (Rewind 03) */
  var filingsSvg = document.getElementById('magnet-filings');
  if (filingsSvg) {
    var ns = 'http://www.w3.org/2000/svg';
    var fSeed = 10514;
    function frand() {
      fSeed = (fSeed * 1664525 + 1013904223) >>> 0;
      return fSeed / 4294967296;
    }
    var cx = 360;
    var cy = 175;
    for (var k = 0; k < 210; k++) {
      var angle = frand() * Math.PI * 2;
      var dist = 128 + frand() * 235;
      var fx = cx + Math.cos(angle) * dist * 1.18;
      var fy = cy + Math.sin(angle) * dist * 0.68;
      if (fx < 16 || fx > 704 || fy < 14 || fy > 336) continue;
      var tangent = angle + Math.PI / 2;
      var len = dist < 210 ? 11 : 7;
      var x1 = fx - Math.cos(tangent) * (len / 2);
      var y1 = fy - Math.sin(tangent) * (len / 2);
      var x2 = fx + Math.cos(tangent) * (len / 2);
      var y2 = fy + Math.sin(tangent) * (len / 2);
      var near = dist < 195;
      var line = document.createElementNS(ns, 'line');
      line.setAttribute('x1', x1.toFixed(1));
      line.setAttribute('y1', y1.toFixed(1));
      line.setAttribute('x2', x2.toFixed(1));
      line.setAttribute('y2', y2.toFixed(1));
      line.setAttribute('stroke', near ? '#006FD1' : '#141B24');
      line.setAttribute('stroke-opacity', near ? (0.28 + frand() * 0.25).toFixed(2) : (0.10 + frand() * 0.14).toFixed(2));
      line.setAttribute('stroke-width', near ? '1.5' : '1.15');
      line.setAttribute('stroke-linecap', 'round');
      filingsSvg.appendChild(line);
    }
  }

  /* 3. Populate crisp SVG 52-Thursday comparison strips (Rewind 04) */
  var annualSvg = document.getElementById('weeks-annual');
  var weeklySvg = document.getElementById('weeks-weekly');
  if (annualSvg && weeklySvg) {
    var sns = 'http://www.w3.org/2000/svg';
    for (var w = 0; w < 52; w++) {
      var xPos = 4 + w * 10.6;
      var isHit = w === 8 || w === 51;
      var isWait = w > 8 && w < 51;
      var r1 = document.createElementNS(sns, 'rect');
      r1.setAttribute('x', xPos.toFixed(1));
      r1.setAttribute('y', isHit ? '2' : '7');
      r1.setAttribute('width', isHit ? '5.2' : '4.2');
      r1.setAttribute('height', isHit ? '22' : '12');
      r1.setAttribute('rx', '1.8');
      r1.setAttribute('fill', isHit ? '#0A0A0A' : (isWait ? '#C6D1DC' : '#DCE4EC'));
      annualSvg.appendChild(r1);

      var r2 = document.createElementNS(sns, 'rect');
      r2.setAttribute('x', xPos.toFixed(1));
      r2.setAttribute('y', '4');
      r2.setAttribute('width', '4.4');
      r2.setAttribute('height', '18');
      r2.setAttribute('rx', '1.8');
      r2.setAttribute('fill', '#006FD1');
      r2.setAttribute('opacity', w === 8 ? '1' : '0.78');
      weeklySvg.appendChild(r2);
    }
  }

  /* 4. Interactive five stances switcher (Rewind 01) */
  var stanceButtons = document.querySelectorAll('.stance-btn');
  var stanceRef = document.getElementById('stance-ref');
  var stanceMeta = document.getElementById('stance-meta');
  var stanceText = document.getElementById('stance-text');
  if (stanceButtons.length && stanceText) {
    stanceButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        stanceButtons.forEach(function (b) {
          b.classList.remove('active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
        if (stanceRef) stanceRef.textContent = btn.getAttribute('data-ref');
        if (stanceMeta) stanceMeta.textContent = btn.getAttribute('data-meta');
        stanceText.textContent = btn.getAttribute('data-copy');
      });
    });
  }

  /* 5. Explainer thumbnail click handler */
  var thumbBtn = document.getElementById('explainer-trigger');
  var thumbNote = document.getElementById('explainer-note');
  if (thumbBtn && thumbNote) {
    thumbBtn.addEventListener('click', function () {
      var open = thumbNote.classList.toggle('open');
      thumbBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  /* 6. Gentle scroll reveal */
  var reveals = document.querySelectorAll('.reveal');
  if (!isStatic && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }
}());
