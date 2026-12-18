(function () {
  'use strict';

  var KEY = 'strapivo_cookie_consent_v1';

  function ph() { return window.posthog; }
  function optIn()  { try { ph() && ph().opt_in_capturing  && ph().opt_in_capturing();  } catch (e) {} }
  function optOut() { try { ph() && ph().opt_out_capturing && ph().opt_out_capturing(); } catch (e) {} }
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function removeBanner() {
    var el = document.getElementById('cookie-consent');
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  function accept()  { set('accepted'); optIn();  removeBanner(); }
  function decline() { set('declined'); optOut(); removeBanner(); }

  // accept(): exposed so the early-access form can record consent on submit
  // (volunteering name + email is an explicit, unambiguous opt-in).
  // reopen(): lets a "Cookie settings" link re-show the banner so a visitor
  // can change or withdraw consent at any time.
  window.__strapivoConsent = { accept: accept, decline: decline, reopen: function () { render(); } };

  // Re-apply any prior decision (PostHog defaults to opted-out via init config).
  var prior = get();
  if (prior === 'accepted') optIn();
  else if (prior === 'declined') optOut();

  function injectStyles() {
    if (document.getElementById('cookie-consent-styles')) return;
    var css =
      '@font-face{font-family:Inter;src:url(/sketchbook/assets/fonts/Inter.woff2) format(\'woff2\');font-weight:100 900;font-display:swap}' +
      '@font-face{font-family:\'Nanum Pen Script\';src:url(/sketchbook/assets/fonts/NanumPenScript.woff2) format(\'woff2\');font-display:swap}' +
      '#cookie-consent{position:fixed;z-index:2147483000;left:16px;bottom:16px;width:min(420px,calc(100vw - 32px));box-sizing:border-box;' +
      'background:#fff;color:#0A0A0A;padding:22px 24px 22px;border-radius:13px 10px 14px 11px/11px 14px 10px 13px;' +
      'font:400 16px/1.55 Inter,system-ui,-apple-system,sans-serif;-webkit-font-smoothing:antialiased;animation:cc-in 260ms cubic-bezier(.2,.8,.2,1)}' +
      '#cookie-consent *,#cookie-consent *::before{box-sizing:border-box}' +
      '@keyframes cc-in{from{opacity:0;transform:translateY(12px) rotate(-.5deg)}to{opacity:1;transform:none}}' +
      '@media(prefers-reduced-motion:reduce){#cookie-consent{animation:none}}' +
      '#cookie-consent .cc-frame{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}' +
      '#cookie-consent>*:not(.cc-frame){position:relative}' +
      '#cookie-consent .cc-title{font-family:\'Nanum Pen Script\',\'Bradley Hand\',cursive;font-size:30px;line-height:.95;color:#006FD1;margin:0 0 8px;display:inline-block;transform:rotate(-2deg)}' +
      '#cookie-consent p{font-size:16px;line-height:1.55;color:#49525C;margin:0 0 16px}' +
      '#cookie-consent a{color:#006FD1;text-decoration:underline;text-decoration-thickness:1.5px;text-underline-offset:3px}' +
      '#cookie-consent .cc-row{display:flex;gap:12px}' +
      '#cookie-consent button{position:relative;font-family:Inter,system-ui,sans-serif;font-weight:500;font-size:16px;line-height:1.2;' +
      'border-radius:7px 9px 6px 10px/9px 6px 10px 7px;padding:13px 18px 14px;cursor:pointer;border:0;flex:1;margin:0;-webkit-appearance:none;appearance:none;transition:background .2s,color .2s}' +
      '#cookie-consent button:focus-visible,#cookie-consent a:focus-visible{outline:3px solid #006FD1;outline-offset:4px}' +
      '#cookie-consent .cc-accept{background:#006FD1;color:#fff}' +
      '#cookie-consent .cc-accept:hover{background:#0059AB}' +
      '#cookie-consent .cc-decline{background:none;color:#0A0A0A}' +
      '#cookie-consent .cc-decline:hover{color:#006FD1}' +
      '#cookie-consent .cc-decline .cc-frame path{stroke:#0A0A0A}' +
      '#cookie-consent .cc-decline:hover .cc-frame path{stroke:#006FD1}' +
      '@media(max-width:520px){#cookie-consent{left:12px;right:12px;bottom:12px;width:auto;padding:18px 18px 18px}#cookie-consent p{font-size:15px}}';
    var s = document.createElement('style');
    s.id = 'cookie-consent-styles';
    s.textContent = css;
    document.head.appendChild(s);
  }


  // Hand-drawn ink frame, drawn by this file so the banner looks right even without ink.js.
  function framePath(w, h, seed, inset) {
    var i = inset, r = Math.min(11, h / 3, w / 3), pts = [], k, t, sg = seed;
    function jit(amp) { sg = (sg * 9301 + 49297) % 233280; return (sg / 233280 - 0.5) * 2 * amp; }
    function edge(x1, y1, x2, y2, n, horiz) { for (k = 1; k < n; k++) { t = k / n; var wob = jit(0.9); pts.push([x1 + (x2 - x1) * t + (horiz ? 0 : wob), y1 + (y2 - y1) * t + (horiz ? wob : 0)]); } }
    function arc(cx, cy, a0, a1) { for (k = 0; k <= 4; k++) { var an = a0 + (a1 - a0) * k / 4, rr = r + jit(0.5); pts.push([cx + rr * Math.cos(an), cy + rr * Math.sin(an)]); } }
    var x0 = i, y0 = i, x1 = w - i, y1 = h - i, P = Math.PI;
    arc(x0 + r, y0 + r, P, 1.5 * P);
    edge(x0 + r, y0, x1 - r, y0, 8, true);
    arc(x1 - r, y0 + r, 1.5 * P, 2 * P);
    edge(x1, y0 + r, x1, y1 - r, 5, false);
    arc(x1 - r, y1 - r, 0, 0.5 * P);
    edge(x1 - r, y1, x0 + r, y1, 8, true);
    arc(x0 + r, y1 - r, 0.5 * P, P);
    edge(x0, y1 - r, x0, y0 + r, 5, false);
    var d = '';
    pts.forEach(function (p, j) { d += (j ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); });
    // close with a small pen overshoot, like a hand-drawn box
    return d + 'L' + (pts[0][0] + 7).toFixed(1) + ' ' + (pts[0][1] + jit(0.6)).toFixed(1);
  }
  function svgFrame(cls) {
    return '<svg class="cc-frame ' + cls + '" aria-hidden="true" focusable="false"></svg>';
  }
  function drawFrame(host, seed, inset, width, shade) {
    var svg = host.querySelector(':scope > .cc-frame');
    if (!svg) return;
    var w = host.offsetWidth, h = host.offsetHeight;
    if (!w || !h) return;
    svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    var ns = 'http://www.w3.org/2000/svg', out = '';
    if (shade) {
      out += '<path d="M' + (w + 2) + ' 12 L' + (w + 9) + ' 20 L' + (w + 9) + ' ' + (h + 9) + ' L14 ' + (h + 9) + ' L7 ' + (h + 2) + ' L' + (w + 2) + ' ' + (h + 2) + ' Z" fill="none" stroke="#0A0A0A" stroke-opacity=".55" stroke-width="1" stroke-dasharray="1.5 4"></path>';
    }
    out += '<path d="' + framePath(w, h, seed, inset) + '" fill="none" stroke="#0A0A0A" stroke-width="' + width + '" stroke-linejoin="round" stroke-linecap="round"></path>';
    svg.innerHTML = out;
  }
  function drawAll(bar) {
    drawFrame(bar, 17, 1.6, 2.4, true);
    var dec = bar.querySelector('.cc-decline');
    if (dec) drawFrame(dec, 41, 1.4, 2, false);
  }

  function render() {
    if (document.getElementById('cookie-consent')) return;
    injectStyles();
    var bar = document.createElement('div');
    bar.id = 'cookie-consent';
    bar.setAttribute('role', 'dialog');
    bar.setAttribute('aria-live', 'polite');
    bar.setAttribute('aria-label', 'Cookie consent');
    bar.innerHTML =
      svgFrame('cc-card') +
      '<p class="cc-title">Cookies</p>' +
      '<p>We use analytics cookies to understand how this site is used. ' +
      'See our <a href="/privacy">Privacy Policy</a>.</p>' +
      '<div class="cc-row">' +
      '<button type="button" class="cc-decline" data-cc="decline">' + svgFrame('cc-btn') + '<span>Decline</span></button>' +
      '<button type="button" class="cc-accept" data-cc="accept">Accept</button>' +
      '</div>';
    document.body.appendChild(bar);
    drawAll(bar);
    if (window.ResizeObserver) { try { new ResizeObserver(function () { drawAll(bar); }).observe(bar); } catch (e) {} }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (bar.parentNode) drawAll(bar); });
    bar.querySelector('[data-cc="accept"]').addEventListener('click', accept);
    bar.querySelector('[data-cc="decline"]').addEventListener('click', decline);
  }

  function wireManageLinks() {
    var links = document.querySelectorAll('[data-cookie-settings]');
    for (var i = 0; i < links.length; i++) {
      links[i].addEventListener('click', function (e) {
        e.preventDefault();
        render();
      });
    }
  }

  function init() {
    wireManageLinks();
    if (!prior) render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
