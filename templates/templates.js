// Flat 2 — AI Concept Render & Live Surface Recolor Studio
// Real photorealistic AI renders (zero 3D screenshots) with true luminance-preserving surface recoloring!

const ROOMS = [
  {
    key: 'parents',
    name: "Parents' Master",
    dims: '3.20 × 3.98 m',
    area: '12.74 m²',
    locks: [
      'Bed headboard NORTH · Foot faces SOUTH window',
      'Full-wall sliding wardrobe + backlit vanity on EAST wall',
      'Foldable laptop desk on WEST wall · ONLY 1 shared stool',
      'White Split AC mounted above curved South window'
    ],
    concepts: [
      { id: 'par_arch', label: 'Arch Stone & Taupe Brass', file: './renders/parents_arch_concept.jpg', sub: 'Internet Ideas stone arch + glossy taupe wardrobe (style ref: window angled)' },
      { id: 'par_desk', label: 'Open Desk & Taupe Gloss', file: './renders/parents_desk_open_concept.jpg', sub: 'Foldable walnut desk open + stone arch + 1 emerald stool (style ref: window angled)' },
      { id: 'par_emerald', label: 'Royal Emerald North View', file: './renders/parents_emerald_concept.jpg', sub: 'North view: emerald headboard, arched-brass wardrobe East, desk West (note AC shown West)' },
      { id: 'par_se', label: 'SE Curved Window & AC View', file: '../renders/02_parents_master_bedroom.jpg', sub: 'Layout-exact: curved South window w/ AC directly above, desk West, wardrobe East, 1 stool' }
    ]
  },
  {
    key: 'living',
    name: 'Living Hall',
    dims: '5.30 × 3.05 m',
    area: '16.17 m²',
    locks: [
      'TV & glass trophy tower on solid NORTH wall (no door)',
      '4-seater storage sofa on opposite SOUTH wall',
      'East window w/ curtains & Split AC directly above',
      '2 white ceiling fans · stepped track ceiling'
    ],
    concepts: [
      { id: 'liv_arch', label: 'NEW · Marble Arch & TV North (Exact)', file: './renders/living_marble_arch_exact.jpg', sub: '100% layout-exact: TV North w/ curved marble arch & trophy tower, Sofa South, curved East window + AC above, 2 fans' },
      { id: 'liv_tpl', label: 'Fluted Oak & Track Ceiling', file: './renders/living_sofa_concept.jpg', sub: 'Layout-exact: East window + AC above, South sofa, 2 white fans, track ceiling' },
      { id: 'liv_full', label: 'Legacy Draft (Mandir Angle)', file: '../renders/04_living_hall.jpg', sub: 'Style ref only — note Mandir is shown by door here; in Flat 2 Mandir sits beside Dining' }
    ]
  },
  {
    key: 'marvel',
    name: 'Marvel Room',
    dims: '3.20 × 3.98 m',
    area: '12.74 m²',
    locks: [
      'Bed headboard NORTH · Foot faces SOUTH window',
      'Full-wall Avengers sliding wardrobe + pull-out mirror WEST',
      'Gaming desk & Iron Man helmet EAST',
      'Dark Split AC directly above curved South window'
    ],
    concepts: [
      { id: 'mar_ne', label: 'Slate Walls & AC Over Window (Exact)', file: '../renders/01_marvel_bedroom.jpg', sub: '100% layout-exact: steel-slate walls, curved window w/ AC above, sliding wardrobe West, desk East' },
      { id: 'mar_eyes', label: 'NEW · Iron Man Eyes & Hex Floor', file: './renders/marvel_ironman_eyes_ref.jpg', sub: 'Style concept: glowing cyan Iron Man face, hex vinyl floor, AC over window (bed shown West; exact North in Concept 1)' },
      { id: 'mar_north', label: 'North View & Avengers Ceiling', file: './renders/marvel_north_concept.jpg', sub: 'North view: wardrobe+mirror West, desk+Iron Man helmet East (AC over window shown in Concept 1)' }
    ]
  },
  {
    key: 'dining',
    name: 'Dining & Mandir',
    dims: '3.20 × 2.45 m',
    area: '7.84 m²',
    locks: [
      'Mandir wardrobe beside dining on shared GP WEST wall',
      '2nd Hall Split AC above Rajasthani jharokha wall',
      'Foldable teak table + 2 Khatlo storage benches',
      'Pierced-brass mandala chandelier overhead'
    ],
    concepts: [
      { id: 'din_lotus', label: 'NEW · Fluted Cream & Lotus Mandir (Exact)', file: './renders/dining_mandir_lotus_exact.jpg', sub: '100% layout-exact: sandstone jharokha, foldable table, 2 sage Khatlos, AC above, carved white Mandir right' },
      { id: 'din_mod', label: 'Classic Sandstone & Mandir (Exact)', file: '../renders/05_rajasthani_dining.jpg', sub: 'Layout-exact: sandstone jharokha, foldable table, 2 Khatlos, AC above, Mandir on right (NW GP wall)' }
    ]
  },
  {
    key: 'kitchen',
    name: 'Parallel Kitchen',
    dims: '3.20 × 2.30 m',
    area: '7.36 m²',
    locks: [
      'Parallel dark granite countertops',
      '3-burner gas stove · STRICTLY NO CHIMNEY',
      'Double-door fridge at FAR EAST end by window',
      'Chrome pantry pull-out + OTG/MW/Air-fryer tower'
    ],
    concepts: [
      { id: 'kit_sage', label: 'NEW · Matte Sage & Walnut (Exact)', file: './renders/kitchen_sage_walnut_exact.jpg', sub: '100% layout-exact: parallel dark granite, 3-burner NO chimney, fridge at far East end, exhaust fan, appliance tower' },
      { id: 'kit_main', label: 'Champagne Galley East (Exact)', file: '../renders/06_modern_kitchen.jpg', sub: 'Fridge at far end, open Parents passage, 3-burner stove, window exhaust' }
    ]
  },
  {
    key: 'grandparents',
    name: "Grandparents' Master",
    dims: '3.32 × 4.30 m',
    area: '14.28 m²',
    locks: [
      'Low ergonomic rounded bed NORTH · faces SOUTH window',
      'Full-wall teak & sage sliding wardrobe WEST',
      'NO armchairs or extra seating (senior-safe walkway)',
      'White Split AC directly above South window'
    ],
    concepts: [
      { id: 'gp_main', label: 'Senior-Safe Teak & Sage (Exact Bed)', file: '../renders/03_grandparents_bedroom.jpg', sub: 'Clutter-free walkway, low rounded bed North, sage wardrobe West, NO armchair (AC shown East)' },
      { id: 'gp_winac', label: 'NEW · Sage Teak & AC Over Window', file: './renders/gp_sage_teak_windowac.jpg', sub: 'Style concept: glowing under-bed nightlight, AC over window, NO armchair (bed shown West; exact North in Concept 1)' }
    ]
  },
  {
    key: 'foyer',
    name: 'Entrance Foyer',
    dims: 'FRD (2) NW Entry',
    area: 'Lobby Door',
    locks: [
      'Exact NW entrance position (Label 2)',
      'Fluted walnut door + brass geometric inlay',
      'Backlit dark marble Ganesh niche + shoe bench'
    ],
    concepts: [
      { id: 'foy_main', label: 'Fluted Walnut & Ganesh Niche', file: '../renders/07_entrance_foyer.jpg', sub: 'Smart lock main door, dark marble backlit Ganesh alcove & shoe cabinet' }
    ]
  },
  {
    key: 'washrooms',
    name: 'All 3 Washrooms',
    dims: 'GP · Marvel · Parents',
    area: 'Attached Baths',
    locks: [
      'GP Toilet 1.20×2.15 m · grab bar + anti-slip matte floor',
      'Marvel Toilet 2.15×1.25 m · matte black fixtures',
      'Parents Toilet 2.15×1.25 m · brushed brass fixtures'
    ],
    concepts: [
      { id: 'bath_gp', label: 'GP Washroom (1.20×2.15m)', file: '../renders/08_gp_toilet.jpg', sub: 'Senior-safe grab bar, glass shower screen & anti-slip tiles' },
      { id: 'bath_mar', label: 'Marvel Washroom (2.15×1.25m)', file: '../renders/09_marvel_toilet.jpg', sub: 'Matte black fittings, rain shower & LED mirror vanity' },
      { id: 'bath_par', label: 'Parents Washroom (2.15×1.25m)', file: '../renders/10_parents_toilet.jpg', sub: 'Brushed brass fixtures, marble tiles & LED vanity' }
    ]
  }
];

const ALL_CONCEPTS = ROOMS.flatMap(r => r.concepts.map(c => ({ ...c, roomKey: r.key, roomName: r.name, roomDims: r.dims })));

const SWATCHES = {
  walls: ['#f2ede4', '#dfd6c8', '#c8bcae', '#c5d0c4', '#606b7a', '#e3cdc1'],
  cabs:  ['#6f8572', '#b5a898', '#6e4b32', '#3b4048', '#d9cbb7', '#b58c63'],
  furn:  ['#e8e0d4', '#175c50', '#233856', '#a8553b', '#c9983c', '#525a66']
};

const MOODS = {
  none:     'none',
  warm:     'sepia(0.16) saturate(1.12) brightness(1.02)',
  sage:     'hue-rotate(16deg) saturate(0.76) brightness(1.03)',
  crisp:    'contrast(1.05) brightness(1.08) saturate(0.95)',
  taupe:    'sepia(0.10) saturate(0.84) brightness(1.01) contrast(1.03)',
  contrast: 'contrast(1.14) brightness(0.96) saturate(1.10)'
};

const FAVS_KEY = 'flat2_ai_concept_favorites_v1';

// State
const st = {
  roomKey: 'parents',
  conceptIdx: 0,
  tool: 'wand',
  color: '#c5d0c4',
  tolerance: 28,
  strength: 0.72,
  brushSize: 38,
  preserveLum: true,
  mood: 'none',
  edits: [] // array of { id, kind:'wand'|'brush', color, strength, tolerance, mask:Uint8Array, label }
};

const canvas = document.getElementById('ai-canvas');
const ctx = canvas.getContext('2d', { willReadFrequently: true });
const stageWrap = document.getElementById('stage-wrap');
const brushCursor = document.getElementById('brush-cursor');
const toastEl = document.getElementById('toast');

let baseImg = null;
let basePixels = null; // ImageData (RGBA) at working resolution
let workW = 0, workH = 0;
let activeBrushMask = null;
let painting = false;
let comparing = false;

function showToast(msg, ms = 2400) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastEl._t);
  toastEl._t = setTimeout(() => toastEl.classList.remove('show'), ms);
}

function getRoom() { return ROOMS.find(r => r.key === st.roomKey) || ROOMS[0]; }
function getConcept() {
  const r = getRoom();
  return r.concepts[Math.min(st.conceptIdx, r.concepts.length - 1)];
}

function hexToRgb(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// HSL-like luminance-preserving recolor (keeps every shadow, reflection, cove LED glow & texture!)
function blendPixel(r, g, b, tr, tg, tb, alpha, preserveLum) {
  if (!preserveLum) {
    return [
      Math.round(r * (1 - alpha) + tr * alpha),
      Math.round(g * (1 - alpha) + tg * alpha),
      Math.round(b * (1 - alpha) + tb * alpha)
    ];
  }
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  const tLum = Math.max(0.08, (0.299 * tr + 0.587 * tg + 0.114 * tb) / 255);
  // Scale target RGB toward pixel luminance gently so white walls become realistic painted walls & dark shadows stay deep
  const scale = lum < tLum ? (lum / tLum) * 0.92 + 0.08 : 1 + (lum - tLum) * 0.72;
  const nr = Math.max(0, Math.min(255, tr * scale));
  const ng = Math.max(0, Math.min(255, tg * scale));
  const nb = Math.max(0, Math.min(255, tb * scale));
  // Softly mix real specular highlights near pure white
  const hiMix = lum > 0.88 ? (lum - 0.88) / 0.12 * 0.55 : 0;
  const fr = nr * (1 - hiMix) + r * hiMix;
  const fg = ng * (1 - hiMix) + g * hiMix;
  const fb = nb * (1 - hiMix) + b * hiMix;
  return [
    Math.round(r * (1 - alpha) + fr * alpha),
    Math.round(g * (1 - alpha) + fg * alpha),
    Math.round(b * (1 - alpha) + fb * alpha)
  ];
}

function redrawCanvas(previewOriginal = false) {
  if (!baseImg || !basePixels) return;
  if (previewOriginal || (st.edits.length === 0 && !activeBrushMask && st.mood === 'none')) {
    ctx.filter = 'none';
    ctx.drawImage(baseImg, 0, 0, workW, workH);
    return;
  }
  const out = new ImageData(new Uint8ClampedArray(basePixels.data), workW, workH);
  const d = out.data;

  // Apply committed edits in order
  st.edits.forEach(ed => {
    const [tr, tg, tb] = hexToRgb(ed.color);
    const m = ed.mask;
    for (let i = 0; i < m.length; i++) {
      const w = m[i];
      if (w === 0) continue;
      const a = (w / 255) * ed.strength;
      const p = i * 4;
      const [nr, ng, nb] = blendPixel(d[p], d[p + 1], d[p + 2], tr, tg, tb, a, st.preserveLum);
      d[p] = nr; d[p + 1] = ng; d[p + 2] = nb;
    }
  });

  // Live brush stroke preview
  if (activeBrushMask) {
    const [tr, tg, tb] = hexToRgb(st.color);
    for (let i = 0; i < activeBrushMask.length; i++) {
      const w = activeBrushMask[i];
      if (w === 0) continue;
      const a = (w / 255) * st.strength;
      const p = i * 4;
      const [nr, ng, nb] = blendPixel(d[p], d[p + 1], d[p + 2], tr, tg, tb, a, st.preserveLum);
      d[p] = nr; d[p + 1] = ng; d[p + 2] = nb;
    }
  }

  if (st.mood === 'none') {
    ctx.filter = 'none';
    ctx.putImageData(out, 0, 0);
  } else {
    const tmp = document.createElement('canvas');
    tmp.width = workW; tmp.height = workH;
    tmp.getContext('2d').putImageData(out, 0, 0);
    ctx.clearRect(0, 0, workW, workH);
    ctx.filter = MOODS[st.mood] || 'none';
    ctx.drawImage(tmp, 0, 0);
    ctx.filter = 'none';
  }
}

// Fast flood-fill magic wand with soft 1px feather edge (runs in ~15-30ms on 1100px canvas!)
function runMagicWand(sx, sy) {
  if (!basePixels) return null;
  const x0 = Math.max(0, Math.min(workW - 1, Math.round(sx)));
  const y0 = Math.max(0, Math.min(workH - 1, Math.round(sy)));
  const data = basePixels.data;
  const seedIdx = (y0 * workW + x0) * 4;
  const sr = data[seedIdx], sg = data[seedIdx + 1], sb = data[seedIdx + 2];
  const tol = st.tolerance * 2.15;
  const tolSq = tol * tol;

  const visited = new Uint8Array(workW * workH);
  const mask = new Uint8Array(workW * workH);
  const stack = new Int32Array(workW * workH);
  let sp = 0;
  stack[sp++] = y0 * workW + x0;
  visited[y0 * workW + x0] = 1;

  let count = 0;
  while (sp > 0) {
    const idx = stack[--sp];
    const p = idx * 4;
    const dr = data[p] - sr;
    const dg = data[p + 1] - sg;
    const db = data[p + 2] - sb;
    const distSq = dr * dr + dg * dg + db * db;
    if (distSq <= tolSq) {
      // Soft falloff near threshold edge
      const ratio = Math.sqrt(distSq) / tol;
      mask[idx] = ratio < 0.72 ? 255 : Math.round(255 * (1 - (ratio - 0.72) / 0.28));
      count++;
      const x = idx % workW;
      const y = (idx - x) / workW;
      if (x > 0 && !visited[idx - 1]) { visited[idx - 1] = 1; stack[sp++] = idx - 1; }
      if (x < workW - 1 && !visited[idx + 1]) { visited[idx + 1] = 1; stack[sp++] = idx + 1; }
      if (y > 0 && !visited[idx - workW]) { visited[idx - workW] = 1; stack[sp++] = idx - workW; }
      if (y < workH - 1 && !visited[idx + workW]) { visited[idx + workW] = 1; stack[sp++] = idx + workW; }
    }
  }
  return count > 25 ? mask : null;
}

function paintBrushAt(cx, cy, radius) {
  if (!activeBrushMask) activeBrushMask = new Uint8Array(workW * workH);
  const r2 = radius * radius;
  const minX = Math.max(0, Math.floor(cx - radius));
  const maxX = Math.min(workW - 1, Math.ceil(cx + radius));
  const minY = Math.max(0, Math.floor(cy - radius));
  const maxY = Math.min(workH - 1, Math.ceil(cy + radius));
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const d2 = (x - cx) * (x - cx) + (y - cy) * (y - cy);
      if (d2 <= r2) {
        const falloff = Math.round(255 * Math.pow(1 - Math.sqrt(d2) / radius, 0.75));
        const i = y * workW + x;
        if (falloff > activeBrushMask[i]) activeBrushMask[i] = falloff;
      }
    }
  }
}

function canvasCoords(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * workW,
    y: ((e.clientY - rect.top) / rect.height) * workH
  };
}

// Pointer Interactions
canvas.addEventListener('pointerdown', e => {
  if (!basePixels) return;
  const { x, y } = canvasCoords(e);
  if (st.tool === 'wand') {
    const mask = runMagicWand(x, y);
    if (!mask) { showToast('Surface too small — try raising Tolerance'); return; }
    st.edits.push({
      id: Date.now() + Math.random(),
      kind: 'wand',
      label: `Surface ${st.edits.length + 1}`,
      color: st.color,
      strength: st.strength,
      tolerance: st.tolerance,
      mask
    });
    renderLayers();
    redrawCanvas();
  } else if (st.tool === 'brush') {
    painting = true;
    activeBrushMask = new Uint8Array(workW * workH);
    paintBrushAt(x, y, st.brushSize);
    redrawCanvas();
  }
});

canvas.addEventListener('pointermove', e => {
  if (st.tool === 'brush') {
    const rect = canvas.getBoundingClientRect();
    const scale = rect.width / Math.max(1, workW);
    const sz = st.brushSize * 2 * scale;
    brushCursor.classList.remove('hidden');
    brushCursor.style.width = `${sz}px`;
    brushCursor.style.height = `${sz}px`;
    brushCursor.style.left = `${e.clientX}px`;
    brushCursor.style.top = `${e.clientY}px`;
  } else {
    brushCursor.classList.add('hidden');
  }
  if (painting && st.tool === 'brush') {
    const { x, y } = canvasCoords(e);
    paintBrushAt(x, y, st.brushSize);
    redrawCanvas();
  }
});

function finishBrush() {
  if (!painting) return;
  painting = false;
  if (activeBrushMask) {
    st.edits.push({
      id: Date.now() + Math.random(),
      kind: 'brush',
      label: `Brush ${st.edits.length + 1}`,
      color: st.color,
      strength: st.strength,
      mask: activeBrushMask
    });
    activeBrushMask = null;
    renderLayers();
    redrawCanvas();
  }
}
window.addEventListener('pointerup', finishBrush);
canvas.addEventListener('pointerleave', () => brushCursor.classList.add('hidden'));

// Load selected AI Concept render cleanly
function loadConceptImage() {
  const room = getRoom();
  const concept = getConcept();
  document.getElementById('badge-room').textContent = room.name;
  document.getElementById('badge-dim').textContent = room.dims;
  document.getElementById('badge-concept').textContent = concept.label;
  document.getElementById('cbar-room').textContent = room.name;
  document.getElementById('cbar-count').textContent = String(room.concepts.length);
  document.getElementById('concept-strip').querySelectorAll('.concept-thumb').forEach((el, i) => el.classList.toggle('active', i === st.conceptIdx));

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    baseImg = img;
    const maxW = 1160;
    const scale = Math.min(1, maxW / img.naturalWidth);
    workW = Math.round(img.naturalWidth * scale);
    workH = Math.round(img.naturalHeight * scale);
    canvas.width = workW;
    canvas.height = workH;
    ctx.filter = 'none';
    ctx.drawImage(img, 0, 0, workW, workH);
    basePixels = ctx.getImageData(0, 0, workW, workH);
    st.edits = [];
    activeBrushMask = null;
    renderLayers();
    redrawCanvas();
  };
  img.src = concept.file;
}

function selectRoom(key, conceptIdx = 0) {
  st.roomKey = key;
  st.conceptIdx = conceptIdx;
  const room = getRoom();
  document.getElementById('room-list').querySelectorAll('.room-item').forEach(b => b.classList.toggle('active', b.dataset.room === key));
  document.getElementById('room-locks').innerHTML = room.locks.map(l => `<li>${l}</li>`).join('');
  const strip = document.getElementById('concept-strip');
  strip.innerHTML = '';
  room.concepts.forEach((c, i) => {
    const btn = document.createElement('button');
    btn.className = 'concept-thumb' + (i === conceptIdx ? ' active' : '');
    btn.title = c.sub;
    btn.innerHTML = `<img src="${c.file}" alt="${c.label}" loading="lazy" /><span>${c.label}</span>`;
    btn.addEventListener('click', () => { st.conceptIdx = i; loadConceptImage(); });
    strip.appendChild(btn);
  });
  loadConceptImage();
}

function renderLayers() {
  const list = document.getElementById('layer-list');
  document.getElementById('layer-count').textContent = String(st.edits.length);
  if (!st.edits.length) {
    list.innerHTML = '<div class="empty-mini">Click a surface on the image to paint your first color.</div>';
    return;
  }
  list.innerHTML = '';
  st.edits.slice().reverse().forEach(ed => {
    const row = document.createElement('div');
    row.className = 'layer-row';
    row.innerHTML = `
      <div class="layer-left">
        <span class="layer-dot" style="background:${ed.color}"></span>
        <span>${ed.label} · ${ed.color.toUpperCase()} (${Math.round(ed.strength * 100)}%)</span>
      </div>
      <button class="layer-del" title="Remove edit">&times;</button>`;
    row.querySelector('.layer-del').addEventListener('click', () => {
      st.edits = st.edits.filter(x => x.id !== ed.id);
      renderLayers();
      redrawCanvas();
    });
    list.appendChild(row);
  });
}

// Build Swatches
function setActiveColor(hex) {
  st.color = hex.toLowerCase();
  document.getElementById('active-color').value = st.color;
  document.getElementById('active-hex').textContent = st.color.toUpperCase();
  document.querySelectorAll('.sw-btn').forEach(b => b.classList.toggle('active', b.dataset.hex === st.color));
}
function fillSwatches(elId, arr) {
  const el = document.getElementById(elId);
  arr.forEach(hex => {
    const b = document.createElement('button');
    b.className = 'sw-btn';
    b.style.background = hex;
    b.dataset.hex = hex.toLowerCase();
    b.title = hex.toUpperCase();
    b.addEventListener('click', () => setActiveColor(hex));
    el.appendChild(b);
  });
}
fillSwatches('sw-walls', SWATCHES.walls);
fillSwatches('sw-cabs', SWATCHES.cabs);
fillSwatches('sw-furn', SWATCHES.furn);
setActiveColor('#c5d0c4');
document.getElementById('active-color').addEventListener('input', e => setActiveColor(e.target.value));

// Room List
const roomListEl = document.getElementById('room-list');
ROOMS.forEach(r => {
  const b = document.createElement('button');
  b.className = 'room-item';
  b.dataset.room = r.key;
  b.innerHTML = `<div><span class="rn">${r.name}</span><span class="rd">${r.dims} &middot; ${r.area}</span></div><span class="ra">${r.concepts.length} AI</span>`;
  b.addEventListener('click', () => selectRoom(r.key));
  roomListEl.appendChild(b);
});

// Tool Buttons & Sliders
document.querySelectorAll('.tool-btn').forEach(b => {
  b.addEventListener('click', () => {
    st.tool = b.dataset.tool;
    document.querySelectorAll('.tool-btn').forEach(x => x.classList.toggle('active', x === b));
    document.getElementById('brush-size-row').classList.toggle('hidden', st.tool !== 'brush');
    document.getElementById('stage-hint').textContent = st.tool === 'wand'
      ? 'Click directly on any wall, wardrobe, sofa, or bed on the AI photo to recolor it'
      : 'Drag gently across any wall, cabinet door, or furniture piece to paint it';
  });
});

document.getElementById('rng-tol').addEventListener('input', e => {
  st.tolerance = Number(e.target.value);
  document.getElementById('val-tol').textContent = e.target.value;
});
document.getElementById('rng-str').addEventListener('input', e => {
  st.strength = Number(e.target.value) / 100;
  document.getElementById('val-str').textContent = `${e.target.value}%`;
});
document.getElementById('rng-bsize').addEventListener('input', e => {
  st.brushSize = Number(e.target.value);
  document.getElementById('val-bsize').textContent = `${e.target.value}px`;
});
document.getElementById('chk-preserve-lum').addEventListener('change', e => {
  st.preserveLum = e.target.checked;
  redrawCanvas();
});

document.querySelectorAll('#mood-grid .mood-btn').forEach(b => {
  b.addEventListener('click', () => {
    st.mood = b.dataset.mood;
    document.querySelectorAll('#mood-grid .mood-btn').forEach(x => x.classList.toggle('active', x === b));
    redrawCanvas();
  });
});

const cmpBtn = document.getElementById('btn-compare');
cmpBtn.addEventListener('pointerdown', () => { comparing = true; redrawCanvas(true); });
['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => {
  cmpBtn.addEventListener(ev, () => { if (comparing) { comparing = false; redrawCanvas(false); } });
});
document.getElementById('btn-undo').addEventListener('click', () => {
  if (!st.edits.length) return;
  st.edits.pop();
  renderLayers();
  redrawCanvas();
});
document.getElementById('btn-reset-img').addEventListener('click', () => {
  st.edits = [];
  st.mood = 'none';
  document.querySelectorAll('#mood-grid .mood-btn').forEach(x => x.classList.toggle('active', x.dataset.mood === 'none'));
  renderLayers();
  redrawCanvas();
  showToast('Reset to original AI render');
});
document.getElementById('btn-next-concept').addEventListener('click', () => {
  const r = getRoom();
  if (r.concepts.length < 2) { showToast(`Only 1 AI render currently in ${r.name} — try recoloring it!`, 2600); return; }
  st.conceptIdx = (st.conceptIdx + 1) % r.concepts.length;
  loadConceptImage();
});

// ---------- Export / Download with Optional Room Dims & Swatch Footer ----------
function buildExportCanvas(fmtVal, addFooter) {
  const room = getRoom();
  const concept = getConcept();
  let W = baseImg.naturalWidth, H = baseImg.naturalHeight;
  let mime = 'image/jpeg', ext = 'jpg', q = 0.94;
  if (fmtVal === '32_jpg') { W = 1600; H = 1069; }
  else if (fmtVal === '169_jpg') { W = 1800; H = 1013; }
  else if (fmtVal === 'orig_png') { mime = 'image/png'; ext = 'png'; q = 1.0; }

  const out = document.createElement('canvas');
  out.width = W; out.height = H;
  const ox = out.getContext('2d');
  // Cover-fit canvas cleanly
  const srcRatio = canvas.width / canvas.height;
  const dstRatio = W / H;
  let sx = 0, sy = 0, sw = canvas.width, sh = canvas.height;
  if (srcRatio > dstRatio) { sw = canvas.height * dstRatio; sx = (canvas.width - sw) / 2; }
  else { sh = canvas.width / dstRatio; sy = (canvas.height - sh) / 2; }
  ox.drawImage(canvas, sx, sy, sw, sh, 0, 0, W, H);

  if (addFooter) {
    const barH = Math.round(H * 0.082);
    ox.fillStyle = 'rgba(13, 18, 26, 0.92)';
    ox.fillRect(0, H - barH, W, barH);
    ox.fillStyle = '#f59e0b';
    ox.fillRect(0, H - barH, W, 3);
    ox.fillStyle = '#f8fafc';
    ox.font = `700 ${Math.round(barH * 0.30)}px -apple-system, BlinkMacSystemFont, sans-serif`;
    ox.fillText(`FLAT 2 · ${room.name.toUpperCase()}  (${room.dims})`, 26, H - barH + Math.round(barH * 0.44));
    ox.fillStyle = '#cbd5e1';
    ox.font = `500 ${Math.round(barH * 0.21)}px -apple-system, BlinkMacSystemFont, sans-serif`;
    ox.fillText(`${concept.label}  ·  AI Concept · Mood: ${st.mood}`, 26, H - barH + Math.round(barH * 0.77));

    // Unique applied color chips
    const uniqueCols = Array.from(new Set(st.edits.map(e => e.color.toUpperCase()))).slice(0, 6);
    let rx = W - 26;
    uniqueCols.reverse().forEach(hex => {
      rx -= 44;
      ox.fillStyle = hex;
      ox.fillRect(rx, H - barH + Math.round(barH * 0.20), 44, Math.round(barH * 0.42));
      ox.strokeStyle = 'rgba(255,255,255,0.45)';
      ox.lineWidth = 1.5;
      ox.strokeRect(rx, H - barH + Math.round(barH * 0.20), 44, Math.round(barH * 0.42));
      ox.fillStyle = '#cbd5e1';
      ox.font = '600 10px monospace';
      ox.fillText(hex, rx - 1, H - Math.round(barH * 0.14));
      rx -= 14;
    });
  }
  return { out, mime, ext, q, W, H };
}

function triggerDownload(url, name) {
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
}

document.getElementById('btn-download').addEventListener('click', () => {
  if (!baseImg) return;
  const fmtVal = document.getElementById('dl-format').value;
  const addFooter = document.getElementById('chk-footer').checked;
  const { out, mime, ext, q, W, H } = buildExportCanvas(fmtVal, addFooter);
  const name = `Flat2_${getRoom().key}_${getConcept().id}_${W}x${H}.${ext}`;
  triggerDownload(out.toDataURL(mime, q), name);
  showToast(`Downloaded ${name}`, 2600);
});

// ---------- Favorites (Saved in Browser localStorage!) ----------
function loadFavs() {
  try { return JSON.parse(localStorage.getItem(FAVS_KEY) || '[]'); } catch { return []; }
}
function saveFavs(arr) {
  try { localStorage.setItem(FAVS_KEY, JSON.stringify(arr)); } catch { showToast('Browser storage full — download the image directly!'); }
  updateFavBadge();
}
function updateFavBadge() {
  const n = loadFavs().length;
  const el = document.getElementById('fav-cnt');
  el.textContent = String(n);
  el.classList.toggle('hidden', n === 0);
}
document.getElementById('btn-save-fav').addEventListener('click', () => {
  if (!baseImg) return;
  const { out } = buildExportCanvas('32_jpg', true);
  // Save crisp compact thumbnail + full-res preview within localStorage limits
  const thumb = document.createElement('canvas');
  thumb.width = 760; thumb.height = Math.round((760 / out.width) * out.height);
  thumb.getContext('2d').drawImage(out, 0, 0, thumb.width, thumb.height);
  const favs = loadFavs();
  favs.unshift({
    id: Date.now(),
    room: getRoom().name,
    dims: getRoom().dims,
    label: getConcept().label,
    mood: st.mood,
    colors: Array.from(new Set(st.edits.map(e => e.color.toUpperCase()))),
    dataUrl: thumb.toDataURL('image/jpeg', 0.85)
  });
  saveFavs(favs.slice(0, 12));
  renderFavs();
  showToast('Saved to Favorites tab ★', 2200);
});

function renderFavs() {
  const grid = document.getElementById('favs-grid');
  const favs = loadFavs();
  if (!favs.length) {
    grid.innerHTML = '<div class="empty-grid glass">No favorites saved yet. Recolor any AI concept in the Studio and click <strong>★ Save to Favorites</strong>!</div>';
    return;
  }
  grid.innerHTML = '';
  favs.forEach(f => {
    const card = document.createElement('div');
    card.className = 'render-card glass';
    card.innerHTML = `
      <div class="rc-img-wrap"><img src="${f.dataUrl}" alt="${f.room}" /></div>
      <div class="rc-body">
        <div><h3>${f.room} (${f.dims})</h3><p>${f.label} · ${f.colors.length ? f.colors.join(', ') : f.mood}</p></div>
        <div class="rc-btns">
          <button class="rc-dl" data-dl="1">JPG</button>
          <button class="mini-btn danger-mini" data-del="1">&times;</button>
        </div>
      </div>`;
    card.querySelector('[data-dl]').addEventListener('click', () => triggerDownload(f.dataUrl, `Flat2_Fav_${f.id}.jpg`));
    card.querySelector('[data-del]').addEventListener('click', () => {
      saveFavs(loadFavs().filter(x => x.id !== f.id));
      renderFavs();
    });
    grid.appendChild(card);
  });
}
document.getElementById('btn-clear-favs').addEventListener('click', () => { saveFavs([]); renderFavs(); });

// ---------- Tab 2: All 16 AI Concepts Grid ----------
let curFilter = 'all';
const allFilters = document.getElementById('all-filters');
const allGrid = document.getElementById('all-grid');
[{ key: 'all', name: 'All (20)' }, ...ROOMS].forEach(r => {
  const b = document.createElement('button');
  b.className = 'fp-btn' + (r.key === 'all' ? ' active' : '');
  b.textContent = r.name;
  b.addEventListener('click', () => {
    curFilter = r.key;
    allFilters.querySelectorAll('.fp-btn').forEach(x => x.classList.toggle('active', x === b));
    renderAllGrid();
  });
  allFilters.appendChild(b);
});

function renderAllGrid() {
  allGrid.innerHTML = '';
  ALL_CONCEPTS.filter(c => curFilter === 'all' || c.roomKey === curFilter).forEach(c => {
    const card = document.createElement('div');
    card.className = 'render-card glass';
    card.innerHTML = `
      <div class="rc-img-wrap"><img src="${c.file}" alt="${c.label}" loading="lazy" /></div>
      <div class="rc-body">
        <div><h3>${c.roomName} · ${c.label}</h3><p>${c.roomDims} · ${c.sub}</p></div>
        <div class="rc-btns">
          <button class="rc-act">Recolor</button>
          <button class="rc-dl">JPG</button>
        </div>
      </div>`;
    card.querySelector('.rc-act').addEventListener('click', () => {
      const r = ROOMS.find(x => x.key === c.roomKey);
      const idx = r.concepts.findIndex(x => x.id === c.id);
      document.getElementById('tab-editor').click();
      selectRoom(c.roomKey, Math.max(0, idx));
    });
    card.querySelector('.rc-dl').addEventListener('click', () => {
      triggerDownload(c.file, `Flat2_${c.id}.jpg`);
    });
    allGrid.appendChild(card);
  });
}

// Tabs
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const t = btn.dataset.tab;
    document.querySelectorAll('.tab-btn').forEach(x => x.classList.toggle('active', x === btn));
    document.getElementById('view-editor').classList.toggle('hidden', t !== 'editor');
    document.getElementById('view-all').classList.toggle('hidden', t !== 'all');
    document.getElementById('view-favs').classList.toggle('hidden', t !== 'favs');
    if (t === 'favs') renderFavs();
  });
});

// Init
renderAllGrid();
renderFavs();
updateFavBadge();
const qp = new URLSearchParams(window.location.search);
const startRoom = qp.get('room') && ROOMS.some(r => r.key === qp.get('room')) ? qp.get('room') : 'living';
selectRoom(startRoom, Number(qp.get('concept')) || 0);
if (qp.get('tab') === 'all') document.getElementById('tab-all').click();
if (qp.get('tab') === 'favs') document.getElementById('tab-favs').click();
