/* hero3d.js — BT Inženiring hero showcase
   Models were built in Blender (3d/bts_hero.blend) and exported as glTF.
   Lighting comes from a studio HDR rendered in the same Blender file (3d/studio.hdr).
   Auto-turntable, drag to rotate, tabs to switch, still image fallback. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

const stage = document.getElementById('heroCanvas3d');
const tabs = [...document.querySelectorAll('.showcase__tab')];
const specEl = document.getElementById('showcaseSpec');
const still = stage && stage.querySelector('.showcase__still');

const MODELS = [
  { file: '3d/ograja.glb',      still: '3d/ograja.webp',      spec: 'Lamele 120 × 20 mm · stebri 80 × 80 mm · prašno barvano RAL 7016' },
  { file: '3d/stopnice.glb',    still: '3d/stopnice.webp',    spec: 'Centralni nosilec 200 × 120 mm · hrastovi nastopi 45 mm · inox ročaj Ø 42,4' },
  { file: '3d/drsna_vrata.glb', still: '3d/drsna_vrata.webp', spec: 'Samonosna drsna vrata 4,2 m · brez talnega vodila · pogon na zobato letev' },
];

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const HOLD = 8;            // seconds per model
const FADE = 0.9;

let current = 0;
let setActiveExternal = null;

function setTabs(i) {
  tabs.forEach((t, k) => t.setAttribute('aria-selected', k === i ? 'true' : 'false'));
  if (specEl) specEl.textContent = MODELS[i].spec;
}

/* still-image mode (small screens, no WebGL, or before the 3D is ready) */
function showStill(i) {
  if (!still) return;
  still.src = MODELS[i].still;
}

tabs.forEach((t, i) => t.addEventListener('click', () => {
  current = i;
  setTabs(i);
  if (setActiveExternal) setActiveExternal(i, true); else showStill(i);
}));
setTabs(0);

function webglOK() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch (e) { return false; }
}

const wantsThreeD = () => window.innerWidth > 720 && webglOK();

if (stage && wantsThreeD()) init();
else if (stage) {
  // switch to 3D later if the window grows
  const onResize = () => { if (wantsThreeD()) { removeEventListener('resize', onResize); init(); } };
  addEventListener('resize', onResize, { passive: true });
  if (!REDUCED) {
    setInterval(() => {
      if (setActiveExternal) return;
      current = (current + 1) % MODELS.length; setTabs(current); showStill(current);
    }, HOLD * 1000);
  }
}

function init() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  stage.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 2.1, 7.6);
  camera.lookAt(0, 0.9, 0);

  /* light: studio HDR for reflections + one key light that casts the contact shadow */
  const pmrem = new THREE.PMREMGenerator(renderer);
  new RGBELoader().load('3d/studio.hdr', (hdr) => {
    hdr.mapping = THREE.EquirectangularReflectionMapping;
    scene.environment = pmrem.fromEquirectangular(hdr).texture;
    scene.environmentIntensity = 0.3;
    hdr.dispose(); pmrem.dispose();
  });
  scene.add(new THREE.HemisphereLight(0xdfe6ef, 0x1a1c20, 0.18));
  const key = new THREE.DirectionalLight(0xfff4e8, 2.8);
  key.position.set(5.5, 6.5, 2.5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -4; key.shadow.camera.right = 4;
  key.shadow.camera.top = 4; key.shadow.camera.bottom = -4;
  key.shadow.camera.near = 1; key.shadow.camera.far = 20;
  key.shadow.radius = 6; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xcfdcff, 1.1);
  rim.position.set(-4, 3, -5);
  scene.add(rim);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.ShadowMaterial({ opacity: 0.42 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  /* turntable holder */
  const turntable = new THREE.Group();
  scene.add(turntable);

  const slots = MODELS.map(() => ({ root: null, mats: [], loading: false }));
  const loader = new GLTFLoader();

  // every model is fitted into the same frame: ~3.6 m wide, ~2.3 m tall
  const FIT_W = 4.3, FIT_H = 2.5;

  function load(i) {
    const s = slots[i];
    if (s.root || s.loading) return Promise.resolve();
    s.loading = true;
    return new Promise((resolve) => {
      loader.load(MODELS[i].file, (gltf) => {
        const obj = gltf.scene;
        obj.traverse((o) => {
          if (o.isMesh) {
            o.castShadow = true;
            o.receiveShadow = true;
            const mats = Array.isArray(o.material) ? o.material : [o.material];
            mats.forEach((m) => { m.envMapIntensity = 1.0; s.mats.push(m); });
          }
        });
        const box = new THREE.Box3().setFromObject(obj);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const scale = Math.min(FIT_W / Math.max(size.x, size.z), FIT_H / size.y);
        obj.position.set(-center.x, -box.min.y, -center.z);
        const root = new THREE.Group();
        root.add(obj);
        root.scale.setScalar(scale);
        root.visible = false;
        turntable.add(root);
        s.root = root;
        resolve();
      }, undefined, () => resolve());
    });
  }

  function setOpacity(i, a) {
    const s = slots[i];
    if (!s || !s.root) return;
    s.root.visible = a > 0.001;
    s.mats.forEach((m) => {
      const t = a < 0.999;
      if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; }
      m.opacity = a;
      m.depthWrite = a > 0.5;
    });
    s.root.traverse((o) => { if (o.isMesh) o.castShadow = a > 0.5; });
  }

  /* state */
  let shown = -1, fadingFrom = -1, fadeT = 0, holdT = 0;
  let spin = -0.6, spinVel = 0, dragging = false, lastX = 0, idleT = 10;

  function activate(i, user) {
    if (i === shown && fadingFrom < 0) return;
    load(i).then(() => {
      fadingFrom = shown;
      shown = i;
      fadeT = 0;
      holdT = 0;
      if (user) idleT = 0;
      current = i;
      setTabs(i);
    });
  }
  setActiveExternal = activate;

  /* drag to rotate */
  stage.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX; lastX = e.clientX;
    spin += dx * 0.008; spinVel = dx * 0.008 * 30; idleT = 0;
  });
  const end = () => { dragging = false; };
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);

  /* size */
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep the model frame visible on taller/narrower stages
    camera.fov = w / h < 1.1 ? 36 : 30;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stage);
  resize();

  /* pause when off-screen or tab hidden */
  let onScreen = true;
  new IntersectionObserver((e) => { onScreen = e[0].isIntersecting; }, { threshold: 0.01 }).observe(stage);

  const clock = new THREE.Clock();
  function frame() {
    requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!onScreen || document.hidden) return;

    idleT += dt;
    if (!dragging) {
      spin += spinVel * dt;
      spinVel *= Math.pow(0.04, dt);                       // inertia after a drag
      if (!REDUCED && idleT > 1.5) spin += dt * 0.32;    // slow turntable
    }
    turntable.rotation.y = spin;

    if (fadingFrom >= 0 || fadeT < 1) {
      fadeT = Math.min(fadeT + dt / FADE, 1);
      const e = fadeT * fadeT * (3 - 2 * fadeT);
      setOpacity(shown, e);
      if (fadingFrom >= 0) setOpacity(fadingFrom, 1 - e);
      if (fadeT >= 1) fadingFrom = -1;
    }

    if (!REDUCED && fadingFrom < 0 && idleT > 4) {
      holdT += dt;
      const p = Math.min(holdT / HOLD, 1);
      tabs[shown] && tabs[shown].style.setProperty('--progress', p.toFixed(3));
      if (holdT >= HOLD) activate((shown + 1) % MODELS.length, false);
    } else if (tabs[shown]) {
      tabs[shown].style.setProperty('--progress', '1');
    }

    renderer.render(scene, camera);
  }

  load(current).then(() => {
    activate(current, false);
    stage.classList.add('is-3d');
    frame();
    // warm the other two in the background
    setTimeout(() => MODELS.forEach((_, i) => load(i)), 1200);
  });
}
