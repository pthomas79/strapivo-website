(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  /* 1. Yearly review against weekly review */
  var wk = $('#wk');
  function years() {
    var w = +wk.value, n = 52 - w;
    $('#wkn').textContent = w; $('#late').textContent = n + (n === 1 ? ' week' : ' weeks');
    wk.setAttribute('aria-valuetext', 'Week ' + w);
    $$('.track').forEach(function (el) {
      var W = el.clientWidth, H = el.clientHeight, step = (W - 28) / 51, y = H / 2, weekly = el.dataset.k === 'w', s = '', i;
      var X = function (k) { return 14 + (k - 1) * step; }, r = Math.min(4.6, step * .3);
      if (!weekly) s += '<line x1="' + X(w) + '" y1="' + y + '" x2="' + X(52) + '" y2="' + y + '" stroke="#0A0A0A" stroke-width="' + (r * 2 + 10) + '" stroke-linecap="round"/>';
      for (i = 1; i <= 52; i++) {
        if (i === w) continue;
        var late = !weekly && i > w && i < 52;
        s += '<circle cx="' + X(i).toFixed(1) + '" cy="' + y + '" r="' + r + '" fill="' + (weekly ? '#006FD1' : late ? '#4D545B' : i === 52 ? '#fff' : '#B9C2CA') + '"/>';
      }
      if (weekly) s += '<circle cx="' + X(w) + '" cy="' + y + '" r="' + (r + 12) + '" fill="none" stroke="#006FD1" stroke-width="3"/>';
      s += '<circle cx="' + X(w) + '" cy="' + y + '" r="' + (r + 4.5) + '" fill="#D2452F"/>';
      el.innerHTML = '<svg aria-hidden="true">' + s + '</svg>';
    });
  }
  wk.addEventListener('input', years); addEventListener('resize', years); years();

  /* 2. Sort the inbox by hand */
  var trays = $$('.tray'), still = window.Vivo && Vivo.still;
  function narrow() { return innerWidth <= 900; }
  function put(card, tray) {
    var a = card.getBoundingClientRect();
    if (card.closest('.tray') !== tray) tray.querySelector('.drop').appendChild(card);
    card.querySelector('p').textContent = card.dataset[tray.dataset.t];
    card.style.transform = '';
    var b = card.getBoundingClientRect();
    if (card.animate && !still) card.animate([{ transform: 'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,1.2,.35,1)' });
  }
  $$('.card').forEach(function (card) {
    var sx, sy, held = false, over = null;
    card.addEventListener('pointerdown', function (e) {
      if (e.button || narrow()) return;
      held = true; sx = e.clientX; sy = e.clientY; card.setPointerCapture(e.pointerId); card.classList.add('held');
    });
    card.addEventListener('pointermove', function (e) {
      if (!held) return;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      card.style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(' + Math.max(-4, Math.min(4, dx * .02)) + 'deg)';
      over = null;
      trays.forEach(function (t) { var r = t.getBoundingClientRect(), h = e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; t.classList.toggle('over', h); if (h) over = t; });
    });
    function drop() {
      if (!held) return; held = false; card.classList.remove('held');
      trays.forEach(function (t) { t.classList.remove('over'); });
      put(card, over || card.closest('.tray')); over = null;
    }
    card.addEventListener('pointerup', drop); card.addEventListener('pointercancel', drop);
    card.addEventListener('click', function () { if (narrow()) put(card, trays[(trays.indexOf(card.closest('.tray')) + 1) % 3]); });
    card.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0, t = trays[trays.indexOf(card.closest('.tray')) + d];
      if (d && t) { e.preventDefault(); put(card, t); card.focus(); }
    });
  });

  /* 3. The five answers */
  var btns = $$('.stances button');
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      btns.forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
      $('#mean').innerHTML = '<b>' + b.textContent + '.</b> ' + b.dataset.m;
    });
  });

  /* 4. Send us your Ambition */
  $('#amform').addEventListener('submit', function (e) {
    e.preventDefault();
    var v = $('#amin').value.trim();
    location.href = 'mailto:strategy@strapivo.com?subject=' + encodeURIComponent('Start a conversation') + (v ? '&body=' + encodeURIComponent('Our Ambition: ' + v) : '');
  });
}());
