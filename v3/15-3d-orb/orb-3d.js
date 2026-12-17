/* Strapivo Living 3D Vivo Sculpture (Three.js WebGL + graceful 2D fallback) */
(function () {
  'use strict';

  var params = new URLSearchParams(window.location.search);
  var isStatic = params.get('static') === '1';
  var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isPhone = window.innerWidth < 820;

  if (isStatic || reducedMotion) {
    document.documentElement.classList.add('static-mode');
  }

  var PHASES = [
    -0.53, -0.89, -1.28, -1.73, -2.61, -3.15,
    -3.62, -4.18, -5.15, -5.69, -6.10, -6.46,
    -6.91, -7.88, -8.13, -8.93, -9.29, -10.07,
    -10.92, -10.92, -11.68, -12.17, -12.95, -13.59
  ];

  function mulberry32(seed) {
    return function () {
      var t = seed += 0x6D2B79F5;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hasWebGL() {
    try {
      var c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
    } catch (e) {
      return false;
    }
  }

  function loadThreeWithTimeout(url, ms) {
    return Promise.race([
      import(url),
      new Promise(function (_, reject) {
        setTimeout(function () { reject(new Error('CDN timeout')); }, ms);
      })
    ]);
  }

  function loadThree() {
    var primary = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
    var backup = 'https://unpkg.com/three@0.170.0/build/three.module.js';
    return loadThreeWithTimeout(primary, 3200).catch(function () {
      return loadThreeWithTimeout(backup, 3200);
    });
  }

  /* Build the 24-filament 3D Vivo Ring matching orb.js organic lobes and gradient */
  function createVivoRingGroup(THREE, opts) {
    opts = opts || {};
    var strandCount = opts.strands || 24;
    var radius = opts.radius || 1.95;
    var segs = opts.segments || 144;
    var group = new THREE.Group();

    var vertShader = [
      'uniform float uTime;',
      'uniform float uSpread;',
      'uniform float uDepthFan;',
      'uniform float uPulse;',
      'uniform float uRadius;',
      'uniform float uPhase;',
      'uniform float uStrandNorm;',
      'uniform float uTurn;',
      'uniform float uScale;',
      'uniform float uHalfWidth;',
      'attribute float aAngle;',
      'attribute float aSide;',
      'varying vec2 vUv;',
      'varying float vGrad;',
      'varying float vAlphaMod;',
      'void main() {',
      '  float ang = aAngle + uTurn;',
      '  float ph = uPhase + uTime * 0.58;',
      '  float w1 = sin(ang * 2.0 + ph * 0.65) * 0.044 * uSpread;',
      '  float w2 = cos(ang * 3.0 - ph * 0.45) * 0.026 * uSpread;',
      '  float w3 = sin(ang * 4.0 + ph * 0.90) * 0.014 * uSpread;',
      '  float r = uRadius * uScale * (1.0 + w1 + w2 + w3 + uPulse * 0.035 * sin(ang * 3.0 + uTime * 2.4));',
      '  float zWave = sin(ang * 2.0 - ph * 0.52) * 0.14 * uSpread + (uStrandNorm - 0.5) * uDepthFan;',
      '  vec3 center = vec3(cos(ang) * r, sin(ang) * r, zWave);',
      '  vec3 radial = normalize(vec3(cos(ang), sin(ang), 0.12 * cos(ang * 2.0 + ph)));',
      '  vec3 pos = center + radial * (aSide * uHalfWidth);',
      '  vUv = vec2(aAngle / 6.2831853, aSide * 0.5 + 0.5);',
      '  vGrad = clamp((pos.x - pos.y) / (uRadius * 2.45) + 0.5, 0.0, 1.0);',
      '  vAlphaMod = 1.0;',
      '  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);',
      '}'
    ].join('\n');

    var fragShader = [
      'uniform float uOpacity;',
      'uniform float uIsAccent;',
      'varying vec2 vUv;',
      'varying float vGrad;',
      'void main() {',
      '  float edge = 1.0 - abs(vUv.y * 2.0 - 1.0);',
      '  float soft = smoothstep(0.0, 0.55, edge);',
      '  vec3 cLight = vec3(0.663, 0.839, 1.000);',
      '  vec3 cSoft  = vec3(0.247, 0.627, 0.980);',
      '  vec3 cPrim  = vec3(0.000, 0.510, 0.902);',
      '  vec3 cDark  = vec3(0.000, 0.259, 0.533);',
      '  vec3 cAcc   = vec3(0.000, 0.365, 0.741);',
      '  vec3 col = mix(cLight, cSoft, smoothstep(0.0, 0.30, vGrad));',
      '  col = mix(col, cPrim, smoothstep(0.30, 0.72, vGrad));',
      '  col = mix(col, cDark, smoothstep(0.72, 1.00, vGrad));',
      '  col = mix(col, cAcc, uIsAccent * 0.75);',
      '  gl_FragColor = vec4(col, soft * uOpacity);',
      '}'
    ].join('\n');

    var uniformsList = [];

    for (var i = 0; i < strandCount; i++) {
      var prog = i / Math.max(1, strandCount - 1);
      var positions = new Float32Array((segs + 1) * 2 * 3);
      var angles = new Float32Array((segs + 1) * 2);
      var sides = new Float32Array((segs + 1) * 2);
      var indices = [];

      for (var s = 0; s <= segs; s++) {
        var a = (s / segs) * Math.PI * 2;
        var idx = s * 2;
        angles[idx] = a;
        angles[idx + 1] = a;
        sides[idx] = -1;
        sides[idx + 1] = 1;
        positions[idx * 3] = Math.cos(a) * radius;
        positions[idx * 3 + 1] = Math.sin(a) * radius;
        positions[idx * 3 + 2] = 0;
        positions[(idx + 1) * 3] = Math.cos(a) * radius;
        positions[(idx + 1) * 3 + 1] = Math.sin(a) * radius;
        positions[(idx + 1) * 3 + 2] = 0;
        if (s < segs) {
          var v0 = idx;
          var v1 = idx + 1;
          var v2 = idx + 2;
          var v3 = idx + 3;
          indices.push(v0, v1, v2, v2, v1, v3);
        }
      }

      var geom = new THREE.BufferGeometry();
      geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geom.setAttribute('aAngle', new THREE.BufferAttribute(angles, 1));
      geom.setAttribute('aSide', new THREE.BufferAttribute(sides, 1));
      geom.setIndex(indices);

      var halfWidth = (0.040 - 0.022 * prog) * (opts.widthMul || 1.0);
      var opacity = (0.52 - 0.24 * prog) * (opts.opacityMul || 1.0);
      var turn = (((i * 7) % 13) - 6) * 0.016;
      var scale = 1.0 + (((i * 11) % 9) - 4) * 0.011;

      var u = {
        uTime: { value: 0 },
        uSpread: { value: 1.0 },
        uDepthFan: { value: 0.42 },
        uPulse: { value: 0.0 },
        uRadius: { value: radius },
        uPhase: { value: PHASES[i % PHASES.length] },
        uStrandNorm: { value: prog },
        uTurn: { value: turn },
        uScale: { value: scale },
        uHalfWidth: { value: halfWidth },
        uOpacity: { value: opacity },
        uIsAccent: { value: i % 4 === 2 ? 1.0 : 0.0 }
      };
      uniformsList.push(u);

      var mat = new THREE.ShaderMaterial({
        vertexShader: vertShader,
        fragmentShader: fragShader,
        uniforms: u,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide
      });

      var mesh = new THREE.Mesh(geom, mat);
      mesh.frustumCulled = false;
      group.add(mesh);
    }

    return { group: group, uniforms: uniformsList };
  }

  /* Build thousands of ink/azure particles with smooth shader morphing */
  function createParticleField(THREE, count, seed, isHero) {
    var rand = mulberry32(seed);
    var posA = new Float32Array(count * 3);
    var posB = new Float32Array(count * 3);
    var sizes = new Float32Array(count);
    var roles = new Float32Array(count); /* 0 = ink noise, 1 = azure signal, 2 = muted drop */
    var seeds = new Float32Array(count);

    for (var i = 0; i < count; i++) {
      var r = rand();
      var role = r < 0.065 ? 1.0 : (r < 0.22 ? 2.0 : 0.0);
      roles[i] = role;
      seeds[i] = rand() * 6.28318;
      sizes[i] = role === 1.0 ? (4.6 + rand() * 3.4) : (2.2 + rand() * 2.2);

      /* State A: wide ambient 3D cloud across paper space */
      var spreadX = isHero ? 12.5 : 8.4;
      var spreadY = isHero ? 6.8 : 7.2;
      var x = (rand() - 0.5) * spreadX;
      var y = (rand() - 0.5) * spreadY;
      var z = (rand() - 0.5) * 4.4;
      if (isHero) {
        /* Clear soft breathing window around hero ring center (+1.75, 0) */
        var dx = x - 1.75;
        var dy = y;
        if (Math.hypot(dx, dy) < 1.25) {
          x += dx >= 0 ? 1.55 : -1.55;
        }
      } else {
        if (Math.hypot(x, y) < 1.35) {
          var a0 = rand() * Math.PI * 2;
          x = Math.cos(a0) * (1.8 + rand() * 2.2);
          y = Math.sin(a0) * (1.8 + rand() * 2.0);
        }
      }
      posA[i * 3] = x;
      posA[i * 3 + 1] = y;
      posA[i * 3 + 2] = z;

      /* State B: Ambition Magnet (Azure gathers on rim in 3 focus clusters, noise deflects wide) */
      if (role === 1.0) {
        var cluster = (i % 3) * (Math.PI * 2 / 3) - 0.35;
        var ca = cluster + (rand() - 0.5) * 0.55;
        var cr = 2.05 + rand() * 0.42;
        posB[i * 3] = Math.cos(ca) * cr;
        posB[i * 3 + 1] = Math.sin(ca) * cr;
        posB[i * 3 + 2] = (rand() - 0.5) * 0.55;
      } else {
        var na = rand() * Math.PI * 2;
        var nr = 3.1 + rand() * 2.6;
        posB[i * 3] = Math.cos(na) * nr;
        posB[i * 3 + 1] = Math.sin(na) * nr - (role === 2.0 ? 0.9 : 0.0);
        posB[i * 3 + 2] = -1.2 - rand() * 1.8;
      }
    }

    var geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(posA, 3));
    geom.setAttribute('aTarget', new THREE.BufferAttribute(posB, 3));
    geom.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geom.setAttribute('aRole', new THREE.BufferAttribute(roles, 1));
    geom.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

    var uniforms = {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
      uMagnet: { value: isHero ? 0.14 : 0.0 },
      uNoiseFade: { value: 1.0 },
      uDropNoise: { value: 0.0 },
      uFocusAzure: { value: isHero ? 0.85 : 0.5 }
    };

    var mat = new THREE.ShaderMaterial({
      uniforms: uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: [
        'uniform float uTime;',
        'uniform float uPixelRatio;',
        'uniform float uMagnet;',
        'uniform float uNoiseFade;',
        'uniform float uDropNoise;',
        'uniform float uFocusAzure;',
        'attribute vec3 aTarget;',
        'attribute float aSize;',
        'attribute float aRole;',
        'attribute float aSeed;',
        'varying float vRole;',
        'varying float vAlpha;',
        'void main() {',
        '  vec3 p = mix(position, aTarget, uMagnet);',
        '  float drift = uTime * 0.22 + aSeed;',
        '  p.x += sin(drift) * 0.09;',
        '  p.y += cos(drift * 0.85) * 0.09;',
        '  if (aRole < 0.5 || aRole > 1.5) {',
        '    p.y -= uDropNoise * (1.2 + fract(aSeed) * 1.4);',
        '  }',
        '  vec4 mv = modelViewMatrix * vec4(p, 1.0);',
        '  gl_PointSize = aSize * uPixelRatio * (7.2 / max(1.8, -mv.z));',
        '  vRole = aRole;',
        '  float baseAlpha = aRole > 0.5 && aRole < 1.5 ? (0.48 + 0.48 * uFocusAzure) : (0.14 + 0.24 * fract(aSeed * 3.1)) * uNoiseFade;',
        '  vAlpha = clamp(baseAlpha, 0.0, 0.96);',
        '  gl_Position = projectionMatrix * mv;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'varying float vRole;',
        'varying float vAlpha;',
        'void main() {',
        '  float d = length(gl_PointCoord - vec2(0.5));',
        '  if (d > 0.5) discard;',
        '  float aa = smoothstep(0.5, 0.28, d);',
        '  vec3 ink = vec3(0.078, 0.106, 0.141);',
        '  vec3 az  = vec3(0.000, 0.435, 0.820);',
        '  vec3 col = (vRole > 0.5 && vRole < 1.5) ? az : ink;',
        '  gl_FragColor = vec4(col, aa * vAlpha);',
        '}'
      ].join('\n')
    });

    var points = new THREE.Points(geom, mat);
    points.frustumCulled = false;
    return { points: points, uniforms: uniforms };
  }

  /* Create the single warm red danger-zone dot + halo */
  function createRedSignalNode(THREE) {
    var group = new THREE.Group();
    var coreMat = new THREE.MeshBasicMaterial({ color: 0xD2452F, transparent: true, opacity: 1.0 });
    var core = new THREE.Mesh(new THREE.SphereGeometry(0.088, 24, 24), coreMat);

    var haloMat = new THREE.MeshBasicMaterial({
      color: 0xD2452F,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    var halo = new THREE.Mesh(new THREE.RingGeometry(0.125, 0.215, 40), haloMat);

    group.add(core);
    group.add(halo);
    return { group: group, core: core, coreMat: coreMat, halo: halo, haloMat: haloMat };
  }

  /* Create 52 orbital week ticks for Beat 02 */
  function createWeekTicks(THREE) {
    var group = new THREE.Group();
    var matDefault = new THREE.MeshBasicMaterial({ color: 0x141B24, transparent: true, opacity: 0.0 });
    var matPast = new THREE.MeshBasicMaterial({ color: 0x006FD1, transparent: true, opacity: 0.0 });
    var matRed = new THREE.MeshBasicMaterial({ color: 0xD2452F, transparent: true, opacity: 0.0 });

    for (var i = 0; i < 52; i++) {
      var a = -Math.PI * 0.5 + (i / 52) * Math.PI * 2;
      var isW9 = i === 8;
      var isEarly = i < 8;
      var geom = new THREE.SphereGeometry(isW9 ? 0.085 : 0.036, 12, 12);
      var mesh = new THREE.Mesh(geom, isW9 ? matRed : (isEarly ? matPast : matDefault));
      mesh.position.set(Math.cos(a) * 2.48, Math.sin(a) * 2.48, 0);
      group.add(mesh);
    }

    return {
      group: group,
      setOpacity: function (val) {
        matDefault.opacity = val * 0.24;
        matPast.opacity = val * 0.65;
        matRed.opacity = val * 0.96;
        group.visible = val > 0.01;
      }
    };
  }

  /* =========================================================
     1. HERO 3D WEBGL VIVO SCENE
     ========================================================= */
  function initHero3D(THREE) {
    var canvas = document.getElementById('hero-webgl');
    if (!canvas) return null;

    var container = canvas.parentElement;
    var hudCenter = document.querySelector('.hero-orb-center');
    var renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(36, 1, 0.1, 40);
    camera.position.set(0, 0, 9.2);

    var ring = createVivoRingGroup(THREE, { strands: 24, radius: 1.84, segments: 136, widthMul: 1.06, opacityMul: 1.08 });
    scene.add(ring.group);

    var field = createParticleField(THREE, 2400, 39015, true);
    scene.add(field.points);

    var redDot = createRedSignalNode(THREE);
    scene.add(redDot.group);

    var pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    var visible = true;
    var rafId = null;
    var startTime = performance.now();

    function renderFrame(tSec) {
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;

      ring.group.rotation.x = 0.22 + pointer.y * 0.14 + Math.sin(tSec * 0.35) * 0.04;
      ring.group.rotation.y = -0.26 + pointer.x * 0.18 + Math.cos(tSec * 0.28) * 0.05;
      ring.group.rotation.z = tSec * 0.14;

      for (var i = 0; i < ring.uniforms.length; i++) {
        ring.uniforms[i].uTime.value = tSec;
      }
      field.uniforms.uTime.value = tSec;
      field.points.rotation.y = pointer.x * 0.04 + Math.sin(tSec * 0.12) * 0.03;

      var ang = 0.42 + Math.sin(tSec * 0.35) * 0.18;
      var rx = ring.group.position.x + Math.cos(ang) * 2.12 * ring.group.scale.x;
      var ry = ring.group.position.y + Math.sin(ang) * 1.98 * ring.group.scale.y;
      redDot.group.position.set(rx, ry, 0.52);
      var hs = 1.0 + Math.sin(tSec * 2.4) * 0.14;
      redDot.halo.scale.set(hs, hs, 1);

      renderer.render(scene, camera);
    }

    function resize() {
      var rect = container.getBoundingClientRect();
      var w = Math.max(320, rect.width);
      var h = Math.max(320, rect.height);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();

      var wide = w >= 1020;
      var targetX = wide ? 1.85 : 0;
      var targetY = wide ? 0.06 : -1.15;

      if (wide && hudCenter) {
        var hr = hudCenter.getBoundingClientRect();
        var ndcX = ((hr.left + hr.width * 0.5 - rect.left) / w) * 2 - 1;
        var ndcY = -(((hr.top + hr.height * 0.5 - rect.top) / h) * 2 - 1);
        var halfH = Math.tan((camera.fov * Math.PI / 180) * 0.5) * camera.position.z;
        var halfW = halfH * camera.aspect;
        targetX = ndcX * halfW;
        targetY = ndcY * halfH;
      }

      ring.group.position.set(targetX, targetY, 0);
      var sc = wide ? 1.02 : 0.72;
      ring.group.scale.set(sc, sc, sc);

      if (isStatic || reducedMotion) {
        renderFrame(1.65);
      }
    }
    resize();
    window.addEventListener('resize', resize);

    window.addEventListener('pointermove', function (e) {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    var io = new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible && !rafId && !reducedMotion && !isStatic) loop();
    }, { threshold: 0.02 });
    io.observe(container);

    function loop() {
      if (!visible || document.hidden) {
        rafId = null;
        return;
      }
      var tSec = (performance.now() - startTime) * 0.001;
      renderFrame(tSec);
      rafId = requestAnimationFrame(loop);
    }

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && visible && !rafId && !reducedMotion && !isStatic) loop();
    });

    renderFrame(1.65);
    if (!reducedMotion && !isStatic) {
      loop();
    }

    return renderer;
  }

  /* =========================================================
     2. PINNED SCROLL-REACTIVE 3D VIVO JOURNEY (Beats 02 - 06)
     ========================================================= */
  function initJourney3D(THREE) {
    var canvas = document.getElementById('journey-webgl');
    if (!canvas || isStatic || isPhone) return null;

    var container = canvas.parentElement;
    var renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(36, 1, 0.1, 40);
    camera.position.set(0, 0, 8.6);

    var ring = createVivoRingGroup(THREE, { strands: 24, radius: 1.92, segments: 144, widthMul: 1.12, opacityMul: 1.1 });
    scene.add(ring.group);

    var field = createParticleField(THREE, 2800, 15024, false);
    scene.add(field.points);

    var redDot = createRedSignalNode(THREE);
    scene.add(redDot.group);

    var weeks = createWeekTicks(THREE);
    scene.add(weeks.group);

    /* 5 sculpted chapter poses:
       0: Pain (52 Thursdays tilted orbit)
       1: Ambition Magnet (wide face-on ring pulling signals in)
       2: Signal Inbox (angled sorting lens, noise dropping away)
       3: Five Stances & SDS-2026-014 (tight razor focus, red resolves to azure at core)
       4: Enterprise Memory (Z-depth fanned historical decision rings) */
    var STATES = [
      { rotX: 1.02, rotY: -0.18, spread: 0.82, depthFan: 0.25, magnet: 0.05, noiseFade: 0.65, dropNoise: 0.0, focusAz: 0.35, weeksOp: 1.0, redX: 2.02, redY: 0.95, redZ: 0.35, redToAz: 0.0, redVis: 1.0, scale: 0.94 },
      { rotX: 0.14, rotY: -0.10, spread: 1.18, depthFan: 0.46, magnet: 0.92, noiseFade: 0.72, dropNoise: 0.0, focusAz: 1.00, weeksOp: 0.0, redX: 1.72, redY: 1.02, redZ: 0.45, redToAz: 0.0, redVis: 1.0, scale: 1.08 },
      { rotX: 0.36, rotY: 0.34,  spread: 0.92, depthFan: 0.58, magnet: 0.78, noiseFade: 0.48, dropNoise: 1.0, focusAz: 0.95, weeksOp: 0.0, redX: 1.28, redY: 0.65, redZ: 0.55, redToAz: 0.15, redVis: 1.0, scale: 0.98 },
      { rotX: 0.06, rotY: 0.00,  spread: 0.34, depthFan: 0.14, magnet: 1.00, noiseFade: 0.18, dropNoise: 1.3, focusAz: 1.00, weeksOp: 0.0, redX: 0.00, redY: 0.00, redZ: 0.25, redToAz: 1.0, redVis: 0.85, scale: 1.02 },
      { rotX: 0.68, rotY: -0.44, spread: 0.55, depthFan: 1.95, magnet: 0.65, noiseFade: 0.30, dropNoise: 0.4, focusAz: 0.80, weeksOp: 0.0, redX: 0.00, redY: 0.00, redZ: 0.85, redToAz: 1.0, redVis: 0.0, scale: 0.96 }
    ];

    var cur = Object.assign({}, STATES[0]);
    var targetIndex = 0;
    var stancePulse = 0;
    var visible = true;
    var rafId = null;
    var startTime = performance.now();

    var redColor = new THREE.Color(0xD2452F);
    var azColor = new THREE.Color(0x006FD1);
    var blendColor = new THREE.Color();

    function resize() {
      var rect = container.getBoundingClientRect();
      var w = Math.max(300, rect.width);
      var h = Math.max(300, rect.height);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize);

    var io = new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible && !rafId && !reducedMotion) loop();
    }, { threshold: 0.02 });
    io.observe(container);

    function lerp(a, b, k) {
      return a + (b - a) * k;
    }

    function renderFrame(tSec) {
      var tgt = STATES[targetIndex] || STATES[0];
      var k = 0.065;
      Object.keys(cur).forEach(function (key) {
        cur[key] = lerp(cur[key], tgt[key], k);
      });
      stancePulse = lerp(stancePulse, 0, 0.07);

      ring.group.rotation.x = cur.rotX + Math.sin(tSec * 0.4) * 0.04;
      ring.group.rotation.y = cur.rotY + Math.cos(tSec * 0.32) * 0.05;
      ring.group.rotation.z = tSec * 0.16;
      ring.group.scale.set(cur.scale, cur.scale, cur.scale);

      weeks.group.rotation.x = cur.rotX;
      weeks.group.rotation.y = cur.rotY;
      weeks.setOpacity(cur.weeksOp);

      for (var i = 0; i < ring.uniforms.length; i++) {
        ring.uniforms[i].uTime.value = tSec;
        ring.uniforms[i].uSpread.value = cur.spread;
        ring.uniforms[i].uDepthFan.value = cur.depthFan;
        ring.uniforms[i].uPulse.value = stancePulse;
      }

      field.uniforms.uTime.value = tSec;
      field.uniforms.uMagnet.value = cur.magnet;
      field.uniforms.uNoiseFade.value = cur.noiseFade;
      field.uniforms.uDropNoise.value = cur.dropNoise;
      field.uniforms.uFocusAzure.value = cur.focusAz;

      redDot.group.position.set(cur.redX, cur.redY, cur.redZ);
      blendColor.copy(redColor).lerp(azColor, cur.redToAz);
      redDot.coreMat.color.copy(blendColor);
      redDot.haloMat.color.copy(blendColor);
      redDot.coreMat.opacity = cur.redVis;
      redDot.haloMat.opacity = cur.redVis * 0.22;
      var hs = 1.0 + Math.sin(tSec * 2.6) * 0.18 + stancePulse * 0.45;
      redDot.halo.scale.set(hs, hs, 1);

      renderer.render(scene, camera);
    }

    function loop() {
      if (!visible || document.hidden) {
        rafId = null;
        return;
      }
      renderFrame((performance.now() - startTime) * 0.001);
      rafId = requestAnimationFrame(loop);
    }

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && visible && !rafId && !reducedMotion) loop();
    });

    renderFrame(1.2);
    if (!reducedMotion) loop();

    return {
      setStage: function (idx) {
        targetIndex = Math.max(0, Math.min(STATES.length - 1, idx));
        if (reducedMotion) {
          cur = Object.assign({}, STATES[targetIndex]);
          renderFrame(1.2);
        }
      },
      pulse: function () {
        stancePulse = 1.4;
      }
    };
  }

  /* =========================================================
     2b. SMALLER SLOWLY ROTATING 3D VIVO ORB (About & Pricing)
     ========================================================= */
  function initMiniOrb3D(THREE, canvas) {
    var container = canvas.parentElement;
    var kind = canvas.getAttribute('data-mini-orb') || 'about';
    var renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
    camera.position.set(0, 0, kind === 'pricing' ? 6.2 : 7.4);

    var ring = createVivoRingGroup(THREE, {
      strands: 24,
      radius: kind === 'pricing' ? 1.52 : 1.72,
      segments: 120,
      widthMul: kind === 'pricing' ? 1.45 : 1.15,
      opacityMul: 1.12
    });
    scene.add(ring.group);

    var field = createParticleField(THREE, kind === 'pricing' ? 260 : 520, kind === 'pricing' ? 9123 : 4821, false);
    field.uniforms.uMagnet.value = 0.25;
    field.uniforms.uNoiseFade.value = kind === 'pricing' ? 0.55 : 0.72;
    scene.add(field.points);

    var visible = true;
    var rafId = null;
    var startTime = performance.now();

    function renderFrame(tSec) {
      ring.group.rotation.x = 0.26 + Math.sin(tSec * 0.24) * 0.06;
      ring.group.rotation.y = -0.24 + Math.cos(tSec * 0.20) * 0.08;
      ring.group.rotation.z = tSec * 0.10;
      for (var i = 0; i < ring.uniforms.length; i++) {
        ring.uniforms[i].uTime.value = tSec * 0.85;
        ring.uniforms[i].uSpread.value = 0.92;
        ring.uniforms[i].uDepthFan.value = 0.36;
      }
      field.uniforms.uTime.value = tSec * 0.75;
      renderer.render(scene, camera);
    }

    function resize() {
      var rect = container.getBoundingClientRect();
      var w = Math.max(80, rect.width);
      var h = Math.max(80, rect.height);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      if (isStatic || reducedMotion) {
        renderFrame(1.4);
      }
    }
    resize();
    window.addEventListener('resize', resize);

    var io = new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible && !rafId && !reducedMotion && !isStatic) loop();
    }, { threshold: 0.02 });
    io.observe(container);

    function loop() {
      if (!visible || document.hidden) {
        rafId = null;
        return;
      }
      renderFrame((performance.now() - startTime) * 0.001);
      rafId = requestAnimationFrame(loop);
    }

    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && visible && !rafId && !reducedMotion && !isStatic) loop();
    });

    renderFrame(1.4);
    container.classList.add('mini-webgl-ready');
    if (!reducedMotion && !isStatic) loop();
    return renderer;
  }

  /* =========================================================
     3. SCROLL CHOREOGRAPHY + INTERACTIVE UI BINDINGS
     ========================================================= */
  function bindInteractiveUI(journeyCtrl) {
    var chapters = Array.prototype.slice.call(document.querySelectorAll('.chapter[data-stage-index]'));
    var hudCards = Array.prototype.slice.call(document.querySelectorAll('.stage-center-card[data-hud-index]'));
    var navBtns = Array.prototype.slice.call(document.querySelectorAll('.stage-dot-btn[data-jump-stage]'));
    var stageLabel = document.getElementById('stage-active-label');
    var stageStatus = document.getElementById('stage-active-status');

    var HUD_META = [
      { label: '02 / 06 · 52 THURSDAYS', status: 'WEEK 09 CHANGE · 43 WEEKS LOST' },
      { label: '03 / 06 · AMBITION MAGNET', status: 'FENNOWICK PUMPS · ILLUSTRATIVE' },
      { label: '04 / 06 · SIGNAL INBOX', status: 'FILTERED · RELEVANT · WATCHING · DISMISSED' },
      { label: '05 / 06 · WEEKLY DECISION', status: 'SDS-2026-014 · ADAPT · CONFIRMED' },
      { label: '06 / 06 · ENTERPRISE MEMORY', status: 'RECORD RETRIEVED · SOURCE LINKED' }
    ];

    var activeIdx = 0;

    function activateStage(idx) {
      if (idx === activeIdx && hudCards[idx] && hudCards[idx].classList.contains('is-visible')) return;
      activeIdx = idx;

      hudCards.forEach(function (card, i) {
        card.classList.toggle('is-visible', i === idx);
      });
      navBtns.forEach(function (btn, i) {
        btn.classList.toggle('is-active', i === idx);
      });
      if (stageLabel && HUD_META[idx]) stageLabel.textContent = HUD_META[idx].label;
      if (stageStatus && HUD_META[idx]) stageStatus.textContent = HUD_META[idx].status;
      if (journeyCtrl) journeyCtrl.setStage(idx);

      /* Also update 2D sticky fallback canvas if WebGL is inactive */
      var sticky2d = document.getElementById('journey-2d-fallback');
      var modes = ['pain', 'magnet', 'inbox', 'decision', 'memory'];
      if (sticky2d && window.StrapivoVivo2D && !document.documentElement.classList.contains('webgl-ready')) {
        window.StrapivoVivo2D.drawStage(sticky2d, modes[idx] || 'magnet');
      }
    }

    if (chapters.length && !isStatic) {
      var chapterObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var idx = Number(entry.target.getAttribute('data-stage-index')) || 0;
            activateStage(idx);
          }
        });
      }, { rootMargin: '-38% 0px -38% 0px', threshold: 0.01 });

      chapters.forEach(function (ch) { chapterObserver.observe(ch); });
      activateStage(0);
    }

    navBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = Number(btn.getAttribute('data-jump-stage')) || 0;
        activateStage(idx);
        if (chapters[idx]) {
          chapters[idx].scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
        }
      });
    });

    /* Interactive 5 Stances switcher in Beat 05 */
    var STANCE_COPY = {
      'Hold': {
        ref: 'STANCE: HOLD',
        text: 'Keep the current plan steady. The signal does not break your assumptions or targets.',
        meta: 'LOGGED WITH EVIDENCE AND DATE'
      },
      'Adapt': {
        ref: 'SDS-2026-014 · ADAPT · CONFIRMED',
        text: 'Keep the 15% service growth goal. Bundle remote monitoring into every new service contract from Q1.',
        meta: 'FENNOWICK PUMPS (ILLUSTRATIVE) · CONFIRMED BY LEADERSHIP TEAM'
      },
      'Pivot': {
        ref: 'STANCE: PIVOT',
        text: 'Change direction deliberately when a structural shift invalidates part of your business model.',
        meta: 'TRACED TO YOUR APPROVED STRATEGY'
      },
      'Take advantage': {
        ref: 'STANCE: TAKE ADVANTAGE',
        text: 'Move quickly on a confirmed opportunity before slower competitors notice the opening.',
        meta: 'ASSIGNED OWNERS AND NEXT ACTIONS'
      },
      'Not yet': {
        ref: 'STANCE: NOT YET',
        text: 'Park the question with a clear revisit trigger, or let it go with a written reason.',
        meta: 'KEPT IN ENTERPRISE MEMORY'
      }
    };

    var stanceBtns = Array.prototype.slice.call(document.querySelectorAll('.stance-btn[data-stance]'));
    var recRef = document.getElementById('decision-ref');
    var recText = document.getElementById('decision-text');
    var recMeta = document.getElementById('decision-meta');

    stanceBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var name = btn.getAttribute('data-stance');
        var data = STANCE_COPY[name];
        if (!data) return;
        stanceBtns.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        if (recRef) recRef.textContent = data.ref;
        if (recText) recText.textContent = data.text;
        if (recMeta) recMeta.textContent = data.meta;
        if (journeyCtrl) journeyCtrl.pulse();
      });
    });

    /* Explainer Thumbnail Modal */
    var modal = document.getElementById('explainer-modal');
    var openBtn = document.getElementById('open-explainer');
    var closeBtn = document.getElementById('close-explainer');

    if (modal && openBtn) {
      openBtn.addEventListener('click', function () {
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
      });
      if (closeBtn) {
        closeBtn.addEventListener('click', function () {
          modal.classList.remove('is-open');
          modal.setAttribute('aria-hidden', 'true');
        });
      }
      modal.addEventListener('click', function (e) {
        if (e.target === modal) {
          modal.classList.remove('is-open');
          modal.setAttribute('aria-hidden', 'true');
        }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && modal.classList.contains('is-open')) {
          modal.classList.remove('is-open');
          modal.setAttribute('aria-hidden', 'true');
        }
      });
    }
  }

  function boot() {
    var journeyCtrl = null;
    var hasHeroWebGL = !!document.getElementById('hero-webgl');
    var miniCanvases = Array.prototype.slice.call(document.querySelectorAll('canvas[data-mini-orb]'));

    if (!hasHeroWebGL && miniCanvases.length === 0) {
      bindInteractiveUI(null);
      return;
    }

    /* On phone, keep the lightweight 2D Vivo ring + dots for instant speed */
    if (isPhone || !hasWebGL()) {
      bindInteractiveUI(null);
      return;
    }

    loadThree().then(function (THREE) {
      try {
        if (hasHeroWebGL) {
          var heroR = initHero3D(THREE);
          journeyCtrl = initJourney3D(THREE);
          if (heroR) {
            document.documentElement.classList.add('webgl-ready');
          }
        }
        miniCanvases.forEach(function (c) {
          initMiniOrb3D(THREE, c);
        });
      } catch (err) {
        /* Keep crisp 2D fallback seamlessly */
      }
      bindInteractiveUI(journeyCtrl);
    }).catch(function () {
      /* CDN unreachable: keep crisp 2D fallback seamlessly */
      bindInteractiveUI(null);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
}());
