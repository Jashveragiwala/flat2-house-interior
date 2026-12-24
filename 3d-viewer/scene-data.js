import * as THREE from './vendor/three.module.js';

export const WALL_H = 2.95; // RCC slab height
export const FC_DROP = 2.75; // False ceiling soffit height
export const WALL_T = 0.15; // 6-inch masonry/RCC walls

// Camera presets & exact contractor specifications
export const ROOM_VIEWS = {
  dollhouse: {
    pos: [0.9, 17.8, 15.2],
    target: [0.8, 0.8, 4.1],
    inside: false,
    title: 'Dollhouse Overview (Flat 2)',
    dims: 'R.C.A 87.40 m² · C.A 83.71 m² (901 sq.ft)',
    specs: [
      'FRD (2) entrance corrected to NW lobby side — NO door on North Living wall!',
      'TV & Showcase on North wall · 4-Seater Sofa on opposite South wall',
      'Mandir moved beside Dining Hall on shared Grandparents wall',
      'Click any wardrobe door in 3D to open & inspect inside structure',
      'Full-wall sliding windows across all 3 bedrooms · WASD walk mode enabled'
    ]
  },
  plan: {
    pos: [0.8, 20.5, 4.2],
    target: [0.8, 0.0, 4.1],
    inside: false,
    title: 'Top Architectural Plan',
    dims: 'Exact Flat 2 footprint · Full-wall bedroom windows',
    specs: [
      'Bottom Left: Marvel Room (3.20 × 3.98 m) — Wardrobe West, Desk East',
      'Bottom Right: Parents Master (3.20 × 3.98 m) — Wardrobe East, Desk West',
      'West Wing: Grandparents Master (3.32 × 4.30 m) — Wardrobe West',
      'Living 5.30 × 3.05 m · Dining 3.20 × 2.45 m · Kitchen 3.20 × 2.30 m'
    ]
  },
  foyer: {
    pos: [1.35, 1.52, -1.05],
    target: [0.05, 1.32, -1.15],
    inside: true,
    title: 'Entrance Door (FRD 2) & Foyer',
    dims: 'NW Lobby Entry · Label (2) Position',
    specs: [
      'Exact Flat 2 entrance on West-North wall (NOT on the North party wall with Flat 1!)',
      'Fluted walnut main door + brass geometric inlay + digital smart lock + safety grill',
      'Backlit dark marble Ganesh idol niche + nameplate + shoe bench beside entry',
      'Step East into Living Hall or South-West into Grandparents wing'
    ]
  },
  living: {
    pos: [4.65, 1.52, -0.15],
    target: [1.65, 1.25, -0.45],
    inside: true,
    title: 'Living Hall & Reversible Swing',
    dims: '5.30 × 3.05 m (17.4 × 10.0 ft) · 16.17 m²',
    specs: [
      'TV & glass trophy showcase on NORTH solid wall · 4-Seater Sofa on opposite SOUTH wall',
      '2nd Hall AC moved near DINING area above the jharokha arch (1st AC near East window)',
      'Toggle "2-Seater Swing" button to Show/Hide the jhula anytime',
      'Click TV console drawers, sofa drawers, or shoe cabinet to open storage!'
    ]
  },
  dining: {
    pos: [2.65, 1.52, 2.15],
    target: [0.35, 1.25, 1.85],
    inside: true,
    title: 'Rajasthani Dining, AC & Mandir',
    dims: '3.20 × 2.45 m (10.5 × 8.0 ft) · 7.84 m²',
    specs: [
      '2nd Hall Split AC mounted cleanly above the Rajasthani jharokha wall!',
      'Wardrobe-style Mandir on shared Grandparents wall (click jaali doors to open!)',
      'Foldable teak dining table + 2 khatlo benches (click under-seat drawers to open!)',
      'Pierced-brass mandala chandelier pendant light'
    ]
  },
  kitchen: {
    pos: [3.85, 1.52, 2.65],
    target: [6.05, 1.25, 2.65],
    inside: true,
    title: 'High-Storage Parallel Kitchen',
    dims: '3.20 × 2.30 m (10.5 × 7.5 ft) · 7.36 m²',
    specs: [
      'Click ANY drawer, overhead cabinet, fridge door, or standing pantry to open!',
      '3-burner black glass gas stove · STRICTLY NO CHIMNEY (window exhaust fan)',
      'Fridge bay + Oven (OTG) / Microwave / Air Fryer tower + full-height lofts',
      'Existing parallel dark granite counters & glossy marble tiles retained'
    ]
  },
  marvel: {
    pos: [2.62, 1.54, 5.95],
    target: [1.05, 1.25, 8.75],
    inside: true,
    title: 'Your Room — Marvel / Avengers',
    dims: '3.20 × 3.98 m (10.5 × 13.1 ft) · 12.74 m²',
    specs: [
      'Sculpted 3D Iron Man face above bed w/ 2 glowing LED eyes (color changes w/ RGB theme!)',
      'Matte slate hexagonal peel-and-stick vinyl floor paper (toggleable vs plain tiles)',
      'Steel slate walls + dark split AC directly ABOVE the curved-corner South window',
      'Click curtains, left/right sliding wardrobe doors, or Iron Man eyes directly in 3D!'
    ]
  },
  parents: {
    pos: [3.85, 1.54, 5.95],
    target: [5.35, 1.25, 8.75],
    inside: true,
    title: "Parents' Master Bedroom (Royal)",
    dims: '3.20 × 3.98 m (10.5 × 13.1 ft) · 12.74 m²',
    specs: [
      'White split AC mounted directly ABOVE the full-wall South window for easy ducting',
      'Click sheer curtains to open/close · Full-wall ivory & gold sliding wardrobe East',
      'Foldable laptop desk West + ONLY 1 shared emerald velvet stool for desk & vanity',
      'Hidden clothes drying: interior pelmet rod + exterior 0.75 m chajja rack'
    ]
  },
  grandparents: {
    pos: [-1.95, 1.54, -0.05],
    target: [-3.55, 1.22, 3.05],
    inside: true,
    title: "Grandparents' Master (Spacious & Safe)",
    dims: '3.32 × 4.30 m (10.9 × 14.1 ft) · 14.28 m²',
    specs: [
      'White split AC mounted directly ABOVE the full-wall South window for easy ducting',
      'Click curtains to open/close · Full-wall teak & sage sliding wardrobe West',
      'Low ergonomic rounded bed + nightlight + anti-slip strips · NO armchairs',
      'Hidden clothes drying: interior pelmet rod + exterior 0.75 m chajja rack'
    ]
  },
  gptoilet: {
    pos: [-0.66, 1.48, 0.58],
    target: [-0.66, 1.12, 1.98],
    inside: true,
    title: 'Grandparents Attached Toilet',
    dims: '1.20 × 2.15 m (3.9 × 7.1 ft) · 2.58 m²',
    specs: [
      'Wall-hung WC + granite counter basin + mirror cabinet + safety grab bar',
      'Walk-in shower area with glass partition, rain shower & mixer',
      'Anti-slip matte floor tile zone + frosted slit window & exhaust fan'
    ]
  },
  marveltoilet: {
    pos: [2.02, 1.46, 4.78],
    target: [0.68, 1.02, 4.18],
    inside: true,
    title: 'Marvel Room Attached Toilet',
    dims: '2.15 × 1.25 m (7.1 × 4.1 ft) · 2.69 m²',
    specs: [
      'Wall-hung WC, floating granite basin vanity & backlit mirror cabinet',
      'Glass shower screen separating dry WC & wet shower area',
      'Taupe marble-look wall tiles + frosted ventilator window & exhaust fan'
    ]
  },
  parentstoilet: {
    pos: [4.75, 1.48, 4.58],
    target: [6.08, 1.12, 4.58],
    inside: true,
    title: "Parents' Master Attached Toilet",
    dims: '2.15 × 1.25 m (7.1 × 4.1 ft) · 2.69 m²',
    specs: [
      'Wall-hung WC, granite vanity counter with storage & LED mirror',
      'Glass shower enclosure + brushed brass fixtures & rain shower',
      'Taupe marble-look wall tiles + frosted slit window & exhaust fan'
    ]
  }
};

// Continuous sequential Walk Tour waypoints across ALL rooms & toilets in line!
export const WALK_TOUR = [
  { pos: [0.55, 1.52, -1.18], tgt: [3.8, 1.32, -1.18], label: 'Entering FRD (2) Foyer' },
  { pos: [2.95, 1.52, -0.35], tgt: [3.95, 1.32, -1.60], label: 'Living Hall — TV (North) & Sofa (South)' },
  { pos: [4.65, 1.52, -0.25], tgt: [3.85, 1.10, 1.25], label: 'Living Hall — Looking at 4-Seater Sofa & Swing' },
  { pos: [1.55, 1.52, 0.35], tgt: [0.20, 1.30, 0.85], label: 'Shared Wall Mandir beside Dining' },
  { pos: [2.45, 1.52, 2.35], tgt: [0.55, 1.15, 2.55], label: 'Rajasthani Foldable Dining & Khatlo' },
  { pos: [3.75, 1.52, 2.65], tgt: [6.15, 1.22, 2.65], label: 'Parallel Kitchen (No Chimney, 3-Burner Stove)' },
  { pos: [2.65, 1.52, 4.55], tgt: [0.85, 1.18, 4.55], label: 'Left Passage → Marvel Toilet' },
  { pos: [1.65, 1.52, 4.55], tgt: [0.45, 1.15, 4.55], label: 'Inside Marvel Attached Toilet (2.15 × 1.25 m)' },
  { pos: [2.68, 1.52, 5.95], tgt: [1.20, 1.22, 7.65], label: 'Inside Marvel Room (Wardrobe West, Desk East)' },
  { pos: [1.62, 1.52, 8.75], tgt: [0.55, 1.30, 7.95], label: 'Marvel Room — Full-Wall Window & Wardrobe' },
  { pos: [3.78, 1.52, 4.55], tgt: [5.65, 1.18, 4.55], label: 'Right Passage → Parents Toilet' },
  { pos: [4.75, 1.52, 4.55], tgt: [6.05, 1.15, 4.55], label: 'Inside Parents Attached Toilet (2.15 × 1.25 m)' },
  { pos: [3.82, 1.52, 5.95], tgt: [5.35, 1.22, 7.65], label: "Inside Parents' Master (Wardrobe East, Desk West)" },
  { pos: [4.95, 1.52, 8.75], tgt: [6.05, 1.30, 7.95], label: "Parents' Room — Full-Wall Window & Vanity" },
  { pos: [-0.65, 1.52, -0.25], tgt: [-0.65, 1.18, 1.55], label: 'GP Passage → Grandparents Toilet' },
  { pos: [-0.65, 1.52, 0.58], tgt: [-0.65, 1.12, 1.98], label: 'Inside Grandparents Toilet (1.20 × 2.15 m)' },
  { pos: [-2.15, 1.52, 0.15], tgt: [-3.45, 1.22, 1.65], label: "Inside Grandparents' Room (Wardrobe West)" },
  { pos: [-2.55, 1.52, 2.85], tgt: [-4.25, 1.25, 1.75], label: "Grandparents' Room — Full-Wall Window & Wardrobe" }
];

export const RENDERS_LIST = [
  { file: '../renders/01_marvel_bedroom.jpg', title: 'Marvel / Avengers Bedroom', sub: '3.20 × 3.98 m · Slate walls, AC over window, sliding wardrobe' },
  { file: '../renders/02_parents_master_bedroom.jpg', title: "Parents' Royal Master Bedroom", sub: '3.20 × 3.98 m · AC over window, 1 shared stool, gold wardrobe' },
  { file: '../renders/03_grandparents_bedroom.jpg', title: "Grandparents' Elegant Bedroom", sub: '3.32 × 4.30 m · AC over window, clutter-free, sage wardrobe' },
  { file: '../renders/04_living_hall.jpg', title: 'Living Hall, Temple & Reversible Swing', sub: '5.30 × 3.05 m · TV North, Sofa South, jaali Mandir, Jhula' },
  { file: '../renders/05_rajasthani_dining.jpg', title: 'Rajasthani Foldable Dining & Mandir', sub: '3.20 × 2.45 m · AC above jharokha, Khatlo benches, chandelier' },
  { file: '../renders/06_modern_kitchen.jpg', title: 'High-Storage Parallel Kitchen', sub: '3.20 × 2.30 m · Fridge at far end, no chimney, open Parents pass' },
  { file: '../renders/07_entrance_foyer.jpg', title: 'Main Entrance Door & Foyer', sub: 'FRD (2) fluted walnut door, brass inlay, Ganesh marble niche' },
  { file: '../renders/08_gp_toilet.jpg', title: 'Grandparents Attached Washroom', sub: '1.20 × 2.15 m · Grab bar, glass shower screen, anti-slip floor' },
  { file: '../renders/09_marvel_toilet.jpg', title: 'Marvel Attached Washroom', sub: '2.15 × 1.25 m · Matte black fixtures, rain shower, LED vanity' },
  { file: '../renders/10_parents_toilet.jpg', title: 'Parents Master Washroom', sub: '2.15 × 1.25 m · Brushed brass fittings, marble tile, LED vanity' }
];

export const ROOM_LABELS = [
  { text: 'LIVING HALL', dim: '5.30 × 3.05 m', pos: [2.65, 2.3, -0.2], cls: '' },
  { text: 'DINING', dim: '3.20 × 2.45 m', pos: [1.60, 2.1, 2.55], cls: '' },
  { text: 'MANDIR', dim: 'Shared GP Wall', pos: [0.35, 2.55, 0.92], cls: 'gp' },
  { text: 'KITCHEN', dim: '3.20 × 2.30 m', pos: [4.95, 2.1, 2.65], cls: '' },
  { text: 'MARVEL ROOM', dim: '3.20 × 3.98 m', pos: [1.60, 2.1, 7.35], cls: 'marvel' },
  { text: 'PARENTS MASTER', dim: '3.20 × 3.98 m', pos: [4.95, 2.1, 7.35], cls: 'parents' },
  { text: 'GRANDPARENTS', dim: '3.32 × 4.30 m', pos: [-3.16, 2.1, 1.35], cls: 'gp' },
  { text: 'TOILET', dim: '2.15 × 1.25', pos: [1.07, 1.8, 4.58], cls: '' },
  { text: 'TOILET', dim: '2.15 × 1.25', pos: [5.47, 1.8, 4.58], cls: '' },
  { text: 'TOILET', dim: '1.20 × 2.15', pos: [-0.82, 1.8, 1.65], cls: '' },
  { text: 'ENTRY (2)', dim: 'FRD 2', pos: [-0.42, 2.2, -1.18], cls: '' }
];

// Color palettes for live customization!
export const COLOR_PRESETS = {
  hall: {
    oak:     { label: 'Oak & Cream', wall: 0xf4f1ea, sofa: 0xeae2d3, accent: 0xb95c3f, cab: 0xede6da },
    walnut:  { label: 'Walnut & Gold', wall: 0xf2ece1, sofa: 0xd8c3a5, accent: 0x9b7138, cab: 0xd8cbb8 },
    sage:    { label: 'Sage & Teak', wall: 0xe8ebe4, sofa: 0x7c907c, accent: 0xc49a6c, cab: 0xdfdfd4 },
    slate:   { label: 'Slate & White', wall: 0xecefef, sofa: 0x56616e, accent: 0x2f6f7e, cab: 0xdce0e3 }
  },
  kitchen: {
    champagne: { label: 'Champagne', cab: 0xd8ccb9, loft: 0x5c3c28 },
    sage:      { label: 'Sage', cab: 0x8ea08c, loft: 0xf0ede6 },
    navy:      { label: 'Navy/White', cab: 0x1e3a5f, loft: 0xf1f3f5 },
    charcoal:  { label: 'Charcoal', cab: 0x363b42, loft: 0xc49a6c }
  },
  marvel: {
    ironman: { label: 'Steel Slate', wall: 0x566172, bed: 0x1d2c44, stripe: 0xb91c1c, ward: 0x3a404c },
    stark:   { label: 'Warm Grey', wall: 0x62666e, bed: 0x7f1d1d, stripe: 0xd4af37, ward: 0x3c4048 },
    panther: { label: 'Soft Violet', wall: 0x4b435c, bed: 0x3b1e54, stripe: 0xa855f7, ward: 0x332d40 },
    cap:     { label: 'Air Force Blue', wall: 0x415673, bed: 0x1d4ed8, stripe: 0xef4444, ward: 0x324054 }
  },
  parents: {
    emerald:  { label: 'Emerald', accent: 0x155249, ward: 0xe8e1d5, trim: 0xd4af37 },
    sapphire: { label: 'Sapphire', accent: 0x1e3a5f, ward: 0xf0ece3, trim: 0xd4af37 },
    burgundy: { label: 'Burgundy', accent: 0x6b1d2e, ward: 0xeee5d8, trim: 0xd4af37 },
    taupe:    { label: 'Taupe', accent: 0x7c6858, ward: 0xe6ddd0, trim: 0xc8a45d }
  },
  gp: {
    sage:      { label: 'Sage', accent: 0x8ea08c, ward: 0xc49a6c, wall: 0xf4f1ea },
    sandstone: { label: 'Sandstone', accent: 0xc29e76, ward: 0xdfd3c3, wall: 0xf5efe6 },
    lavender:  { label: 'Soft Plum', accent: 0x93869e, ward: 0xb99d81, wall: 0xf2f0f5 },
    ivory:     { label: 'Warm Ivory', accent: 0xa4947e, ward: 0xe5dac9, wall: 0xf7f4ee }
  }
};

// ---------- Procedural Canvas Textures ----------
function makeCanvas(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createTextures() {
  const marbleTile = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#eceee9';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 18; i++) {
      ctx.beginPath();
      let x = Math.random() * w, y = Math.random() * h;
      ctx.moveTo(x, y);
      for (let s = 0; s < 10; s++) {
        x += (Math.random() - 0.35) * 70;
        y += (Math.random() - 0.2) * 55;
        ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(145, 152, 160, ${0.09 + Math.random() * 0.14})`;
      ctx.lineWidth = 0.8 + Math.random() * 2.2;
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(160, 165, 170, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, w - 2, h - 2);
    ctx.beginPath();
    ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h);
    ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2);
    ctx.stroke();
  });
  marbleTile.wrapS = marbleTile.wrapT = THREE.RepeatWrapping;

  const darkMarble = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#24272b';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) {
      ctx.beginPath();
      let x = Math.random() * w, y = 0;
      ctx.moveTo(x, y);
      for (let s = 0; s < 9; s++) {
        x += (Math.random() - 0.45) * 85;
        y += h / 8;
        ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(220, 224, 230, ${0.09 + Math.random() * 0.2})`;
      ctx.lineWidth = 0.7 + Math.random() * 2;
      ctx.stroke();
    }
  });

  const walnut = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#5c3c28';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      const y = (i / 90) * h;
      ctx.fillStyle = `rgba(${i % 2 ? 70 : 112}, ${i % 2 ? 44 : 74}, ${i % 2 ? 28 : 48}, 0.26)`;
      ctx.fillRect(0, y, w, 1 + Math.random() * 3);
    }
  });
  walnut.wrapS = walnut.wrapT = THREE.RepeatWrapping;

  const oak = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#c49a6c';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 80; i++) {
      const y = (i / 80) * h;
      ctx.fillStyle = `rgba(${i % 2 ? 168 : 210}, ${i % 2 ? 128 : 172}, ${i % 2 ? 84 : 122}, 0.25)`;
      ctx.fillRect(0, y, w, 1 + Math.random() * 3);
    }
  });
  oak.wrapS = oak.wrapT = THREE.RepeatWrapping;

  const fluted = (base, dark) => makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    const slats = 16, sw = w / slats;
    for (let i = 0; i < slats; i++) {
      const g = ctx.createLinearGradient(i * sw, 0, (i + 1) * sw, 0);
      g.addColorStop(0, dark); g.addColorStop(0.25, base);
      g.addColorStop(0.8, base); g.addColorStop(1, dark);
      ctx.fillStyle = g;
      ctx.fillRect(i * sw, 0, sw, h);
    }
  });

  const khatloWeave = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#b98b56';
    ctx.fillRect(0, 0, w, h);
    const step = 16;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const alt = ((x / step) + (y / step)) % 2 === 0;
        ctx.fillStyle = alt ? '#e4cfa3' : '#9c6639';
        ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
        if (alt) { ctx.fillStyle = '#b45309'; ctx.fillRect(x + 4, y + 6, step - 8, 4); }
      }
    }
  });
  khatloWeave.wrapS = khatloWeave.wrapT = THREE.RepeatWrapping;
  khatloWeave.repeat.set(3, 2);

  const pichwaiArt = makeCanvas(256, 320, (ctx, w, h) => {
    ctx.fillStyle = '#18181b'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 10; ctx.strokeRect(10, 10, w - 20, h - 20);
    const grad = ctx.createRadialGradient(w / 2, h * 0.42, 12, w / 2, h * 0.42, 85);
    grad.addColorStop(0, '#facc15'); grad.addColorStop(0.6, '#b45309'); grad.addColorStop(1, '#18181b');
    ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(w / 2, h * 0.42, 78, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1e1b29'; ctx.beginPath(); ctx.arc(w / 2, h * 0.44, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#eab308'; ctx.beginPath();
    ctx.moveTo(w / 2 - 42, h * 0.34); ctx.lineTo(w / 2, h * 0.16); ctx.lineTo(w / 2 + 42, h * 0.34);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(w / 2, h * 0.56, 52, 0.25, Math.PI - 0.25); ctx.stroke();
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#e11d48' : '#f59e0b';
      ctx.beginPath(); ctx.arc(46 + i * 41, h - 38, 12, 0, Math.PI * 2); ctx.fill();
    }
  });

  const heroPoster = (bg1, bg2, accent, type) => makeCanvas(256, 384, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, bg1); g.addColorStop(1, bg2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = accent; ctx.lineWidth = 4; ctx.strokeRect(8, 8, w - 16, h - 16);
    if (type === 'ironman') {
      ctx.fillStyle = '#991b1b'; ctx.beginPath(); ctx.roundRect(68, 70, 120, 165, 42); ctx.fill();
      ctx.fillStyle = '#eab308'; ctx.beginPath();
      ctx.moveTo(86, 95); ctx.lineTo(170, 95); ctx.lineTo(164, 215); ctx.lineTo(92, 215); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(92, 146, 28, 10); ctx.fillRect(136, 146, 28, 10);
      ctx.beginPath(); ctx.arc(w / 2, 292, 28, 0, Math.PI * 2); ctx.fillStyle = '#e0f2fe'; ctx.fill();
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 7; ctx.stroke();
    } else if (type === 'cap') {
      const cx = w / 2, cy = h * 0.48;
      [[105, '#b91c1c'], [80, '#f8fafc'], [56, '#b91c1c'], [34, '#1d4ed8']].forEach(([r, col]) => {
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = '#fff'; ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + i * (Math.PI * 2 / 5), a2 = a + Math.PI / 5;
        ctx.lineTo(cx + Math.cos(a) * 28, cy + Math.sin(a) * 28);
        ctx.lineTo(cx + Math.cos(a2) * 11, cy + Math.sin(a2) * 11);
      }
      ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = '#111827'; ctx.beginPath();
      ctx.moveTo(w / 2 - 58, 70); ctx.lineTo(w / 2 - 30, 108); ctx.lineTo(w / 2 + 30, 108);
      ctx.lineTo(w / 2 + 58, 70); ctx.lineTo(w / 2 + 62, 185); ctx.lineTo(w / 2, 240); ctx.lineTo(w / 2 - 62, 185);
      ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = '#e9d5ff'; ctx.beginPath();
      ctx.moveTo(86, 152); ctx.lineTo(118, 162); ctx.lineTo(88, 170); ctx.closePath();
      ctx.moveTo(170, 152); ctx.lineTo(138, 162); ctx.lineTo(168, 170); ctx.closePath(); ctx.fill();
      for (let i = -3; i <= 3; i++) {
        ctx.fillStyle = '#c084fc'; ctx.beginPath();
        ctx.moveTo(w / 2 + i * 16 - 5, 255 + Math.abs(i) * 5);
        ctx.lineTo(w / 2 + i * 16 + 5, 255 + Math.abs(i) * 5);
        ctx.lineTo(w / 2 + i * 16, 286 + Math.abs(i) * 5); ctx.closePath(); ctx.fill();
      }
    }
  });

  const avengersRug = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#18191e'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#3f3f46'; ctx.lineWidth = 10; ctx.strokeRect(22, 22, w - 44, h - 44);
    ctx.strokeStyle = '#d4d4d8'; ctx.lineWidth = 18;
    ctx.beginPath(); ctx.arc(w / 2, h / 2, 140, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#e4e4e7'; ctx.font = 'bold 260px -apple-system, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('A', w / 2, h / 2 + 12);
  });

  const jaaliTex = makeCanvas(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#4c301c'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 8; ctx.strokeRect(10, 10, w - 20, h - 20);
    for (let y = 50; y < h - 40; y += 58) {
      for (let x = 44; x < w - 20; x += 58) {
        ctx.strokeStyle = '#eab308'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.fillStyle = 'rgba(255, 200, 90, 0.25)'; ctx.fillRect(28, 28, w - 56, h - 56);
  });

  const bathTile = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#cfc5b8'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(120, 110, 98, 0.4)'; ctx.lineWidth = 2;
    for (let y = 0; y <= h; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    for (let x = 0; x <= w; x += 128) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
  });
  bathTile.wrapS = bathTile.wrapT = THREE.RepeatWrapping;

  // Room-Themed Peel-and-Stick Vinyl Floor Paper Textures (NOT plain tiles!)
  const floorHallPaper = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#dfd4c3'; ctx.fillRect(0, 0, w, h);
    const pw = 64, ph = 16;
    for (let y = -ph; y < h + ph; y += ph) {
      for (let x = -pw; x < w + pw; x += pw) {
        const shift = ((y / ph) % 2) * (pw / 2);
        const shade = ((x + y) / 16) % 3;
        ctx.fillStyle = shade === 0 ? '#e3d8c7' : shade === 1 ? '#d7cbb8' : '#dcd1bf';
        ctx.fillRect(x + shift, y, pw - 2, ph - 1);
        ctx.fillStyle = 'rgba(140,115,88,0.12)';
        ctx.fillRect(x + shift, y + 4, pw - 4, 2);
      }
    }
  });
  floorHallPaper.wrapS = floorHallPaper.wrapT = THREE.RepeatWrapping;

  const floorMarvelPaper = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#3a414d'; ctx.fillRect(0, 0, w, h);
    const r = 42, dx = r * 1.5, dy = r * Math.sqrt(3);
    ctx.strokeStyle = 'rgba(148,163,184,0.34)'; ctx.lineWidth = 2.5;
    for (let col = -1; col < w / dx + 2; col++) {
      for (let row = -1; row < h / dy + 2; row++) {
        const cx = col * dx;
        const cy = row * dy + (col % 2 ? dy / 2 : 0);
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI / 3) * i;
          const vx = cx + Math.cos(a) * (r - 2), vy = cy + Math.sin(a) * (r - 2);
          if (i === 0) ctx.moveTo(vx, vy); else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
        ctx.fillStyle = (row + col) % 3 === 0 ? '#424a58' : '#353c47';
        ctx.fill(); ctx.stroke();
      }
    }
  });
  floorMarvelPaper.wrapS = floorMarvelPaper.wrapT = THREE.RepeatWrapping;

  const floorParentsPaper = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#ebe3d5'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) {
      ctx.fillStyle = y % 16 ? 'rgba(205,190,165,0.18)' : 'rgba(245,238,225,0.22)';
      ctx.fillRect(0, y, w, 5);
    }
    for (let i = 0; i < 12; i++) {
      ctx.beginPath();
      let x = 0, y = Math.random() * h;
      ctx.moveTo(x, y);
      for (let s = 0; s < 8; s++) { x += w / 7; y += (Math.random() - 0.5) * 40; ctx.lineTo(x, y); }
      ctx.strokeStyle = 'rgba(212,175,55,0.34)'; ctx.lineWidth = 2; ctx.stroke();
    }
  });
  floorParentsPaper.wrapS = floorParentsPaper.wrapT = THREE.RepeatWrapping;

  const floorGPPaper = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#c9a67a'; ctx.fillRect(0, 0, w, h);
    const plankH = 64;
    for (let y = 0; y < h; y += plankH) {
      ctx.fillStyle = (y / plankH) % 2 ? '#c4a073' : '#cfad82';
      ctx.fillRect(0, y, w, plankH - 2);
      for (let g = 0; g < 6; g++) {
        ctx.fillStyle = 'rgba(120,85,50,0.14)';
        ctx.fillRect(0, y + 6 + g * 9, w, 2);
      }
      ctx.strokeStyle = 'rgba(110,78,48,0.32)'; ctx.lineWidth = 2;
      ctx.strokeRect(0, y, w, plankH);
    }
  });
  floorGPPaper.wrapS = floorGPPaper.wrapT = THREE.RepeatWrapping;

  const floorKitPaper = makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#e5ded2'; ctx.fillRect(0, 0, w, h);
    const cols = ['#8c7d6b', '#b89f82', '#566172', '#f7f3eb', '#9b7148'];
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = cols[i % cols.length];
      ctx.beginPath();
      ctx.arc(Math.random() * w, Math.random() * h, 2 + Math.random() * 5, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  floorKitPaper.wrapS = floorKitPaper.wrapT = THREE.RepeatWrapping;

  // Themed Full-Wall Sliding Wardrobe Door Textures!
  const wardMarvelTex = makeCanvas(512, 768, (ctx, w, h) => {
    ctx.fillStyle = '#3c4350'; ctx.fillRect(0, 0, w, h);
    // Subtle metallic brushed lines
    ctx.fillStyle = 'rgba(255,255,255,0.035)';
    for (let y = 0; y < h; y += 6) ctx.fillRect(0, y, w, 2);
    // Angled Iron Man crimson & gold arc bands
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath(); ctx.moveTo(0, h * 0.46); ctx.lineTo(w, h * 0.42); ctx.lineTo(w, h * 0.50); ctx.lineTo(0, h * 0.54); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d4af37';
    ctx.fillRect(0, h * 0.455, w, 8);
    ctx.fillRect(0, h * 0.505, w, 5);
    // Subtle Avengers "A" circle emblem on door
    ctx.strokeStyle = 'rgba(229,231,235,0.75)'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(w / 2, h * 0.30, 68, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = 'rgba(229,231,235,0.85)';
    ctx.font = 'bold 118px -apple-system, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('A', w / 2, h * 0.30 + 6);
    // Dark recessed edge frame
    ctx.strokeStyle = '#111318'; ctx.lineWidth = 14; ctx.strokeRect(7, 7, w - 14, h - 14);
  });

  const wardParentsTex = makeCanvas(512, 768, (ctx, w, h) => {
    ctx.fillStyle = '#ede6d9'; ctx.fillRect(0, 0, w, h);
    // Vertical fluted grooves
    for (let x = 0; x < w; x += 24) {
      ctx.fillStyle = 'rgba(180,165,142,0.28)'; ctx.fillRect(x, 0, 8, h);
    }
    // Royal emerald & champagne gold arch inlay panel
    ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 10;
    ctx.strokeRect(36, 42, w - 72, h - 84);
    ctx.beginPath(); ctx.arc(w / 2, 230, 145, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = 'rgba(21,82,73,0.12)';
    ctx.fillRect(46, 230, w - 92, h - 282);
    // Horizontal brushed gold waist band
    ctx.fillStyle = '#d4af37'; ctx.fillRect(0, h * 0.50, w, 12);
    ctx.strokeStyle = '#b99748'; ctx.lineWidth = 12; ctx.strokeRect(6, 6, w - 12, h - 12);
  });

  const wardGPTex = makeCanvas(512, 768, (ctx, w, h) => {
    ctx.fillStyle = '#c8a378'; ctx.fillRect(0, 0, w, h);
    // Soft warm oak wood grain
    for (let y = 0; y < h; y += 10) {
      ctx.fillStyle = y % 20 ? 'rgba(150,110,70,0.14)' : 'rgba(225,198,162,0.12)';
      ctx.fillRect(0, y, w, 6);
    }
    // Calm sage heritage inlay band across middle
    ctx.fillStyle = '#8ea08c'; ctx.fillRect(28, h * 0.38, w - 56, h * 0.24);
    ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 6;
    ctx.strokeRect(28, h * 0.38, w - 56, h * 0.24);
    // Subtle diamond weave motif inside sage band
    ctx.strokeStyle = 'rgba(255,248,235,0.45)'; ctx.lineWidth = 3;
    for (let x = 68; x < w - 50; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, h * 0.42); ctx.lineTo(x + 28, h * 0.50); ctx.lineTo(x, h * 0.58); ctx.lineTo(x - 28, h * 0.50);
      ctx.closePath(); ctx.stroke();
    }
    ctx.strokeStyle = '#8c6943'; ctx.lineWidth = 14; ctx.strokeRect(7, 7, w - 14, h - 14);
  });

  return {
    marbleTile, darkMarble, walnut, oak, bathTile,
    floorHallPaper, floorMarvelPaper, floorParentsPaper, floorGPPaper, floorKitPaper,
    wardMarvelTex, wardParentsTex, wardGPTex,
    flutedCream: fluted('#e8e1d5', '#c8beb0'),
    flutedWalnut: fluted('#5a3925', '#362013'),
    khatloWeave, pichwaiArt,
    posterIronman: heroPoster('#3b0a0a', '#111216', '#f59e0b', 'ironman'),
    posterCap: heroPoster('#0c1e4a', '#111216', '#60a5fa', 'cap'),
    posterPanther: heroPoster('#240d3d', '#09090b', '#c084fc', 'panther'),
    avengersRug, jaaliTex
  };
}
