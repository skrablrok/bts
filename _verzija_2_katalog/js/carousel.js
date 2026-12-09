/* ============================================================
   carousel.js — BT Inženiring hero 3D showcase
   Ograja → Stopnice → Drsna vrata   (Three.js r128, global build)

   Procedural, chamfered steel models lit by a generated studio
   environment map. No external assets, no loaders.
   ============================================================ */
(function () {
  'use strict';

  if (typeof THREE === 'undefined') {
    console.warn('carousel.js: THREE ni naložen — 3D predstavitev preskočena.');
    return;
  }

  var REDUCED = !!(window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  var MODEL_LABELS = ['Ograje', 'Stopnice', 'Drsna vrata'];

  /* ------------------------------------------------------------
     Geometry helpers — chamfered profile bars (kovinski profili)

     bar(mat, a, b, len, axis):
       axis 'z' → a = width (x),  b = height (y), len along z
       axis 'x' → a = depth (z),  b = height (y), len along x
       axis 'y' → a = width (x),  b = depth (z),  len along y
     ------------------------------------------------------------ */

  function roundedRectShape(w, h, r) {
    var s = new THREE.Shape();
    var x = -w / 2, y = -h / 2;
    r = Math.min(r, Math.min(w, h) / 2);
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }

  var _geomCache = {};

  function barGeom(w, h, len) {
    var key = w.toFixed(4) + '|' + h.toFixed(4) + '|' + len.toFixed(4);
    if (_geomCache[key]) return _geomCache[key];

    var min = Math.min(w, h);
    var bevel = Math.min(0.007, min * 0.16);
    var g = new THREE.ExtrudeGeometry(
      roundedRectShape(w - bevel * 2, h - bevel * 2, min * 0.20), {
        depth: Math.max(len - bevel * 2, 0.001),
        bevelEnabled: true,
        bevelThickness: bevel,
        bevelSize: bevel,
        bevelOffset: 0,
        bevelSegments: 1,
        curveSegments: 3,
        steps: 1
      });
    g.translate(0, 0, -(len - bevel * 2) / 2);
    g.computeVertexNormals();
    _geomCache[key] = g;
    return g;
  }

  function orient(mesh, axis) {
    if (axis === 'x') mesh.rotation.y = Math.PI / 2;
    else if (axis === 'y') mesh.rotation.x = -Math.PI / 2;
    return mesh;
  }

  function bar(mat, a, b, len, axis, x, y, z) {
    var m = new THREE.Mesh(barGeom(a, b, len), mat);
    orient(m, axis);
    m.position.set(x || 0, y || 0, z || 0);
    return m;
  }

  function plate(mat, w, d, t, x, y, z) {          // flat plate, t along Y
    return bar(mat, w, d, t, 'y', x, y, z);
  }

  function tube(mat, r, len, axis, x, y, z, seg) {
    var m = new THREE.Mesh(
      new THREE.CylinderGeometry(r, r, len, seg || 20), mat);
    if (axis === 'x') m.rotation.z = Math.PI / 2;
    else if (axis === 'z') m.rotation.x = Math.PI / 2;
    m.position.set(x || 0, y || 0, z || 0);
    return m;
  }

  /* repeated elements (letve, polnila) in a single draw call */
  function instanced(geom, mat, transforms) {
    var im = new THREE.InstancedMesh(geom, mat, transforms.length);
    var d = new THREE.Object3D();
    for (var i = 0; i < transforms.length; i++) {
      var t = transforms[i];
      d.position.set(t[0], t[1], t[2]);
      d.rotation.set(t[3] || 0, t[4] || 0, t[5] || 0);
      d.updateMatrix();
      im.setMatrixAt(i, d.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
    return im;
  }

  /* ------------------------------------------------------------
     Materials — one independent set per model (needed for cross-fade)
     ------------------------------------------------------------ */
  function makeMaterials() {
    var set = {
      /* antracit, prašno barvano jeklo (RAL 7016) */
      coat: new THREE.MeshPhysicalMaterial({
        color: 0x39414d, metalness: 0.45, roughness: 0.44,
        clearcoat: 0.5, clearcoatRoughness: 0.3, envMapIntensity: 0.85
      }),
      /* brušen inox */
      steel: new THREE.MeshPhysicalMaterial({
        color: 0xccd7e3, metalness: 1.0, roughness: 0.18,
        clearcoat: 0.4, clearcoatRoughness: 0.16, envMapIntensity: 1.5
      }),
      /* temni detajli — vodila, tečaji, podložne plošče */
      dark: new THREE.MeshPhysicalMaterial({
        color: 0x1b1f26, metalness: 0.85, roughness: 0.45,
        envMapIntensity: 0.7
      }),
      /* kaljeno steklo */
      glass: new THREE.MeshPhysicalMaterial({
        color: 0xa9c8e6, metalness: 0.0, roughness: 0.05,
        transparent: true, opacity: 0.20, side: THREE.DoubleSide,
        clearcoat: 1.0, clearcoatRoughness: 0.03, envMapIntensity: 1.6
      }),
      /* hrast masiv — nastopne ploskve stopnic */
      wood: new THREE.MeshStandardMaterial({
        color: 0xffffff, map: oakTexture(), metalness: 0.0,
        roughness: 0.55, envMapIntensity: 0.6
      })
    };
    set._list = [set.coat, set.steel, set.dark, set.glass, set.wood];
    set._base = [1, 1, 1, 0.20, 1];
    return set;
  }

  /* hrastova tekstura — generirana enkrat, deljena med seti */
  var _oakTex = null;
  function oakTexture() {
    if (_oakTex) return _oakTex;
    var c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    var x = c.getContext('2d');
    x.fillStyle = '#a8763a';
    x.fillRect(0, 0, 512, 512);
    for (var i = 0; i < 170; i++) {
      var gx = Math.random() * 512;
      x.strokeStyle = (Math.random() < 0.5)
        ? 'rgba(88,58,22,' + (0.06 + Math.random() * 0.15) + ')'
        : 'rgba(214,178,124,' + (0.05 + Math.random() * 0.12) + ')';
      x.lineWidth = 0.6 + Math.random() * 2.4;
      x.beginPath();
      x.moveTo(gx, -10);
      x.bezierCurveTo(gx + (Math.random() - 0.5) * 26, 170,
                      gx + (Math.random() - 0.5) * 26, 340,
                      gx + (Math.random() - 0.5) * 16, 522);
      x.stroke();
    }
    _oakTex = new THREE.CanvasTexture(c);
    _oakTex.wrapS = _oakTex.wrapT = THREE.RepeatWrapping;
    if (THREE.sRGBEncoding) _oakTex.encoding = THREE.sRGBEncoding;
    return _oakTex;
  }

  /* ------------------------------------------------------------
     MODEL 1 — OGRAJA
     Vodoravne lamele 120 x 20 mm, razmik 20 mm, stebri 80 x 80 mm
     ------------------------------------------------------------ */
  function buildFence(M) {
    var g = new THREE.Group();
    var H = 1.62, PW = 0.08, SPAN = 2.06;
    var xs = [-SPAN, 0, SPAN], i, k;

    for (i = 0; i < xs.length; i++) {
      g.add(bar(M.coat, PW, H, PW, 'z', xs[i], H / 2, 0));                  // steber
      g.add(bar(M.dark, PW + 0.014, 0.014, PW + 0.014, 'z', xs[i], H + 0.008, 0));
      g.add(plate(M.dark, 0.17, 0.17, 0.022, xs[i], 0.011, 0));             // sidrna plosca
    }

    var slats = [];
    for (i = 0; i < 2; i++) {
      var cx = (i === 0 ? -1 : 1) * SPAN / 2;
      for (k = 0; k < 10; k++) slats.push([cx, 0.30 + k * 0.14, 0]);
    }
    g.add(instanced(barGeom(SPAN - PW, 0.12, 0.02), M.coat, slats));        // lamele

    return g;
  }

  /* ------------------------------------------------------------
     MODEL 2 — STOPNICE
     Skrita kosovnica, hrastovi nastopi 50 mm, ograja iz ploscatih palic
     ------------------------------------------------------------ */
  function buildStairs(M) {
    var g = new THREE.Group();
    var N = 9, RISE = 0.18, GOING = 0.27, W = 1.10, HG = 1.00;
    var run = N * GOING, top = N * RISE;
    var ang = Math.atan2(top, run);
    var diag = Math.sqrt(run * run + top * top);

    var spine = bar(M.coat, diag + 0.20, 0.16, 0.22, 'z', run / 2, top / 2, 0);
    spine.rotation.z = ang;
    spine.position.x += Math.sin(ang) * 0.14;
    spine.position.y -= Math.cos(ang) * 0.14;
    g.add(spine);

    for (var i = 0; i < N; i++) {
      var tx = i * GOING + GOING / 2 - 0.015;
      var ty = (i + 1) * RISE - 0.026;
      g.add(bar(M.dark, 0.16, 0.05, W - 0.18, 'z', tx, ty - 0.05, 0));      // konzola
      g.add(bar(M.wood, GOING + 0.03, 0.052, W, 'z', tx, ty, 0));           // hrastov nastop
    }

    [W / 2 - 0.03, -(W / 2 - 0.03)].forEach(function (z) {
      var base = bar(M.coat, diag - 0.06, 0.055, 0.014, 'z', run / 2, top / 2 + 0.03, z);
      base.rotation.z = ang;
      g.add(base);

      var bars = [];
      for (var b = 0; b * 0.11 < run - 0.10; b++) {
        var bx = 0.09 + b * 0.11;
        bars.push([bx, bx * Math.tan(ang) + HG / 2 + 0.02, z]);
      }
      g.add(instanced(barGeom(0.014, HG, 0.042), M.coat, bars));            // ploscate palice

      var hr = tube(M.steel, 0.021, diag + 0.06, 'y',
        run / 2 - Math.sin(ang) * (HG + 0.03),
        top / 2 + Math.cos(ang) * (HG + 0.03) + 0.02, z, 18);
      hr.rotation.z = ang - Math.PI / 2;                                    // inox rocaj
      g.add(hr);
    });

    return g;
  }

  /* ------------------------------------------------------------
     MODEL 3 — DRSNA VRATA
     Samonosna konzolna vrata za dovoz, brez spodnjega vodila
     ------------------------------------------------------------ */
  function buildGate(M) {
    var g = new THREE.Group();
    var LW = 3.60, LH = 1.70, LEAD = -1.95;
    var beamY = 0.33, topY = LH + 0.24;
    var cx = LEAD + LW / 2;
    var PX = [0.72, 1.42];

    g.add(bar(M.coat, LW, 0.11, 0.11, 'z', cx, beamY, 0));                  // nosilna konzola
    g.add(bar(M.coat, LW, 0.06, 0.05, 'z', cx, topY, 0));                   // zgornja precka
    g.add(bar(M.coat, 0.08, topY - beamY + 0.11, 0.08, 'z', LEAD + 0.04, (beamY + topY) / 2, 0));
    g.add(bar(M.coat, 0.08, topY - beamY + 0.11, 0.08, 'z', LEAD + LW - 0.04, (beamY + topY) / 2, 0));
    g.add(bar(M.coat, 0.06, topY - beamY, 0.06, 'z', LEAD + LW - 1.05, (beamY + topY) / 2, 0));

    var slats = [];
    for (var i = 0; i < 10; i++) {
      var ly = 0.44 + i * 0.14;
      if (ly > topY - 0.07) break;
      slats.push([cx, ly, 0]);
    }
    g.add(instanced(barGeom(LW - 0.16, 0.12, 0.02), M.coat, slats));        // lamele

    PX.forEach(function (px) {
      g.add(bar(M.coat, 0.10, 2.08, 0.10, 'z', px, 1.04, 0));               // vodilni steber
      g.add(bar(M.dark, 0.14, 0.05, 0.34, 'z', px, 1.97, 0));               // zgornje vodilo
      g.add(bar(M.dark, 0.16, 0.09, 0.26, 'z', px, beamY - 0.075, 0));      // vozicek
      [0.095, -0.095].forEach(function (dz) {
        g.add(tube(M.steel, 0.045, 0.085, 'z', px, beamY - 0.075, dz, 20)); // valj
        g.add(tube(M.dark, 0.016, 0.10, 'z', px, beamY - 0.075, dz, 10));
      });
    });

    g.add(bar(M.coat, 0.12, 2.00, 0.12, 'z', -2.25, 1.00, 0));              // lovilni steber
    g.add(bar(M.dark, 0.04, 0.14, 0.09, 'z', -2.17, 0.62, 0));              // odbojnik
    g.add(bar(M.dark, (PX[1] - PX[0]) + 1.60, 0.05, 0.62, 'z',
      (PX[0] + PX[1]) / 2, 0.025, 0));                                      // temeljni pas
    g.add(bar(M.dark, 0.30, 0.40, 0.24, 'z', PX[1], 0.27, 0.32));           // pogonski sklop

    return g;
  }

  /* ------------------------------------------------------------
     Generated studio environment (no external HDRI)
     ------------------------------------------------------------ */
  function makeEnvTexture() {
    var c = document.createElement('canvas');
    c.width = 1024; c.height = 512;
    var x = c.getContext('2d');

    var sky = x.createLinearGradient(0, 0, 0, 512);
    sky.addColorStop(0.00, '#070c18');
    sky.addColorStop(0.34, '#22304a');
    sky.addColorStop(0.50, '#9fb4cd');
    sky.addColorStop(0.56, '#4a5769');
    sky.addColorStop(1.00, '#05070c');
    x.fillStyle = sky;
    x.fillRect(0, 0, 1024, 512);

    function blob(cx, cy, rx, ry, color, alpha) {
      var R = Math.max(rx, ry);
      var gr = x.createRadialGradient(cx, cy, 0, cx, cy, R);
      gr.addColorStop(0, color);
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      x.save();
      x.globalAlpha = alpha;
      x.globalCompositeOperation = 'lighter';
      x.translate(cx, cy);
      x.scale(rx / R, ry / R);
      x.translate(-cx, -cy);
      x.fillStyle = gr;
      x.beginPath();
      x.arc(cx, cy, R, 0, Math.PI * 2);
      x.fill();
      x.restore();
    }

    /* soft-box highlights — what makes the steel read as steel */
    blob(250, 118, 215, 105, 'rgba(255,255,255,1)', 0.95);
    blob(690, 150, 170, 92, 'rgba(220,235,255,1)', 0.75);
    blob(915, 105, 120, 70, 'rgba(255,240,220,1)', 0.50);
    blob(470, 350, 265, 120, 'rgba(60,110,255,1)', 0.32);
    blob(120, 330, 190, 100, 'rgba(255,190,140,1)', 0.15);

    var t = new THREE.CanvasTexture(c);
    t.mapping = THREE.EquirectangularReflectionMapping;
    if (THREE.sRGBEncoding) t.encoding = THREE.sRGBEncoding;
    return t;
  }

  function makeGlowTexture() {
    var c = document.createElement('canvas');
    c.width = c.height = 256;
    var x = c.getContext('2d');
    var gr = x.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0.00, 'rgba(150,190,255,0.60)');
    gr.addColorStop(0.42, 'rgba(80,130,255,0.20)');
    gr.addColorStop(1.00, 'rgba(0,0,0,0)');
    x.fillStyle = gr;
    x.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  }

  /* ------------------------------------------------------------
     Scene
     ------------------------------------------------------------ */
  function initHero3D() {
    var container = document.getElementById('heroCanvas3d');
    if (!container || container.dataset.hero3dReady === '1') return;

    var w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;                      // hidden (mobile) — retry on resize
    container.dataset.hero3dReady = '1';

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 100);
    camera.position.set(0, 0.10, 6.6);
    camera.lookAt(0, 0, 0);

    var renderer = new THREE.WebGLRenderer({
      antialias: true, alpha: true, powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h);
    if (THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    /* environment map */
    var pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    var envTex = makeEnvTexture();
    scene.environment = pmrem.fromEquirectangular(envTex).texture;
    envTex.dispose();
    pmrem.dispose();

    /* lights shape what the environment already gives us */
    scene.add(new THREE.AmbientLight(0x223049, 0.45));
    var key = new THREE.DirectionalLight(0xffffff, 1.65); key.position.set(4, 7, 5);
    var fill = new THREE.DirectionalLight(0x8fb4ff, 0.85); fill.position.set(-5, 1.5, 3);
    var rim = new THREE.DirectionalLight(0xdce9ff, 1.7); rim.position.set(-2, -3, -5);
    scene.add(key); scene.add(fill); scene.add(rim);
    var accent = new THREE.PointLight(0x2f6bff, 3.0, 20);
    accent.position.set(3, 2.5, 3);
    scene.add(accent);

    /* soft glow that grounds the models */
    var glow = new THREE.Mesh(
      new THREE.PlaneGeometry(4.8, 2.1),
      new THREE.MeshBasicMaterial({
        map: makeGlowTexture(), transparent: true, depthWrite: false,
        opacity: 0.45, blending: THREE.AdditiveBlending
      })
    );
    glow.rotation.x = -Math.PI / 2;
    glow.position.y = -1.46;
    scene.add(glow);

    /* ---- models, each normalised into the same visual frame ---- */
    var TARGET_W = 3.60, TARGET_H = 2.40, TARGET_D = 3.10;

    function mount(builder) {
      var mats = makeMaterials();
      var inner = builder(mats);
      var box = new THREE.Box3().setFromObject(inner);
      var size = box.getSize(new THREE.Vector3());
      inner.position.sub(box.getCenter(new THREE.Vector3()));

      var wrap = new THREE.Group();
      wrap.scale.setScalar(Math.min(
        TARGET_W / size.x, TARGET_H / size.y, TARGET_D / size.z));
      wrap.add(inner);

      var holder = new THREE.Group();
      holder.add(wrap);
      holder.userData.mats = mats;
      scene.add(holder);
      return holder;
    }

    var models = [mount(buildFence), mount(buildStairs), mount(buildGate)];

    function setOpacity(model, o) {
      var mats = model.userData.mats;
      for (var i = 0; i < mats._list.length; i++) {
        var m = mats._list[i];
        m.opacity = mats._base[i] * o;
        m.transparent = true;
        m.depthWrite = o > 0.55 && mats._base[i] > 0.9;
      }
      model.visible = o > 0.002;
    }
    models.forEach(function (m, i) { setOpacity(m, i === 0 ? 1 : 0); });

    /* ---- caption ---- */
    var label = document.createElement('div');
    label.className = 'hero__3d-label';
    label.textContent = MODEL_LABELS[0];
    container.appendChild(label);

    /* ---- pointer parallax ---- */
    var px = 0, py = 0, tpx = 0, tpy = 0;
    if (!REDUCED) {
      window.addEventListener('pointermove', function (e) {
        tpx = (e.clientX / window.innerWidth - 0.5) * 2;
        tpy = (e.clientY / window.innerHeight - 0.5) * 2;
      }, { passive: true });
    }

    /* ---- show / cross-fade cycle ---- */
    var SHOW = 5.4, FADE = 1.15;
    var clock = new THREE.Clock();
    var t = 0, phaseT = 0, idx = 0, fading = false;
    var onScreen = true, running = true;

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) {
        onScreen = e[0].isIntersecting;
      }, { threshold: 0.02 }).observe(container);
    }
    document.addEventListener('visibilitychange', function () {
      running = !document.hidden;
      clock.getDelta();
    });

    function easeInOut(x) {
      return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    }

    function frame() {
      requestAnimationFrame(frame);
      var dt = Math.min(clock.getDelta(), 0.05);
      if (!running || !onScreen) return;

      t += dt;
      phaseT += dt;

      var cur = models[idx];
      var nextIdx = (idx + 1) % models.length;
      var nxt = models[nextIdx];

      if (!fading && phaseT >= SHOW) { fading = true; phaseT = 0; }

      if (fading) {
        var p = Math.min(phaseT / FADE, 1);
        var e = easeInOut(p);
        setOpacity(cur, 1 - e);
        setOpacity(nxt, e);
        cur.scale.setScalar(1 - e * 0.10);
        nxt.scale.setScalar(0.90 + e * 0.10);
        cur.position.y = e * 0.20;
        nxt.position.y = (1 - e) * -0.20;

        if (p > 0.45 && label.textContent !== MODEL_LABELS[nextIdx]) {
          label.textContent = MODEL_LABELS[nextIdx];
        }
        if (p >= 1) {
          cur.scale.setScalar(1); cur.position.y = 0;
          nxt.scale.setScalar(1); nxt.position.y = 0;
          idx = nextIdx; fading = false; phaseT = 0;
        }
      }

      px += (tpx - px) * Math.min(dt * 3.2, 1);
      py += (tpy - py) * Math.min(dt * 3.2, 1);

      var sway = REDUCED ? -0.30 : Math.sin(t * 0.36) * 0.55 - 0.06;
      var bob = REDUCED ? 0 : Math.sin(t * 0.62) * 0.045;

      for (var i = 0; i < models.length; i++) {
        if (!models[i].visible) continue;
        models[i].rotation.y = sway + px * 0.26;
        models[i].rotation.x = -py * 0.09 + 0.02;
        models[i].children[0].position.y = bob;
      }

      glow.material.opacity = 0.40 + Math.sin(t * 0.62) * 0.06;

      if (!REDUCED) {
        accent.position.x = Math.sin(t * 0.45) * 4.2;
        accent.position.z = Math.cos(t * 0.45) * 4.2;
      }

      renderer.render(scene, camera);
    }
    frame();

    /* ---- resize ---- */
    var rAF;
    window.addEventListener('resize', function () {
      cancelAnimationFrame(rAF);
      rAF = requestAnimationFrame(function () {
        var nw = container.clientWidth, nh = container.clientHeight;
        if (!nw || !nh) return;
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh);
      });
    }, { passive: true });
  }

  function boot() {
    requestAnimationFrame(function () { requestAnimationFrame(initHero3D); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
  /* the hero column is hidden ≤960px — pick it up if the viewport grows */
  window.addEventListener('resize', function () { initHero3D(); }, { passive: true });

  window.initHero3D = initHero3D;
})();
