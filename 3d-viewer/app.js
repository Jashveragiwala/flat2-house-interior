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
  planDirty = true;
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
  showPlanDims: false,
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
  if (inside) {
    planSvg.innerHTML = '';
    planDimsLayer.innerHTML = '';
  } else {
    planDirty = true;
  }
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
    state.showPlanDims = true;
    btnPlanDims.classList.add('active');
    btnPlanDims.innerHTML = '&#128208; Plan Dims: ON';
  } else if (key !== 'plan' && !state.showPlanDims) {
    planSvg.innerHTML = '';
    planDimsLayer.innerHTML = '';
  }
  planDirty = true;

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
  btnMoveMode.innerHTML = moveMode ? '&#9995; Move: ON' : '&#9995; Move';
  canvas.style.cursor = moveMode ? 'move' : 'grab';
  showToast(
    moveMode
      ? 'Drag ANY furniture item (TV, Fridge, Bed, Sofa, Wardrobe...) to rearrange!'
      : 'Orbit mode · Click any item for dimensions & arrows',
    3200
  );
});

function showToast(msg, ms = 2600) {
  const pill = document.getElementById('hint-pill');
  pill.textContent = msg;
  pill.classList.add('show');
  clearTimeout(pill._t);
  pill._t = setTimeout(() => pill.classList.remove('show'), ms);
}

function isObjVisible(obj) {
  let cur = obj;
  while (cur) {
    if (!cur.visible) return false;
    cur = cur.parent;
  }
  return true;
}

function visibleHits() {
  return raycaster.intersectObjects(refs.clickTargets, false).filter(h => isObjVisible(h.object));
}

canvas.addEventListener('pointerdown', e => {
  downPos = { x: e.clientX, y: e.clientY };
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = visibleHits();
  if (moveMode && hits.length && hits[0].object.userData.furnId) {
    const f = refs.furniture[hits[0].object.userData.furnId];
    if (f && !deletedIds.has(f.id)) {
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
      planDirty = true;
      updateFurnCard();
    }
    return;
  }
  const hits = visibleHits();
  canvas.style.cursor = hits.length > 0 ? (moveMode && hits[0].object.userData.furnId ? 'move' : 'pointer') : 'grab';
});

canvas.addEventListener('pointerup', e => {
  if (draggingFurn) {
    draggingFurn = null;
    controls.enabled = true;
    canvas.style.cursor = moveMode ? 'move' : 'grab';
    planDirty = true;
    scheduleSave();
    return;
  }
  if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return; // Ignore orbit drags!
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = visibleHits();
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
  scheduleSave();
});

// ---------- Deleted Items Archive, Persistence & Plan Free-Space Overlay ----------
const STORAGE_KEY = 'flat2_layout_state_v1';
const deletedIds = new Set();
const planSvg = document.getElementById('plan-svg');
const planDimsLayer = document.getElementById('plan-dims-layer');
const btnPlanDims = document.getElementById('btn-plan-dims');
const btnSaveLayout = document.getElementById('btn-save-layout');
const btnArchive = document.getElementById('btn-archive');
const archiveCntEl = document.getElementById('archive-cnt');
const archiveModal = document.getElementById('archive-modal');
const archiveListEl = document.getElementById('archive-list');
const archSaveStatus = document.getElementById('arch-save-status');
const btnRestoreAll = document.getElementById('btn-restore-all');
let planDirty = true;
let lastPlanSig = '';
let saveTimer = null;

function getColorSnapshot() {
  const m = refs.mats;
  return {
    wall: m.wall.color.getHex(),
    sofa: m.sofaFabric.color.getHex(),
    hallAccent: m.hallAccent.color.getHex(),
    hallCab: m.hallCab.color.getHex(),
    kitCab: m.kitCab.color.getHex(),
    kitLoft: m.kitLoft.color.getHex(),
    wallMarvel: m.wallMarvel.color.getHex(),
    marvelBed: m.marvelBed.color.getHex(),
    marvelStripe: m.marvelStripe.color.getHex(),
    marvelWard: m.marvelWard.color.getHex(),
    parentsAccent: m.parentsAccent.color.getHex(),
    parentsWard: m.parentsWard.color.getHex(),
    parentsTrim: m.parentsTrim.color.getHex(),
    gpAccent: m.gpAccent.color.getHex(),
    gpWard: m.gpWard.color.getHex()
  };
}

function buildLayoutPayload() {
  const furniture = {};
  Object.entries(refs.furniture).forEach(([id, f]) => {
    furniture[id] = {
      px: Number(f.obj.position.x.toFixed(4)),
      py: Number(f.obj.position.y.toFixed(4)),
      pz: Number(f.obj.position.z.toFixed(4)),
      sx: Number(f.obj.scale.x.toFixed(4)),
      sy: Number(f.obj.scale.y.toFixed(4)),
      sz: Number(f.obj.scale.z.toFixed(4)),
      ry: Number(f.obj.rotation.y.toFixed(4))
    };
  });
  const doors = {};
  Object.entries(refs.doors).forEach(([k, d]) => { doors[k] = !!d.open; });
  const storages = {};
  Object.entries(refs.storages).forEach(([k, s]) => { storages[k] = !!s.open; });
  const curtains = {};
  refs.curtains.forEach(c => { curtains[c.key] = !!c.open; });
  const savedState = {
    daylight: state.daylight,
    ceilingVisible: state.ceilingVisible,
    showLabels: state.showLabels,
    showPlanDims: state.showPlanDims,
    wardMarvel: state.wardMarvel,
    wardParents: state.wardParents,
    wardGP: state.wardGP,
    mirrorOpen: state.mirrorOpen,
    deskOpen: state.deskOpen,
    templeOpen: state.templeOpen,
    showSwing: state.showSwing,
    diningOpen: state.diningOpen,
    swingToDining: state.swingToDining,
    pantryOpen: state.pantryOpen,
    allDoorsOpen: state.allDoorsOpen,
    allStorageOpen: state.allStorageOpen,
    fansRunning: state.fansRunning,
    curtainsOpen: state.curtainsOpen,
    floorPaperOn: state.floorPaperOn,
    dryingDown: state.dryingDown,
    houseTone: state.houseTone,
    marvelRgb: state.marvelRgb
  };
  return {
    version: 1,
    savedAt: new Date().toISOString(),
    furniture,
    deleted: Array.from(deletedIds),
    state: savedState,
    colors: getColorSnapshot(),
    doors,
    storages,
    curtains
  };
}

// Compact diff payload for short cross-device shareable URLs (?layout=...)
function buildCompactShareDiff() {
  const fDiff = {};
  Object.entries(refs.furniture).forEach(([id, f]) => {
    const moved =
      Math.abs(f.obj.position.x - f.basePos.x) > 0.002 ||
      Math.abs(f.obj.position.y - f.basePos.y) > 0.002 ||
      Math.abs(f.obj.position.z - f.basePos.z) > 0.002;
    const scaled =
      Math.abs(f.obj.scale.x - f.baseScale.x) > 0.002 ||
      Math.abs(f.obj.scale.y - f.baseScale.y) > 0.002 ||
      Math.abs(f.obj.scale.z - f.baseScale.z) > 0.002;
    const rotated = Math.abs(f.obj.rotation.y - f.baseRotY) > 0.002;
    if (moved || scaled || rotated) {
      fDiff[id] = [
        Number(f.obj.position.x.toFixed(3)),
        Number(f.obj.position.y.toFixed(3)),
        Number(f.obj.position.z.toFixed(3)),
        Number(f.obj.scale.x.toFixed(3)),
        Number(f.obj.scale.y.toFixed(3)),
        Number(f.obj.scale.z.toFixed(3)),
        Number(f.obj.rotation.y.toFixed(3))
      ];
    }
  });
  return {
    v: 2,
    t: new Date().toISOString(),
    f: fDiff,
    d: Array.from(deletedIds),
    c: getColorSnapshot(),
    s: {
      dl: state.daylight, cl: state.ceilingVisible, lb: state.showLabels,
      pd: state.showPlanDims, sw: state.showSwing, st: state.swingToDining,
      cu: state.curtainsOpen, fp: state.floorPaperOn, ht: state.houseTone,
      mr: state.marvelRgb, wm: state.wardMarvel, wp: state.wardParents,
      wg: state.wardGP, dk: state.deskOpen, dn: state.diningOpen,
      tm: state.templeOpen, mi: state.mirrorOpen, pa: state.pantryOpen,
      dr: state.dryingDown, fn: state.fansRunning
    }
  };
}

function expandShareData(raw) {
  if (raw && raw.v === 2) {
    const furniture = {};
    Object.entries(raw.f || {}).forEach(([id, arr]) => {
      if (Array.isArray(arr) && arr.length >= 7) {
        furniture[id] = { px: arr[0], py: arr[1], pz: arr[2], sx: arr[3], sy: arr[4], sz: arr[5], ry: arr[6] };
      }
    });
    const s = raw.s || {};
    return {
      version: 1,
      savedAt: raw.t || new Date().toISOString(),
      furniture,
      deleted: Array.isArray(raw.d) ? raw.d : [],
      colors: raw.c || null,
      state: {
        daylight: s.dl ?? state.daylight,
        ceilingVisible: s.cl ?? state.ceilingVisible,
        showLabels: s.lb ?? state.showLabels,
        showPlanDims: s.pd ?? state.showPlanDims,
        showSwing: s.sw ?? state.showSwing,
        swingToDining: s.st ?? state.swingToDining,
        curtainsOpen: s.cu ?? state.curtainsOpen,
        floorPaperOn: s.fp ?? state.floorPaperOn,
        houseTone: s.ht ?? state.houseTone,
        marvelRgb: s.mr ?? state.marvelRgb,
        wardMarvel: s.wm ?? state.wardMarvel,
        wardParents: s.wp ?? state.wardParents,
        wardGP: s.wg ?? state.wardGP,
        deskOpen: s.dk ?? state.deskOpen,
        diningOpen: s.dn ?? state.diningOpen,
        templeOpen: s.tm ?? state.templeOpen,
        mirrorOpen: s.mi ?? state.mirrorOpen,
        pantryOpen: s.pa ?? state.pantryOpen,
        dryingDown: s.dr ?? state.dryingDown,
        fansRunning: s.fn ?? state.fansRunning
      }
    };
  }
  return raw;
}

function bytesToBase64Url(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function base64UrlToBytes(str) {
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (str.length % 4)) % 4);
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

async function encodeShareParam(obj) {
  const jsonBytes = new TextEncoder().encode(JSON.stringify(obj));
  if (typeof CompressionStream === 'function') {
    try {
      const cs = new CompressionStream('deflate-raw');
      const writer = cs.writable.getWriter();
      writer.write(jsonBytes);
      writer.close();
      const buf = new Uint8Array(await new Response(cs.readable).arrayBuffer());
      return 'z:' + bytesToBase64Url(buf);
    } catch { /* fall back to raw base64url */ }
  }
  return 'r:' + bytesToBase64Url(jsonBytes);
}

async function decodeShareParam(encoded) {
  try {
    if (encoded.startsWith('z:') && typeof DecompressionStream === 'function') {
      const bytes = base64UrlToBytes(encoded.slice(2));
      const ds = new DecompressionStream('deflate-raw');
      const writer = ds.writable.getWriter();
      writer.write(bytes);
      writer.close();
      const text = await new Response(ds.readable).text();
      return expandShareData(JSON.parse(text));
    }
    const rawStr = encoded.startsWith('r:') ? encoded.slice(2) : encoded;
    const text = new TextDecoder().decode(base64UrlToBytes(rawStr));
    return expandShareData(JSON.parse(text));
  } catch (err) {
    console.warn('Could not decode share link:', err);
    return null;
  }
}

function saveLayout(showFeedback = false) {
  try {
    const payload = buildLayoutPayload();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    const ts = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    archSaveStatus.textContent = `Last saved at ${ts} (this browser)`;
    if (showFeedback) {
      btnSaveLayout.classList.add('saved-ok');
      btnSaveLayout.innerHTML = '&#10003; Saved';
      showToast('Saved to this browser! Click Share to open on another laptop.', 3000);
      clearTimeout(btnSaveLayout._t);
      btnSaveLayout._t = setTimeout(() => {
        btnSaveLayout.classList.remove('saved-ok');
        btnSaveLayout.innerHTML = '&#128190; Save';
      }, 1900);
    }
  } catch (err) {
    console.warn('Could not save layout:', err);
  }
}

function scheduleSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => saveLayout(false), 380);
}

function updateArchiveUI() {
  const count = deletedIds.size;
  archiveCntEl.textContent = String(count);
  archiveCntEl.classList.toggle('hidden', count === 0);
  btnRestoreAll.style.display = count > 0 ? 'inline-flex' : 'none';
  archiveListEl.innerHTML = '';
  if (count === 0) {
    archiveListEl.innerHTML = '<div class="arch-empty">No deleted items yet. Click any item in 3D and press <strong>Delete</strong> to move it here.</div>';
    return;
  }
  Array.from(deletedIds).forEach(id => {
    const f = refs.furniture[id];
    if (!f) return;
    const curW = f.baseW * (f.obj.scale.x / f.baseScale.x);
    const curD = f.baseD * (f.obj.scale.z / f.baseScale.z);
    const curH = f.baseH * (f.obj.scale.y / f.baseScale.y);
    const row = document.createElement('div');
    row.className = 'arch-row';
    row.innerHTML = `
      <div class="arch-info">
        <span class="arch-name">${f.name}</span>
        <span class="arch-meta">${f.room} &middot; ${curW.toFixed(2)}m &times; ${curD.toFixed(2)}m &times; ${curH.toFixed(2)}m</span>
      </div>
      <button class="arch-restore" data-restore="${id}">&#8617; Restore</button>
    `;
    row.querySelector('.arch-restore').addEventListener('click', () => restoreFurniture(id));
    archiveListEl.appendChild(row);
  });
}

function deleteFurniture(id) {
  const f = refs.furniture[id];
  if (!f) return;
  f.obj.visible = false;
  deletedIds.add(id);
  if (selectedFurnId === id) clearFurnitureSelection();
  updateArchiveUI();
  planDirty = true;
  scheduleSave();
  showToast(`Moved "${f.name}" to Archive · Restore anytime`, 3000);
}

function restoreFurniture(id) {
  const f = refs.furniture[id];
  if (!f) return;
  deletedIds.delete(id);
  f.obj.visible = true;
  if (id === 'swing_jhula' && !state.showSwing) {
    state.showSwing = true;
    if (toggleSyncers.showSwing) toggleSyncers.showSwing();
  }
  updateArchiveUI();
  planDirty = true;
  scheduleSave();
  showToast(`Restored "${f.name}"`, 2200);
}

btnSaveLayout.addEventListener('click', () => saveLayout(true));
btnArchive.addEventListener('click', () => {
  updateArchiveUI();
  archiveModal.classList.remove('hidden');
});
document.getElementById('btn-close-archive').addEventListener('click', () => archiveModal.classList.add('hidden'));
archiveModal.addEventListener('click', e => { if (e.target === archiveModal) archiveModal.classList.add('hidden'); });
btnRestoreAll.addEventListener('click', () => {
  Array.from(deletedIds).forEach(id => {
    const f = refs.furniture[id];
    if (f) f.obj.visible = true;
  });
  deletedIds.clear();
  if (!state.showSwing) {
    state.showSwing = true;
    if (toggleSyncers.showSwing) toggleSyncers.showSwing();
  }
  updateArchiveUI();
  planDirty = true;
  scheduleSave();
  showToast('All archived items restored!', 2400);
});

btnPlanDims.addEventListener('click', () => {
  state.showPlanDims = !state.showPlanDims;
  btnPlanDims.classList.toggle('active', state.showPlanDims);
  btnPlanDims.innerHTML = state.showPlanDims ? '&#128208; Plan Dims: ON' : '&#128208; Plan Dims';
  planDirty = true;
  if (!state.showPlanDims) {
    planSvg.innerHTML = '';
    planDimsLayer.innerHTML = '';
  }
  scheduleSave();
});

// Exact interior wall boundaries for free-space clearance calculation (in meters)
const ROOM_BOUNDS = [
  { key: 'living',       name: 'Living Hall',          x1:  0.005, x2:  5.295, z1: -1.695, z2:  1.345 },
  { key: 'dining',       name: 'Dining Area',          x1:  0.005, x2:  3.195, z1:  1.345, z2:  3.805 },
  { key: 'kitchen',      name: 'Kitchen',              x1:  3.345, x2:  6.545, z1:  1.495, z2:  3.805 },
  { key: 'marvel',       name: 'Marvel Room',          x1:  0.005, x2:  3.195, z1:  5.345, z2:  9.325 },
  { key: 'parents',      name: "Parents' Master",      x1:  3.345, x2:  6.545, z1:  5.345, z2:  9.325 },
  { key: 'grandparents', name: "Grandparents' Master", x1: -4.825, x2: -1.495, z1: -0.775, z2:  3.515 }
];

// Push room title labels cleanly to the top/margin edge during Plan view so they never cover furniture
const PLAN_LABEL_POS = {
  'LIVING HALL':    [2.65, 2.85, -1.78],
  'DINING':         [1.60, 2.85,  1.24],
  'MANDIR':         [0.35, 2.85,  0.55],
  'KITCHEN':        [4.95, 2.85,  1.42],
  'MARVEL ROOM':    [1.60, 2.85,  5.24],
  'PARENTS MASTER': [4.95, 2.85,  5.24],
  'GRANDPARENTS':   [-3.16, 2.85, -0.88]
};

const SHORT_NAMES = {
  foyer_shoe: 'Shoe Cab',
  tv_unit: 'TV Unit',
  trophy_tower: 'Trophy',
  hall_sofa: 'Sofa',
  coffee_table: 'Table',
  swing_jhula: 'Swing',
  mandir: 'Mandir',
  dining_table: 'Dining',
  khatlo_0: 'Khatlo',
  khatlo_1: 'Khatlo',
  kit_fridge: 'Fridge',
  kit_pantry: 'Pantry',
  kit_tower: 'OTG/MW',
  bed_marvel: 'Bed',
  wardrobe_marvel: 'Wardrobe',
  marvel_mirror: 'Mirror',
  marvel_desk: 'Desk',
  marvel_chair: 'Chair',
  marvel_stool: 'Stool',
  bed_parents: 'Bed',
  wardrobe_parents: 'Wardrobe',
  parents_desk: 'Desk',
  parents_vanity: 'Vanity',
  parents_stool: 'Stool',
  bed_gp: 'Bed',
  wardrobe_gp: 'Wardrobe',
  gp_vanity: 'Vanity',
  gp_stool: 'Stool',
  gp_nightstand_0: 'Side Tbl',
  gp_nightstand_1: 'Side Tbl',
  ironman_face: 'Iron Man',
  ac_hall: 'AC',
  ac_dining: 'AC',
  ac_marvel: 'AC',
  ac_parents: 'AC',
  ac_gp: 'AC'
};

const WALL_MOUNT_IDS = new Set(['ac_hall', 'ac_dining', 'ac_marvel', 'ac_parents', 'ac_gp', 'ironman_face']);
const MINOR_IDS = new Set(['marvel_stool', 'parents_stool', 'gp_stool', 'gp_nightstand_0', 'gp_nightstand_1', 'marvel_chair', 'marvel_mirror']);
const ANCHOR_GAP_IDS = new Set([
  'bed_marvel', 'marvel_desk', 'wardrobe_marvel',
  'bed_parents', 'parents_desk', 'wardrobe_parents', 'parents_vanity',
  'bed_gp', 'wardrobe_gp', 'gp_vanity',
  'hall_sofa', 'tv_unit', 'coffee_table', 'dining_table', 'mandir',
  'kit_fridge', 'kit_tower'
]);

const _box3 = new THREE.Box3();
const _pVec = new THREE.Vector3();

function projectToScreen(x, y, z, w, h) {
  _pVec.set(x, y, z).project(camera);
  if (_pVec.z > 1) return null;
  return { x: (_pVec.x * 0.5 + 0.5) * w, y: (-_pVec.y * 0.5 + 0.5) * h };
}

function getRoomForCenter(cx, cz) {
  return ROOM_BOUNDS.find(r => cx >= r.x1 - 0.15 && cx <= r.x2 + 0.15 && cz >= r.z1 - 0.15 && cz <= r.z2 + 0.15) || null;
}

function overlap1D(a1, a2, b1, b2, pad = 0.08) {
  return Math.min(a2, b2) - Math.max(a1, b1) > pad;
}

function computeGapForSide(item, room, others, dir) {
  const b = item.box;
  if (dir === 'w') {
    let lim = room.x1;
    for (const o of others) {
      if (o.id === item.id || !overlap1D(b.minZ, b.maxZ, o.box.minZ, o.box.maxZ)) continue;
      if (o.box.maxX <= b.minX + 0.08 && o.box.maxX > lim) lim = o.box.maxX;
    }
    const dist = b.minX - lim;
    return { dir, dist, x1: lim, z1: (b.minZ + b.maxZ) / 2, x2: b.minX, z2: (b.minZ + b.maxZ) / 2 };
  }
  if (dir === 'e') {
    let lim = room.x2;
    for (const o of others) {
      if (o.id === item.id || !overlap1D(b.minZ, b.maxZ, o.box.minZ, o.box.maxZ)) continue;
      if (o.box.minX >= b.maxX - 0.08 && o.box.minX < lim) lim = o.box.minX;
    }
    const dist = lim - b.maxX;
    return { dir, dist, x1: b.maxX, z1: (b.minZ + b.maxZ) / 2, x2: lim, z2: (b.minZ + b.maxZ) / 2 };
  }
  if (dir === 'n') {
    let lim = room.z1;
    for (const o of others) {
      if (o.id === item.id || !overlap1D(b.minX, b.maxX, o.box.minX, o.box.maxX)) continue;
      if (o.box.maxZ <= b.minZ + 0.08 && o.box.maxZ > lim) lim = o.box.maxZ;
    }
    const dist = b.minZ - lim;
    return { dir, dist, x1: (b.minX + b.maxX) / 2, z1: lim, x2: (b.minX + b.maxX) / 2, z2: b.minZ };
  }
  if (dir === 's') {
    let lim = room.z2;
    for (const o of others) {
      if (o.id === item.id || !overlap1D(b.minX, b.maxX, o.box.minX, o.box.maxX)) continue;
      if (o.box.minZ >= b.maxZ - 0.08 && o.box.minZ < lim) lim = o.box.minZ;
    }
    const dist = lim - b.maxZ;
    return { dir, dist, x1: (b.minX + b.maxX) / 2, z1: b.maxZ, x2: (b.minX + b.maxX) / 2, z2: lim };
  }
  return null;
}

function renderPlanDimsOverlay() {
  if (!state.showPlanDims || ROOM_VIEWS[state.view].inside || state.tourActive) {
    if (planSvg.childNodes.length) planSvg.innerHTML = '';
    if (planDimsLayer.childNodes.length) planDimsLayer.innerHTML = '';
    return;
  }

  const w = window.innerWidth, h = window.innerHeight;
  const sig = [
    camera.position.x.toFixed(2), camera.position.y.toFixed(2), camera.position.z.toFixed(2),
    controls.target.x.toFixed(2), controls.target.y.toFixed(2), controls.target.z.toFixed(2),
    w, h, selectedFurnId || '', deletedIds.size, planDirty ? '1' : '0'
  ].join('|');
  if (sig === lastPlanSig && !planDirty) return;
  lastPlanSig = sig;
  planDirty = false;

  // Gather world-space bounding footprints for every visible furniture item
  const allItems = [];
  const floorByRoom = {};
  ROOM_BOUNDS.forEach(r => { floorByRoom[r.key] = []; });

  Object.entries(refs.furniture).forEach(([id, f]) => {
    if (deletedIds.has(id) || !f.obj.visible) return;
    if (id === 'swing_jhula' && !state.showSwing) return;
    const isWallMount = WALL_MOUNT_IDS.has(id);
    if (isWallMount && selectedFurnId !== id) return;

    f.obj.updateWorldMatrix(true, true);
    _box3.setFromObject(f.obj);
    if (_box3.isEmpty()) return;

    const cx = (_box3.min.x + _box3.max.x) / 2;
    const cz = (_box3.min.z + _box3.max.z) / 2;
    const room = getRoomForCenter(cx, cz);
    const clampedBox = {
      minX: room ? Math.max(room.x1, _box3.min.x) : _box3.min.x,
      maxX: room ? Math.min(room.x2, _box3.max.x) : _box3.max.x,
      minZ: room ? Math.max(room.z1, _box3.min.z) : _box3.min.z,
      maxZ: room ? Math.min(room.z2, _box3.max.z) : _box3.max.z
    };
    const item = {
      id, f, room,
      name: SHORT_NAMES[id] || f.name,
      w: Math.max(0.05, _box3.max.x - _box3.min.x),
      d: Math.max(0.05, _box3.max.z - _box3.min.z),
      cx, cz,
      yTop: Math.min(2.6, Math.max(0.45, _box3.max.y)),
      box: clampedBox
    };
    allItems.push(item);
    if (room && !isWallMount && id !== 'swing_jhula') {
      floorByRoom[room.key].push(item);
    }
  });

  // Build SVG clearance lines & HTML pills with collision-free screen placement
  const svgParts = [];
  const htmlParts = [];
  const placedRects = [];
  const panelOpen = !document.getElementById('control-panel').classList.contains('collapsed');
  const maxRight = panelOpen ? w - 304 : w - 18;
  const minLeft = !furnCard.classList.contains('hidden') ? 276 : 18;

  function canPlaceRect(cx, cy, rw, rh, force = false) {
    const r = { x1: cx - rw / 2, y1: cy - rh / 2, x2: cx + rw / 2, y2: cy + rh / 2 };
    if (r.x1 < 12 || r.x2 > w - 12 || r.y1 < 56 || r.y2 > h - 64) return false;
    if (!force && (cx > maxRight + 10 || cx < minLeft - 10)) return false;
    if (!force) {
      for (const p of placedRects) {
        if (r.x1 < p.x2 + 2 && r.x2 > p.x1 - 2 && r.y1 < p.y2 + 2 && r.y2 > p.y1 - 2) return false;
      }
    }
    placedRects.push(r);
    return true;
  }

  // Sort items: selected first, major furniture next, minor items last
  const sortedItems = [...allItems].sort((a, b) => {
    const pa = selectedFurnId === a.id ? 0 : (MINOR_IDS.has(a.id) ? 2 : 1);
    const pb = selectedFurnId === b.id ? 0 : (MINOR_IDS.has(b.id) ? 2 : 1);
    return pa - pb;
  });

  // 1) Item footprint labels (W×D m) projected at floor level so perspective never pushes them onto walls
  sortedItems.forEach(item => {
    const pC = projectToScreen(item.cx, 0.14, item.cz, w, h);
    if (!pC) return;
    const p1 = projectToScreen(item.box.minX, 0.14, item.box.minZ, w, h);
    const p2 = projectToScreen(item.box.maxX, 0.14, item.box.maxZ, w, h);
    const screenSpan = (p1 && p2) ? Math.hypot(p2.x - p1.x, p2.y - p1.y) : 40;
    const isSel = selectedFurnId === item.id;
    if (!isSel && MINOR_IDS.has(item.id) && screenSpan < 48) return;
    if (!isSel && screenSpan < 30) return;

    const estW = Math.max(54, Math.max(item.name.length, 9) * 5.8 + 10);
    const estH = 26;
    if (!canPlaceRect(pC.x, pC.y, estW, estH, isSel)) return;

    htmlParts.push(
      `<div class="plan-item-lbl${isSel ? ' selected' : ''}" style="left:${pC.x.toFixed(1)}px;top:${pC.y.toFixed(1)}px;">` +
      `${item.name}<span class="pil-dim">${item.w.toFixed(2)}×${item.d.toFixed(2)}m</span></div>`
    );
  });

  // 2) Free-space clearance gap lines (selected item bright amber, anchor gaps emerald)
  const drawnGaps = [];
  function pushGap(g, isSel) {
    if (!g) return;
    const minDist = isSel ? 0.05 : 0.25;
    if (g.dist < minDist) return;
    // Deduplicate overlapping/duplicate gap segments (including emerald gaps duplicating selected amber gaps)
    const midX = (g.x1 + g.x2) / 2, midZ = (g.z1 + g.z2) / 2;
    const horiz = (g.dir === 'w' || g.dir === 'e');
    if (!isSel) {
      const dup = drawnGaps.some(e =>
        e.horiz === horiz &&
        (e.isSel ? Math.hypot(e.midX - midX, e.midZ - midZ) < 1.15 : (Math.hypot(e.midX - midX, e.midZ - midZ) < 0.65 && Math.abs(e.dist - g.dist) < 0.35))
      );
      if (dup) return;
    }
    const s1 = projectToScreen(g.x1, 0.14, g.z1, w, h);
    const s2 = projectToScreen(g.x2, 0.14, g.z2, w, h);
    if (!s1 || !s2) return;
    const pxLen = Math.hypot(s2.x - s1.x, s2.y - s1.y);
    if (!isSel && pxLen < 42) return;
    const mx = (s1.x + s2.x) / 2, my = (s1.y + s2.y) / 2;
    if (!isSel && (mx > maxRight || mx < minLeft || my < 60 || my > h - 68)) return;

    drawnGaps.push({ horiz, midX, midZ, dist: g.dist, isSel });
    const col = isSel ? '#fbbf24' : '#34d399';
    const dash = isSel ? '5,3' : '3,3';
    const sw = isSel ? 2.1 : 1.35;
    const dx = s2.x - s1.x, dy = s2.y - s1.y;
    const len = Math.max(1, Math.hypot(dx, dy));
    const nx = (-dy / len) * 5, ny = (dx / len) * 5;
    svgParts.push(
      `<line x1="${s1.x.toFixed(1)}" y1="${s1.y.toFixed(1)}" x2="${s2.x.toFixed(1)}" y2="${s2.y.toFixed(1)}" stroke="${col}" stroke-width="${sw}" stroke-dasharray="${dash}" opacity="0.92"/>` +
      `<line x1="${(s1.x - nx).toFixed(1)}" y1="${(s1.y - ny).toFixed(1)}" x2="${(s1.x + nx).toFixed(1)}" y2="${(s1.y + ny).toFixed(1)}" stroke="${col}" stroke-width="${sw}"/>` +
      `<line x1="${(s2.x - nx).toFixed(1)}" y1="${(s2.y - ny).toFixed(1)}" x2="${(s2.x + nx).toFixed(1)}" y2="${(s2.y + ny).toFixed(1)}" stroke="${col}" stroke-width="${sw}"/>`
    );
    if (canPlaceRect(mx, my, 40, 16, isSel)) {
      htmlParts.push(
        `<div class="plan-gap-pill${isSel ? ' sel' : ''}" style="left:${mx.toFixed(1)}px;top:${my.toFixed(1)}px;">${g.dist.toFixed(2)}m</div>`
      );
    }
  }

  // Always draw selected item's 4-way clearances FIRST so they take priority
  if (selectedFurnId) {
    const selItem = allItems.find(it => it.id === selectedFurnId);
    if (selItem && selItem.room && !WALL_MOUNT_IDS.has(selItem.id)) {
      const others = floorByRoom[selItem.room.key] || [];
      ['w', 'e', 'n', 's'].forEach(dir => pushGap(computeGapForSide(selItem, selItem.room, others, dir), true));
    }
  }

  // Auto-draw free-space clearances for primary anchor items across all rooms
  ROOM_BOUNDS.forEach(room => {
    const items = floorByRoom[room.key] || [];
    items.forEach(it => {
      if (!ANCHOR_GAP_IDS.has(it.id) || it.id === selectedFurnId) return;
      ['w', 'e', 'n', 's'].forEach(dir => pushGap(computeGapForSide(it, room, items, dir), false));
    });
  });

  planSvg.innerHTML = svgParts.join('');
  planDimsLayer.innerHTML = htmlParts.join('');
}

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
  planDirty = true;
}

function selectFurniture(id) {
  const f = refs.furniture[id];
  if (!f || deletedIds.has(id)) return;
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
  planDirty = true;
}

document.getElementById('fc-close').addEventListener('click', clearFurnitureSelection);
document.getElementById('fc-delete').addEventListener('click', () => {
  if (!selectedFurnId) return;
  deleteFurniture(selectedFurnId);
});
document.getElementById('fc-reset').addEventListener('click', () => {
  if (!selectedFurnId) return;
  const f = refs.furniture[selectedFurnId];
  f.obj.scale.copy(f.baseScale);
  f.obj.position.copy(f.basePos);
  f.obj.rotation.y = f.baseRotY;
  updateFurnCard();
  scheduleSave();
});
document.getElementById('fc-reset-all').addEventListener('click', () => {
  Object.values(refs.furniture).forEach(f => {
    f.obj.scale.copy(f.baseScale);
    f.obj.position.copy(f.basePos);
    f.obj.rotation.y = f.baseRotY;
    f.obj.visible = true;
  });
  deletedIds.clear();
  updateArchiveUI();
  updateFurnCard();
  planDirty = true;
  scheduleSave();
  showToast('All furniture sizes, positions & archived items reset to default', 2600);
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
    scheduleSave();
  });
});

// Rotate ±90° Buttons
furnCard.querySelectorAll('.fc-rot').forEach(btn => {
  btn.addEventListener('click', () => {
    if (!selectedFurnId) return;
    const f = refs.furniture[selectedFurnId];
    f.obj.rotation.y += (Number(btn.dataset.rot) * Math.PI) / 180;
    updateFurnCard();
    scheduleSave();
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
    scheduleSave();
  });
});

// ---------- Wire Buttons & Toggles ----------
document.querySelectorAll('.cam-btn').forEach(b => b.addEventListener('click', () => goToView(b.dataset.view)));

btnCeiling.addEventListener('click', () => {
  state.ceilingVisible = !state.ceilingVisible;
  ceilingGroup.visible = state.ceilingVisible;
  btnCeiling.textContent = state.ceilingVisible ? 'Ceiling: ON' : 'Ceiling: Cutaway';
  btnCeiling.classList.toggle('active', state.ceilingVisible);
  scheduleSave();
});

const btnDims = document.getElementById('btn-dims');
btnDims.addEventListener('click', () => {
  state.showLabels = !state.showLabels;
  btnDims.textContent = state.showLabels ? 'Labels: ON' : 'Labels: OFF';
  btnDims.classList.toggle('active', state.showLabels);
  labelsLayer.style.opacity = (!ROOM_VIEWS[state.view].inside && state.showLabels) ? '1' : '0';
  scheduleSave();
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
  scheduleSave();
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
  planDirty = true;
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
    refs.swingPivot.visible = state.showSwing && !deletedIds.has('swing_jhula');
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
    const usePlanPos = state.view === 'plan';
    labelEls.forEach((l, idx) => {
      const raw = ROOM_LABELS[idx];
      const override = usePlanPos && PLAN_LABEL_POS[raw.text];
      l.el.classList.toggle('plan-compact', usePlanPos);
      tmpVec.set(...(override || raw.pos)).project(camera);
      if (tmpVec.z > 1) l.el.style.display = 'none';
      else {
        l.el.style.display = 'block';
        l.el.style.left = `${(tmpVec.x * 0.5 + 0.5) * w}px`;
        l.el.style.top = `${(-tmpVec.y * 0.5 + 0.5) * h}px`;
      }
    });
  }
  renderPlanDimsOverlay();
}

function applyLayoutPayload(data, sourceLabel = 'Saved layout') {
  if (!data || typeof data !== 'object') return false;
  try {
    // First reset transforms & deleted state cleanly before applying incoming layout
    Object.values(refs.furniture).forEach(f => {
      f.obj.scale.copy(f.baseScale);
      f.obj.position.copy(f.basePos);
      f.obj.rotation.y = f.baseRotY;
      f.obj.visible = true;
    });
    deletedIds.clear();

    if (data.furniture) {
      Object.entries(data.furniture).forEach(([id, tr]) => {
        const f = refs.furniture[id];
        if (!f || !tr) return;
        if (typeof tr.px === 'number') f.obj.position.set(tr.px, tr.py ?? f.obj.position.y, tr.pz ?? f.obj.position.z);
        if (typeof tr.sx === 'number') f.obj.scale.set(tr.sx, tr.sy ?? f.obj.scale.y, tr.sz ?? f.obj.scale.z);
        if (typeof tr.ry === 'number') f.obj.rotation.y = tr.ry;
      });
    }
    if (Array.isArray(data.deleted)) {
      data.deleted.forEach(id => {
        const f = refs.furniture[id];
        if (f) {
          deletedIds.add(id);
          f.obj.visible = false;
        }
      });
    }
    if (data.state) {
      Object.assign(state, data.state);
      ceilingGroup.visible = state.ceilingVisible;
      btnCeiling.textContent = state.ceilingVisible ? 'Ceiling: ON' : 'Ceiling: Cutaway';
      btnCeiling.classList.toggle('active', state.ceilingVisible);
      btnDims.textContent = state.showLabels ? 'Labels: ON' : 'Labels: OFF';
      btnDims.classList.toggle('active', state.showLabels);
      btnPlanDims.classList.toggle('active', state.showPlanDims);
      btnPlanDims.innerHTML = state.showPlanDims ? '&#128208; Plan Dims: ON' : '&#128208; Plan Dims';
      document.getElementById('daynight-icon').innerHTML = state.daylight ? '&#9728;&#65039;' : '&#127769;';
      document.getElementById('daynight-label').textContent = state.daylight ? 'Daylight' : 'Evening';
      btnDayNight.classList.toggle('active', state.daylight);
      scene.background.setHex(state.daylight ? 0x161b24 : 0x090c12);
      scene.fog.color.setHex(state.daylight ? 0x161b24 : 0x090c12);
      sun.intensity = state.daylight ? 1.85 : 0.18;
      hemi.intensity = state.daylight ? 0.98 : 0.35;
      fillLight.intensity = state.daylight ? 0.48 : 0.15;
      renderer.toneMappingExposure = state.daylight ? 1.06 : 1.16;
      Object.values(toggleSyncers).forEach(fn => fn());
      refs.floorMeshes.forEach(fm => {
        fm.mesh.material.map = state.floorPaperOn ? fm.paperTex : fm.tileTex;
        fm.mesh.material.roughness = state.floorPaperOn ? 0.58 : 0.14;
        fm.mesh.material.needsUpdate = true;
      });
      const fpEl = document.getElementById('tog-floorpaper');
      fpEl.classList.toggle('active', state.floorPaperOn);
      fpEl.querySelector('.val').textContent = state.floorPaperOn ? 'Themed Paper' : 'Plain Tiles';
      const cEl = document.getElementById('tog-curtains');
      cEl.classList.toggle('active', state.curtainsOpen);
      cEl.querySelector('.val').textContent = state.curtainsOpen ? 'Open' : 'Closed';
      const dEl = document.getElementById('tog-room-doors');
      dEl.classList.toggle('active', state.allDoorsOpen);
      dEl.querySelector('.val').textContent = state.allDoorsOpen ? 'Open' : 'Closed';
      const sEl = document.getElementById('tog-all-storage');
      sEl.classList.toggle('active', state.allStorageOpen);
      sEl.querySelector('.val').textContent = state.allStorageOpen ? 'Open' : 'Closed';
      document.querySelectorAll('#house-tone .seg-btn').forEach(x => x.classList.toggle('active', x.dataset.tone === state.houseTone));
      document.querySelectorAll('#marvel-rgb .rgb-btn').forEach(x => x.classList.toggle('active', x.dataset.rgb === state.marvelRgb));
    }
    if (data.doors) Object.entries(data.doors).forEach(([k, v]) => { if (refs.doors[k]) refs.doors[k].open = !!v; });
    if (data.storages) Object.entries(data.storages).forEach(([k, v]) => { if (refs.storages[k]) refs.storages[k].open = !!v; });
    if (data.curtains) Object.entries(data.curtains).forEach(([k, v]) => { const c = refs.curtains.find(x => x.key === k); if (c) c.open = !!v; });
    if (data.colors) {
      const m = refs.mats, c = data.colors;
      if (typeof c.wall === 'number') { m.wall.color.setHex(c.wall); document.getElementById('pick-wall').value = '#' + c.wall.toString(16).padStart(6, '0'); }
      if (typeof c.sofa === 'number') { m.sofaFabric.color.setHex(c.sofa); document.getElementById('pick-sofa').value = '#' + c.sofa.toString(16).padStart(6, '0'); }
      if (typeof c.hallAccent === 'number') m.hallAccent.color.setHex(c.hallAccent);
      if (typeof c.hallCab === 'number') m.hallCab.color.setHex(c.hallCab);
      if (typeof c.kitCab === 'number') { m.kitCab.color.setHex(c.kitCab); document.getElementById('pick-kit').value = '#' + c.kitCab.toString(16).padStart(6, '0'); }
      if (typeof c.kitLoft === 'number') m.kitLoft.color.setHex(c.kitLoft);
      if (typeof c.wallMarvel === 'number') m.wallMarvel.color.setHex(c.wallMarvel);
      if (typeof c.marvelBed === 'number') m.marvelBed.color.setHex(c.marvelBed);
      if (typeof c.marvelStripe === 'number') m.marvelStripe.color.setHex(c.marvelStripe);
      if (typeof c.marvelWard === 'number') m.marvelWard.color.setHex(c.marvelWard);
      if (typeof c.parentsAccent === 'number') m.parentsAccent.color.setHex(c.parentsAccent);
      if (typeof c.parentsWard === 'number') m.parentsWard.color.setHex(c.parentsWard);
      if (typeof c.parentsTrim === 'number') m.parentsTrim.color.setHex(c.parentsTrim);
      if (typeof c.gpAccent === 'number') m.gpAccent.color.setHex(c.gpAccent);
      if (typeof c.gpWard === 'number') m.gpWard.color.setHex(c.gpWard);
    }
    if (data.savedAt) {
      const dt = new Date(data.savedAt);
      archSaveStatus.textContent = `${sourceLabel} (${dt.toLocaleDateString()} ${dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})`;
    }
    updateArchiveUI();
    if (selectedFurnId && deletedIds.has(selectedFurnId)) clearFurnitureSelection();
    else if (selectedFurnId) updateFurnCard();
    applyHouseTone();
    planDirty = true;
    return true;
  } catch (err) {
    console.warn('Could not apply layout:', err);
    return false;
  }
}

function loadSavedLayout() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    applyLayoutPayload(data, 'Restored local layout');
    return data;
  } catch (err) {
    console.warn('Could not load saved layout:', err);
    return null;
  }
}

async function fetchRepoDefaultLayout(forceApply = false, localData = null) {
  try {
    const res = await fetch('./saved-layout.json', { cache: 'no-store' });
    if (!res.ok) {
      if (forceApply) showToast('No saved-layout.json uploaded to GitHub yet — export & upload one first.', 3200);
      return;
    }
    const repoData = await res.json();
    const repoTime = Date.parse(repoData.savedAt || 0) || 0;
    const localTime = Date.parse(localData?.savedAt || 0) || 0;
    if (forceApply || !localData || repoTime > localTime) {
      if (applyLayoutPayload(repoData, 'Synced from GitHub')) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(repoData));
        showToast('Synced latest layout from GitHub!', 2800);
      }
    }
  } catch {
    if (forceApply) showToast('No saved-layout.json found on GitHub yet.', 2600);
  }
}

// Wire Cross-Device Share & Sync Modal
const syncModal = document.getElementById('sync-modal');
const syncUrlInput = document.getElementById('sync-url-input');
const syncUrlMeta = document.getElementById('sync-url-meta');

async function refreshShareLink() {
  syncUrlInput.value = 'Generating compact link...';
  syncUrlMeta.textContent = '';
  const diff = buildCompactShareDiff();
  const changedCount = Object.keys(diff.f).length;
  const encoded = await encodeShareParam(diff);
  const url = `${window.location.origin}${window.location.pathname}?layout=${encodeURIComponent(encoded)}`;
  syncUrlInput.value = url;
  syncUrlMeta.textContent = `Includes ${changedCount} moved/resized item${changedCount === 1 ? '' : 's'}, ${diff.d.length} archived, plus all colors & toggles (${url.length} chars).`;
}

document.getElementById('btn-share-layout').addEventListener('click', () => {
  syncModal.classList.remove('hidden');
  refreshShareLink();
});
document.getElementById('btn-close-sync').addEventListener('click', () => syncModal.classList.add('hidden'));
syncModal.addEventListener('click', e => { if (e.target === syncModal) syncModal.classList.add('hidden'); });

document.getElementById('btn-copy-share').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(syncUrlInput.value);
    showToast('Shareable link copied! Open it on your other laptop or phone.', 3200);
  } catch {
    syncUrlInput.select();
    document.execCommand('copy');
    showToast('Shareable link selected & copied!', 2800);
  }
});

document.getElementById('btn-export-json').addEventListener('click', () => {
  saveLayout(false);
  const payload = buildLayoutPayload();
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'flat2-layout.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  showToast('Downloaded flat2-layout.json', 2400);
});

document.getElementById('inp-import-json').addEventListener('change', async e => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = expandShareData(JSON.parse(text));
    if (applyLayoutPayload(parsed, 'Imported file')) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      syncModal.classList.add('hidden');
      showToast('Imported layout & saved to this browser!', 3000);
    } else {
      showToast('Invalid layout JSON file.');
    }
  } catch {
    showToast('Could not read JSON file.');
  }
  e.target.value = '';
});

document.getElementById('btn-load-gh-default').addEventListener('click', () => {
  fetchRepoDefaultLayout(true, null);
});

// Auto-save whenever any panel toggle/swatch/picker/tone/rgb button is used
document.getElementById('control-panel').addEventListener('click', e => {
  if (e.target.closest('button')) scheduleSave();
});
document.getElementById('control-panel').addEventListener('input', e => {
  if (e.target.matches('input[type="color"]')) scheduleSave();
});

applyHouseTone();
document.getElementById('spec-list').innerHTML = ROOM_VIEWS.dollhouse.specs.map(s => `<li>${s}</li>`).join('');

// Deep-link support (?layout=..., ?view=marvel&ward=open etc.)
const params = new URLSearchParams(window.location.search);
const sharedLayoutParam = params.get('layout');
if (sharedLayoutParam) {
  decodeShareParam(sharedLayoutParam).then(decoded => {
    if (decoded && applyLayoutPayload(decoded, 'Shared link layout')) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(decoded));
      showToast('Loaded shared layout from link! Saved to this browser.', 3500);
    } else {
      showToast('Could not read shared layout link.', 3000);
    }
  });
} else if (params.get('nosave') !== '1') {
  const localData = loadSavedLayout();
  fetchRepoDefaultLayout(false, localData);
} else {
  updateArchiveUI();
}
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
  if (startView === 'plan') {
    state.showPlanDims = true;
    btnPlanDims.classList.add('active');
    btnPlanDims.innerHTML = '&#128208; Plan Dims: ON';
    planDirty = true;
  }
  controls.update();
}
if (params.get('zoom') === 'marvel') {
  camera.position.set(1.60, 8.2, 7.36);
  controls.target.set(1.60, 0.0, 7.35);
  state.view = 'plan';
  state.showPlanDims = true;
  btnPlanDims.classList.add('active');
  btnPlanDims.innerHTML = '&#128208; Plan Dims: ON';
  planDirty = true;
  controls.update();
}
if (params.get('archive') === 'open') {
  updateArchiveUI();
  archiveModal.classList.remove('hidden');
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
