import * as THREE from './vendor/three.module.js';
import { OrbitControls } from './vendor/controls/OrbitControls.js';
import { ROOM_VIEWS, ROOM_LABELS, RENDERS_LIST, WALK_TOUR, COLOR_PRESETS } from './scene-data.js';
import { buildHouse } from './house-builder.js';

// Always wire Gallery Modal & Controls Toggle first (works even if WebGL is unavailable)
const modal = document.getElementById('gallery-modal');
const grid = document.getElementById('gallery-grid');
RENDERS_LIST.forEach(item => {
  const card = document.createElement('div');
  card.className = 'gallery-card';
  card.innerHTML = `<img src="${item.file}" alt="${item.title}" loading="lazy" /><div class="cap">${item.title}<small>${item.sub}</small></div>`;
  grid.appendChild(card);
});
document.getElementById('btn-gallery').addEventListener('click', () => modal.classList.remove('hidden'));
document.getElementById('btn-close-gallery').addEventListener('click', () => modal.classList.add('hidden'));
modal.addEventListener('click', e => { if (e.target === modal) modal.classList.add('hidden'); });
document.getElementById('btn-panel-toggle').addEventListener('click', () => {
  document.getElementById('control-panel').classList.toggle('collapsed');
});

function showFatalError(title, detail) {
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;padding:24px;pointer-events:none;';
  box.innerHTML = `
    <div style="pointer-events:auto;max-width:520px;background:rgba(15,20,28,0.94);border:1px solid rgba(245,158,11,0.55);border-radius:16px;padding:24px;color:#f3f4f6;box-shadow:0 20px 50px rgba(0,0,0,0.6);line-height:1.5;">
      <h2 style="font-size:17px;margin-bottom:8px;color:#fde68a;">${title}</h2>
      <p style="font-size:13px;color:#d1d5db;margin-bottom:14px;">${detail}</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button id="err-open-renders" style="background:#f59e0b;color:#111;border:none;padding:8px 14px;border-radius:9px;font-weight:650;cursor:pointer;">View 7 Photorealistic Renders</button>
        <button onclick="location.reload()" style="background:rgba(255,255,255,0.12);color:#fff;border:1px solid rgba(255,255,255,0.2);padding:8px 14px;border-radius:9px;cursor:pointer;">Reload Page</button>
      </div>
    </div>`;
  document.body.appendChild(box);
  document.getElementById('err-open-renders').addEventListener('click', () => modal.classList.remove('hidden'));
}

// ---------- Renderer & Scene (multi-tier WebGL fallback) ----------
const canvas = document.getElementById('scene');
function createSafeRenderer() {
  const attempts = [
    { canvas, antialias: true, powerPreference: 'default', failIfMajorPerformanceCaveat: false },
    { canvas, antialias: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: false },
    { canvas, antialias: false, alpha: false, failIfMajorPerformanceCaveat: false }
  ];
  let lastErr = null;
  for (const opts of attempts) {
    try { return new THREE.WebGLRenderer(opts); } catch (err) { lastErr = err; }
  }
  throw lastErr || new Error('WebGL context could not be created.');
}

let renderer;
try {
  renderer = createSafeRenderer();
} catch (err) {
  console.error('WebGL initialization failed:', err);
  showFatalError(
    '3D Graphics (WebGL) is unavailable in this browser tab',
    'Try clicking <strong>"Relaunch to update"</strong> in Chrome, enabling graphics acceleration in <code>chrome://settings/system</code>, or opening this link in Safari.'
  );
  throw err;
}

canvas.addEventListener('webglcontextlost', e => {
  e.preventDefault();
  showFatalError('3D Graphics Context Lost', 'Chrome reset its GPU context. Click Reload Page to restore.');
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x161b24);
scene.fog = new THREE.Fog(0x161b24, 34, 65);

const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.08, 120);
camera.position.set(...ROOM_VIEWS.dollhouse.pos);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.target.set(...ROOM_VIEWS.dollhouse.target);
controls.maxPolarAngle = Math.PI * 0.495;
controls.minDistance = 0.05;
controls.maxDistance = 36;
controls.update();

// Lighting
const hemi = new THREE.HemisphereLight(0xf3f6ff, 0x3b3530, 0.98);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff4df, 1.85);
sun.position.set(16, 18, 12);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.near = 2; sun.shadow.camera.far = 48;
sun.shadow.camera.left = -12; sun.shadow.camera.right = 14;
sun.shadow.camera.top = 14; sun.shadow.camera.bottom = -12;
sun.shadow.bias = -0.0005;
scene.add(sun);
const fillLight = new THREE.DirectionalLight(0xc7d9f8, 0.48);
fillLight.position.set(-14, 10, -8);
scene.add(fillLight);

// Build House
const { root, ceilingGroup, refs } = buildHouse();
scene.add(root);

// ---------- Floating 3D-to-2D Labels ----------
const labelsLayer = document.getElementById('labels-layer');
const labelEls = ROOM_LABELS.map(item => {
  const el = document.createElement('div');
  el.className = `room-label ${item.cls}`;
  el.innerHTML = `${item.text}<span class="rl-dim">${item.dim}</span>`;
  labelsLayer.appendChild(el);
  return { el, pos: new THREE.Vector3(...item.pos) };
});

// ---------- Interactive State ----------
const state = {
  view: 'dollhouse',
  daylight: true,
  ceilingVisible: false,
  showLabels: true,
  wardMarvel: 0,   // 0 = Closed, 1 = Left Open, 2 = Right Open
  wardParents: 0,
  wardGP: 0,
  mirrorOpen: false,
  deskOpen: true,
  templeOpen: true,
  showSwing: true,
  diningOpen: true,
  swingToDining: false,
  pantryOpen: false,
  allDoorsOpen: true,
  allStorageOpen: false,
  fansRunning: true,
  curtainsOpen: true,
  floorPaperOn: true,
  dryingDown: false,
  houseTone: 'warm',
  marvelRgb: 'ironman',
  tourActive: false,
  tourIdx: 0,
  tourTimer: 0
};

ceilingGroup.visible = state.ceilingVisible;
const btnCeiling = document.getElementById('btn-ceiling');
btnCeiling.textContent = 'Ceiling: Cutaway';
btnCeiling.classList.remove('active');

const walkPad = document.getElementById('walk-pad');
const tourBanner = document.getElementById('tour-banner');
const tourText = document.getElementById('tour-text');

// ---------- Camera Transitions ----------
let camAnim = null;
function setInsideMode(inside) {
  controls.maxPolarAngle = inside ? Math.PI * 0.92 : Math.PI * 0.495;
  controls.minDistance = inside ? 0.05 : 1.0;
  controls.maxDistance = inside ? 2.4 : 36;
  controls.enablePan = !inside;
  controls.rotateSpeed = inside ? -0.45 : 0.9;
  camera.fov = inside ? 70 : 48;
  camera.updateProjectionMatrix();
  walkPad.classList.toggle('hidden', !inside);
  labelsLayer.style.opacity = inside || !state.showLabels ? '0' : '1';
  if (inside && !state.ceilingVisible) {
    state.ceilingVisible = true;
    ceilingGroup.visible = true;
    btnCeiling.textContent = 'Ceiling: ON';
    btnCeiling.classList.add('active');
  }
}

function goToView(key) {
  const v = ROOM_VIEWS[key];
  if (!v) return;
  stopTour();
  state.view = key;

  document.querySelectorAll('.cam-btn').forEach(b => b.classList.toggle('active', b.dataset.view === key));
  setInsideMode(v.inside);
  if (!v.inside && key === 'plan') {
    state.ceilingVisible = false;
    ceilingGroup.visible = false;
    btnCeiling.textContent = 'Ceiling: Cutaway';
    btnCeiling.classList.remove('active');
  }

  document.getElementById('spec-title').textContent = v.title;
  document.getElementById('spec-dims').textContent = v.dims;
  document.getElementById('spec-list').innerHTML = v.specs.map(s => `<li>${s}</li>`).join('');

  const endPos = new THREE.Vector3(...v.pos);
  const rawTgt = new THREE.Vector3(...v.target);
  const endTgt = v.inside
    ? endPos.clone().add(rawTgt.clone().sub(endPos).normalize().multiplyScalar(0.18))
    : rawTgt;

  const pill = document.getElementById('hint-pill');
  if (v.inside) {
    pill.textContent = 'Drag to look 360° · WASD / Arrows to walk · Click any wardrobe door to open!';
    pill.classList.add('show');
    clearTimeout(pill._t);
    pill._t = setTimeout(() => pill.classList.remove('show'), 3600);
  } else {
    pill.classList.remove('show');
  }

  camAnim = { t: 0, startPos: camera.position.clone(), endPos, startTgt: controls.target.clone(), endTgt, speed: 1.75 };
}

controls.addEventListener('start', () => {
  camAnim = null;
  if (state.tourActive) stopTour();
});

// ---------- Continuous Guided Walk Tour (All Rooms + All 3 Toilets in Line!) ----------
function goTourStep(idx) {
  state.tourIdx = (idx + WALK_TOUR.length) % WALK_TOUR.length;
  const wp = WALK_TOUR[state.tourIdx];
  state.tourTimer = 0;
  setInsideMode(true);
  tourText.textContent = `${state.tourIdx + 1}/${WALK_TOUR.length} · ${wp.label}`;
  const endPos = new THREE.Vector3(...wp.pos);
  const endTgt = endPos.clone().add(new THREE.Vector3(...wp.tgt).sub(endPos).normalize().multiplyScalar(0.18));
  camAnim = { t: 0, startPos: camera.position.clone(), endPos, startTgt: controls.target.clone(), endTgt, speed: 0.72 };
}

function startTour() {
  state.tourActive = true;
  document.getElementById('btn-walktour').classList.add('active');
  tourBanner.classList.remove('hidden');
  goTourStep(0);
}
function stopTour() {
  state.tourActive = false;
  document.getElementById('btn-walktour').classList.remove('active');
  tourBanner.classList.add('hidden');
}
document.getElementById('btn-walktour').addEventListener('click', () => state.tourActive ? stopTour() : startTour());
document.getElementById('btn-tour-stop').addEventListener('click', stopTour);
document.getElementById('btn-tour-prev').addEventListener('click', () => goTourStep(state.tourIdx - 1));
document.getElementById('btn-tour-next').addEventListener('click', () => goTourStep(state.tourIdx + 1));

// ---------- WASD & On-Screen Walk Controls ----------
const keys = { w: false, a: false, s: false, d: false };
window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k === 'w' || k === 'arrowup') keys.w = true;
  if (k === 's' || k === 'arrowdown') keys.s = true;
  if (k === 'a' || k === 'arrowleft') keys.a = true;
  if (k === 'd' || k === 'arrowright') keys.d = true;
});
window.addEventListener('keyup', e => {
  const k = e.key.toLowerCase();
  if (k === 'w' || k === 'arrowup') keys.w = false;
  if (k === 's' || k === 'arrowdown') keys.s = false;
  if (k === 'a' || k === 'arrowleft') keys.a = false;
  if (k === 'd' || k === 'arrowright') keys.d = false;
});
walkPad.querySelectorAll('button').forEach(btn => {
  const map = { f: 'w', b: 's', l: 'a', r: 'd' };
  const key = map[btn.dataset.dir];
  btn.addEventListener('pointerdown', e => { e.stopPropagation(); keys[key] = true; });
  btn.addEventListener('pointerup', () => { keys[key] = false; });
  btn.addEventListener('pointerleave', () => { keys[key] = false; });
});

// ---------- Click / Tap & Drag-to-Move Directly on 3D Furniture! ----------
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0); // Horizontal plane at item height
const dragOffset = new THREE.Vector3();
const dragHitPt = new THREE.Vector3();
let downPos = { x: 0, y: 0 };
let moveMode = false;
let draggingFurn = null;

const btnMoveMode = document.getElementById('btn-move-mode');
btnMoveMode.addEventListener('click', () => {
  moveMode = !moveMode;
  btnMoveMode.classList.toggle('active', moveMode);
  btnMoveMode.innerHTML = moveMode ? '&#9995; Move Mode: ON' : '&#9995; Move Items';
  canvas.style.cursor = moveMode ? 'move' : 'grab';
  const pill = document.getElementById('hint-pill');
  pill.textContent = moveMode
    ? 'Drag ANY furniture item (TV, Fridge, Bed, Sofa, Wardrobe...) to rearrange!'
    : 'Orbit mode · Click any item for dimensions & arrows';
  pill.classList.add('show');
  clearTimeout(pill._t);
  pill._t = setTimeout(() => pill.classList.remove('show'), 3200);
});

canvas.addEventListener('pointerdown', e => {
  downPos = { x: e.clientX, y: e.clientY };
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(refs.clickTargets, false);
  if (moveMode && hits.length && hits[0].object.userData.furnId) {
    const f = refs.furniture[hits[0].object.userData.furnId];
    if (f) {
      selectFurniture(f.id);
      draggingFurn = f;
      dragPlane.constant = -f.obj.position.y;
      if (raycaster.ray.intersectPlane(dragPlane, dragHitPt)) {
        dragOffset.copy(f.obj.position).sub(dragHitPt);
      }
      controls.enabled = false;
      canvas.style.cursor = 'grabbing';
    }
  }
});

canvas.addEventListener('pointermove', e => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  if (draggingFurn) {
    if (raycaster.ray.intersectPlane(dragPlane, dragHitPt)) {
      // Keep item within overall Flat 2 footprint (-4.8..6.55 X, -1.7..9.3 Z)
      const nx = Math.max(-4.85, Math.min(6.55, dragHitPt.x + dragOffset.x));
      const nz = Math.max(-1.75, Math.min(9.35, dragHitPt.z + dragOffset.z));
      draggingFurn.obj.position.x = nx;
      draggingFurn.obj.position.z = nz;
      updateFurnCard();
    }
    return;
  }
  const hits = raycaster.intersectObjects(refs.clickTargets, false);
  canvas.style.cursor = hits.length > 0 ? (moveMode && hits[0].object.userData.furnId ? 'move' : 'pointer') : 'grab';
});

canvas.addEventListener('pointerup', e => {
  if (draggingFurn) {
    draggingFurn = null;
    controls.enabled = true;
    canvas.style.cursor = moveMode ? 'move' : 'grab';
    return;
  }
  if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return; // Ignore orbit drags!
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(refs.clickTargets, false);
  if (!hits.length) return;
  const hitObj = hits[0].object;

  // Always select furniture item to show live dimensions + arrow resize/move controls!
  if (hitObj.userData.furnId && refs.furniture[hitObj.userData.furnId]) {
    selectFurniture(hitObj.userData.furnId);
  }
  if (moveMode) return; // In Move Mode, simple clicks just select without toggling doors!

  const act = hitObj.userData.action;
  if (act === 'wardrobe_marvel_L') setWardState('wardMarvel', state.wardMarvel === 1 ? 0 : 1);
  else if (act === 'wardrobe_marvel_R') setWardState('wardMarvel', state.wardMarvel === 2 ? 0 : 2);
  else if (act === 'wardrobe_parents_L') setWardState('wardParents', state.wardParents === 1 ? 0 : 1);
  else if (act === 'wardrobe_parents_R') setWardState('wardParents', state.wardParents === 2 ? 0 : 2);
  else if (act === 'wardrobe_gp_L') setWardState('wardGP', state.wardGP === 1 ? 0 : 1);
  else if (act === 'wardrobe_gp_R') setWardState('wardGP', state.wardGP === 2 ? 0 : 2);
  else if (act === 'mirror') toggleKey('mirrorOpen');
  else if (act === 'temple') toggleKey('templeOpen');
  else if (act === 'desk') toggleKey('deskOpen');
  else if (act === 'dining') toggleKey('diningOpen');
  else if (act === 'pantry') toggleKey('pantryOpen');
  else if (act && act.startsWith('door:')) {
    const dk = act.slice(5);
    if (refs.doors[dk]) refs.doors[dk].open = !refs.doors[dk].open;
  } else if (act && act.startsWith('storage:')) {
    const sk = act.slice(8);
    if (refs.storages[sk]) refs.storages[sk].open = !refs.storages[sk].open;
  } else if (act && act.startsWith('curtain:')) {
    const ck = act.slice(8);
    const c = refs.curtains.find(x => x.key === ck);
    if (c) c.open = !c.open;
  } else if (act === 'ironman_eyes') {
    const order = ['ironman', 'cap', 'panther', 'rainbow', 'warm'];
    const next = order[(order.indexOf(state.marvelRgb) + 1) % order.length];
    state.marvelRgb = next;
    document.querySelectorAll('#marvel-rgb .rgb-btn').forEach(x => x.classList.toggle('active', x.dataset.rgb === next));
  }
});

// ---------- Selected Furniture Dimension Card & Arrow Resizers (Room Size Fixed!) ----------
const furnCard = document.getElementById('furn-card');
let selectedFurnId = null;
let selectHelper = null;

function fmtFt(m) {
  const inches = m * 39.3701;
  const ft = Math.floor(inches / 12);
  const remIn = Math.round(inches - ft * 12);
  return remIn === 12 ? `${ft + 1}'0"` : `${ft}'${remIn}"`;
}

function updateFurnCard() {
  if (!selectedFurnId || !refs.furniture[selectedFurnId]) return;
  const f = refs.furniture[selectedFurnId];
  const curW = f.baseW * (f.obj.scale.x / f.baseScale.x);
  const curD = f.baseD * (f.obj.scale.z / f.baseScale.z);
  const curH = f.baseH * (f.obj.scale.y / f.baseScale.y);
  document.getElementById('fc-room').textContent = f.room;
  document.getElementById('fc-name').textContent = f.name;
  document.getElementById('fc-summary').textContent =
    `${curW.toFixed(2)}m × ${curD.toFixed(2)}m × ${curH.toFixed(2)}m  (${fmtFt(curW)} × ${fmtFt(curD)} × ${fmtFt(curH)})`;
  document.getElementById('fc-val-w').textContent = `${Math.round(curW * 1000)} mm`;
  document.getElementById('fc-val-d').textContent = `${Math.round(curD * 1000)} mm`;
  document.getElementById('fc-val-h').textContent = `${Math.round(curH * 1000)} mm`;
  const dx = f.obj.position.x - f.basePos.x;
  const dz = f.obj.position.z - f.basePos.z;
  const deg = Math.round((((f.obj.rotation.y - f.baseRotY) * 180) / Math.PI) % 360);
  document.getElementById('fc-pos-readout').textContent =
    `${dx >= 0 ? '+' : ''}${dx.toFixed(2)}m E, ${dz >= 0 ? '+' : ''}${(-dz).toFixed(2)}m N · ${deg}°`;
  if (selectHelper) selectHelper.update();
}

function selectFurniture(id) {
  const f = refs.furniture[id];
  if (!f) return;
  selectedFurnId = id;
  if (selectHelper) { scene.remove(selectHelper); selectHelper = null; }
  selectHelper = new THREE.BoxHelper(f.obj, 0xfbbf24);
  scene.add(selectHelper);
  furnCard.classList.remove('hidden');
  updateFurnCard();
}

function clearFurnitureSelection() {
  selectedFurnId = null;
  if (selectHelper) { scene.remove(selectHelper); selectHelper = null; }
  furnCard.classList.add('hidden');
}

document.getElementById('fc-close').addEventListener('click', clearFurnitureSelection);
document.getElementById('fc-reset').addEventListener('click', () => {
  if (!selectedFurnId) return;
  const f = refs.furniture[selectedFurnId];
  f.obj.scale.copy(f.baseScale);
  f.obj.position.copy(f.basePos);
  f.obj.rotation.y = f.baseRotY;
  updateFurnCard();
});
document.getElementById('fc-reset-all').addEventListener('click', () => {
  Object.values(refs.furniture).forEach(f => {
    f.obj.scale.copy(f.baseScale);
    f.obj.position.copy(f.basePos);
    f.obj.rotation.y = f.baseRotY;
  });
  updateFurnCard();
});

// 4-Way Nudge Arrows (±100 mm per click!)
furnCard.querySelectorAll('.fc-mv').forEach(btn => {
  btn.addEventListener('click', () => {
    if (!selectedFurnId) return;
    const f = refs.furniture[selectedFurnId];
    const step = 0.10;
    const dir = btn.dataset.move;
    if (dir === 'n') f.obj.position.z = Math.max(-1.75, f.obj.position.z - step);
    if (dir === 's') f.obj.position.z = Math.min(9.35, f.obj.position.z + step);
    if (dir === 'w') f.obj.position.x = Math.max(-4.85, f.obj.position.x - step);
    if (dir === 'e') f.obj.position.x = Math.min(6.55, f.obj.position.x + step);
    updateFurnCard();
  });
});

// Rotate ±90° Buttons
furnCard.querySelectorAll('.fc-rot').forEach(btn => {
  btn.addEventListener('click', () => {
    if (!selectedFurnId) return;
    const f = refs.furniture[selectedFurnId];
    f.obj.rotation.y += (Number(btn.dataset.rot) * Math.PI) / 180;
    updateFurnCard();
  });
});

furnCard.querySelectorAll('.fc-arrow').forEach(btn => {
  btn.addEventListener('click', () => {
    if (!selectedFurnId) return;
    const f = refs.furniture[selectedFurnId];
    const axis = btn.dataset.axis; // 'w' -> x, 'd' -> z, 'h' -> y
    const dir = Number(btn.dataset.dir);
    const stepM = 0.05; // ±50 mm per click!
    if (axis === 'w') {
      const next = Math.max(f.minScale, Math.min(f.maxScaleX, (f.obj.scale.x / f.baseScale.x) + (dir * stepM) / f.baseW));
      f.obj.scale.x = f.baseScale.x * next;
    } else if (axis === 'd') {
      const next = Math.max(f.minScale, Math.min(f.maxScaleZ, (f.obj.scale.z / f.baseScale.z) + (dir * stepM) / f.baseD));
      f.obj.scale.z = f.baseScale.z * next;
    } else if (axis === 'h') {
      const next = Math.max(f.minScale, Math.min(f.maxScaleY, (f.obj.scale.y / f.baseScale.y) + (dir * stepM) / f.baseH));
      f.obj.scale.y = f.baseScale.y * next;
    }
    updateFurnCard();
  });
});

// ---------- Wire Buttons & Toggles ----------
document.querySelectorAll('.cam-btn').forEach(b => b.addEventListener('click', () => goToView(b.dataset.view)));

btnCeiling.addEventListener('click', () => {
  state.ceilingVisible = !state.ceilingVisible;
  ceilingGroup.visible = state.ceilingVisible;
  btnCeiling.textContent = state.ceilingVisible ? 'Ceiling: ON' : 'Ceiling: Cutaway';
  btnCeiling.classList.toggle('active', state.ceilingVisible);
});

const btnDims = document.getElementById('btn-dims');
btnDims.addEventListener('click', () => {
  state.showLabels = !state.showLabels;
  btnDims.textContent = state.showLabels ? 'Labels: ON' : 'Labels: OFF';
  btnDims.classList.toggle('active', state.showLabels);
  labelsLayer.style.opacity = (!ROOM_VIEWS[state.view].inside && state.showLabels) ? '1' : '0';
});

const btnDayNight = document.getElementById('btn-daynight');
btnDayNight.addEventListener('click', () => {
  state.daylight = !state.daylight;
  document.getElementById('daynight-icon').innerHTML = state.daylight ? '&#9728;&#65039;' : '&#127769;';
  document.getElementById('daynight-label').textContent = state.daylight ? 'Daylight' : 'Evening';
  btnDayNight.classList.toggle('active', state.daylight);
  scene.background.setHex(state.daylight ? 0x161b24 : 0x090c12);
  scene.fog.color.setHex(state.daylight ? 0x161b24 : 0x090c12);
  sun.intensity = state.daylight ? 1.85 : 0.18;
  hemi.intensity = state.daylight ? 0.98 : 0.35;
  fillLight.intensity = state.daylight ? 0.48 : 0.15;
  renderer.toneMappingExposure = state.daylight ? 1.06 : 1.16;
  applyHouseTone();
});

const toggleSyncers = {};
function wireToggle(id, key, onText, offText) {
  const el = document.getElementById(id);
  const sync = () => {
    el.classList.toggle('active', !!state[key]);
    el.querySelector('.val').textContent = state[key] ? onText : offText;
  };
  el.addEventListener('click', () => { state[key] = !state[key]; sync(); });
  toggleSyncers[key] = sync;
  sync();
}
function toggleKey(key) {
  state[key] = !state[key];
  if (toggleSyncers[key]) toggleSyncers[key]();
}

const WARD_LABELS = ['Closed', 'Left Open', 'Right Open'];
function setWardState(key, val) {
  state[key] = val;
  if (toggleSyncers[key]) toggleSyncers[key]();
}
function wireWardToggle(id, key) {
  const el = document.getElementById(id);
  const sync = () => {
    el.classList.toggle('active', state[key] !== 0);
    el.querySelector('.val').textContent = WARD_LABELS[state[key]];
  };
  el.addEventListener('click', () => { state[key] = (state[key] + 1) % 3; sync(); });
  toggleSyncers[key] = sync;
  sync();
}
wireWardToggle('tog-w-marvel', 'wardMarvel');
wireWardToggle('tog-w-parents', 'wardParents');
wireWardToggle('tog-w-gp', 'wardGP');
wireToggle('tog-mirror', 'mirrorOpen', 'Pulled Out', 'Closed');
wireToggle('tog-desk', 'deskOpen', 'Open', 'Folded');
wireToggle('tog-temple', 'templeOpen', 'Open', 'Closed');
wireToggle('tog-show-swing', 'showSwing', 'Shown', 'Hidden');
wireToggle('tog-dining', 'diningOpen', 'Open', 'Folded');
wireToggle('tog-swing', 'swingToDining', 'Dining Area', 'TV Area');
wireToggle('tog-pantry', 'pantryOpen', 'Pulled Out', 'Closed');
wireToggle('tog-fans', 'fansRunning', 'Running', 'Stopped');
wireToggle('tog-drying', 'dryingDown', 'Lowered', 'Stowed');
document.getElementById('tog-curtains').addEventListener('click', () => {
  state.curtainsOpen = !state.curtainsOpen;
  refs.curtains.forEach(c => { c.open = state.curtainsOpen; });
  const el = document.getElementById('tog-curtains');
  el.classList.toggle('active', state.curtainsOpen);
  el.querySelector('.val').textContent = state.curtainsOpen ? 'Open' : 'Closed';
});
document.getElementById('tog-floorpaper').addEventListener('click', () => {
  state.floorPaperOn = !state.floorPaperOn;
  refs.floorMeshes.forEach(fm => {
    fm.mesh.material.map = state.floorPaperOn ? fm.paperTex : fm.tileTex;
    fm.mesh.material.roughness = state.floorPaperOn ? 0.58 : 0.14;
    fm.mesh.material.needsUpdate = true;
  });
  const el = document.getElementById('tog-floorpaper');
  el.classList.toggle('active', state.floorPaperOn);
  el.querySelector('.val').textContent = state.floorPaperOn ? 'Themed Paper' : 'Plain Tiles';
});

document.getElementById('tog-room-doors').addEventListener('click', () => {
  state.allDoorsOpen = !state.allDoorsOpen;
  Object.values(refs.doors).forEach(d => { d.open = state.allDoorsOpen; });
  const el = document.getElementById('tog-room-doors');
  el.classList.toggle('active', state.allDoorsOpen);
  el.querySelector('.val').textContent = state.allDoorsOpen ? 'Open' : 'Closed';
});

document.getElementById('tog-all-storage').addEventListener('click', () => {
  state.allStorageOpen = !state.allStorageOpen;
  Object.values(refs.storages).forEach(s => { s.open = state.allStorageOpen; });
  const el = document.getElementById('tog-all-storage');
  el.classList.toggle('active', state.allStorageOpen);
  el.querySelector('.val').textContent = state.allStorageOpen ? 'Open' : 'Closed';
});

// ---------- Live Color Customizer ----------
const M = refs.mats;
function buildSwatches(containerId, presetMap, previewKey, applyFn) {
  const cont = document.getElementById(containerId);
  Object.entries(presetMap).forEach(([k, val], idx) => {
    const b = document.createElement('button');
    b.className = 'swatch-btn' + (idx === 0 ? ' active' : '');
    b.title = val.label;
    b.style.background = '#' + val[previewKey].toString(16).padStart(6, '0');
    b.addEventListener('click', () => {
      cont.querySelectorAll('.swatch-btn').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      applyFn(val);
    });
    cont.appendChild(b);
  });
}

buildSwatches('pal-hall', COLOR_PRESETS.hall, 'sofa', p => {
  M.wall.color.setHex(p.wall);
  M.sofaFabric.color.setHex(p.sofa);
  M.hallAccent.color.setHex(p.accent);
  M.hallCab.color.setHex(p.cab);
  document.getElementById('pick-sofa').value = '#' + p.sofa.toString(16).padStart(6, '0');
  document.getElementById('pick-wall').value = '#' + p.wall.toString(16).padStart(6, '0');
});
buildSwatches('pal-kitchen', COLOR_PRESETS.kitchen, 'cab', p => {
  M.kitCab.color.setHex(p.cab);
  M.kitLoft.color.setHex(p.loft);
  document.getElementById('pick-kit').value = '#' + p.cab.toString(16).padStart(6, '0');
});
buildSwatches('pal-marvel', COLOR_PRESETS.marvel, 'stripe', p => {
  M.wallMarvel.color.setHex(p.wall);
  M.marvelBed.color.setHex(p.bed);
  M.marvelStripe.color.setHex(p.stripe);
  M.marvelWard.color.setHex(p.ward);
});
buildSwatches('pal-parents', COLOR_PRESETS.parents, 'accent', p => {
  M.parentsAccent.color.setHex(p.accent);
  M.parentsWard.color.setHex(p.ward);
  M.parentsTrim.color.setHex(p.trim);
});
buildSwatches('pal-gp', COLOR_PRESETS.gp, 'accent', p => {
  M.gpAccent.color.setHex(p.accent);
  M.gpWard.color.setHex(p.ward);
});

// Direct color pickers
document.getElementById('pick-sofa').addEventListener('input', e => M.sofaFabric.color.set(e.target.value));
document.getElementById('pick-wall').addEventListener('input', e => M.wall.color.set(e.target.value));
document.getElementById('pick-kit').addEventListener('input', e => M.kitCab.color.set(e.target.value));

// ---------- Lighting Controls ----------
const HOUSE_TONES = {
  warm:    { color: 0xffc882, emissive: 0xffbe6b, mult: 1.0 },
  neutral: { color: 0xfff0d8, emissive: 0xffe9c7, mult: 1.08 },
  cool:    { color: 0xe6f2ff, emissive: 0xdbeeff, mult: 1.12 }
};
function applyHouseTone() {
  const t = HOUSE_TONES[state.houseTone];
  const nightBoost = state.daylight ? 1.0 : 1.55;
  refs.houseLights.forEach(item => {
    item.light.color.setHex(t.color);
    item.light.intensity = item.baseIntensity * t.mult * nightBoost;
  });
  refs.houseEmissive.forEach(m => {
    m.emissive.setHex(t.emissive);
    m.emissiveIntensity = state.daylight ? 1.3 : 2.1;
  });
}
document.querySelectorAll('#house-tone .seg-btn').forEach(b => {
  b.addEventListener('click', () => {
    document.querySelectorAll('#house-tone .seg-btn').forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    state.houseTone = b.dataset.tone;
    applyHouseTone();
  });
});

const MARVEL_THEMES = {
  ironman: [0xef4444, 0xf59e0b],
  cap:     [0x2563eb, 0xef4444],
  panther: [0xa855f7, 0x06b6d4],
  warm:    [0xffcb7a, 0xffe6b3],
  rainbow: [0xef4444, 0x06b6d4]
};
document.querySelectorAll('#marvel-rgb .rgb-btn').forEach(b => {
  b.addEventListener('click', () => {
    document.querySelectorAll('#marvel-rgb .rgb-btn').forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    state.marvelRgb = b.dataset.rgb;
  });
});

document.getElementById('btn-snapshot').addEventListener('click', () => {
  renderer.render(scene, camera);
  const a = document.createElement('a');
  a.download = `flat2-${state.view}.png`;
  a.href = canvas.toDataURL('image/png');
  a.click();
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ---------- Animation Loop ----------
const clock = new THREE.Clock();
const tmpVec = new THREE.Vector3();
const fwdVec = new THREE.Vector3();
const rightVec = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  // Guided Walk Tour progression
  if (state.tourActive && !camAnim) {
    state.tourTimer += dt;
    if (state.tourTimer > 2.4) goTourStep(state.tourIdx + 1);
  }

  // Smooth camera transition
  if (camAnim) {
    camAnim.t = Math.min(1, camAnim.t + dt * (camAnim.speed || 1.65));
    const e = 1 - Math.pow(1 - camAnim.t, 3);
    camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, e);
    controls.target.lerpVectors(camAnim.startTgt, camAnim.endTgt, e);
    if (camAnim.t >= 1) camAnim = null;
  }

  // Free WASD / Arrow / D-Pad Walking!
  if ((keys.w || keys.a || keys.s || keys.d) && !camAnim) {
    const moveSpeed = 2.4 * dt;
    camera.getWorldDirection(fwdVec);
    fwdVec.y = 0; fwdVec.normalize();
    rightVec.crossVectors(fwdVec, THREE.Object3D.DEFAULT_UP).normalize();
    const delta = new THREE.Vector3();
    if (keys.w) delta.addScaledVector(fwdVec, moveSpeed);
    if (keys.s) delta.addScaledVector(fwdVec, -moveSpeed);
    if (keys.d) delta.addScaledVector(rightVec, moveSpeed);
    if (keys.a) delta.addScaledVector(rightVec, -moveSpeed);
    camera.position.add(delta);
    controls.target.add(delta);
  }

  if (state.fansRunning) refs.fans.forEach(f => { f.obj.rotation[f.axis] += f.speed * dt; });

  if (refs.swingPivot && refs.swingBody) {
    refs.swingPivot.visible = state.showSwing;
    const tgtYaw = state.swingToDining ? Math.PI : 0;
    refs.swingPivot.rotation.y += (tgtYaw - refs.swingPivot.rotation.y) * Math.min(1, dt * 4.0);
    refs.swingBody.rotation.x = Math.sin(elapsed * 1.2) * 0.03;
  }

  // Animate ALL 3 FULL-WALL SLIDING Wardrobes smoothly from BOTH SIDES (Left Open OR Right Open)!
  const wLerp = Math.min(1, dt * 5.2);
  [['marvel', 'wardMarvel'], ['parents', 'wardParents'], ['gp', 'wardGP']].forEach(([k, sk]) => {
    const w = refs.wardrobes[k];
    if (!w) return;
    const mode = state[sk];
    const txL = mode === 1 ? w.openLX : w.closedLX;
    const txR = mode === 2 ? w.openRX : w.closedRX;
    w.slideL.position.x += (txL - w.slideL.position.x) * wLerp;
    w.slideR.position.x += (txR - w.slideR.position.x) * wLerp;
  });

  // Animate ALL Room & Washroom Doors!
  const dLerp = Math.min(1, dt * 5.5);
  Object.values(refs.doors).forEach(d => {
    const tgt = d.open ? d.openAngle : d.closedAngle;
    d.leaf.rotation.y += (tgt - d.leaf.rotation.y) * dLerp;
  });

  // Animate ALL Kitchen, Fridge, Bed, Sofa, TV, Khatlo, Mandir & Foyer Storage Drawers/Doors!
  const sLerp = Math.min(1, dt * 5.5);
  Object.values(refs.storages).forEach(s => {
    s.items.forEach(item => {
      const tgt = s.open ? item.openVal : item.closedVal;
      if (item.type === 'rot') item.obj.rotation[item.prop] += (tgt - item.obj.rotation[item.prop]) * sLerp;
      else item.obj.position[item.prop] += (tgt - item.obj.position[item.prop]) * sLerp;
    });
  });

  // Marvel pull-out mirror slides locally inside movable mirrorOuter!
  if (refs.mirrorGroup) {
    const tgtX = state.mirrorOpen ? 0.54 : 0.0;
    refs.mirrorGroup.position.x += (tgtX - refs.mirrorGroup.position.x) * Math.min(1, dt * 5);
  }

  // Parents foldable desk (hinged on West wall!)
  if (refs.deskLeaf) {
    const tgtRotZ = state.deskOpen ? 0 : Math.PI / 2 - 0.02;
    refs.deskLeaf.rotation.z += (tgtRotZ - refs.deskLeaf.rotation.z) * Math.min(1, dt * 6);
  }

  if (refs.templeDoorL && refs.templeDoorR) {
    const tgt = state.templeOpen ? 1.18 : 0.0;
    refs.templeDoorL.rotation.y += (-tgt - refs.templeDoorL.rotation.y) * Math.min(1, dt * 5);
    refs.templeDoorR.rotation.y += (tgt - refs.templeDoorR.rotation.y) * Math.min(1, dt * 5);
  }

  if (refs.diningLeaf && refs.diningLegs) {
    const tgtRot = state.diningOpen ? 0 : -Math.PI / 2 + 0.05;
    refs.diningLeaf.rotation.z += (tgtRot - refs.diningLeaf.rotation.z) * Math.min(1, dt * 5);
    refs.diningLegs.visible = state.diningOpen;
  }

  if (refs.pantryGroup) {
    const tgtZ = state.pantryOpen ? -0.55 : 0.0;
    refs.pantryGroup.position.z += (tgtZ - refs.pantryGroup.position.z) * Math.min(1, dt * 5);
  }

  refs.dryingRacks.forEach(r => {
    const inY = state.dryingDown ? 1.85 : r.baseInY;
    const outY = state.dryingDown ? 1.78 : r.baseOutY;
    r.inRack.position.y += (inY - r.inRack.position.y) * Math.min(1, dt * 4);
    r.outRack.position.y += (outY - r.outRack.position.y) * Math.min(1, dt * 4);
  });

  // Smooth Open/Close Curtains across ALL 4 windows (Hall + 3 Bedrooms)!
  refs.curtains.forEach(c => {
    const tgtScale = c.open ? 0.22 : 1.02;
    c.left.scale.x += (tgtScale - c.left.scale.x) * Math.min(1, dt * 5);
    c.right.scale.x += (tgtScale - c.right.scale.x) * Math.min(1, dt * 5);
  });

  if (state.marvelRgb === 'rainbow') {
    const h1 = (elapsed * 0.12) % 1, h2 = (h1 + 0.45) % 1;
    refs.marvelLights[0].color.setHSL(h1, 0.9, 0.55);
    refs.marvelLights[1].color.setHSL(h2, 0.9, 0.55);
    refs.marvelEmissive[0].emissive.setHSL(h1, 0.95, 0.5);
    if (refs.ironmanEyesMat) {
      refs.ironmanEyesMat.emissive.setHSL(h2, 0.95, 0.6);
      refs.ironmanEyesMat.color.setHSL(h2, 0.9, 0.85);
      refs.ironmanEyeLight.color.setHSL(h2, 0.95, 0.6);
    }
  } else {
    const [c1, c2] = MARVEL_THEMES[state.marvelRgb];
    refs.marvelLights[0].color.setHex(c1);
    refs.marvelLights[1].color.setHex(c2);
    refs.marvelEmissive[0].emissive.setHex(c1);
    if (refs.ironmanEyesMat) {
      const eyeHex = state.marvelRgb === 'ironman' ? 0x38bdf8 : c2;
      refs.ironmanEyesMat.emissive.setHex(eyeHex);
      refs.ironmanEyesMat.color.setHex(eyeHex).lerp(new THREE.Color(0xffffff), 0.5);
      refs.ironmanEyeLight.color.setHex(eyeHex);
    }
  }

  controls.update();
  if (selectHelper) selectHelper.update();
  renderer.render(scene, camera);

  if (state.showLabels && !ROOM_VIEWS[state.view].inside && !state.tourActive) {
    const w = window.innerWidth, h = window.innerHeight;
    labelEls.forEach(l => {
      tmpVec.copy(l.pos).project(camera);
      if (tmpVec.z > 1) l.el.style.display = 'none';
      else {
        l.el.style.display = 'block';
        l.el.style.left = `${(tmpVec.x * 0.5 + 0.5) * w}px`;
        l.el.style.top = `${(-tmpVec.y * 0.5 + 0.5) * h}px`;
      }
    });
  }
}

applyHouseTone();
document.getElementById('spec-list').innerHTML = ROOM_VIEWS.dollhouse.specs.map(s => `<li>${s}</li>`).join('');

// Deep-link support (?view=marvel&ward=open etc.)
const params = new URLSearchParams(window.location.search);
if (params.get('ward') === 'open') {
  state.wardMarvel = state.wardParents = state.wardGP = 1;
  toggleSyncers.wardMarvel(); toggleSyncers.wardParents(); toggleSyncers.wardGP();
}
if (params.get('storage') === 'open') {
  state.allStorageOpen = true;
  Object.values(refs.storages).forEach(s => { s.open = true; });
}
const startView = params.get('view');
if (startView && ROOM_VIEWS[startView]) {
  const v = ROOM_VIEWS[startView];
  camera.position.set(...v.pos);
  const rawTgt = new THREE.Vector3(...v.target);
  controls.target.copy(v.inside ? camera.position.clone().add(rawTgt.sub(camera.position).normalize().multiplyScalar(0.18)) : rawTgt);
  state.view = startView;
  setInsideMode(v.inside);
  document.querySelectorAll('.cam-btn').forEach(b => b.classList.toggle('active', b.dataset.view === startView));
  document.getElementById('spec-title').textContent = v.title;
  document.getElementById('spec-dims').textContent = v.dims;
  document.getElementById('spec-list').innerHTML = v.specs.map(s => `<li>${s}</li>`).join('');
  controls.update();
}
if (params.get('look') === 'ironman') {
  camera.position.set(1.60, 1.56, 7.35);
  controls.target.set(1.60, 1.66, 5.42);
  setInsideMode(true);
  controls.update();
}
if (params.get('rgb')) {
  state.marvelRgb = params.get('rgb');
}
if (params.get('select') && refs.furniture[params.get('select')]) {
  selectFurniture(params.get('select'));
}

animate();
