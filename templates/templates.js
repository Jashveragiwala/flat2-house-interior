import * as THREE from '../3d-viewer/vendor/three.module.js';
import { OrbitControls } from '../3d-viewer/vendor/controls/OrbitControls.js';
import { RENDERS_LIST } from '../3d-viewer/scene-data.js';
import { buildHouse } from '../3d-viewer/house-builder.js';

const STORAGE_KEY = 'flat2_layout_state_v1';

// Strictly locked rooms, exact dimensions & multi-angle V-Ray-style camera views
const TEMPLATE_ROOMS = [
  {
    key: 'living',
    name: 'Living Hall',
    dims: '5.30 × 3.05 m',
    area: '16.17 m²',
    locks: [
      'TV & glass trophy tower on solid NORTH wall (no door)',
      '4-seater storage sofa on opposite SOUTH wall',
      'Curved-edge East window with AC directly above',
      'NW entrance door FRD (2) + Ganesh marble niche'
    ],
    pickers: [
      { key: 'wall', label: 'Walls' },
      { key: 'hallCab', label: 'TV Console & Mandir' },
      { key: 'sofaFabric', label: 'Sofa Fabric' },
      { key: 'hallAccent', label: 'Accent & Cushions' },
      { key: 'drapeSheer', label: 'Window Curtains' }
    ],
    angles: [
      { label: 'TV & Trophy Wall (North)', pos: [3.55, 1.40, 1.02], tgt: [3.85, 1.24, -1.55] },
      { label: 'Sofa & Window + AC', pos: [1.35, 1.42, -0.82], tgt: [4.45, 1.22, 0.55] },
      { label: 'Arch, Swing & Dining View', pos: [4.62, 1.44, -0.35], tgt: [1.18, 1.22, 0.78] },
      { label: 'Foyer Entry (FRD 2)', pos: [1.85, 1.42, -0.78], tgt: [0.05, 1.28, -1.25] }
    ]
  },
  {
    key: 'dining',
    name: 'Dining & Mandir',
    dims: '3.20 × 2.45 m',
    area: '7.84 m²',
    locks: [
      'Mandir wardrobe on shared Grandparents WEST wall',
      '2nd Hall Split AC mounted above jharokha wall',
      'Foldable teak table + 2 Khatlo storage benches',
      'Brass mandala chandelier centered overhead'
    ],
    pickers: [
      { key: 'wall', label: 'Surrounding Walls' },
      { key: 'wallSandstone', label: 'Jharokha Feature Wall' },
      { key: 'hallCab', label: 'Mandir & Storage' },
      { key: 'hallAccent', label: 'Khatlo / Accent' }
    ],
    angles: [
      { label: 'Mandir Wardrobe (West Wall)', pos: [2.62, 1.42, 1.65], tgt: [0.22, 1.32, 0.90] },
      { label: 'Foldable Dining & AC', pos: [2.85, 1.42, 2.35], tgt: [0.18, 1.22, 2.75] },
      { label: 'Dining → Kitchen Passage', pos: [0.68, 1.44, 3.30], tgt: [3.35, 1.32, 2.45] }
    ]
  },
  {
    key: 'kitchen',
    name: 'Parallel Kitchen',
    dims: '3.20 × 2.30 m',
    area: '7.36 m²',
    locks: [
      'Parallel dark granite counters (exact width)',
      '3-burner gas stove · STRICTLY NO CHIMNEY',
      'Double-door fridge at FAR EAST end by window',
      'Chrome pull-out pantry + OTG/MW/Air-fryer tower'
    ],
    pickers: [
      { key: 'kitCab', label: 'Base & Lower Cabinets' },
      { key: 'kitLoft', label: 'Upper Lofts / Wood' },
      { key: 'wall', label: 'Walls' },
      { key: 'granite', label: 'Granite Counter' }
    ],
    angles: [
      { label: 'Parallel View East (Fridge End)', pos: [3.60, 1.44, 2.65], tgt: [6.28, 1.26, 2.55] },
      { label: '3-Burner Stove (No Chimney)', pos: [5.58, 1.46, 3.32], tgt: [4.55, 1.18, 1.65] },
      { label: 'Pantry & Appliance Tower', pos: [5.62, 1.46, 1.98], tgt: [4.75, 1.24, 3.55] }
    ]
  },
  {
    key: 'marvel',
    name: 'Marvel Room',
    dims: '3.20 × 3.98 m',
    area: '12.74 m²',
    locks: [
      'Bed headboard NORTH · Foot faces SOUTH window',
      '3D Iron Man face w/ 2 color-changing LED eyes',
      'Full-wall sliding wardrobe + mirror on WEST wall',
      'Gaming desk EAST · Dark AC above South window'
    ],
    pickers: [
      { key: 'wallMarvel', label: 'Walls (Steel Slate)' },
      { key: 'marvelWard', label: 'Sliding Wardrobe' },
      { key: 'marvelBed', label: 'Bed & Upholstery' },
      { key: 'marvelStripe', label: 'Stripe / Metal Accent' },
      { key: 'drapeDark', label: 'Window Curtains' }
    ],
    angles: [
      { label: 'Bed & Iron Man Wall (North)', pos: [1.60, 1.46, 8.85], tgt: [1.60, 1.28, 5.55] },
      { label: 'Wardrobe & Pull-Out Mirror (W)', pos: [2.80, 1.44, 7.65], tgt: [0.18, 1.32, 7.35] },
      { label: 'Desk, Window & AC (South-East)', pos: [0.76, 1.44, 5.95], tgt: [2.25, 1.28, 8.88] }
    ]
  },
  {
    key: 'parents',
    name: "Parents' Master",
    dims: '3.20 × 3.98 m',
    area: '12.74 m²',
    locks: [
      'Bed headboard NORTH · Foot faces SOUTH window',
      'Full-wall wardrobe + backlit vanity on EAST wall',
      'Foldable laptop desk WEST · ONLY 1 shared stool',
      'White AC directly above curved South window'
    ],
    pickers: [
      { key: 'wall', label: 'Walls' },
      { key: 'parentsWard', label: 'Sliding Wardrobe' },
      { key: 'parentsAccent', label: 'Headboard & Velvet' },
      { key: 'parentsTrim', label: 'Brass / Gold Inlay' },
      { key: 'drapeSheer', label: 'Window Curtains' }
    ],
    angles: [
      { label: 'Bed & Arch Wall (North)', pos: [4.95, 1.46, 8.85], tgt: [4.95, 1.28, 5.55] },
      { label: 'Wardrobe & Vanity (East)', pos: [3.74, 1.44, 7.65], tgt: [6.36, 1.32, 7.45] },
      { label: 'Foldable Desk & AC (S-W)', pos: [5.85, 1.44, 5.95], tgt: [4.15, 1.28, 8.88] }
    ]
  },
  {
    key: 'grandparents',
    name: "Grandparents' Master",
    dims: '3.32 × 4.30 m',
    area: '14.28 m²',
    locks: [
      'Low rounded bed NORTH · Foot faces SOUTH window',
      'Full-wall sliding wardrobe on WEST wall',
      'NO armchairs or extra seating (wide walkway)',
      'White AC directly above curved South window'
    ],
    pickers: [
      { key: 'wall', label: 'Walls' },
      { key: 'gpWard', label: 'Sliding Wardrobe' },
      { key: 'gpAccent', label: 'Bed & Sage Accent' },
      { key: 'drapeSheer', label: 'Window Curtains' }
    ],
    angles: [
      { label: 'Low Bed & North Wall', pos: [-3.16, 1.46, 3.05], tgt: [-3.16, 1.22, -0.55] },
      { label: 'Wardrobe & Loft (West)', pos: [-1.85, 1.44, 1.45], tgt: [-4.65, 1.30, 1.25] },
      { label: 'Window, AC & Walkway', pos: [-1.95, 1.44, -0.15], tgt: [-3.75, 1.22, 3.10] }
    ]
  },
  {
    key: 'gptoilet',
    name: 'GP Washroom',
    dims: '1.20 × 2.15 m',
    area: '2.58 m²',
    locks: ['Wall-hung WC + grab bar', 'Anti-slip matte shower floor', 'Glass partition & vanity'],
    pickers: [{ key: 'wall', label: 'Ceiling/Walls' }, { key: 'towelSage', label: 'Towel Accent' }],
    angles: [{ label: 'Full Washroom View', pos: [-0.66, 1.48, 0.58], tgt: [-0.66, 1.12, 1.98] }]
  },
  {
    key: 'marveltoilet',
    name: 'Marvel Washroom',
    dims: '2.15 × 1.25 m',
    area: '2.69 m²',
    locks: ['Matte black fixtures', 'Glass shower screen', 'Floating granite vanity'],
    pickers: [{ key: 'wall', label: 'Ceiling/Walls' }, { key: 'towelCream', label: 'Towel Accent' }],
    angles: [{ label: 'Full Washroom View', pos: [2.02, 1.46, 4.78], tgt: [0.68, 1.02, 4.18] }]
  },
  {
    key: 'parentstoilet',
    name: 'Parents Washroom',
    dims: '2.15 × 1.25 m',
    area: '2.69 m²',
    locks: ['Brushed brass fittings', 'Marble wall tiles', 'Backlit LED mirror'],
    pickers: [{ key: 'wall', label: 'Ceiling/Walls' }, { key: 'towelEmerald', label: 'Towel Accent' }],
    angles: [{ label: 'Full Washroom View', pos: [4.75, 1.48, 4.58], tgt: [6.08, 1.12, 4.58] }]
  }
];

// Curated Designer Palettes inspired directly by 3D house templates & Internet Ideas!
const PALETTES = [
  {
    name: 'Taupe & Bronze',
    tag: 'From 3D Templates',
    colors: {
      wall: 0xf1ece5, hallCab: 0xded6ca, sofaFabric: 0xe6dfd5, hallAccent: 0xa48973,
      wallSandstone: 0xe2d4c2, kitCab: 0xd8cfc4, kitLoft: 0x8f7d6a,
      parentsWard: 0xd8cfc4, parentsAccent: 0x9b7e6d, parentsTrim: 0xc49a6c,
      gpWard: 0xcfbca6, gpAccent: 0x94a395, drapeSheer: 0xf0ebe3
    }
  },
  {
    name: 'Sage & Warm Oak',
    tag: 'From Internet Ideas',
    colors: {
      wall: 0xeef0ea, hallCab: 0xe5dfd3, sofaFabric: 0x7c8f7a, hallAccent: 0x5c725e,
      wallSandstone: 0xdad6c8, kitCab: 0x6f8572, kitLoft: 0xb68b5a,
      parentsWard: 0xe6e4dc, parentsAccent: 0x4f6f5e, parentsTrim: 0xd4af37,
      gpWard: 0xb59168, gpAccent: 0x7e967e, drapeSheer: 0xf2f0e8
    }
  },
  {
    name: 'Walnut & Gold',
    tag: 'Royal Classic',
    colors: {
      wall: 0xf4efe6, hallCab: 0xede5d7, sofaFabric: 0xd9c7ad, hallAccent: 0x9a6d38,
      wallSandstone: 0xe0c8a8, kitCab: 0xd8ccb9, kitLoft: 0x5c3c28,
      parentsWard: 0xe8e1d5, parentsAccent: 0x155249, parentsTrim: 0xd4af37,
      gpWard: 0xc49a6c, gpAccent: 0x8ea08c, drapeSheer: 0xf4efe6
    }
  },
  {
    name: 'Charcoal & Teak',
    tag: 'Modern Minimal',
    colors: {
      wall: 0xeaecef, hallCab: 0x3b4048, sofaFabric: 0xc9cbd0, hallAccent: 0xb47b47,
      wallSandstone: 0xc8c3bc, kitCab: 0x31363d, kitLoft: 0xa47144,
      parentsWard: 0x595f68, parentsAccent: 0x7b634f, parentsTrim: 0xd4af37,
      gpWard: 0x8b6e52, gpAccent: 0x6e7c72, drapeSheer: 0xe6e8eb
    }
  },
  {
    name: 'Steel Slate Marvel',
    tag: 'Iron Man Theme',
    colors: {
      wallMarvel: 0x566172, marvelWard: 0x3a404c, marvelBed: 0x1d2c44, marvelStripe: 0xb91c1c, drapeDark: 0x333c4b
    }
  },
  {
    name: 'Stark Gold & Grey',
    tag: 'Sleek Tech',
    colors: {
      wallMarvel: 0x646973, marvelWard: 0x363b42, marvelBed: 0x6e1d1d, marvelStripe: 0xd4af37, drapeDark: 0x2d323a
    }
  }
];

const IDEAS_MAP = [
  {
    tag: 'Living Hall · TV Wall',
    title: 'Curved Marble Arch + Fluted Slats & Halo LED',
    desc: 'Pairs a vertical fluted light-oak backdrop with a rounded grey-veined marble panel backlit by a warm LED halo and a curved-edge floating console — matches your Internet Ideas TV walls cleanly.',
    swatches: ['#f1ece5', '#9e9589', '#ded6ca', '#a48973'],
    lock: 'Locked on Flat 2 solid NORTH wall (no door) with tall brass trophy tower on the right.',
    room: 'living',
    paletteIdx: 0
  },
  {
    tag: 'Living Hall · Sofa & Window',
    title: 'Sage Rounded Console + Stepped Magnetic Track Ceiling',
    desc: 'Combines muted sage accents, warm oak tones, white 3-blade fans, and sleek black magnetic track lighting from your 3D template folder.',
    swatches: ['#eef0ea', '#7c8f7a', '#5c725e', '#e5dfd3'],
    lock: 'Locked: 4-seater sofa on SOUTH wall opposite TV · East window AC directly above frame.',
    room: 'living',
    paletteIdx: 1
  },
  {
    tag: 'Parallel Kitchen',
    title: 'Matte Sage / Charcoal & Warm Walnut Handleless Cabinets',
    desc: 'Clean handleless matte cabinets with warm wood lofts and under-cabinet LED strips over dark granite counters.',
    swatches: ['#6f8572', '#b68b5a', '#2b2422', '#eef0ea'],
    lock: 'Locked: 3-burner stove (NO chimney, window exhaust), fridge at FAR EAST end by window.',
    room: 'kitchen',
    paletteIdx: 1
  },
  {
    tag: 'Parents’ Master',
    title: 'Glossy Taupe Wardrobe + Circular Backlit Vanity Niche',
    desc: 'Inspired by your glossy taupe/gold full-wall wardrobe with open lit corner shelves, circular backlit mirror, and fluted velvet ottoman, paired with a curved stone-relief arch headboard.',
    swatches: ['#d8cfc4', '#9b7e6d', '#c49a6c', '#f1ece5'],
    lock: 'Locked: Bed North facing South window, wardrobe East, foldable desk West, ONLY 1 shared stool.',
    room: 'parents',
    paletteIdx: 0
  },
  {
    tag: 'Marvel Room',
    title: 'Glowing-Eye 3D Iron Man Centerpiece + Steel Slate Walls',
    desc: 'Brings the glowing-eye superhero wall drama from your Internet Ideas into a crisp, well-lit steel-slate Iron Man / Avengers sanctuary with matte red/gold trim.',
    swatches: ['#566172', '#3a404c', '#1d2c44', '#b91c1c'],
    lock: 'Locked: Bed North facing South window, full-wall wardrobe + pull-out mirror West, desk East, AC above window.',
    room: 'marvel',
    paletteIdx: 4
  },
  {
    tag: 'Grandparents’ Master',
    title: 'Soft Ivory, Warm Teak & Sage Senior-Safe Calm',
    desc: 'Bright, soothing palette with rounded stone/fluted arch headboard, warm globe nightlights, and uncluttered wide walkways designed for 80-year-old comfort.',
    swatches: ['#f4efe6', '#c49a6c', '#8ea08c', '#d8ccb9'],
    lock: 'Locked: Low bed North facing South window, wardrobe West, AC above window, NO armchairs.',
    room: 'grandparents',
    paletteIdx: 2
  }
];

// ---------- Setup Three.js Renderer (crisp architectural showroom lighting) ----------
const canvas = document.getElementById('tpl-canvas');
const stageWrap = canvas.parentElement;

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdfe6ee);

const camera = new THREE.PerspectiveCamera(66, 1.5, 0.08, 120);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.09;
controls.rotateSpeed = -0.35;
controls.minDistance = 0.05;
controls.maxDistance = 4.2;

// Showroom V-Ray-like bright neutral lighting
const hemi = new THREE.HemisphereLight(0xffffff, 0x9aa3ae, 1.18);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff6e8, 1.35);
sun.position.set(10, 14, 14);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.bias = -0.0005;
scene.add(sun);
const fill = new THREE.DirectionalLight(0xe0ecff, 0.72);
fill.position.set(-10, 8, -10);
scene.add(fill);
const bounce = new THREE.DirectionalLight(0xfff4e6, 0.42);
bounce.position.set(0, -4, 8);
scene.add(bounce);

const { root, ceilingGroup, refs } = buildHouse();
scene.add(root);
ceilingGroup.visible = true;

// Capture baseline furniture transforms & colors so "Use Saved Layout" can toggle cleanly
const defaultTransforms = {};
Object.entries(refs.furniture).forEach(([id, f]) => {
  defaultTransforms[id] = {
    px: f.obj.position.x, py: f.obj.position.y, pz: f.obj.position.z,
    sx: f.obj.scale.x, sy: f.obj.scale.y, sz: f.obj.scale.z,
    ry: f.obj.rotation.y
  };
});

// Force doors open cleanly for bright interior visibility
Object.values(refs.doors).forEach(d => {
  d.open = true;
  d.leaf.rotation.y = d.openAngle;
});

// Studio state
const st = {
  roomKey: 'living',
  angleIdx: 0,
  tone: 'warm',
  ceiling: true,
  floorPaper: true,
  wardOpen: false,
  curtainsOpen: true,
  marvelRgb: 'ironman',
  useSaved: true
};

const TONES = {
  warm: { color: 0xffd08f, emissive: 0xffc270, mult: 1.05 },
  neutral: { color: 0xfff3e0, emissive: 0xffebd0, mult: 1.12 },
  cool: { color: 0xe6f2ff, emissive: 0xdbeeff, mult: 1.15 }
};
const MARVEL_RGB = {
  ironman: [0xef4444, 0xf59e0b, 0x38bdf8],
  cap: [0x2563eb, 0xef4444, 0x60a5fa],
  panther: [0xa855f7, 0x06b6d4, 0xc084fc],
  warm: [0xffcb7a, 0xffe6b3, 0xfde68a]
};

function applyTone() {
  const t = TONES[st.tone];
  refs.houseLights.forEach(item => {
    item.light.color.setHex(t.color);
    item.light.intensity = item.baseIntensity * t.mult;
  });
  refs.houseEmissive.forEach(m => {
    m.emissive.setHex(t.emissive);
    m.emissiveIntensity = 1.35;
  });
}
function applyMarvelRgb() {
  const [c1, c2, eye] = MARVEL_RGB[st.marvelRgb];
  refs.marvelLights[0].color.setHex(c1);
  refs.marvelLights[1].color.setHex(c2);
  refs.marvelEmissive[0].emissive.setHex(c1);
  if (refs.ironmanEyesMat) {
    refs.ironmanEyesMat.emissive.setHex(eye);
    refs.ironmanEyesMat.color.setHex(eye).lerp(new THREE.Color(0xffffff), 0.45);
    refs.ironmanEyeLight.color.setHex(eye);
  }
}
function applyWardInstant() {
  ['marvel', 'parents', 'gp'].forEach(k => {
    const w = refs.wardrobes[k];
    if (!w) return;
    w.slideL.position.x = st.wardOpen ? w.openLX : w.closedLX;
    w.slideR.position.x = st.wardOpen ? w.openRX : w.closedRX;
  });
}
function applyCurtainsInstant() {
  refs.curtains.forEach(c => {
    c.open = st.curtainsOpen;
    const s = st.curtainsOpen ? 0.22 : 1.02;
    c.left.scale.x = s;
    c.right.scale.x = s;
  });
}
function applyFloorPaper() {
  refs.floorMeshes.forEach(fm => {
    fm.mesh.material.map = st.floorPaper ? fm.paperTex : fm.tileTex;
    fm.mesh.material.roughness = st.floorPaper ? 0.52 : 0.14;
    fm.mesh.material.needsUpdate = true;
  });
}

function getSavedPayload() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function applySavedLayout(useSaved) {
  const saved = useSaved ? getSavedPayload() : null;
  const badge = document.getElementById('saved-status');
  if (saved) {
    badge.textContent = 'Saved Loaded';
    badge.classList.add('ok');
  } else {
    badge.textContent = 'Default';
    badge.classList.remove('ok');
  }
  const delSet = new Set(saved?.deleted || []);
  Object.entries(refs.furniture).forEach(([id, f]) => {
    const tr = saved?.furniture?.[id] || defaultTransforms[id];
    f.obj.position.set(tr.px, tr.py, tr.pz);
    f.obj.scale.set(tr.sx, tr.sy, tr.sz);
    f.obj.rotation.y = tr.ry;
    f.obj.visible = !delSet.has(id);
  });
  if (saved?.colors) {
    const c = saved.colors, m = refs.mats;
    if (typeof c.wall === 'number') m.wall.color.setHex(c.wall);
    if (typeof c.sofa === 'number') m.sofaFabric.color.setHex(c.sofa);
    if (typeof c.hallAccent === 'number') m.hallAccent.color.setHex(c.hallAccent);
    if (typeof c.hallCab === 'number') m.hallCab.color.setHex(c.hallCab);
    if (typeof c.kitCab === 'number') m.kitCab.color.setHex(c.kitCab);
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
  renderPickers();
}

// ---------- UI Builders ----------
const roomListEl = document.getElementById('room-list');
const angleStripEl = document.getElementById('angle-strip');
const pickerListEl = document.getElementById('picker-list');
const paletteGridEl = document.getElementById('palette-grid');
const toastEl = document.getElementById('toast');

function showToast(msg, ms = 2500) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastEl._t);
  toastEl._t = setTimeout(() => toastEl.classList.remove('show'), ms);
}

function getRoom() {
  return TEMPLATE_ROOMS.find(r => r.key === st.roomKey) || TEMPLATE_ROOMS[0];
}

function hexOf(mat) {
  return '#' + mat.color.getHexString().toLowerCase();
}

function setAngle(idx) {
  const room = getRoom();
  st.angleIdx = Math.max(0, Math.min(room.angles.length - 1, idx));
  const a = room.angles[st.angleIdx];
  camera.position.set(...a.pos);
  const dir = new THREE.Vector3(...a.tgt).sub(camera.position).normalize();
  controls.target.copy(camera.position).add(dir.multiplyScalar(0.28));
  controls.update();
  document.getElementById('badge-room').textContent = room.name;
  document.getElementById('badge-dim').textContent = room.dims;
  document.getElementById('badge-angle').textContent = a.label;
  angleStripEl.querySelectorAll('.angle-pill').forEach((el, i) => el.classList.toggle('active', i === st.angleIdx));
}

function renderPickers() {
  const room = getRoom();
  pickerListEl.innerHTML = '';
  room.pickers.forEach(p => {
    const mat = refs.mats[p.key];
    if (!mat) return;
    const h = hexOf(mat);
    const row = document.createElement('div');
    row.className = 'pk-row';
    row.innerHTML = `<span>${p.label}</span><div class="pk-right"><span class="pk-hex">${h}</span><input type="color" value="${h}" aria-label="${p.label}" /></div>`;
    const inp = row.querySelector('input');
    const hexLbl = row.querySelector('.pk-hex');
    inp.addEventListener('input', e => {
      mat.color.set(e.target.value);
      hexLbl.textContent = e.target.value.toLowerCase();
    });
    pickerListEl.appendChild(row);
  });
}

function selectRoom(key) {
  st.roomKey = key;
  st.angleIdx = 0;
  const room = getRoom();
  roomListEl.querySelectorAll('.room-item').forEach(b => b.classList.toggle('active', b.dataset.room === key));
  document.getElementById('room-locks').innerHTML = room.locks.map(l => `<li>${l}</li>`).join('');
  document.getElementById('angle-count').textContent = String(room.angles.length);
  document.getElementById('marvel-rgb-wrap').classList.toggle('hidden', key !== 'marvel');
  angleStripEl.innerHTML = '';
  room.angles.forEach((a, i) => {
    const btn = document.createElement('button');
    btn.className = 'angle-pill' + (i === 0 ? ' active' : '');
    btn.innerHTML = `<span class="an-num">Angle ${i + 1}</span><span class="an-lbl">${a.label}</span>`;
    btn.addEventListener('click', () => setAngle(i));
    angleStripEl.appendChild(btn);
  });
  renderPickers();
  setAngle(0);
}

// Room selector buttons
TEMPLATE_ROOMS.forEach(r => {
  const b = document.createElement('button');
  b.className = 'room-item';
  b.dataset.room = r.key;
  b.innerHTML = `<div><span class="rn">${r.name}</span><span class="rd">${r.dims} &middot; ${r.area}</span></div><span class="ra">${r.angles.length} views</span>`;
  b.addEventListener('click', () => selectRoom(r.key));
  roomListEl.appendChild(b);
});

// Palette cards
PALETTES.forEach((pal, idx) => {
  const vals = Object.values(pal.colors).slice(0, 4).map(v => '#' + v.toString(16).padStart(6, '0'));
  const card = document.createElement('button');
  card.className = 'pal-card';
  card.title = pal.tag;
  card.innerHTML = `<div class="pal-dots">${vals.map(c => `<i style="background:${c}"></i>`).join('')}</div><span class="pal-name">${pal.name}</span>`;
  card.addEventListener('click', () => applyPalette(idx));
  paletteGridEl.appendChild(card);
});

function applyPalette(idx) {
  const pal = PALETTES[idx];
  if (!pal) return;
  paletteGridEl.querySelectorAll('.pal-card').forEach((c, i) => c.classList.toggle('active', i === idx));
  Object.entries(pal.colors).forEach(([k, hex]) => {
    if (refs.mats[k]) refs.mats[k].color.setHex(hex);
  });
  renderPickers();
  showToast(`Applied palette: ${pal.name}`, 1800);
}

// Controls wiring
document.getElementById('chk-use-saved').addEventListener('change', e => {
  st.useSaved = e.target.checked;
  applySavedLayout(st.useSaved);
  showToast(st.useSaved ? 'Loaded saved layout from 3D Walkthrough' : 'Reset to default Flat 2 layout');
});
document.getElementById('btn-reset-angle').addEventListener('click', () => setAngle(st.angleIdx));
canvas.addEventListener('dblclick', () => setAngle(st.angleIdx));

document.querySelectorAll('#tone-row .seg-btn').forEach(b => {
  b.addEventListener('click', () => {
    document.querySelectorAll('#tone-row .seg-btn').forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    st.tone = b.dataset.tone;
    applyTone();
  });
});
document.querySelectorAll('#marvel-rgb-row .rgb-btn').forEach(b => {
  b.addEventListener('click', () => {
    document.querySelectorAll('#marvel-rgb-row .rgb-btn').forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    st.marvelRgb = b.dataset.rgb;
    applyMarvelRgb();
  });
});

document.getElementById('tog-ceiling').addEventListener('click', e => {
  st.ceiling = !st.ceiling;
  ceilingGroup.visible = st.ceiling;
  e.target.classList.toggle('active', st.ceiling);
  e.target.textContent = st.ceiling ? 'Ceiling: ON' : 'Ceiling: Cut';
});
document.getElementById('tog-floorpaper').addEventListener('click', e => {
  st.floorPaper = !st.floorPaper;
  applyFloorPaper();
  e.target.classList.toggle('active', st.floorPaper);
  e.target.textContent = st.floorPaper ? 'Floor Paper' : 'Plain Tiles';
});
document.getElementById('tog-ward-open').addEventListener('click', e => {
  st.wardOpen = !st.wardOpen;
  applyWardInstant();
  e.target.classList.toggle('active', st.wardOpen);
  e.target.textContent = st.wardOpen ? 'Wardrobes: Open' : 'Wardrobes: Closed';
});
document.getElementById('tog-curtains').addEventListener('click', e => {
  st.curtainsOpen = !st.curtainsOpen;
  applyCurtainsInstant();
  e.target.classList.toggle('active', st.curtainsOpen);
  e.target.textContent = st.curtainsOpen ? 'Curtains: Open' : 'Curtains: Closed';
});

// Save customized colors back into shared 3D Walkthrough localStorage!
document.getElementById('btn-save-colors').addEventListener('click', () => {
  try {
    const saved = getSavedPayload() || { version: 1, furniture: {}, deleted: [], state: {}, doors: {}, storages: {}, curtains: {} };
    const m = refs.mats;
    saved.savedAt = new Date().toISOString();
    saved.colors = {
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
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    document.getElementById('saved-status').textContent = 'Colors Saved';
    document.getElementById('saved-status').classList.add('ok');
    showToast('Colors saved! Open 3D Walkthrough to see them synced.', 2800);
  } catch (err) {
    showToast('Could not save colors in this browser');
  }
});

// ---------- High-Res Exact-Format Template Downloads ----------
function getFormatSpec() {
  const v = document.getElementById('dl-format').value;
  if (v === '169_jpg') return { w: 1800, h: 1013, mime: 'image/jpeg', ext: 'jpg', q: 0.94 };
  if (v === '1080_png') return { w: 1920, h: 1080, mime: 'image/png', ext: 'png', q: 1.0 };
  return { w: 1600, h: 1069, mime: 'image/jpeg', ext: 'jpg', q: 0.94 };
}

function drawFooter(ctx, W, H, room, angleLabel) {
  const barH = Math.round(H * 0.085);
  ctx.fillStyle = 'rgba(13, 18, 26, 0.92)';
  ctx.fillRect(0, H - barH, W, barH);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(0, H - barH, W, 3);
  ctx.fillStyle = '#f8fafc';
  ctx.font = `700 ${Math.round(barH * 0.31)}px -apple-system, BlinkMacSystemFont, sans-serif`;
  ctx.fillText(`FLAT 2 · ${room.name.toUpperCase()}  (${room.dims})`, 28, H - barH + Math.round(barH * 0.44));
  ctx.fillStyle = '#cbd5e1';
  ctx.font = `500 ${Math.round(barH * 0.22)}px -apple-system, BlinkMacSystemFont, sans-serif`;
  ctx.fillText(`${angleLabel}  ·  Strict base layout locked to Flat 2 3D model`, 28, H - barH + Math.round(barH * 0.77));

  // Color swatch chips on the right side
  const chips = room.pickers.slice(0, 5);
  let rx = W - 28;
  chips.slice().reverse().forEach(p => {
    const mat = refs.mats[p.key];
    if (!mat) return;
    const h = hexOf(mat);
    const chipW = 36, chipH = 26;
    rx -= chipW;
    ctx.fillStyle = h;
    ctx.fillRect(rx, H - barH + Math.round((barH - chipH) / 2) - 6, chipW, chipH);
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(rx, H - barH + Math.round((barH - chipH) / 2) - 6, chipW, chipH);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 10px monospace';
    ctx.fillText(h.toUpperCase(), rx - 4, H - 10);
    rx -= 18;
  });
}

function renderOffscreen(w, h) {
  const prevW = canvas.clientWidth, prevH = canvas.clientHeight;
  const prevAspect = camera.aspect;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  const out = document.createElement('canvas');
  out.width = w; out.height = h;
  out.getContext('2d').drawImage(canvas, 0, 0, w, h);
  renderer.setSize(prevW, prevH, false);
  camera.aspect = prevAspect;
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  return out;
}

function triggerDownload(dataUrl, filename) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  a.click();
}

const busyOverlay = document.getElementById('busy-overlay');
document.getElementById('btn-dl-single').addEventListener('click', () => {
  const room = getRoom();
  const angle = room.angles[st.angleIdx];
  const spec = getFormatSpec();
  const addFooter = document.getElementById('chk-footer').checked;
  busyOverlay.classList.remove('hidden');
  setTimeout(() => {
    try {
      const snap = renderOffscreen(spec.w, spec.h);
      if (addFooter) drawFooter(snap.getContext('2d'), spec.w, spec.h, room, angle.label);
      const slug = `${room.key}_angle${st.angleIdx + 1}_${spec.w}x${spec.h}.${spec.ext}`;
      triggerDownload(snap.toDataURL(spec.mime, spec.q), `Flat2_${slug}`);
      showToast(`Downloaded Flat2_${slug}`, 2600);
    } finally {
      busyOverlay.classList.add('hidden');
    }
  }, 40);
});

document.getElementById('btn-dl-board').addEventListener('click', () => {
  const room = getRoom();
  const savedIdx = st.angleIdx;
  const savedPos = camera.position.clone();
  const savedTgt = controls.target.clone();
  busyOverlay.classList.remove('hidden');
  setTimeout(() => {
    try {
      const angles = room.angles.slice(0, 4);
      const W = 2400, H = 1480;
      const board = document.createElement('canvas');
      board.width = W; board.height = H;
      const ctx = board.getContext('2d');
      ctx.fillStyle = '#0f151e';
      ctx.fillRect(0, 0, W, H);

      // Header
      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 38px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText(`FLAT 2 — ${room.name.toUpperCase()} (${room.dims} · ${room.area})`, 48, 66);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 20px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText(`Exact base layout locked · ${room.locks.slice(0, 2).join(' · ')}`, 48, 100);

      // Render multi-angle grid
      const cols = angles.length === 1 ? 1 : 2;
      const rows = angles.length <= 2 ? 1 : 2;
      const pad = 32, topY = 128, botH = 112;
      const cellW = Math.floor((W - pad * (cols + 1)) / cols);
      const cellH = Math.floor((H - topY - botH - pad * (rows + 1)) / rows);

      angles.forEach((a, i) => {
        camera.position.set(...a.pos);
        const dir = new THREE.Vector3(...a.tgt).sub(camera.position).normalize();
        controls.target.copy(camera.position).add(dir.multiplyScalar(0.28));
        controls.update();
        const snap = renderOffscreen(cellW, cellH);
        const c = i % cols, r = Math.floor(i / cols);
        const x = pad + c * (cellW + pad);
        const y = topY + pad + r * (cellH + pad);
        ctx.drawImage(snap, x, y, cellW, cellH);
        ctx.fillStyle = 'rgba(11,15,22,0.78)';
        ctx.fillRect(x + 12, y + 12, Math.min(cellW - 24, 380), 34);
        ctx.fillStyle = '#fde68a';
        ctx.font = '600 17px -apple-system, sans-serif';
        ctx.fillText(`Angle ${i + 1} · ${a.label}`, x + 22, y + 35);
      });

      drawFooter(ctx, W, H, room, 'Multi-Angle Contractor Template Board');
      triggerDownload(board.toDataURL('image/jpeg', 0.93), `Flat2_${room.key}_Board_2400x1480.jpg`);
      showToast(`Downloaded Flat2_${room.key}_Board_2400x1480.jpg`, 2800);
    } finally {
      st.angleIdx = savedIdx;
      camera.position.copy(savedPos);
      controls.target.copy(savedTgt);
      controls.update();
      busyOverlay.classList.add('hidden');
    }
  }, 50);
});

// ---------- Tabs ----------
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const t = btn.dataset.tab;
    document.querySelectorAll('.tab-btn').forEach(x => x.classList.toggle('active', x === btn));
    document.getElementById('view-studio').classList.toggle('hidden', t !== 'studio');
    document.getElementById('view-gallery').classList.toggle('hidden', t !== 'gallery');
    document.getElementById('view-ideas').classList.toggle('hidden', t !== 'ideas');
    if (t === 'studio') resizeViewport();
  });
});

// ---------- Tab 2: Photorealistic AI Concept Gallery + Color Grade & Download ----------
const GRADES = {
  none: 'none',
  warm: 'sepia(0.18) saturate(1.12) brightness(1.02)',
  sage: 'hue-rotate(18deg) saturate(0.76) brightness(1.03)',
  crisp: 'contrast(1.06) brightness(1.09) saturate(0.96)',
  moody: 'contrast(1.18) brightness(0.92) saturate(1.14)'
};
let curGrade = 'none';
const rendersGrid = document.getElementById('renders-grid');

const EXTRA_CONCEPT_RENDERS = [
  {
    file: './renders/living_sofa_concept.jpg',
    title: 'Living Hall — Template & Ideas Concept',
    sub: '5.30 × 3.05 m · Fluted oak, magnetic track lights, 2 fans, AC over window'
  },
  {
    file: './renders/parents_arch_concept.jpg',
    title: "Parents' Master — Template & Ideas Concept",
    sub: '3.20 × 3.98 m · Arch stone headboard, taupe-brass wardrobe, 1 shared stool (window shown angled; exact opp. wall in 3D Live Studio)'
  }
];

[...EXTRA_CONCEPT_RENDERS, ...RENDERS_LIST].forEach(item => {
  const card = document.createElement('div');
  card.className = 'render-card glass';
  const imgSrc = item.file; // already '../renders/...'
  const safeName = item.title.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '');
  card.innerHTML = `
    <div class="rc-img-wrap"><img src="${imgSrc}" alt="${item.title}" loading="lazy" /></div>
    <div class="rc-body">
      <div><h3>${item.title}</h3><p>${item.sub}</p></div>
      <div class="rc-btns">
        <button class="rc-dl" data-fmt="jpg">JPG</button>
        <button class="rc-dl" data-fmt="png">PNG</button>
      </div>
    </div>`;
  const imgEl = card.querySelector('img');
  card.querySelectorAll('.rc-dl').forEach(b => {
    b.addEventListener('click', () => {
      const fmt = b.dataset.fmt;
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => {
        const cv = document.createElement('canvas');
        cv.width = im.naturalWidth;
        cv.height = im.naturalHeight;
        const cx = cv.getContext('2d');
        cx.filter = GRADES[curGrade] || 'none';
        cx.drawImage(im, 0, 0);
        triggerDownload(
          cv.toDataURL(fmt === 'png' ? 'image/png' : 'image/jpeg', 0.94),
          `Flat2_${safeName}_${curGrade}.${fmt}`
        );
        showToast(`Downloaded Flat2_${safeName}_${curGrade}.${fmt}`);
      };
      im.src = imgSrc;
    });
  });
  rendersGrid.appendChild(card);
});

document.querySelectorAll('.grade-bar .seg-btn').forEach(b => {
  b.addEventListener('click', () => {
    document.querySelectorAll('.grade-bar .seg-btn').forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    curGrade = b.dataset.grade;
    rendersGrid.querySelectorAll('img').forEach(im => { im.style.filter = GRADES[curGrade]; });
  });
});

// ---------- Tab 3: Design Ideas Map ----------
const ideasGrid = document.getElementById('ideas-grid');
IDEAS_MAP.forEach(idea => {
  const card = document.createElement('div');
  card.className = 'idea-card glass';
  card.innerHTML = `
    <div class="idea-head"><span class="idea-tag">${idea.tag}</span></div>
    <h3>${idea.title}</h3>
    <p>${idea.desc}</p>
    <div class="idea-swatches">${idea.swatches.map(c => `<i style="background:${c}"></i>`).join('')}<span>Exact palette swatches</span></div>
    <div class="idea-lock">&#128274; ${idea.lock}</div>
    <button class="secondary-btn">Apply Palette in 3D Live Studio &rarr;</button>`;
  card.querySelector('button').addEventListener('click', () => {
    document.getElementById('tab-studio').click();
    applyPalette(idea.paletteIdx);
    selectRoom(idea.room);
  });
  ideasGrid.appendChild(card);
});

// ---------- Resize & Render Loop ----------
function resizeViewport() {
  const r = stageWrap.getBoundingClientRect();
  const w = Math.max(320, Math.round(r.width));
  const h = Math.max(240, Math.round(r.height));
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resizeViewport);

function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}

// Initialize
applyTone();
applyMarvelRgb();
applyCurtainsInstant();
applyFloorPaper();
applySavedLayout(true);
resizeViewport();
selectRoom('living');

// Support query param ?room=marvel&angle=0&tab=gallery
const qp = new URLSearchParams(window.location.search);
if (qp.get('room') && TEMPLATE_ROOMS.some(r => r.key === qp.get('room'))) selectRoom(qp.get('room'));
if (qp.get('angle')) setAngle(Number(qp.get('angle')) || 0);
if (qp.get('tab') === 'gallery') document.getElementById('tab-gallery').click();
if (qp.get('tab') === 'ideas') document.getElementById('tab-ideas').click();

animate();
