/* Strapivo v3 - Version 08: Interactive Radar Interface */
(function () {
  'use strict';

  var params = new URLSearchParams(window.location.search);
  var isStatic = params.get('static') === '1';
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Seeded PRNG (mulberry32) so the dot field is deterministic and clean */
  function mulberry32(seed) {
    return function () {
      seed |= 0;
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* Fennowick Pumps demo signals (illustrative) */
  var INITIAL_SIGNALS = [
    {
      id: 'sig-rival',
      shortLabel: 'Rival remote monitoring',
      title: 'Rival pump maker offers free remote monitoring with every contract',
      source: 'Primary source · Competitor announcement',
      polarity: 'Threat',
      severity: 'danger',
      criterion: 'Grow service contracts by 15% a year',
      why: 'Directly challenges Fennowick Service pricing and renewal margin across Northern Europe.',
      revisitDate: '12 Jan',
      dismissReason: 'Not relevant this quarter',
      baseAngle: -42 * Math.PI / 180,
      tagPos: 'pos-tr',
      state: 'new'
    },
    {
      id: 'sig-eu-water',
      shortLabel: 'EU water reuse rules',
      title: 'EU water reuse rules push utilities to replace older pumps by 2029',
      source: 'Primary source · EU directive',
      polarity: 'Opportunity',
      severity: 'azure',
      criterion: 'Win two water utilities outside Denmark',
      why: 'Creates an early replacement cycle for municipal water utilities across our target markets.',
      revisitDate: '26 Jan',
      dismissReason: 'Outside our markets',
      baseAngle: -138 * Math.PI / 180,
      tagPos: 'pos-tl',
      state: isStatic ? 'relevant' : 'new'
    },
    {
      id: 'sig-steel',
      shortLabel: 'Steel price rises 9%',
      title: 'Steel price rises 9% in a quarter',
      source: 'Secondary source · Commodity desk',
      polarity: 'Watch',
      severity: 'ink',
      criterion: 'Keep gross margin on new pumps above 32%',
      why: 'May squeeze gross margin on new equipment if input costs hold into Q2.',
      revisitDate: '12 Jan',
      dismissReason: 'Short-term price swing',
      baseAngle: 142 * Math.PI / 180,
      tagPos: 'pos-bl',
      state: isStatic ? 'watching' : 'new'
    },
    {
      id: 'sig-texas',
      shortLabel: 'Texas pump plant',
      title: 'Pump maker opens a Texas plant',
      source: 'Secondary source · Trade press',
      polarity: 'Low fit',
      severity: 'ink',
      criterion: 'Win two water utilities outside Denmark',
      why: 'North American manufacturing move with no direct overlap in Northern Europe.',
      revisitDate: '02 Feb',
      dismissReason: 'Outside our markets',
      baseAngle: 40 * Math.PI / 180,
      tagPos: 'pos-br',
      state: 'new'
    }
  ];

  var STANCE_CONTENT = {
    'Hold': {
      badge: 'PREVIEW · HOLD',
      text: 'Keep our current service offer unchanged and track win rates over the next four weeks before responding.',
      foot: 'No change to pricing or offer · Re-checked in weekly sessions'
    },
    'Adapt': {
      badge: 'SDS-2026-014 · ADAPT · CONFIRMED',
      text: 'Keep the 15% target. Bundle remote monitoring into every new service contract from Q1.',
      foot: 'Confirmed by Fennowick leadership team · Linked to: Grow service contracts by 15% a year · Primary source attached'
    },
    'Pivot': {
      badge: 'PREVIEW · PIVOT',
      text: 'Shift Fennowick Service to a software-led monitoring subscription and rewrite the 2030 service target.',
      foot: 'Requires owner confirmation before changing your approved strategy'
    },
    'Take advantage': {
      badge: 'PREVIEW · TAKE ADVANTAGE',
      text: 'Launch a bundled upgrade campaign targeting utilities replacing pumps under the 2029 EU water reuse rules.',
      foot: 'Turns competitor move and regulation shift into an immediate commercial push'
    },
    'Not yet': {
      badge: 'PREVIEW · NOT YET',
      text: 'Park the question with a clear trigger: revisit as soon as two utility bids request remote monitoring.',
      foot: 'Saved in Memory with a revisit trigger, or let go with a recorded reason'
    }
  };

  /* Ring radius ratios (relative to half-size R) */
  var R_RIM = 0.85;
  var R_WATCH = 0.62;
  var R_RELEVANT = 0.43;
  var R_DISMISSED = 0.96;

  function targetRadiusFor(state) {
    if (state === 'relevant') return R_RELEVANT;
    if (state === 'watching') return R_WATCH;
    if (state === 'dismissed') return R_DISMISSED;
    return R_RIM;
  }

  /* Deep clone initial signals */
  var signals = INITIAL_SIGNALS.map(function (s) {
    var copy = Object.assign({}, s);
    copy.curR = targetRadiusFor(copy.state);
    copy.targetR = copy.curR;
    return copy;
  });

  var activeTab = 'new';
  var selectedId = 'sig-rival';
  var sortedCount = isStatic ? 3 : 0;
  var unlockedAll = isStatic;

  var canvas = document.getElementById('radar-canvas');
  var blipsHost = document.getElementById('radar-blips');
  var inboxBody = document.getElementById('inbox-body');
  var statusEl = document.getElementById('deck-status-text');

  /* Only run home radar logic on index.html */
  if (!canvas || !blipsHost || !inboxBody) {
    initExplainerModal();
    return;
  }

  /* Mark interactive mode when JS runs and not static */
  if (!isStatic) {
    document.documentElement.classList.add('is-interactive');
  }

  var ctx = canvas.getContext('2d');
  var width = 580;
  var height = 580;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var sweepAngle = -42 * Math.PI / 180;
  var dots = [];

  function generateDots() {
    var rand = mulberry32(39082026);
    var isSmall = window.innerWidth <= 640;
    var totalOuter = isSmall ? 780 : 2200;
    var totalRim = isSmall ? 380 : 1120;
    var totalRings = isSmall ? 300 : 880;
    var list = [];
    var i, a, r, band;

    /* 1. Outer ambient thousands-of-sources field (Concept 39 dense grain) */
    for (i = 0; i < totalOuter; i++) {
      var x = (rand() - 0.5) * 2;
      var y = (rand() - 0.5) * 2;
      var dist = Math.hypot(x, y);
      if (dist < 0.23) continue;
      list.push({
        type: 'field',
        nx: x,
        ny: y,
        angle: Math.atan2(y, x),
        r: dist,
        size: 0.85 + rand() * 0.95,
        alpha: 0.14 + rand() * 0.30
      });
    }

    /* 2. Shaded rim of unsorted signals (0.78 to 0.93) */
    for (i = 0; i < totalRim; i++) {
      a = rand() * Math.PI * 2;
      r = 0.78 + rand() * 0.15;
      list.push({
        type: 'rim',
        nx: Math.cos(a) * r,
        ny: Math.sin(a) * r,
        angle: a,
        r: r,
        size: 0.95 + rand() * 0.95,
        alpha: 0.22 + rand() * 0.38
      });
    }

    /* 3. Concentric dotted rings (Watching 0.62, Relevant 0.43) */
    for (i = 0; i < totalRings; i++) {
      band = i % 2 === 0 ? R_WATCH : R_RELEVANT;
      a = (i / totalRings) * Math.PI * 2 + (rand() - 0.5) * 0.045;
      r = band + (rand() - 0.5) * 0.026;
      list.push({
        type: band === R_RELEVANT ? 'inner' : 'mid',
        nx: Math.cos(a) * r,
        ny: Math.sin(a) * r,
        angle: a,
        r: r,
        size: band === R_RELEVANT ? 1.25 : 1.05,
        alpha: band === R_RELEVANT ? 0.48 : 0.34
      });
    }
    dots = list;
  }

  function resizeCanvas() {
    var rect = canvas.parentElement.getBoundingClientRect();
    width = Math.max(280, Math.round(rect.width));
    height = width;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    generateDots();
    drawRadar();
  }

  function drawRadar() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    var cx = width / 2;
    var cy = height / 2;
    var R = width * 0.465;

    /* Count unsorted signals on rim to modulate rim shading */
    var unsortedCount = signals.filter(function (s) { return s.state === 'new'; }).length;
    var rimStrength = 0.35 + (unsortedCount / signals.length) * 0.65;

    /* Subtle shaded rim fill */
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.92, 0, Math.PI * 2);
    ctx.arc(cx, cy, R * 0.78, 0, Math.PI * 2, true);
    ctx.fillStyle = 'rgba(20, 27, 36, ' + (0.042 * rimStrength).toFixed(4) + ')';
    ctx.fill();
    ctx.restore();

    /* Faint inner Relevant zone wash */
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R * R_RELEVANT, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 111, 209, 0.045)';
    ctx.fill();
    ctx.restore();

    /* Architectural crosshairs & concentric guide lines */
    ctx.save();
    ctx.strokeStyle = 'rgba(10, 10, 10, 0.09)';
    ctx.lineWidth = 1;

    /* Outer compass hairlines */
    ctx.beginPath();
    ctx.moveTo(cx - R * 0.96, cy);
    ctx.lineTo(cx + R * 0.96, cy);
    ctx.moveTo(cx, cy - R * 0.96);
    ctx.lineTo(cx, cy + R * 0.96);
    ctx.stroke();

    /* Concentric dashed rings */
    ctx.setLineDash([2, 5]);
    [R_RELEVANT, R_WATCH, 0.78, 0.92].forEach(function (ratio, idx) {
      ctx.beginPath();
      ctx.arc(cx, cy, R * ratio, 0, Math.PI * 2);
      ctx.strokeStyle = idx === 0 ? 'rgba(0, 111, 209, 0.28)' : 'rgba(10, 10, 10, 0.12)';
      ctx.stroke();
    });
    ctx.setLineDash([]);

    /* Degree ticks on perimeter */
    for (var deg = 0; deg < 360; deg += 15) {
      var rad = deg * Math.PI / 180;
      var innerT = deg % 90 === 0 ? 0.92 : 0.945;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(rad) * R * innerT, cy + Math.sin(rad) * R * innerT);
      ctx.lineTo(cx + Math.cos(rad) * R * 0.98, cy + Math.sin(rad) * R * 0.98);
      ctx.strokeStyle = deg % 90 === 0 ? 'rgba(10, 10, 10, 0.30)' : 'rgba(10, 10, 10, 0.13)';
      ctx.stroke();
    }
    ctx.restore();

    /* Subtle Azure sweep sector */
    var sweepArc = 0.52;
    ctx.save();
    var grad = ctx.createRadialGradient(cx, cy, R * 0.22, cx, cy, R * 0.93);
    grad.addColorStop(0, 'rgba(0, 111, 209, 0.12)');
    grad.addColorStop(1, 'rgba(0, 111, 209, 0.015)');
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, R * 0.93, sweepAngle - sweepArc, sweepAngle);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    /* Leading sweep hairline */
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(sweepAngle) * R * 0.22, cy + Math.sin(sweepAngle) * R * 0.22);
    ctx.lineTo(cx + Math.cos(sweepAngle) * R * 0.93, cy + Math.sin(sweepAngle) * R * 0.93);
    ctx.strokeStyle = 'rgba(0, 111, 209, 0.30)';
    ctx.lineWidth = 1.25;
    ctx.stroke();
    ctx.restore();

    /* Render thousands of dots */
    for (var i = 0; i < dots.length; i++) {
      var d = dots[i];
      var px = cx + d.nx * R;
      var py = cy + d.ny * R;
      var diff = (sweepAngle - d.angle) % (Math.PI * 2);
      if (diff < 0) diff += Math.PI * 2;
      var lit = diff < 0.55 ? (1 - diff / 0.55) : 0;

      if (d.type === 'inner') {
        ctx.fillStyle = 'rgba(0, 111, 209, ' + (d.alpha + lit * 0.35).toFixed(3) + ')';
      } else if (d.type === 'rim') {
        ctx.fillStyle = 'rgba(20, 27, 36, ' + ((d.alpha * rimStrength) + lit * 0.22).toFixed(3) + ')';
      } else if (lit > 0.25) {
        ctx.fillStyle = 'rgba(0, 111, 209, ' + (d.alpha * 0.7 + lit * 0.28).toFixed(3) + ')';
      } else {
        ctx.fillStyle = 'rgba(20, 27, 36, ' + d.alpha.toFixed(3) + ')';
      }

      ctx.beginPath();
      ctx.arc(px, py, d.size, 0, Math.PI * 2);
      ctx.fill();
    }

    /* Telemetry vectors from selected & relevant signals to Vivo core */
    signals.forEach(function (sig) {
      if (sig.state === 'dismissed') return;
      var isSel = sig.id === selectedId;
      var isRel = sig.state === 'relevant';
      if (!isSel && !isRel) return;

      var sx = cx + Math.cos(sig.baseAngle) * R * sig.curR;
      var sy = cy + Math.sin(sig.baseAngle) * R * sig.curR;

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(sig.baseAngle) * R * 0.24, cy + Math.sin(sig.baseAngle) * R * 0.24);
      ctx.lineTo(sx, sy);
      ctx.strokeStyle = (sig.severity === 'danger' && isSel)
        ? 'rgba(210, 69, 47, 0.72)'
        : (isRel ? 'rgba(0, 111, 209, 0.65)' : 'rgba(0, 111, 209, 0.45)');
      ctx.lineWidth = isSel ? 1.8 : 1.3;
      if (!isRel) ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.restore();
    });

    /* Subtle ring labels in mono */
    if (width >= 340) {
      ctx.save();
      ctx.font = (width < 430 ? '8.5px' : '9.5px') + " 'JetBrains Mono', monospace";
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0, 111, 209, 0.78)';
      ctx.fillText('RELEVANT · SESSION', cx, cy - R * R_RELEVANT - 7);
      ctx.fillStyle = 'rgba(82, 94, 108, 0.75)';
      ctx.fillText('WATCHING', cx, cy - R * R_WATCH - 7);
      ctx.fillText('SHADED RIM · UNSORTED', cx, cy - R * 0.92 - 8);
      ctx.restore();
    }
  }

  /* Render HTML blip buttons synced to polar coordinates */
  function buildBlips() {
    blipsHost.innerHTML = '';
    signals.forEach(function (sig) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'signal-blip';
      btn.dataset.id = sig.id;
      btn.dataset.severity = sig.severity;
      btn.dataset.state = sig.state;
      btn.setAttribute('aria-label', sig.title + ' (' + sig.state + ')');

      var dot = document.createElement('span');
      dot.className = 'blip-dot';
      btn.appendChild(dot);

      var tag = document.createElement('span');
      tag.className = 'blip-tag ' + sig.tagPos;
      var badge = document.createElement('span');
      badge.className = 'blip-state-badge';
      badge.textContent = stateBadgeText(sig);
      tag.appendChild(badge);
      tag.appendChild(document.createTextNode(sig.shortLabel));
      btn.appendChild(tag);

      btn.addEventListener('click', function () {
        selectSignal(sig.id);
      });

      blipsHost.appendChild(btn);
    });
    updateBlipPositions();
  }

  function stateBadgeText(sig) {
    if (sig.state === 'relevant') return 'Relevant · Session';
    if (sig.state === 'watching') return 'Watching · ' + sig.revisitDate;
    if (sig.state === 'dismissed') return 'Dismissed';
    return sig.severity === 'danger' ? 'New · High risk' : 'New · On rim';
  }

  function updateBlipPositions() {
    var ratioScale = 46.5; /* matches R = width * 0.465 */
    signals.forEach(function (sig) {
      var btn = blipsHost.querySelector('[data-id="' + sig.id + '"]');
      if (!btn) return;
      var xPct = 50 + Math.cos(sig.baseAngle) * ratioScale * sig.curR;
      var yPct = 50 + Math.sin(sig.baseAngle) * ratioScale * sig.curR;
      btn.style.left = xPct.toFixed(2) + '%';
      btn.style.top = yPct.toFixed(2) + '%';
      btn.dataset.state = sig.state;
      btn.classList.toggle('is-selected', sig.id === selectedId);
      btn.setAttribute('aria-pressed', sig.id === selectedId ? 'true' : 'false');
      var badge = btn.querySelector('.blip-state-badge');
      if (badge) badge.textContent = stateBadgeText(sig);
    });
  }

  function selectSignal(id) {
    selectedId = id;
    var sig = signals.find(function (s) { return s.id === id; });
    if (sig) {
      if (sig.state === 'new') activeTab = 'new';
      else if (sig.state === 'relevant') activeTab = 'relevant';
      else if (sig.state === 'watching') activeTab = 'watching';
      else if (sig.state === 'dismissed') activeTab = 'dismissed';
    }
    updateBlipPositions();
    renderInbox();
    drawRadar();
  }

  function sortSignal(id, newState) {
    var sig = signals.find(function (s) { return s.id === id; });
    if (!sig) return;
    var wasNew = sig.state === 'new';
    sig.state = newState;
    sig.targetR = targetRadiusFor(newState);

    if (wasNew && newState !== 'new') {
      sortedCount += 1;
    }

    /* If there is another unsorted signal, select it next when sorting from New */
    if (newState !== 'new') {
      var nextNew = signals.find(function (s) { return s.state === 'new'; });
      if (nextNew) {
        selectedId = nextNew.id;
        activeTab = 'new';
      } else {
        activeTab = newState;
      }
    } else {
      selectedId = id;
      activeTab = 'new';
    }

    updateProgressAndStory();
    renderInbox();
    updateBlipPositions();
    updateInboxLedgerSummary();
  }

  function renderTabs() {
    var counts = {
      new: signals.filter(function (s) { return s.state === 'new'; }).length,
      relevant: signals.filter(function (s) { return s.state === 'relevant'; }).length,
      watching: signals.filter(function (s) { return s.state === 'watching'; }).length,
      dismissed: signals.filter(function (s) { return s.state === 'dismissed'; }).length
    };
    document.querySelectorAll('.inbox-tab').forEach(function (tab) {
      var t = tab.dataset.tab;
      tab.setAttribute('aria-selected', t === activeTab ? 'true' : 'false');
      var cnt = tab.querySelector('.tab-count');
      if (cnt && t !== 'filtered') {
        cnt.textContent = counts[t];
      }
    });
  }

  function renderInbox() {
    renderTabs();
    inboxBody.innerHTML = '';

    if (activeTab === 'filtered') {
      var fp = document.createElement('div');
      fp.className = 'filtered-panel';
      fp.innerHTML =
        '<h3>Noise screened out by Vivo</h3>' +
        '<p>Before your team opens the inbox, Vivo filters out news that does not touch your approved strategy or focus criteria.</p>' +
        '<svg class="filtered-noise-svg" viewBox="0 0 320 40" aria-hidden="true">' +
        '<circle cx="14" cy="18" r="1.7" fill="#141B24" fill-opacity=".22"/>' +
        '<circle cx="42" cy="10" r="1.7" fill="#141B24" fill-opacity=".22"/>' +
        '<circle cx="68" cy="28" r="1.7" fill="#141B24" fill-opacity=".22"/>' +
        '<circle cx="95" cy="15" r="1.7" fill="#141B24" fill-opacity=".22"/>' +
        '<circle cx="122" cy="30" r="1.7" fill="#141B24" fill-opacity=".22"/>' +
        '<circle cx="150" cy="12" r="1.7" fill="#141B24" fill-opacity=".22"/>' +
        '<circle cx="178" cy="24" r="1.7" fill="#141B24" fill-opacity=".22"/>' +
        '<circle cx="204" cy="14" r="1.7" fill="#141B24" fill-opacity=".22"/>' +
        '<circle cx="235" cy="29" r="1.7" fill="#141B24" fill-opacity=".22"/>' +
        '<circle cx="264" cy="11" r="1.7" fill="#141B24" fill-opacity=".22"/>' +
        '<circle cx="292" cy="22" r="1.7" fill="#141B24" fill-opacity=".22"/>' +
        '</svg>' +
        '<div class="noise-sample">Local football club signs a new shirt sponsor</div>' +
        '<div class="noise-sample">Ten tips for a tidier spring garden</div>' +
        '<div class="noise-sample">Regional weather outlook for next weekend</div>';
      inboxBody.appendChild(fp);
      return;
    }

    var matching = signals.filter(function (s) { return s.state === activeTab; });

    /* Render triage card for selected signal if in New, or first matching */
    var activeSig = matching.find(function (s) { return s.id === selectedId; }) || matching[0];

    if (activeTab === 'new' && activeSig) {
      var card = document.createElement('div');
      card.className = 'triage-card ' + (activeSig.severity === 'danger' ? 'is-danger' : 'is-azure');

      var sevClass = activeSig.severity === 'danger' ? 'sev-danger' : (activeSig.severity === 'azure' ? 'sev-azure' : '');
      card.innerHTML =
        '<div class="triage-meta">' +
        '<span class="' + sevClass + '">' + activeSig.polarity + '</span>' +
        '<span>' + activeSig.source + '</span>' +
        '</div>' +
        '<h3>' + activeSig.title + '</h3>' +
        '<p class="triage-why">' + activeSig.why + '</p>' +
        '<div class="triage-criterion"><span>Suggested Success Criterion</span>' + activeSig.criterion + '</div>' +
        '<div class="triage-actions-label">Sort this signal</div>';

      var actions = document.createElement('div');
      actions.className = 'triage-actions';

      var btnRel = document.createElement('button');
      btnRel.type = 'button';
      btnRel.className = 'sort-btn btn-relevant';
      btnRel.innerHTML = 'Relevant<small>Next session</small>';
      btnRel.addEventListener('click', function () { sortSignal(activeSig.id, 'relevant'); });

      var btnWatch = document.createElement('button');
      btnWatch.type = 'button';
      btnWatch.className = 'sort-btn btn-watching';
      btnWatch.innerHTML = 'Watching<small>Back ' + activeSig.revisitDate + '</small>';
      btnWatch.addEventListener('click', function () { sortSignal(activeSig.id, 'watching'); });

      var btnDis = document.createElement('button');
      btnDis.type = 'button';
      btnDis.className = 'sort-btn btn-dismissed';
      btnDis.innerHTML = 'Dismissed<small>Can restore</small>';
      btnDis.addEventListener('click', function () { sortSignal(activeSig.id, 'dismissed'); });

      actions.appendChild(btnRel);
      actions.appendChild(btnWatch);
      actions.appendChild(btnDis);
      card.appendChild(actions);
      inboxBody.appendChild(card);
    }

    if (matching.length === 0) {
      var empty = document.createElement('div');
      empty.className = 'inbox-empty';
      if (activeTab === 'new') {
        empty.textContent = 'Every Fennowick signal on the rim has been sorted. Switch tabs to review them, or reset the radar.';
      } else if (activeTab === 'relevant') {
        empty.textContent = 'No signals marked Relevant yet. Pick a signal on the rim to send it to Thursday\'s session.';
      } else if (activeTab === 'watching') {
        empty.textContent = 'No signals on Watch yet. Mark a signal Watching to bring it back on a set date.';
      } else {
        empty.textContent = 'No signals dismissed yet. Dismissed signals can always be brought back.';
      }
      inboxBody.appendChild(empty);
      return;
    }

    var list = document.createElement('ul');
    list.className = 'signal-list';

    matching.forEach(function (sig) {
      if (activeTab === 'new' && activeSig && sig.id === activeSig.id) {
        return;
      }
      var li = document.createElement('li');
      li.className = 'signal-row is-clickable' + (sig.id === selectedId ? ' is-current' : '');

      var main = document.createElement('div');
      main.className = 'signal-row-main';
      var dot = document.createElement('span');
      dot.className = 'row-dot ' + (sig.severity === 'danger' ? 'danger' : (sig.state === 'relevant' ? 'azure' : (sig.state === 'dismissed' ? 'muted' : '')));
      main.appendChild(dot);

      var txt = document.createElement('div');
      var title = document.createElement('strong');
      title.textContent = sig.title;
      txt.appendChild(title);

      var sub = document.createElement('p');
      if (sig.state === 'relevant') {
        sub.textContent = 'Linked to: ' + sig.criterion + ' · Goes to Thursday\'s session';
      } else if (sig.state === 'watching') {
        sub.textContent = 'Revisit on ' + sig.revisitDate + ' · Returns to New on that date';
      } else if (sig.state === 'dismissed') {
        sub.textContent = 'Reason: ' + sig.dismissReason;
      } else {
        sub.textContent = 'Waiting on rim · Click to triage';
      }
      txt.appendChild(sub);
      main.appendChild(txt);
      li.appendChild(main);

      if (sig.state === 'dismissed') {
        var back = document.createElement('button');
        back.type = 'button';
        back.className = 'reinstate-btn';
        back.textContent = 'Bring back';
        back.addEventListener('click', function (ev) {
          ev.stopPropagation();
          sortSignal(sig.id, 'new');
        });
        li.appendChild(back);
      }

      li.addEventListener('click', function () {
        selectSignal(sig.id);
      });

      list.appendChild(li);
    });

    if (list.children.length > 0) {
      if (activeTab === 'new') {
        var queueHeading = document.createElement('div');
        queueHeading.className = 'triage-actions-label';
        queueHeading.style.marginTop = '4px';
        queueHeading.style.marginBottom = '0';
        queueHeading.textContent = 'Also waiting on the rim';
        inboxBody.appendChild(queueHeading);
      }
      inboxBody.appendChild(list);
    }
  }

  function updateInboxLedgerSummary() {
    var rel = signals.filter(function (s) { return s.state === 'relevant'; });
    var wat = signals.filter(function (s) { return s.state === 'watching'; });
    var dis = signals.filter(function (s) { return s.state === 'dismissed'; });

    var elRel = document.getElementById('live-rel-note');
    var elWat = document.getElementById('live-wat-note');
    var elDis = document.getElementById('live-dis-note');

    if (elRel && rel.length > 0) {
      elRel.textContent = 'On your radar: ' + rel[0].shortLabel;
    }
    if (elWat && wat.length > 0) {
      elWat.textContent = 'On your radar: ' + wat[0].shortLabel + ' (' + wat[0].revisitDate + ')';
    }
    if (elDis && dis.length > 0) {
      elDis.textContent = 'On your radar: ' + dis[0].shortLabel;
    }
  }

  function updateProgressAndStory() {
    var step1 = document.getElementById('p-step-1');
    var step2 = document.getElementById('p-step-2');
    var step3 = document.getElementById('p-step-3');

    var level = unlockedAll ? 3 : Math.min(3, sortedCount);

    if (step1) step1.classList.toggle('is-done', level >= 1);
    if (step2) step2.classList.toggle('is-done', level >= 2);
    if (step3) step3.classList.toggle('is-done', level >= 3);

    document.querySelectorAll('.story-band[data-unlock]').forEach(function (band) {
      var req = parseInt(band.dataset.unlock, 10) || 1;
      var wasQueued = band.classList.contains('is-queued');
      var nowQueued = !unlockedAll && level < req;
      band.classList.toggle('is-queued', nowQueued);
      if (wasQueued && !nowQueued) {
        band.classList.remove('just-unlocked');
        void band.offsetWidth;
        band.classList.add('just-unlocked');
      }
    });

    if (statusEl) {
      if (unlockedAll) {
        statusEl.innerHTML = '<strong>Full story open.</strong> Keep sorting signals above or read straight through.';
      } else if (sortedCount === 0) {
        statusEl.innerHTML = '<strong>Step 1:</strong> Click any signal on the shaded rim and sort it to unlock the story.';
      } else if (sortedCount === 1) {
        statusEl.innerHTML = '<strong>1 signal sorted.</strong> Chapters 02 to 04 unlocked. Sort one more for the decision room.';
      } else if (sortedCount === 2) {
        statusEl.innerHTML = '<strong>2 signals sorted.</strong> Decision room unlocked. Sort one more for SDS-2026-014.';
      } else {
        statusEl.innerHTML = '<strong>All chapters unlocked.</strong> Scroll down to explore SDS-2026-014 and enterprise memory.';
      }
    }

    var pinnedCountEl = document.getElementById('pinned-count');
    var pinnedUnlockBtn = document.getElementById('pinned-unlock-btn');
    if (pinnedCountEl) {
      var triaged = signals.filter(function (s) { return s.state !== 'new'; }).length;
      pinnedCountEl.textContent = triaged + ' of ' + signals.length + ' sorted';
    }
    if (pinnedUnlockBtn) {
      pinnedUnlockBtn.hidden = unlockedAll || level >= 3;
    }
    drawMiniRadar();
  }

  function unlockAllStory(shouldScroll) {
    unlockedAll = true;
    updateProgressAndStory();
    if (shouldScroll) {
      var target = document.getElementById('problem');
      if (target) target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  }

  function resetRadar() {
    signals.forEach(function (s, idx) {
      s.state = 'new';
      s.targetR = R_RIM;
      if (idx === 0) selectedId = s.id;
    });
    activeTab = 'new';
    sortedCount = 0;
    unlockedAll = false;
    updateProgressAndStory();
    renderInbox();
    updateBlipPositions();
  }

  /* Wire inbox tabs */
  document.querySelectorAll('.inbox-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      activeTab = tab.dataset.tab;
      renderInbox();
    });
  });

  /* Wire skip / reveal buttons */
  document.querySelectorAll('[data-action="unlock-all"]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var jump = btn.dataset.jump === '1';
      unlockAllStory(jump);
    });
  });

  var resetBtn = document.getElementById('btn-reset-radar');
  if (resetBtn) {
    resetBtn.addEventListener('click', resetRadar);
  }

  /* Pinned mini-radar companion on scroll (interactive desktop only, hidden in ?static=1) */
  var pinnedEl = document.getElementById('pinned-radar');
  var miniCanvas = document.getElementById('mini-radar-canvas');
  var miniCtx = miniCanvas ? miniCanvas.getContext('2d') : null;
  var pinnedChapterEl = document.getElementById('pinned-chapter');
  var radarStageEl = document.getElementById('radar-stage');

  var CHAPTER_LABELS = [
    { id: 'problem', label: '02 / 09 · 52 Thursdays' },
    { id: 'intelligence', label: '03 / 09 · Ambition filter' },
    { id: 'inbox', label: '04 / 09 · Signal inbox' },
    { id: 'decision', label: '05 / 09 · Five stances' },
    { id: 'memory', label: '06 / 09 · SDS-2026-014' },
    { id: 'control', label: '07 / 09 · You decide' },
    { id: 'more', label: '08 / 09 · Team & plans' },
    { id: 'start', label: '09 / 09 · Start' }
  ];

  function drawMiniRadar() {
    if (!miniCtx || !miniCanvas) return;
    var size = 136;
    var mdpr = Math.min(window.devicePixelRatio || 1, 2);
    if (miniCanvas.width !== size * mdpr) {
      miniCanvas.width = size * mdpr;
      miniCanvas.height = size * mdpr;
    }
    miniCtx.setTransform(mdpr, 0, 0, mdpr, 0, 0);
    miniCtx.clearRect(0, 0, size, size);

    var cx = size / 2;
    var cy = size / 2;
    var R = size * 0.44;

    /* Shaded rim band */
    miniCtx.beginPath();
    miniCtx.arc(cx, cy, R * 0.92, 0, Math.PI * 2);
    miniCtx.arc(cx, cy, R * 0.78, 0, Math.PI * 2, true);
    miniCtx.fillStyle = 'rgba(20, 27, 36, 0.07)';
    miniCtx.fill();

    /* Concentric guide rings */
    miniCtx.strokeStyle = 'rgba(10, 10, 10, 0.14)';
    miniCtx.lineWidth = 1;
    miniCtx.setLineDash([2, 3]);
    [R_RELEVANT, R_WATCH, 0.85].forEach(function (r, idx) {
      miniCtx.beginPath();
      miniCtx.arc(cx, cy, R * r, 0, Math.PI * 2);
      miniCtx.strokeStyle = idx === 0 ? 'rgba(0, 111, 209, 0.38)' : 'rgba(10, 10, 10, 0.15)';
      miniCtx.stroke();
    });
    miniCtx.setLineDash([]);

    /* Vivo ring core */
    miniCtx.beginPath();
    miniCtx.arc(cx, cy, R * 0.22, 0, Math.PI * 2);
    miniCtx.fillStyle = '#FFFFFF';
    miniCtx.fill();
    miniCtx.strokeStyle = '#006FD1';
    miniCtx.lineWidth = 2;
    miniCtx.stroke();

    /* Sweep arm */
    miniCtx.beginPath();
    miniCtx.moveTo(cx + Math.cos(sweepAngle) * R * 0.24, cy + Math.sin(sweepAngle) * R * 0.24);
    miniCtx.lineTo(cx + Math.cos(sweepAngle) * R * 0.92, cy + Math.sin(sweepAngle) * R * 0.92);
    miniCtx.strokeStyle = 'rgba(0, 111, 209, 0.30)';
    miniCtx.lineWidth = 1;
    miniCtx.stroke();

    /* Signal blips synced to live ring radius */
    signals.forEach(function (sig) {
      if (sig.state === 'dismissed') return;
      var sx = cx + Math.cos(sig.baseAngle) * R * sig.curR;
      var sy = cy + Math.sin(sig.baseAngle) * R * sig.curR;
      if (sig.state === 'relevant') {
        miniCtx.beginPath();
        miniCtx.moveTo(cx + Math.cos(sig.baseAngle) * R * 0.24, cy + Math.sin(sig.baseAngle) * R * 0.24);
        miniCtx.lineTo(sx, sy);
        miniCtx.strokeStyle = sig.severity === 'danger' ? 'rgba(210, 69, 47, 0.6)' : 'rgba(0, 111, 209, 0.55)';
        miniCtx.lineWidth = 1.2;
        miniCtx.stroke();
      }
      miniCtx.beginPath();
      miniCtx.arc(sx, sy, sig.severity === 'danger' ? 4.5 : 3.5, 0, Math.PI * 2);
      miniCtx.fillStyle = sig.severity === 'danger' ? '#D2452F' : (sig.state === 'relevant' ? '#006FD1' : '#141B24');
      miniCtx.fill();
      miniCtx.strokeStyle = '#FFFFFF';
      miniCtx.lineWidth = 1.2;
      miniCtx.stroke();
    });
  }

  function updatePinnedOnScroll() {
    if (!pinnedEl || isStatic) return;
    if (!radarStageEl || window.innerWidth < 900) {
      pinnedEl.classList.remove('is-visible');
      pinnedEl.hidden = true;
      return;
    }
    var rect = radarStageEl.getBoundingClientRect();
    var pastHero = rect.bottom < 160;
    pinnedEl.hidden = false;
    pinnedEl.classList.toggle('is-visible', pastHero);

    if (pastHero && pinnedChapterEl) {
      var currentLabel = '02 / 09 · 52 Thursdays';
      var midY = window.innerHeight * 0.42;
      for (var i = 0; i < CHAPTER_LABELS.length; i++) {
        var el = document.getElementById(CHAPTER_LABELS[i].id);
        if (el && el.getBoundingClientRect().top <= midY) {
          currentLabel = CHAPTER_LABELS[i].label;
        }
      }
      pinnedChapterEl.textContent = currentLabel;
    }
  }

  if (!isStatic) {
    window.addEventListener('scroll', updatePinnedOnScroll, { passive: true });
    window.addEventListener('resize', updatePinnedOnScroll);
    updatePinnedOnScroll();
  }

  /* Interactive Five Stances Decision Room (Beat 5) */
  var stanceBtns = document.querySelectorAll('.stance-btn');
  var slipBadge = document.getElementById('slip-badge');
  var slipBody = document.getElementById('slip-body');
  var slipFoot = document.getElementById('slip-foot');

  stanceBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var stance = btn.dataset.stance;
      var info = STANCE_CONTENT[stance];
      if (!info) return;
      stanceBtns.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if (slipBadge) slipBadge.textContent = info.badge;
      if (slipBody) slipBody.textContent = info.text;
      if (slipFoot) slipFoot.textContent = info.foot;
    });
  });

  /* Animation loop for smooth blip glides and subtle sweep */
  var lastTime = performance.now();
  function tick(now) {
    var dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    var needsBlipUpdate = false;

    if (!isStatic && !reduceMotion) {
      sweepAngle = (sweepAngle + dt * 0.22) % (Math.PI * 2);
    }

    for (var i = 0; i < signals.length; i++) {
      var s = signals[i];
      var delta = s.targetR - s.curR;
      if (Math.abs(delta) > 0.001) {
        s.curR += delta * Math.min(1, dt * 6.5);
        needsBlipUpdate = true;
      } else if (s.curR !== s.targetR) {
        s.curR = s.targetR;
        needsBlipUpdate = true;
      }
    }

    drawRadar();
    if (pinnedEl && pinnedEl.classList.contains('is-visible')) {
      drawMiniRadar();
    }
    if (needsBlipUpdate) {
      updateBlipPositions();
    }

    if (!isStatic && !reduceMotion) {
      requestAnimationFrame(tick);
    }
  }

  /* Explainer Coming Soon Modal */
  function initExplainerModal() {
    var trigger = document.getElementById('explainer-trigger');
    var modal = document.getElementById('explainer-modal');
    var closeBtns = document.querySelectorAll('[data-close-modal]');
    if (!trigger || !modal) return;

    trigger.addEventListener('click', function () {
      modal.hidden = false;
      var firstBtn = modal.querySelector('button, a');
      if (firstBtn) firstBtn.focus();
    });

    closeBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        modal.hidden = true;
        trigger.focus();
      });
    });

    modal.addEventListener('click', function (ev) {
      if (ev.target === modal) {
        modal.hidden = true;
        trigger.focus();
      }
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && !modal.hidden) {
        modal.hidden = true;
        trigger.focus();
      }
    });
  }

  initExplainerModal();
  buildBlips();
  renderInbox();
  updateProgressAndStory();
  updateInboxLedgerSummary();
  resizeCanvas();

  window.addEventListener('resize', resizeCanvas);

  if (!isStatic && !reduceMotion) {
    requestAnimationFrame(tick);
  }
})();
