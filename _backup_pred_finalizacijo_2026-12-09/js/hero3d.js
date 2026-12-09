/* hero3d.js — BT Inženiring full-bleed 3D showroom
   Models: Blender (3d/bts_hero.blend) → glTF. Lighting: studio HDR rendered in the same file.
   Each model stays at real size; the camera re-frames itself per model.
   Auto turntable, drag to rotate, rail tabs to switch, photo fallback on small screens. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

const stage = document.getElementById('heroCanvas3d');
const tabs = [...document.querySelectorAll('.showcase__tab')];
const specEl = document.getElementById('showcaseSpec');
const still = stage && stage.querySelector('.hero__still');

const MODELS = [
  { file: 'drsna_vrata_zaluzija', name: 'Drsna vrata',          spec: 'Samonosna vrata 4,4 m · žaluzijsko polnilo · avtomatski pogon' },
  { file: 'ograja_panel',         name: 'Ograje',               spec: 'Panel 2,1 m · ploske deske 112 mm · stebri 100 × 100 · RAL 7016' },
  { file: 'nadstresek_avto',      name: 'Nadstreški za avto',   spec: '3,2 × 5,4 m · letvičen strop · skrit odtok · RAL 9005' },
  { file: 'ploscad_stopnice',     name: 'Požarne stopnice',     spec: 'Ploščad 1,5 × 1,5 m na višini 2 m · rešetkasti nastopi · ograja 1,1 m' },
];

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const HOLD = 7.5, FADE = 1.0;
let current = 0;
let switchTo = null;

function setTabs(i) {
  tabs.forEach((t, k) => t.setAttribute('aria-selected', k === i ? 'true' : 'false'));
  if (specEl) specEl.innerHTML = `<b>${MODELS[i].name}</b>${MODELS[i].spec}`;
}
function showStill(i) { if (still) still.src = `3d/scene/${MODELS[i].file}.jpg`; }

tabs.forEach((t, i) => t.addEventListener('click', () => {
  current = i; setTabs(i);
  if (switchTo) switchTo(i, true); else showStill(i);
}));
setTabs(0);

function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch (e) { return false; }
}
const wants3D = () => innerWidth > 760 && webglOK();

if (stage && wants3D()) init();
else if (stage) {
  const onResize = () => { if (wants3D()) { removeEventListener('resize', onResize); init(); } };
  addEventListener('resize', onResize, { passive: true });
  if (!REDUCED) setInterval(() => {
    if (switchTo) return;
    current = (current + 1) % MODELS.length; setTabs(current); showStill(current);
  }, HOLD * 1000);
}

function radialTexture(inner, outer) {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(256, 256, 256 * inner, 256, 256, 256 * outer);
  g.addColorStop(0, '#fff'); g.addColorStop(1, '#000');
  x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  return new THREE.CanvasTexture(c);
}

function init() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.setClearColor(0x0a0f1e, 1);
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 1.3;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  stage.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0a0f1e, 14, 30);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);

  const pmrem = new THREE.PMREMGenerator(renderer);
  new RGBELoader().load('3d/studio.hdr', (hdr) => {
    hdr.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = pmrem.fromEquirectangular(hdr).texture;
    scene.environmentIntensity = 0.6;
    hdr.dispose(); pmrem.dispose();
  });
  scene.add(new THREE.HemisphereLight(0xe6ecf2, 0x0f1628, 0.22));
  const key = new THREE.DirectionalLight(0xffe9d2, 3.0);           // warm late-afternoon key
  key.position.set(7, 8, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 });
  key.shadow.radius = 5; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.025;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xc9d8ff, 1.4);
  rim.position.set(-6, 4, -6);
  scene.add(rim);

  /* poured concrete floor that fades into the dark */
  const texL = new THREE.TextureLoader();
  const concCol = texL.load('3d/tex/conc_col.jpg'); concCol.colorSpace = THREE.SRGBColorSpace;
  const concNrm = texL.load('3d/tex/conc_nrm.jpg');
  [concCol, concNrm].forEach((t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(9, 9); t.anisotropy = 8; });
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(13, 64),
    new THREE.MeshStandardMaterial({
      color: 0x8c8a86, map: concCol, normalMap: concNrm, roughness: 0.9,
      alphaMap: radialTexture(0.25, 1.0), transparent: true, depthWrite: false,
    })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const turntable = new THREE.Group();
  scene.add(turntable);

  const loader = new GLTFLoader();
  const slots = MODELS.map(() => ({ root: null, mats: [], radius: 3, height: 2, loading: null }));

  function addWall(root, backZ, topY) {
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xbdbab4, roughness: 0.95 });
    const doorMat = new THREE.MeshStandardMaterial({ color: 0x0b0c0d, roughness: 0.35, metalness: 0.6 });
    const wall = new THREE.Mesh(new THREE.BoxGeometry(5.2, topY + 0.9, 0.24), wallMat);
    wall.position.set(0, (topY + 0.9) / 2, backZ - 0.12);
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.45, 0.06), doorMat);
    door.position.set(0, 1.225, backZ + 0.02);
    [wall, door].forEach((m) => { m.castShadow = true; m.receiveShadow = true; root.add(m); });
    return [wallMat, doorMat];
  }

  function load(i) {
    const s = slots[i];
    if (s.loading) return s.loading;
    s.loading = new Promise((resolve) => {
      loader.load(`3d/${MODELS[i].file}.glb`, (gltf) => {
        const obj = gltf.scene;
        obj.traverse((o) => {
          if (!o.isMesh) return;
          o.castShadow = true; o.receiveShadow = true;
          (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => s.mats.push(m));
        });
        const box = new THREE.Box3().setFromObject(obj);
        const size = box.getSize(new THREE.Vector3());
        const c = box.getCenter(new THREE.Vector3());
        const root = new THREE.Group();
        if (MODELS[i].wall) {
          // wall-mounted canopy: keep its real height, put the facade behind it
          obj.position.set(-c.x, 0, -c.z);
          root.add(obj);
          s.mats.push(...addWall(root, -size.z / 2, box.max.y));
          s.height = box.max.y + 0.6;
          s.radius = Math.max(size.x, 4.6) * 0.62;
        } else {
          obj.position.set(-c.x, -box.min.y, -c.z);
          root.add(obj);
          s.height = size.y;
          s.radius = Math.hypot(size.x, size.z) / 2;
        }
        root.visible = false;
        turntable.add(root);
        s.root = root;
        resolve();
      }, undefined, () => resolve());
    });
    return s.loading;
  }

  function setOpacity(i, a) {
    const s = slots[i];
    if (!s || !s.root) return;
    s.root.visible = a > 0.001;
    s.mats.forEach((m) => {
      const t = a < 0.999 || m.userData.glass;
      if (m.transmission > 0) m.userData.glass = true;
      if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; }
      m.opacity = m.userData.glass ? Math.min(a, 1) : a;
      m.depthWrite = a > 0.5;
    });
    s.root.traverse((o) => { if (o.isMesh) o.castShadow = a > 0.5; });
  }

  /* camera framing, eased between models */
  const camState = { dist: 9, h: 1.5, look: 1 };
  const camGoal = { dist: 9, h: 1.5, look: 1 };
  function frameFor(i) {
    const s = slots[i];
    const fovV = THREE.MathUtils.degToRad(camera.fov);
    const fitH = (s.height * 0.62) / Math.tan(fovV / 2);
    const fitW = (s.radius * 1.15) / (Math.tan(fovV / 2) * camera.aspect * 0.5);
    camGoal.dist = Math.max(fitH, fitW, 5.4) * 0.95;
    camGoal.look = s.height * 0.45;
    camGoal.h = s.height * 0.55 + camGoal.dist * 0.12;
  }

  let shown = -1, prev = -1, fadeT = 1, holdT = 0;
  let spin = -0.7, spinVel = 0, dragging = false, lastX = 0, idleT = 10;

  function activate(i, user) {
    load(i).then(() => {
      if (i === shown) return;
      prev = shown; shown = i; fadeT = 0; holdT = 0;
      if (user) idleT = 0;
      current = i; setTabs(i);
      frameFor(i);
    });
  }
  switchTo = activate;

  stage.addEventListener('pointerdown', (e) => { if (e.button !== 0) return; dragging = true; lastX = e.clientX; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX; lastX = e.clientX;
    spin += dx * 0.007; spinVel = dx * 0.21; idleT = 0;
  });
  ['pointerup', 'pointercancel'].forEach((ev) => stage.addEventListener(ev, () => { dragging = false; }));

  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // push the model into the right part of the frame, away from the headline
    camera.filmOffset = w > 1100 ? -7.5 : w > 760 ? -5 : 0;
    camera.updateProjectionMatrix();
    if (shown >= 0) frameFor(shown);
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  let onScreen = true;
  new IntersectionObserver((e) => { onScreen = e[0].isIntersecting; }, { threshold: 0.01 }).observe(stage);

  const clock = new THREE.Clock();
  const ease = (x) => x * x * (3 - 2 * x);
  function frame() {
    requestAnimationFrame(frame);
    const raw = clock.getDelta();
    const dt = Math.min(raw, 0.05);
    const dtF = Math.min(raw, 0.25);              // fades/camera use real time, even on slow GPUs
    if (!onScreen || document.hidden) return;

    idleT += dt;
    if (!dragging) {
      spin += spinVel * dt;
      spinVel *= Math.pow(0.05, dt);
      if (!REDUCED && idleT > 1.5) spin += dt * 0.22;
    }
    const hs = window.__heroScroll || 0;            // scroll-scrubbed extra spin (scrollfx.js)
    turntable.rotation.y = spin + hs * Math.PI * 0.9;

    if (fadeT < 1) {
      fadeT = Math.min(fadeT + dtF / FADE, 1);
      setOpacity(shown, ease(fadeT));
      if (prev >= 0) setOpacity(prev, 1 - ease(fadeT));
    }

    const k = 1 - Math.pow(0.02, dtF);
    camState.dist += (camGoal.dist - camState.dist) * k;
    camState.h += (camGoal.h - camState.h) * k;
    camState.look += (camGoal.look - camState.look) * k;
    camera.position.set(0, camState.h + hs * camState.dist * 0.35, camState.dist * (1 + hs * 0.25));
    camera.lookAt(0, camState.look, 0);

    if (!REDUCED && fadeT >= 1 && idleT > 4) {
      holdT += dt;
      tabs[shown] && tabs[shown].style.setProperty('--progress', Math.min(holdT / HOLD, 1).toFixed(3));
      if (holdT >= HOLD) activate((shown + 1) % MODELS.length, false);
    } else if (tabs[shown]) tabs[shown].style.setProperty('--progress', '1');

    renderer.render(scene, camera);
  }

  load(current).then(() => {
    activate(current, false);
    const s = slots[current]; frameFor(current);
    Object.assign(camState, camGoal);
    stage.classList.add('is-3d');
    frame();
    setTimeout(() => MODELS.forEach((_, i) => load(i)), 1500);
  });
}
