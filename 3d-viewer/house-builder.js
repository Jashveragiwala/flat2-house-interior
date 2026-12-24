import * as THREE from './vendor/three.module.js';
import { WALL_H, FC_DROP, WALL_T, createTextures } from './scene-data.js';

export function buildHouse() {
  const tex = createTextures();
  const root = new THREE.Group();
  const ceilingGroup = new THREE.Group();
  root.add(ceilingGroup);

  const refs = {
    fans: [],
    swingPivot: null,
    swingBody: null,
    mirrorGroup: null,
    deskLeaf: null,
    templeDoorL: null,
    templeDoorR: null,
    diningLeaf: null,
    diningLegs: null,
    pantryGroup: null,
    dryingRacks: [],
    curtains: [],          // { key, left, right, len, open }
    doors: {},             // key -> { leaf, openAngle, closedAngle, open }
    wardrobes: {
      marvel: null,
      parents: null,
      gp: null
    },
    storages: {},          // key -> { items: [{ obj, prop, openVal, closedVal }], open }
    clickTargets: [],
    houseLights: [],
    houseEmissive: [],
    marvelLights: [],
    marvelEmissive: [],
    ironmanEyesMat: null,
    ironmanEyeLight: null,
    floorMeshes: [],       // { mesh, paperTex, tileTex, repeatX, repeatZ }
    furniture: {},         // id -> { id, name, room, group, baseW, baseD, baseH, minScale, maxScale }
    mats: {}
  };

  // ---------- Reusable & Color-Customizable Materials ----------
  const M = {
    wall: new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.9 }),
    wallMarvel: new THREE.MeshStandardMaterial({ color: 0x566172, roughness: 0.84 }),
    wallSandstone: new THREE.MeshStandardMaterial({ color: 0xe0c8a8, roughness: 0.92 }),
    wallTileBath: new THREE.MeshStandardMaterial({ map: tex.bathTile, roughness: 0.35 }),
    ceiling: new THREE.MeshStandardMaterial({ color: 0xf9f8f5, roughness: 0.95 }),
    ceilingDark: new THREE.MeshStandardMaterial({ color: 0x1d2026, roughness: 0.92 }),
    walnut: new THREE.MeshStandardMaterial({ map: tex.walnut, roughness: 0.55 }),
    flutedWalnut: new THREE.MeshStandardMaterial({ map: tex.flutedWalnut, roughness: 0.55 }),
    flutedCream: new THREE.MeshStandardMaterial({ map: tex.flutedCream, roughness: 0.6 }),
    oak: new THREE.MeshStandardMaterial({ map: tex.oak, roughness: 0.58 }),
    darkMarble: new THREE.MeshStandardMaterial({ map: tex.darkMarble, roughness: 0.22, metalness: 0.08 }),
    granite: new THREE.MeshStandardMaterial({ color: 0x2b2422, roughness: 0.18, metalness: 0.12 }),
    hallCab: new THREE.MeshStandardMaterial({ color: 0xede6da, roughness: 0.45 }),
    sofaFabric: new THREE.MeshStandardMaterial({ color: 0xeae2d3, roughness: 0.9 }),
    hallAccent: new THREE.MeshStandardMaterial({ color: 0xb95c3f, roughness: 0.86 }),
    kitCab: new THREE.MeshStandardMaterial({ color: 0xd8ccb9, roughness: 0.42 }),
    kitLoft: new THREE.MeshStandardMaterial({ color: 0x5c3c28, roughness: 0.5 }),
    marvelWard: new THREE.MeshStandardMaterial({ color: 0x3a404c, roughness: 0.48, metalness: 0.12 }),
    marvelStripe: new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.35, metalness: 0.35 }),
    marvelBed: new THREE.MeshStandardMaterial({ color: 0x1d2c44, roughness: 0.88 }),
    parentsAccent: new THREE.MeshStandardMaterial({ color: 0x155249, roughness: 0.84 }),
    parentsWard: new THREE.MeshStandardMaterial({ color: 0xe8e1d5, roughness: 0.48 }),
    parentsTrim: new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.28, metalness: 0.85 }),
    gpAccent: new THREE.MeshStandardMaterial({ color: 0x8ea08c, roughness: 0.85 }),
    gpWard: new THREE.MeshStandardMaterial({ color: 0xc49a6c, roughness: 0.5 }),
    charcoal: new THREE.MeshStandardMaterial({ color: 0x25282f, roughness: 0.52, metalness: 0.1 }),
    mustard: new THREE.MeshStandardMaterial({ color: 0xd4a038, roughness: 0.85 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.28, metalness: 0.85 }),
    bronze: new THREE.MeshStandardMaterial({ color: 0x3b2f26, roughness: 0.35, metalness: 0.72 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xd8dde3, roughness: 0.2, metalness: 0.9 }),
    blackMetal: new THREE.MeshStandardMaterial({ color: 0x181a1e, roughness: 0.4, metalness: 0.65 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xdbeafe, transparent: true, opacity: 0.26, roughness: 0.08, metalness: 0.1 }),
    frostedGlass: new THREE.MeshPhysicalMaterial({ color: 0xe8eef5, transparent: true, opacity: 0.68, roughness: 0.5 }),
    mirror: new THREE.MeshStandardMaterial({ color: 0xe6edf5, roughness: 0.04, metalness: 0.96 }),
    chajja: new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.9 }),
    sprinkler: new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.5, metalness: 0.3 }),
    whiteApp: new THREE.MeshStandardMaterial({ color: 0xf4f5f6, roughness: 0.32, metalness: 0.05 }),
    linenWarm: new THREE.MeshStandardMaterial({ color: 0xdfd3c3, roughness: 0.92 }),
    drapeSheer: new THREE.MeshStandardMaterial({ color: 0xf0ebe3, transparent: true, opacity: 0.72, roughness: 0.9 }),
    drapeDark: new THREE.MeshStandardMaterial({ color: 0x333c4b, transparent: true, opacity: 0.84, roughness: 0.9 }),
    wetTile: new THREE.MeshStandardMaterial({ color: 0x8a837b, roughness: 0.65 }),
    towelCream: new THREE.MeshStandardMaterial({ color: 0xf5efe6, roughness: 0.95 }),
    towelSage: new THREE.MeshStandardMaterial({ color: 0x8ea08c, roughness: 0.95 }),
    towelEmerald: new THREE.MeshStandardMaterial({ color: 0x155249, roughness: 0.95 }),
    plantLeaf: new THREE.MeshStandardMaterial({ color: 0x3d7a47, roughness: 0.7 }),
    ledHouse: new THREE.MeshStandardMaterial({ color: 0xfff3db, emissive: 0xffd79e, emissiveIntensity: 1.5 }),
    ledHouseCool: new THREE.MeshStandardMaterial({ color: 0xfff8ec, emissive: 0xffe4b8, emissiveIntensity: 1.3 }),
    ledMarvel: new THREE.MeshStandardMaterial({ color: 0xff4d4d, emissive: 0xef4444, emissiveIntensity: 2.0 }),
    ledMarvelGold: new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 1.8 }),
    ledTemple: new THREE.MeshStandardMaterial({ color: 0xffdf9a, emissive: 0xffb732, emissiveIntensity: 1.7 }),
    ledWardrobe: new THREE.MeshStandardMaterial({ color: 0xfff0d1, emissive: 0xffd58f, emissiveIntensity: 1.4 }),
    wardInner: new THREE.MeshStandardMaterial({ color: 0xdfd6c7, roughness: 0.78 }),
    safeBox: new THREE.MeshStandardMaterial({ color: 0x2f353d, roughness: 0.4, metalness: 0.7 }),
    fridgeCool: new THREE.MeshStandardMaterial({ color: 0xe6f4ff, emissive: 0xbae6fd, emissiveIntensity: 0.85 })
  };
  refs.mats = M;
  refs.houseEmissive.push(M.ledHouse, M.ledHouseCool, M.ledWardrobe);
  refs.marvelEmissive.push(M.ledMarvel);

  // ---------- Helpers ----------
  function box(w, h, d, mat, x, y, z, parent = root, cast = true, recv = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = recv;
    parent.add(m);
    return m;
  }

  function cyl(rt, rb, h, mat, x, y, z, seg = 16, parent = root) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }

  function tagClickable(obj, action) {
    obj.traverse(child => {
      if (child.isMesh) {
        child.userData.action = action;
        if (!refs.clickTargets.includes(child)) refs.clickTargets.push(child);
      }
    });
  }

  // Register EVERY furniture item so clicking shows live W×D×H dimensions + arrow resizers!
  function registerFurniture(id, obj, { name, room, w, d, h, minScale = 0.65, maxScale = 1.45, maxW = null, maxD = null, maxH = null }) {
    const info = {
      id, name, room, obj,
      baseW: w, baseD: d, baseH: h,
      minScale, maxScale,
      maxScaleX: maxW ? Math.min(maxScale, maxW / w) : maxScale,
      maxScaleZ: maxD ? Math.min(maxScale, maxD / d) : maxScale,
      maxScaleY: maxH ? Math.min(maxScale, maxH / h) : maxScale,
      baseScale: obj.scale.clone(),
      basePos: obj.position.clone(),
      baseRotY: obj.rotation.y
    };
    refs.furniture[id] = info;
    obj.traverse(child => {
      if (child.isMesh) {
        child.userData.furnId = id;
        if (!refs.clickTargets.includes(child)) refs.clickTargets.push(child);
      }
    });
    return info;
  }

  // Wrap loose box/cyl items into a resizable floor-anchored Group
  function makeFurnGroup(id, x, z, rotY, meta, buildFn) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    root.add(g);
    buildFn(g);
    registerFurniture(id, g, meta);
    return g;
  }

  function registerStorage(key, obj, prop, openVal, closedVal, type = 'pos') {
    if (!refs.storages[key]) refs.storages[key] = { items: [], open: false };
    refs.storages[key].items.push({ obj, prop, openVal, closedVal, type });
    tagClickable(obj, `storage:${key}`);
  }

  function floorSlab(x1, z1, x2, z2, repeatScale = 1.15, isBath = false, paperKey = null) {
    const w = x2 - x1, d = z2 - z1;
    const tileTex = (isBath ? tex.bathTile : tex.marbleTile).clone();
    tileTex.needsUpdate = true;
    tileTex.repeat.set(w / (isBath ? 0.8 : repeatScale), d / (isBath ? 0.8 : repeatScale));
    let activeTex = tileTex;
    let paperTex = null;
    if (paperKey && tex[paperKey]) {
      paperTex = tex[paperKey].clone();
      paperTex.needsUpdate = true;
      paperTex.repeat.set(w / 1.25, d / 1.25);
      activeTex = paperTex;
    }
    const mat = new THREE.MeshStandardMaterial({ map: activeTex, roughness: isBath ? 0.45 : (paperTex ? 0.58 : 0.14), metalness: 0.04 });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set((x1 + x2) / 2, 0.001, (z1 + z2) / 2);
    m.receiveShadow = true;
    root.add(m);
    if (paperTex) refs.floorMeshes.push({ mesh: m, paperTex, tileTex });
    return m;
  }

  function wall(x1, z1, x2, z2, h = WALL_H, t = WALL_T, mat = M.wall, yBase = 0) {
    const dx = x2 - x1, dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(len, h, t), mat);
    mesh.position.set((x1 + x2) / 2, yBase + h / 2, (z1 + z2) / 2);
    mesh.rotation.y = -Math.atan2(dz, dx);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    root.add(mesh);
    return mesh;
  }

  function buildWindow(x1, z1, x2, z2, outDir, opts = {}) {
    const { hasExhaust = false, hasDrying = false, fullWall = false, darkDrapes = false, curtainKey = null } = opts;
    const dx = x2 - x1, dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const angle = -Math.atan2(dz, dx);
    const g = new THREE.Group();
    g.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
    g.rotation.y = angle;
    root.add(g);

    const winBottom = fullWall ? 0.06 : 0.08;
    const winTop = fullWall ? 2.30 : 2.25;
    const winH = winTop - winBottom;
    const r = fullWall ? 0.24 : 0.18; // Smooth architectural rounded window corners!

    // Helper: rounded-rect THREE.Shape centered on (0, winBottom + winH/2)
    function roundedRectShape(w, h, rad) {
      const s = new THREE.Shape();
      const hw = w / 2, hh = h / 2;
      const rr = Math.min(rad, hw * 0.45, hh * 0.45);
      s.moveTo(-hw + rr, -hh);
      s.lineTo(hw - rr, -hh);
      s.quadraticCurveTo(hw, -hh, hw, -hh + rr);
      s.lineTo(hw, hh - rr);
      s.quadraticCurveTo(hw, hh, hw - rr, hh);
      s.lineTo(-hw + rr, hh);
      s.quadraticCurveTo(-hw, hh, -hw, hh - rr);
      s.lineTo(-hw, -hh + rr);
      s.quadraticCurveTo(-hw, -hh, -hw + rr, -hh);
      return s;
    }

    // Wall surround with REAL rounded-corner cutout!
    const wallShape = new THREE.Shape();
    wallShape.moveTo(-len / 2, 0);
    wallShape.lineTo(len / 2, 0);
    wallShape.lineTo(len / 2, WALL_H);
    wallShape.lineTo(-len / 2, WALL_H);
    wallShape.closePath();
    const hole = new THREE.Path();
    const cy = winBottom + winH / 2;
    const hw = len / 2 - 0.04, hh = winH / 2 - 0.02;
    hole.moveTo(-hw + r, cy - hh);
    hole.lineTo(hw - r, cy - hh);
    hole.quadraticCurveTo(hw, cy - hh, hw, cy - hh + r);
    hole.lineTo(hw, cy + hh - r);
    hole.quadraticCurveTo(hw, cy + hh, hw - r, cy + hh);
    hole.lineTo(-hw + r, cy + hh);
    hole.quadraticCurveTo(-hw, cy + hh, -hw, cy + hh - r);
    hole.lineTo(-hw, cy - hh + r);
    hole.quadraticCurveTo(-hw, cy - hh, -hw + r, cy - hh);
    wallShape.holes.push(hole);
    const wallMesh = new THREE.Mesh(
      new THREE.ExtrudeGeometry(wallShape, { depth: WALL_T, bevelEnabled: false, curveSegments: 16 }),
      M.wall
    );
    wallMesh.position.z = -WALL_T / 2;
    wallMesh.castShadow = true; wallMesh.receiveShadow = true;
    g.add(wallMesh);

    // Extruded curved-corner bronze aluminum perimeter frame!
    const frameOuter = roundedRectShape(len - 0.04, winH, r);
    const frameHole = roundedRectShape(len - 0.16, winH - 0.12, Math.max(0.06, r - 0.05));
    frameOuter.holes.push(frameHole);
    const frameMesh = new THREE.Mesh(
      new THREE.ExtrudeGeometry(frameOuter, { depth: 0.145, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2, curveSegments: 16 }),
      M.bronze
    );
    frameMesh.position.set(0, cy, -0.072);
    frameMesh.castShadow = true;
    g.add(frameMesh);

    // Rounded tinted glass pane
    const glassMesh = new THREE.Mesh(
      new THREE.ShapeGeometry(roundedRectShape(len - 0.14, winH - 0.10, Math.max(0.05, r - 0.05)), 16),
      M.glass
    );
    glassMesh.position.set(0, cy, 0);
    g.add(glassMesh);

    // Sliding sash dividers (3 panes for full-wall windows!)
    const panes = fullWall ? 3 : 2;
    for (let i = 1; i < panes; i++) {
      box(0.045, winH - 0.10, 0.075, M.bronze, -len / 2 + (i * len) / panes, cy, (i % 2 ? 0.02 : -0.02), g);
    }
    // Vertical black safety grill bars (slightly inset to respect curved corners)
    const bars = Math.floor((len - 0.24) / 0.15);
    for (let i = 1; i < bars; i++) {
      box(0.016, winH * 0.52, 0.016, M.blackMetal, -(len - 0.24) / 2 + (i * (len - 0.24)) / bars, winBottom + winH * 0.30, outDir * 0.065, g, false, false);
    }
    box(len - 0.20, 0.024, 0.024, M.blackMetal, 0, winBottom + winH * 0.56, outDir * 0.065, g, false, false);

    // Interactive Open/Close Curtains (all 4 main windows: Hall + 3 Bedrooms!)
    if (curtainKey) {
      const dMat = darkDrapes ? M.drapeDark : M.drapeSheer;
      // Curtain rod
      cyl(0.012, 0.012, len + 0.16, M.brass, 0, winTop + 0.08, -outDir * 0.15, 8, g).rotation.z = Math.PI / 2;
      // Left & Right animated curtain panels (scale.x expands from gathered open -> full closed!)
      const cH = winH + 0.12;
      const leftPivot = new THREE.Group();
      leftPivot.position.set(-len / 2 + 0.02, winBottom + cH / 2 - 0.02, -outDir * 0.15);
      const lPanel = box(len * 0.50, cH, 0.055, dMat, len * 0.25, 0, 0, leftPivot, false, false);
      leftPivot.scale.x = 0.22; // Default OPEN gathered neatly at edge!
      g.add(leftPivot);

      const rightPivot = new THREE.Group();
      rightPivot.position.set(len / 2 - 0.02, winBottom + cH / 2 - 0.02, -outDir * 0.15);
      const rPanel = box(len * 0.50, cH, 0.055, dMat, -len * 0.25, 0, 0, rightPivot, false, false);
      rightPivot.scale.x = 0.22;
      g.add(rightPivot);

      tagClickable(lPanel, `curtain:${curtainKey}`);
      tagClickable(rPanel, `curtain:${curtainKey}`);
      refs.curtains.push({ key: curtainKey, left: leftPivot, right: rightPivot, open: true });
    }

    if (hasExhaust) {
      const ex = new THREE.Group();
      ex.position.set(len * 0.25, winTop - 0.28, 0.01);
      g.add(ex);
      box(0.32, 0.32, 0.08, M.charcoal, 0, 0, 0, ex);
      const blade = cyl(0.12, 0.12, 0.03, M.blackMetal, 0, 0, 0, 16, ex);
      blade.rotation.x = Math.PI / 2;
      refs.fans.push({ obj: blade, axis: 'z', speed: 7.0 });
    }

    box(len + 0.24, 0.08, 0.75, M.chajja, 0, 0.0, outDir * (0.375 + WALL_T / 2), g);
    box(len + 0.24, 0.06, 0.75, M.chajja, 0, 2.58, outDir * (0.375 + WALL_T / 2), g);

    if (hasDrying) {
      box(len + 0.20, 0.17, 0.22, M.hallCab, 0, 2.52, -outDir * 0.18, g);
      const inRack = new THREE.Group();
      inRack.position.set(0, 2.46, -outDir * 0.18);
      for (let i = 0; i < 3; i++) {
        cyl(0.011, 0.011, len - 0.24, M.chrome, 0, -i * 0.01, -outDir * (i * 0.065), 8, inRack).rotation.z = Math.PI / 2;
      }
      g.add(inRack);
      const outRack = new THREE.Group();
      outRack.position.set(0, 2.48, outDir * 0.45);
      for (let i = 0; i < 4; i++) {
        cyl(0.01, 0.01, len - 0.18, M.chrome, 0, 0, (i - 1.5) * 0.12, 8, outRack).rotation.z = Math.PI / 2;
      }
      [-len * 0.36, len * 0.36].forEach(wx => cyl(0.004, 0.004, 0.85, M.chrome, wx, 0.42, 0, 6, outRack));
      g.add(outRack);
      refs.dryingRacks.push({ inRack, outRack, baseInY: 2.46, baseOutY: 2.48 });
    }
  }

  // Clickable Open/Close Room & Washroom Door Helper!
  function buildDoor(key, x, z, rotY, width = 0.85, mat = M.walnut, accent = M.brass, openAngle = 1.48, startOpen = true) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    root.add(g);
    box(0.07, 2.18, 0.16, M.darkMarble, -width / 2 - 0.035, 1.09, 0, g);
    box(0.07, 2.18, 0.16, M.darkMarble, width / 2 + 0.035, 1.09, 0, g);
    box(width + 0.14, 0.07, 0.16, M.darkMarble, 0, 2.18, 0, g);
    box(width + 0.14, WALL_H - 2.21, WALL_T, M.wall, 0, 2.21 + (WALL_H - 2.21) / 2, 0, g);

    const leaf = new THREE.Group();
    leaf.position.set(-width / 2, 0, 0);
    leaf.rotation.y = startOpen ? openAngle : 0;
    g.add(leaf);
    box(width, 2.14, 0.045, mat, width / 2, 1.07, 0, leaf);
    box(0.018, 1.9, 0.052, accent, width * 0.72, 1.07, 0, leaf);
    box(0.11, 0.025, 0.12, accent, width - 0.12, 1.02, 0, leaf);
    tagClickable(leaf, `door:${key}`);
    refs.doors[key] = { leaf, openAngle, closedAngle: 0, open: startOpen };
    return leaf;
  }

  function buildFan(x, y, z, bladeColor = 0x3b2f26) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    ceilingGroup.add(g);
    const mat = new THREE.MeshStandardMaterial({ color: bladeColor, roughness: 0.35, metalness: 0.45 });
    cyl(0.015, 0.015, 0.28, mat, 0, -0.14, 0, 10, g);
    cyl(0.06, 0.06, 0.04, mat, 0, -0.02, 0, 16, g);
    const spinner = new THREE.Group();
    spinner.position.y = -0.28;
    g.add(spinner);
    cyl(0.09, 0.09, 0.07, mat, 0, 0, 0, 18, spinner);
    for (let i = 0; i < 3; i++) {
      const b = new THREE.Group();
      b.rotation.y = (i * Math.PI * 2) / 3;
      box(0.56, 0.014, 0.11, mat, 0.32, 0, 0, b);
      spinner.add(b);
    }
    refs.fans.push({ obj: spinner, axis: 'y', speed: 3.4 });
  }

  function buildAC(x, y, z, rotY = 0, dark = false, id = null, room = 'Room') {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    root.add(g);
    const mat = dark ? M.charcoal : M.whiteApp;
    box(0.92, 0.29, 0.21, mat, 0, 0, 0.105, g);
    box(0.84, 0.035, 0.02, M.blackMetal, 0, -0.11, 0.205, g);
    box(0.08, 0.022, 0.01, new THREE.MeshBasicMaterial({ color: 0x22c55e }), 0.36, -0.02, 0.212, g, false, false);
    if (id) registerFurniture(id, g, { name: 'Split AC Unit', room, w: 0.92, d: 0.21, h: 0.29, maxW: 1.40, maxD: 0.35, maxH: 0.45 });
  }

  function buildStool(x, z, fabricMat, id = null, room = 'Room', name = 'Round Storage Ottoman Stool') {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    root.add(g);
    cyl(0.18, 0.17, 0.36, fabricMat, 0, 0.20, 0, 20, g);
    cyl(0.175, 0.175, 0.03, M.brass, 0, 0.015, 0, 20, g);
    cyl(0.19, 0.185, 0.055, fabricMat, 0, 0.39, 0, 20, g);
    if (id) registerFurniture(id, g, { name, room, w: 0.38, d: 0.38, h: 0.42, minScale: 0.70, maxScale: 1.50 });
    return g;
  }

  function buildPlant(x, z, scale = 1.0) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    root.add(g);
    cyl(0.14 * scale, 0.10 * scale, 0.26 * scale, M.hallCab, 0, 0.13 * scale, 0, 14, g);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const leaf = box(0.08 * scale, 0.36 * scale, 0.02 * scale, M.plantLeaf,
        Math.cos(a) * 0.09 * scale, 0.38 * scale, Math.sin(a) * 0.09 * scale, g);
      leaf.rotation.set(Math.sin(a) * 0.45, -a, Math.cos(a) * 0.45);
    }
  }

  function addHouseLight(x, y, z, intensity = 1.6, dist = 7, color = 0xffe4bc) {
    const l = new THREE.PointLight(color, intensity, dist, 1.5);
    l.position.set(x, y, z);
    root.add(l);
    refs.houseLights.push({ light: l, baseIntensity: intensity });
    return l;
  }

  // ---------- FULL-WALL SLIDING THEMED WARDROBE (ZERO DOOR SWING!) ----------
  function buildSlidingWardrobe({ x, z, rotY, width, depth = 0.52, doorTex, loftMat, trimMat, key, senior = false }) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    root.add(g);

    const h = 2.18, loftH = 0.54;
    // Outer carcass + back
    box(width, h, 0.03, M.wardInner, 0, h / 2, -depth / 2 + 0.015, g);
    box(0.03, h, depth, M.wardInner, -width / 2 + 0.015, h / 2, 0, g);
    box(0.03, h, depth, M.wardInner, width / 2 - 0.015, h / 2, 0, g);
    box(width, 0.06, depth, M.wardInner, 0, 0.03, 0, g);
    box(width, 0.03, depth, M.wardInner, 0, h - 0.015, 0, g);
    // Overhead Loft Storage spanning entire wardrobe!
    box(width, loftH, depth, loftMat, 0, h + loftH / 2 + 0.01, 0, g);
    // Brushed aluminum sliding tracks (top & bottom)
    box(width, 0.028, 0.075, M.chrome, 0, h - 0.02, depth / 2 - 0.025, g);
    box(width, 0.022, 0.075, M.chrome, 0, 0.04, depth / 2 - 0.025, g);
    // Internal LED strip
    box(width - 0.14, 0.02, 0.025, M.ledWardrobe, 0, h - 0.055, depth / 2 - 0.10, g, false, false);

    // 3 internal bays (Left Hanging, Center Shelves + Safe, Right Hanging + Drawers!)
    [-width / 6, width / 6].forEach(px => box(0.025, h - 0.09, depth - 0.08, M.wardInner, px, h / 2, -0.02, g));
    const bayW = width / 3 - 0.04;
    const rodY = senior ? 1.48 : 1.72;
    const colors = key === 'marvel'
      ? [0xb91c1c, 0x1e293b, 0x1d4ed8, 0x6b21a8, 0x374151]
      : key === 'parents'
        ? [0x155249, 0xd4a038, 0x7c2d3e, 0x1e3a5f, 0xe8d5b7]
        : [0x8ea08c, 0xdfd3c3, 0x9b7a5a, 0xc2b29f, 0xa8b5a2];

    // Left Bay: Hanging shirts/jackets + drawers
    const lx = -width / 3;
    cyl(0.012, 0.012, bayW, M.chrome, lx, rodY, -0.01, 10, g).rotation.z = Math.PI / 2;
    colors.forEach((col, i) => {
      const cx = lx - bayW * 0.36 + i * (bayW * 0.18);
      box(0.05, senior ? 0.56 : 0.72, 0.34, new THREE.MeshStandardMaterial({ color: col, roughness: 0.85 }),
        cx, rodY - (senior ? 0.34 : 0.42), -0.01, g);
    });
    box(bayW, 0.025, depth - 0.10, M.wardInner, lx, 1.90, -0.01, g);
    [0.20, 0.44].forEach(dy => {
      box(bayW - 0.04, 0.18, depth - 0.14, M.hallCab, lx, dy, 0.01, g);
      box(0.10, 0.02, 0.02, trimMat, lx, dy + 0.02, depth / 2 - 0.08, g);
    });

    // Center Bay: Folded clothes stacks + Digital Locker/Safe
    [0.48, 0.88, 1.28, 1.68].forEach((sy, i) => {
      box(bayW, 0.025, depth - 0.10, M.wardInner, 0, sy, -0.01, g);
      if (i === 0) {
        box(bayW * 0.54, 0.22, 0.26, M.safeBox, 0, sy + 0.13, -0.04, g);
        box(0.05, 0.022, 0.015, new THREE.MeshBasicMaterial({ color: 0x38bdf8 }), 0.05, sy + 0.16, 0.095, g);
      } else {
        box(bayW * 0.38, 0.14, 0.28, new THREE.MeshStandardMaterial({ color: colors[i % colors.length], roughness: 0.9 }), -bayW * 0.22, sy + 0.09, 0, g);
        box(bayW * 0.38, 0.11, 0.28, new THREE.MeshStandardMaterial({ color: colors[(i + 2) % colors.length], roughness: 0.9 }), bayW * 0.22, sy + 0.07, 0, g);
      }
    });

    // Right Bay: Second Hanging Rod / Coat / Saree Section + Deep Drawers
    const rx = width / 3;
    cyl(0.012, 0.012, bayW, M.chrome, rx, rodY, -0.01, 10, g).rotation.z = Math.PI / 2;
    colors.slice(0, 4).forEach((col, i) => {
      const cx = rx - bayW * 0.30 + i * (bayW * 0.20);
      box(0.055, senior ? 0.60 : 0.78, 0.34, new THREE.MeshStandardMaterial({ color: col, roughness: 0.85 }),
        cx, rodY - (senior ? 0.36 : 0.45), -0.01, g);
    });
    [0.20, 0.44].forEach(dy => {
      box(bayW - 0.04, 0.18, depth - 0.14, M.hallCab, rx, dy, 0.01, g);
      box(0.10, 0.02, 0.02, trimMat, rx, dy + 0.02, depth / 2 - 0.08, g);
    });

    // 2 OVERLAPPING THEMED SLIDING DOORS (Slide smoothly left/right on tracks!)
    const doorW = width * 0.51;
    const doorMat = new THREE.MeshStandardMaterial({ map: doorTex, roughness: 0.42, metalness: key === 'marvel' ? 0.18 : 0.08 });
    const slideL = new THREE.Group();
    slideL.position.set(-width * 0.245, h / 2, depth / 2 - 0.042); // Rear track
    box(doorW, h - 0.08, 0.028, doorMat, 0, 0, 0, slideL);
    box(0.025, 0.48, 0.04, trimMat, doorW / 2 - 0.06, 0, 0.012, slideL); // Recessed pull handle
    g.add(slideL);

    const slideR = new THREE.Group();
    slideR.position.set(width * 0.245, h / 2, depth / 2 - 0.008); // Front track
    box(doorW, h - 0.08, 0.028, doorMat, 0, 0, 0, slideR);
    box(0.025, 0.48, 0.04, trimMat, -doorW / 2 + 0.06, 0, 0.012, slideR);
    g.add(slideR);

    tagClickable(slideL, `wardrobe_${key}_L`);
    tagClickable(slideR, `wardrobe_${key}_R`);
    refs.wardrobes[key] = {
      slideL, slideR,
      closedLX: -width * 0.245, openLX: width * 0.245,
      closedRX: width * 0.245,  openRX: -width * 0.245
    };
    const roomLabel = key === 'marvel' ? 'Marvel Room' : key === 'parents' ? "Parents' Master" : "Grandparents' Master";
    const maxWallLen = key === 'gp' ? 3.50 : 3.25;
    registerFurniture(`wardrobe_${key}`, g, {
      name: 'Full-Wall Sliding Wardrobe + Loft',
      room: roomLabel,
      w: width, d: depth, h: h + loftH,
      minScale: 0.60, maxScale: 1.30,
      maxW: maxWallLen, maxD: 0.78, maxH: 2.88
    });
    return g;
  }

  // ---------- IN-DETAILED WASHROOM BUILDER (Contractor-Grade Fixtures!) ----------
  function buildBathroomDetails(x, z, rotY, lenX, lenZ, accentMat = M.chrome, towelMat = M.towelCream, senior = false) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    root.add(g);

    // Tiled wet wall & anti-slip wet shower zone floor tray + linear floor drain
    box(lenX - 0.04, 2.40, 0.02, M.wallTileBath, 0, 1.20, -lenZ / 2 + 0.02, g, false, true);
    box(0.72, 0.018, lenZ - 0.06, M.wetTile, -lenX / 2 + 0.38, 0.009, 0, g, false, true);
    box(0.05, 0.022, 0.52, M.chrome, -lenX / 2 + 0.16, 0.011, 0, g); // Linear drain
    box(0.04, 0.035, lenZ - 0.08, M.granite, -lenX / 2 + 0.74, 0.018, 0, g); // Water curb

    // Concealed Cistern Ledge + Wall-Hung WC + Dual Flush Plate + Jet Spray + Paper Holder
    box(0.50, 1.05, 0.16, M.wallTileBath, -0.18, 0.525, -lenZ / 2 + 0.09, g);
    box(0.38, 0.36, 0.50, M.whiteApp, -0.18, 0.25, -lenZ / 2 + 0.36, g);
    box(0.20, 0.14, 0.03, accentMat, -0.18, 0.86, -lenZ / 2 + 0.175, g); // Dual flush plate
    cyl(0.022, 0.022, 0.14, accentMat, 0.10, 0.42, -lenZ / 2 + 0.20, 8, g); // Health faucet spray
    box(0.11, 0.09, 0.08, M.whiteApp, -0.44, 0.56, -lenZ / 2 + 0.21, g); // Paper roll holder
    // Stainless steel senior safety grab bar beside WC (always in GP Toilet!)
    if (senior) {
      cyl(0.016, 0.016, 0.55, M.chrome, -0.42, 0.76, -lenZ / 2 + 0.34, 10, g).rotation.x = Math.PI / 2;
      cyl(0.016, 0.016, 0.45, M.chrome, -lenX / 2 + 0.06, 1.05, 0.15, 10, g);
    }

    // Floating Granite Vanity + Under-Basin Storage Drawer + Basin + Tall Faucet + LED Mirror Cabinet
    box(0.58, 0.055, 0.38, M.granite, 0.48, 0.78, -lenZ / 2 + 0.21, g);
    box(0.56, 0.36, 0.34, M.hallCab, 0.48, 0.57, -lenZ / 2 + 0.19, g);
    cyl(0.16, 0.11, 0.11, M.whiteApp, 0.48, 0.86, -lenZ / 2 + 0.21, 16, g);
    cyl(0.014, 0.014, 0.22, accentMat, 0.48, 0.96, -lenZ / 2 + 0.07, 10, g);
    cyl(0.032, 0.032, 0.10, accentMat, 0.65, 0.86, -lenZ / 2 + 0.12, 10, g); // Soap dispenser
    // Mirror cabinet + warm backlight strip
    box(0.56, 0.70, 0.11, M.hallCab, 0.48, 1.48, -lenZ / 2 + 0.075, g);
    box(0.52, 0.66, 0.02, M.mirror, 0.48, 1.48, -lenZ / 2 + 0.135, g);
    box(0.54, 0.024, 0.04, M.ledHouse, 0.48, 1.85, -lenZ / 2 + 0.10, g);
    // Hand towel ring beside vanity
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.01, 8, 20), accentMat);
    ring.position.set(0.84, 0.98, -lenZ / 2 + 0.06); g.add(ring);

    // Frameless Glass Shower Partition + Rain Shower + Hand Shower + Shampoo Niche
    box(0.024, 2.02, lenZ * 0.72, M.glass, -lenX / 2 + 0.74, 1.01, -0.06, g, false, false);
    box(0.032, 2.04, 0.035, accentMat, -lenX / 2 + 0.74, 1.02, lenZ * 0.30, g); // Trim edge
    box(0.035, 0.34, 0.03, accentMat, -lenX / 2 + 0.74, 1.08, 0.18, g);        // Handle
    cyl(0.11, 0.11, 0.025, accentMat, -lenX / 2 + 0.32, 2.15, -lenZ / 2 + 0.30, 14, g); // Rain shower
    cyl(0.012, 0.012, 1.15, accentMat, -lenX / 2 + 0.06, 1.56, -lenZ / 2 + 0.30, 8, g);
    box(0.14, 0.12, 0.06, accentMat, -lenX / 2 + 0.09, 1.08, -lenZ / 2 + 0.30, g); // Mixer valve
    box(0.28, 0.24, 0.08, M.granite, -lenX / 2 + 0.06, 1.24, -0.06, g);            // Shampoo niche
    cyl(0.022, 0.022, 0.12, M.whiteApp, -lenX / 2 + 0.08, 1.20, -0.02, 8, g);      // Soap bottle

    // Wall Towel Rail with Fluffy Folded Towel + Frosted Slit Window & Exhaust Fan
    box(0.46, 0.02, 0.06, accentMat, 0.44, 1.32, lenZ / 2 - 0.06, g);
    box(0.32, 0.42, 0.045, towelMat, 0.44, 1.12, lenZ / 2 - 0.08, g);
    box(0.42, 1.45, 0.04, M.frostedGlass, -lenX / 2 + 0.03, 1.35, 0.20, g, false, false);
    box(0.05, 0.22, 0.22, M.charcoal, -lenX / 2 + 0.04, 1.94, 0.20, g);
    addHouseLight(x, 2.38, z, 1.6, 4.4, 0xfff3de);
  }

  // ---------- 1. FLOOR SLABS (Room-Themed Peel-and-Stick Vinyl Paper Overlays!) ----------
  floorSlab(0.0, -1.70, 5.30, 1.35, 1.15, false, 'floorHallPaper');
  floorSlab(0.0, 1.35, 3.20, 3.80, 1.15, false, 'floorHallPaper');
  floorSlab(3.35, 1.50, 6.55, 3.80, 1.15, false, 'floorKitPaper');
  floorSlab(0.0, 3.95, 2.15, 5.20, 1, true);
  floorSlab(2.30, 3.80, 3.20, 5.35, 1.15, false, 'floorHallPaper');
  floorSlab(3.35, 3.80, 4.25, 5.35, 1.15, false, 'floorHallPaper');
  floorSlab(4.40, 3.95, 6.55, 5.20, 1, true);
  floorSlab(0.0, 5.35, 3.20, 9.33, 1.15, false, 'floorMarvelPaper');
  floorSlab(3.35, 5.35, 6.55, 9.33, 1.15, false, 'floorParentsPaper');
  floorSlab(-4.82, -0.78, -1.50, 3.52, 1.15, false, 'floorGPPaper');
  floorSlab(-1.27, 0.18, -0.07, 2.33, 1, true);
  floorSlab(-1.50, -0.78, 0.0, 0.18, 1.15, false, 'floorHallPaper');
  floorSlab(-0.95, -1.70, 0.0, -0.78, 1.2, false, 'floorHallPaper');

  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(14.0, 0.16, 14.0),
    new THREE.MeshStandardMaterial({ color: 0x1a1f27, roughness: 0.92 })
  );
  plinth.position.set(1.0, -0.085, 4.2);
  plinth.receiveShadow = true;
  root.add(plinth);

  // ---------- 2. STRUCTURAL WALLS, CLICKABLE DOORS & FULL-WALL WINDOWS ----------
  wall(-0.07, -1.77, 5.37, -1.77); // Continuous solid North Living wall!
  buildDoor('main', -0.07, -1.24, Math.PI / 2, 0.90, M.flutedWalnut, M.brass, -1.35, false);

  // Living East wall + window WITH interactive curtains!
  wall(5.37, -1.77, 5.37, -1.10);
  wall(5.37, 0.85, 5.37, 1.50);
  buildWindow(5.37, -1.10, 5.37, 0.85, 1, { hasDrying: true, curtainKey: 'hall' });

  wall(3.20, 1.42, 5.37, 1.42);
  wall(-0.07, 0.18, -0.07, 3.88);
  wall(-1.50, -0.78, -0.07, -0.78);
  wall(-1.50, 0.18, -0.07, 0.18);

  wall(3.27, 1.35, 3.27, 1.95);
  wall(3.27, 3.35, 3.27, 3.88);
  wall(6.62, 1.42, 6.62, 1.95);
  wall(6.62, 3.35, 6.62, 3.88);
  buildWindow(6.62, 1.95, 6.62, 3.35, 1, { hasExhaust: true });
  // Kitchen South wall starts at X=4.28 so RIGHT PASSAGE (3.35..4.25) to Parents' Room is 100% OPEN & VISIBLE!
  wall(4.28, 3.88, 6.62, 3.88);
  wall(-0.07, 3.88, 2.30, 3.88);

  // Toilets & Passages with ALL Clickable Doors (default OPEN so easy walk-through!)
  wall(-0.07, 3.88, -0.07, 5.27);
  wall(2.22, 3.88, 2.22, 4.18);
  wall(2.22, 4.92, 2.22, 5.27);
  buildDoor('marvelToilet', 2.22, 4.55, Math.PI / 2, 0.72, M.oak, M.chrome, -1.45, true);
  wall(3.27, 3.88, 3.27, 5.27);
  wall(4.32, 3.88, 4.32, 4.18);
  wall(4.32, 4.92, 4.32, 5.27);
  buildDoor('parentsToilet', 4.32, 4.55, Math.PI / 2, 0.72, M.oak, M.chrome, 1.45, true);
  wall(6.62, 3.88, 6.62, 5.27);
  wall(-0.07, 5.27, 2.32, 5.27);
  wall(3.15, 5.27, 3.40, 5.27);
  wall(4.23, 5.27, 6.62, 5.27);
  buildDoor('marvelRoom', 2.73, 5.27, 0, 0.82, M.charcoal, M.marvelStripe, 1.48, true);
  buildDoor('parentsRoom', 3.81, 5.27, 0, 0.82, M.walnut, M.brass, -1.48, true);

  // Marvel Room walls + FULL-WALL WINDOW
  wall(-0.07, 5.27, -0.07, 9.40);
  wall(3.27, 5.27, 3.27, 9.40);
  wall(-0.07, 9.40, 0.14, 9.40);
  wall(3.06, 9.40, 3.27, 9.40);
  buildWindow(0.14, 9.40, 3.06, 9.40, 1, { fullWall: true, darkDrapes: true, curtainKey: 'marvel' });
  // FIXED!! Charcoal accent panel stops at X=2.26 so MARVEL ROOM DOOR IS 100% VISIBLE & OPEN!
  box(2.26, WALL_H - 0.05, 0.03, M.wallMarvel, 1.13, (WALL_H - 0.05) / 2, 5.36, root, false, true);
  box(0.03, WALL_H - 0.05, 3.96, M.wallMarvel, 0.015, (WALL_H - 0.05) / 2, 7.34, root, false, true);
  box(0.03, WALL_H - 0.05, 3.96, M.wallMarvel, 3.185, (WALL_H - 0.05) / 2, 7.34, root, false, true);

  // Parents Master walls + FULL-WALL WINDOW
  wall(6.62, 5.27, 6.62, 9.40);
  wall(3.27, 9.40, 3.49, 9.40);
  wall(6.41, 9.40, 6.62, 9.40);
  buildWindow(3.49, 9.40, 6.41, 9.40, 1, { fullWall: true, hasDrying: true, curtainKey: 'parents' });

  // Grandparents Master walls + FULL-WALL WINDOW
  wall(-4.90, -0.85, -1.42, -0.85);
  wall(-4.90, -0.85, -4.90, 3.59);
  wall(-4.90, 3.59, -4.68, 3.59);
  wall(-1.64, 3.59, -1.42, 3.59);
  buildWindow(-4.68, 3.59, -1.64, 3.59, 1, { fullWall: true, hasDrying: true, curtainKey: 'gp' });
  wall(-1.42, 0.18, -1.42, 3.59);
  buildDoor('gpRoom', -1.42, -0.30, Math.PI / 2, 0.80, M.oak, M.brass, -1.45, true);
  wall(-1.35, 0.18, -1.35, 2.38);
  wall(-1.35, 2.38, -0.07, 2.38);
  buildDoor('gpToilet', -0.68, 0.18, 0, 0.68, M.oak, M.chrome, -1.45, true);

  buildBathroomDetails(1.07, 4.58, 0, 2.15, 1.25, M.blackMetal, M.towelCream, false);
  buildBathroomDetails(5.47, 4.58, Math.PI, 2.15, 1.25, M.brass, M.towelEmerald, false);
  buildBathroomDetails(-0.66, 1.28, Math.PI / 2, 2.10, 1.18, M.brass, M.towelSage, true);

  cyl(0.018, 0.018, 5.2, M.sprinkler, 2.6, 2.86, 1.15, 8, root).rotation.z = Math.PI / 2;
  cyl(0.018, 0.018, 3.4, M.sprinkler, -3.1, 2.86, -0.60, 8, root).rotation.z = Math.PI / 2;

  // ---------- 3. FOYER + LIVING HALL (TV NORTH, SOFA SOUTH, AC #2 IN DINING!) ----------
  box(0.86, 2.15, 0.04, M.darkMarble, 0.72, 1.25, -1.68);
  box(0.80, 0.03, 0.22, M.hallCab, 0.72, 1.48, -1.56);
  cyl(0.055, 0.085, 0.14, M.brass, 0.72, 1.56, -1.55, 16);
  const gHead = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 14), M.brass);
  gHead.position.set(0.72, 1.68, -1.55); root.add(gHead);
  box(0.46, 0.12, 0.02, M.walnut, 0.72, 1.28, -1.64);
  box(0.42, 0.08, 0.025, M.brass, 0.72, 1.28, -1.635);
  // Clickable Foyer Shoe Cabinet w/ internal shelf!
  makeFurnGroup('foyer_shoe', 0.72, -1.52, 0, {
    name: 'Foyer Shoe Cabinet & Bench', room: 'Entrance / Foyer', w: 0.86, d: 0.34, h: 0.52, maxW: 1.65, maxD: 0.60, maxH: 0.90
  }, g => {
    box(0.86, 0.44, 0.34, M.hallCab, 0, 0.22, 0, g);
    box(0.80, 0.02, 0.28, M.oak, 0, 0.22, 0, g);
    box(0.84, 0.08, 0.34, M.sofaFabric, 0, 0.48, 0.02, g);
    const shoeDrawer = box(0.78, 0.16, 0.28, M.oak, 0, 0.12, 0.04, g);
    registerStorage('foyer', shoeDrawer, 'z', 0.28, 0.04);
  });

  // TV AREA ON NORTH WALL + Clickable Console Drawers!
  makeFurnGroup('tv_unit', 3.85, -1.50, 0, {
    name: 'TV Console & 65" TV Unit', room: 'Living Hall', w: 2.08, d: 0.38, h: 2.02, maxW: 2.65, maxD: 0.65, maxH: 2.50
  }, g => {
    box(2.05, 2.02, 0.04, M.flutedCream, 0, 1.38, -0.18, g);
    box(2.08, 0.34, 0.34, M.hallCab, 0, 0.32, -0.02, g);
    box(2.08, 0.04, 0.38, M.oak, 0, 0.51, 0, g);
    [-0.65, 0, 0.65].forEach(tx => {
      const drw = box(0.58, 0.22, 0.30, M.hallCab, tx, 0.32, 0.02, g);
      registerStorage('tv', drw, 'z', 0.26, 0.02);
    });
    box(1.38, 0.78, 0.045, M.blackMetal, 0, 1.38, -0.12, g);
    box(0.92, 0.06, 0.09, M.charcoal, 0, 0.62, 0, g);
  });
  const tower = new THREE.Group();
  tower.position.set(5.06, 0, -1.48);
  root.add(tower);
  box(0.40, 2.24, 0.36, M.bronze, 0, 1.12, 0, tower);
  box(0.34, 2.14, 0.34, M.glass, 0, 1.12, 0.03, tower, false, false);
  for (let i = 0; i < 4; i++) {
    box(0.34, 0.02, 0.30, M.glass, 0, 0.5 + i * 0.45, 0.02, tower, false, false);
    cyl(0.035, 0.045, 0.11, M.brass, (i % 2 ? -0.06 : 0.06), 0.57 + i * 0.45, 0.02, 10, tower);
  }
  registerFurniture('trophy_tower', tower, {
    name: 'Bronze Glass Showcase Tower', room: 'Living Hall', w: 0.40, d: 0.36, h: 2.24, maxW: 0.75, maxD: 0.55, maxH: 2.70
  });
  buildPlant(2.58, -1.40, 1.0);

  // 4-SEATER SOFA ON SOUTH WALL + Clickable Under-Seat Storage Drawers!
  const sofa = new THREE.Group();
  sofa.position.set(4.18, 0, 0.90);
  sofa.rotation.y = Math.PI;
  root.add(sofa);
  box(2.02, 0.28, 0.86, M.oak, 0, 0.14, 0, sofa);
  [-0.50, 0.50].forEach(sx => {
    const sd = box(0.84, 0.18, 0.58, M.hallCab, sx, 0.13, 0.12, sofa);
    registerStorage('sofa', sd, 'z', 0.38, 0.12);
  });
  box(2.00, 0.18, 0.82, M.sofaFabric, 0, 0.37, 0.02, sofa);
  box(2.02, 0.58, 0.17, M.sofaFabric, 0, 0.60, -0.34, sofa);
  box(0.14, 0.46, 0.86, M.sofaFabric, -0.95, 0.46, 0, sofa);
  box(0.14, 0.46, 0.86, M.sofaFabric, 0.95, 0.46, 0, sofa);
  box(0.34, 0.32, 0.12, M.hallAccent, -0.68, 0.60, -0.18, sofa).rotation.x = -0.18;
  box(0.34, 0.32, 0.12, M.mustard, 0.68, 0.60, -0.18, sofa).rotation.x = -0.18;
  registerFurniture('hall_sofa', sofa, {
    name: '4-Seater Storage Sofa', room: 'Living Hall', w: 2.02, d: 0.86, h: 0.89, maxW: 2.60, maxD: 1.15, maxH: 1.15
  });
  box(1.90, 0.01, 1.35, M.linenWarm, 4.05, 0.006, -0.22, root, false, true);
  makeFurnGroup('coffee_table', 4.02, -0.22, 0, {
    name: 'Marble-Top Coffee Table', room: 'Living Hall', w: 1.00, d: 0.56, h: 0.38, maxW: 1.50, maxD: 0.90, maxH: 0.60
  }, g => {
    box(0.96, 0.34, 0.52, M.oak, 0, 0.17, 0, g);
    box(1.00, 0.04, 0.56, M.darkMarble, 0, 0.36, 0, g);
  });

  // Convertible 2-Seater Swing (Jhula) — Show/Hide Toggleable!
  const swingPivot = new THREE.Group();
  swingPivot.position.set(2.05, 2.75, 1.35);
  root.add(swingPivot);
  cyl(0.07, 0.07, 0.08, M.brass, 0, -0.04, 0, 16, swingPivot);
  const swingBody = new THREE.Group();
  swingPivot.add(swingBody);
  [[-0.58, -0.22], [0.58, -0.22], [-0.58, 0.22], [0.58, 0.22]].forEach(([cx, cz]) => {
    cyl(0.011, 0.011, 2.16, M.brass, cx, -1.08, cz, 8, swingBody);
  });
  box(1.24, 0.18, 0.58, M.walnut, 0, -2.20, 0, swingBody);
  box(1.16, 0.015, 0.60, M.brass, 0, -2.20, 0, swingBody);
  box(1.18, 0.10, 0.54, M.sofaFabric, 0, -2.06, 0, swingBody);
  box(1.24, 0.36, 0.06, M.walnut, 0, -1.94, 0.27, swingBody);
  box(0.06, 0.28, 0.58, M.walnut, -0.60, -1.98, 0, swingBody);
  box(0.06, 0.28, 0.58, M.walnut, 0.60, -1.98, 0, swingBody);
  cyl(0.08, 0.08, 0.48, M.hallAccent, -0.49, -1.93, 0, 12, swingBody).rotation.x = Math.PI / 2;
  cyl(0.08, 0.08, 0.48, M.mustard, 0.49, -1.93, 0, 12, swingBody).rotation.x = Math.PI / 2;
  refs.swingPivot = swingPivot;
  refs.swingBody = swingBody;
  registerFurniture('swing_jhula', swingPivot, {
    name: '2-Seater Swivel Swing (Jhula)', room: 'Living–Dining Arch', w: 1.24, d: 0.58, h: 0.52, maxW: 1.60, maxD: 0.85, maxH: 1.25
  });

  // Hall AC #1 near East Window (AC #2 MOVED to Dining Area!)
  buildAC(5.22, 2.48, -0.15, -Math.PI / 2, false, 'ac_hall', 'Living Hall');
  buildFan(1.60, FC_DROP, -0.25, 0x3b2f26);
  buildFan(4.05, FC_DROP, -0.25, 0x3b2f26);

  // ---------- 4. MANDIR BESIDE DINING (Shared Wall w/ Grandparents!) ----------
  const mandir = new THREE.Group();
  mandir.position.set(0.22, 0, 1.02);
  mandir.rotation.y = Math.PI / 2;
  root.add(mandir);
  box(1.04, 0.65, 0.44, M.walnut, 0, 0.325, 0, mandir);
  const pujaDrw = box(0.92, 0.24, 0.36, M.oak, 0, 0.22, 0.04, mandir);
  registerStorage('mandir', pujaDrw, 'z', 0.26, 0.04);
  box(0.94, 0.03, 0.24, M.oak, 0, 0.69, 0.14, mandir);
  box(1.04, 1.78, 0.44, M.walnut, 0, 1.54, 0, mandir);
  box(0.90, 1.22, 0.04, M.ledTemple, 0, 1.38, -0.17, mandir);
  box(0.90, 0.04, 0.36, M.hallCab, 0, 0.78, 0, mandir);
  box(1.04, 0.42, 0.44, M.walnut, 0, 2.64, 0, mandir);
  cyl(0.08, 0.11, 0.16, M.brass, 0, 0.88, -0.04, 14, mandir);
  const idolOrb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), M.brass);
  idolOrb.position.set(0, 1.02, -0.04); mandir.add(idolOrb);
  const jaaliMat = new THREE.MeshStandardMaterial({ map: tex.jaaliTex, roughness: 0.45, metalness: 0.25 });
  const tDoorL = new THREE.Group();
  tDoorL.position.set(-0.50, 1.42, 0.22);
  box(0.49, 1.54, 0.035, jaaliMat, 0.245, 0, 0, tDoorL);
  tDoorL.rotation.y = -1.18; mandir.add(tDoorL);
  const tDoorR = new THREE.Group();
  tDoorR.position.set(0.50, 1.42, 0.22);
  box(0.49, 1.54, 0.035, jaaliMat, -0.245, 0, 0, tDoorR);
  tDoorR.rotation.y = 1.18; mandir.add(tDoorR);
  tagClickable(tDoorL, 'temple'); tagClickable(tDoorR, 'temple');
  refs.templeDoorL = tDoorL; refs.templeDoorR = tDoorR;
  registerFurniture('mandir', mandir, {
    name: 'Wardrobe-Style Jaali Mandir', room: 'Dining (Shared GP Wall)', w: 1.04, d: 0.44, h: 2.85, maxW: 1.50, maxD: 0.65, maxH: 2.95
  });
  addHouseLight(0.58, 1.45, 1.02, 1.3, 3.2, 0xffc66b);

  // ---------- 5. RAJASTHANI FOLDABLE DINING (WITH 2ND HALL AC!) ----------
  box(0.04, 2.35, 1.72, M.wallSandstone, 0.02, 1.32, 2.75);
  // 2ND HALL AC MOVED HERE NEAR DINING AREA (above jharokha wall)!
  buildAC(0.05, 2.45, 2.75, Math.PI / 2, false, 'ac_dining', 'Dining Area');

  const pichwaiMat = new THREE.MeshStandardMaterial({ map: tex.pichwaiArt, roughness: 0.4 });
  box(0.05, 0.86, 0.66, M.brass, 0.05, 1.54, 2.75);
  box(0.06, 0.78, 0.58, pichwaiMat, 0.06, 1.54, 2.75);
  [2.22, 3.28].forEach(sz => {
    box(0.06, 0.14, 0.08, M.brass, 0.07, 1.54, sz);
    box(0.07, 0.12, 0.09, M.ledHouse, 0.09, 1.60, sz);
  });

  const tableAnchor = new THREE.Group();
  tableAnchor.position.set(0.08, 0.76, 2.75);
  root.add(tableAnchor);
  box(0.18, 0.05, 0.80, M.walnut, 0.09, 0, 0, tableAnchor);
  const diningLeaf = new THREE.Group();
  diningLeaf.position.set(0.18, 0, 0);
  box(1.18, 0.048, 0.80, M.walnut, 0.59, 0, 0, diningLeaf);
  box(1.08, 0.052, 0.04, M.brass, 0.59, 0, 0, diningLeaf);
  tableAnchor.add(diningLeaf);
  const diningLegs = new THREE.Group();
  cyl(0.032, 0.026, 0.74, M.walnut, 1.20, -0.39, -0.30, 12, diningLegs);
  cyl(0.032, 0.026, 0.74, M.walnut, 1.20, -0.39, 0.30, 12, diningLegs);
  tableAnchor.add(diningLegs);
  tagClickable(diningLeaf, 'dining');
  refs.diningLeaf = diningLeaf; refs.diningLegs = diningLegs;
  registerFurniture('dining_table', tableAnchor, {
    name: 'Foldable Rajasthani Dining Table', room: 'Dining Area', w: 1.36, d: 0.80, h: 0.78, maxW: 1.90, maxD: 1.15, maxH: 1.05
  });

  // Two Khatlo Benches w/ Clickable Under-Seat Drawers!
  const khatloMat = new THREE.MeshStandardMaterial({ map: tex.khatloWeave, roughness: 0.82 });
  [2.08, 3.42].forEach((kz, idx) => {
    const k = new THREE.Group();
    k.position.set(0.82, 0, kz);
    root.add(k);
    [[-0.56, -0.20], [0.56, -0.20], [-0.56, 0.20], [0.56, 0.20]].forEach(([lx, lz]) => {
      cyl(0.032, 0.025, 0.44, M.walnut, lx, 0.22, lz, 10, k);
    });
    const kDrw = box(1.06, 0.22, 0.36, M.walnut, 0, 0.20, 0, k);
    registerStorage('khatlo', kDrw, 'z', idx === 0 ? -0.22 : 0.22, 0);
    box(1.18, 0.06, 0.48, khatloMat, 0, 0.44, 0, k);
    box(0.30, 0.07, 0.30, idx === 0 ? M.hallAccent : M.mustard, -0.30, 0.50, 0, k);
    box(0.30, 0.07, 0.30, idx === 0 ? M.mustard : M.hallAccent, 0.30, 0.50, 0, k);
    registerFurniture(`khatlo_${idx}`, k, {
      name: `Rajasthani Khatlo Bench #${idx + 1}`, room: 'Dining Area', w: 1.18, d: 0.48, h: 0.54, maxW: 1.70, maxD: 0.72, maxH: 0.80
    });
  });

  const chand = new THREE.Group();
  chand.position.set(0.82, 2.75, 2.75);
  ceilingGroup.add(chand);
  cyl(0.012, 0.012, 0.72, M.brass, 0, -0.36, 0, 10, chand);
  cyl(0.28, 0.22, 0.26, M.brass, 0, -0.78, 0, 12, chand);
  cyl(0.18, 0.14, 0.18, M.ledHouse, 0, -0.79, 0, 12, chand);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const lx = Math.cos(a) * 0.30, lz = Math.sin(a) * 0.30;
    cyl(0.004, 0.004, 0.22, M.brass, lx, -0.72, lz, 6, chand);
    cyl(0.045, 0.035, 0.10, M.ledHouse, lx, -0.84, lz, 8, chand);
  }
  addHouseLight(0.82, 1.92, 2.75, 1.8, 5.5, 0xffd088);

  // ---------- 6. HIGH-STORAGE PARALLEL KITCHEN (FRIDGE AT FAR EAST END, PARENTS PASSAGE WIDE OPEN!) ----------
  // North Base Counter (entry side X=[3.35, 5.85]) + 3 Clickable Utensil Tandem Drawers!
  box(2.50, 0.82, 0.56, M.wardInner, 4.60, 0.41, 1.78);
  box(2.52, 0.05, 0.62, M.granite, 4.60, 0.845, 1.80);
  [3.80, 4.60, 5.40].forEach(dx => {
    const dTop = box(0.74, 0.28, 0.46, M.kitCab, dx, 0.62, 1.86);
    const dBot = box(0.74, 0.34, 0.46, M.kitCab, dx, 0.26, 1.86);
    registerStorage('kitNorthBase', dTop, 'z', 2.16, 1.86);
    registerStorage('kitNorthBase', dBot, 'z', 2.12, 1.86);
  });
  // 3-Burner Glass Gas Stove centered on North counter (NO CHIMNEY!)
  box(0.76, 0.05, 0.48, M.blackMetal, 4.60, 0.895, 1.80);
  [[-0.22, 0], [0, -0.10], [0.22, 0.04]].forEach(([bx, bz]) => {
    cyl(0.065, 0.075, 0.025, M.chrome, 4.60 + bx, 0.93, 1.80 + bz, 12);
  });
  // North Overhead Cabinets (Hydraulic lift-up shutters!)
  box(2.50, 0.72, 0.34, M.wardInner, 4.60, 1.82, 1.67);
  [3.95, 5.20].forEach(cx => {
    cyl(0.10, 0.08, 0.14, M.whiteApp, cx - 0.16, 1.60, 1.66, 12);
    cyl(0.07, 0.07, 0.18, M.hallAccent, cx + 0.18, 1.62, 1.66, 10);
  });
  [3.35, 4.60].forEach(ox => {
    const pivot = new THREE.Group();
    pivot.position.set(ox + 0.62, 2.16, 1.86);
    box(1.22, 0.68, 0.03, M.kitCab, 0, -0.34, 0, pivot);
    root.add(pivot);
    registerStorage('kitNorthTop', pivot, 'x', -1.25, 0, 'rot');
  });
  box(2.50, 0.62, 0.44, M.kitLoft, 4.60, 2.52, 1.72);
  box(2.42, 0.015, 0.03, M.ledHouseCool, 4.60, 1.45, 1.82);

  // Double-Door Refrigerator Group (FULL body + glass shelves + clickable door moves together!)
  makeFurnGroup('kit_fridge', 6.21, 1.78, 0, {
    name: 'Double-Door Refrigerator', room: 'Kitchen', w: 0.66, d: 0.60, h: 1.80, maxW: 0.95, maxD: 0.80, maxH: 2.15
  }, g => {
    box(0.66, 1.80, 0.56, M.fridgeCool, 0, 0.90, 0, g);
    [0.55, 0.95, 1.35].forEach(fy => box(0.58, 0.02, 0.46, M.glass, 0, fy, 0.02, g, false, false));
    const fridgePivot = new THREE.Group();
    fridgePivot.position.set(0.32, 0.90, 0.31);
    box(0.64, 1.76, 0.04, M.chrome, -0.32, 0, 0, fridgePivot);
    g.add(fridgePivot);
    registerStorage('fridge', fridgePivot, 'y', 1.48, 0, 'rot');
  });
  box(0.66, 0.96, 0.60, M.kitLoft, 6.21, 2.34, 1.80);

  // South Side (starts at X=4.28 so Parents Passage 3.35..4.25 stays WIDE OPEN!)
  // Standing Chrome Pantry Pull-Out (outer group movable anywhere, inner group slides out!)
  const pantryOuter = new THREE.Group();
  pantryOuter.position.set(4.42, 0, 3.50);
  root.add(pantryOuter);
  const pantryGroup = new THREE.Group();
  pantryOuter.add(pantryGroup);
  box(0.26, 2.08, 0.56, M.chrome, 0, 1.06, 0, pantryGroup);
  box(0.28, 2.12, 0.04, M.kitCab, 0, 1.06, -0.29, pantryGroup);
  for (let i = 0; i < 4; i++) cyl(0.055, 0.055, 0.14, M.hallAccent, 0, 0.32 + i * 0.46, 0, 10, pantryGroup);
  tagClickable(pantryGroup, 'pantry');
  registerFurniture('kit_pantry', pantryOuter, {
    name: 'Standing Pantry Pull-Out', room: 'Kitchen', w: 0.28, d: 0.58, h: 2.12, maxW: 0.55, maxD: 0.72, maxH: 2.65
  });
  box(0.28, 0.68, 0.58, M.kitLoft, 4.42, 2.48, 3.50);
  refs.pantryGroup = pantryGroup;

  // Appliance Tower (OTG Oven + Microwave + Air Fryer, X=[4.58, 5.24])
  makeFurnGroup('kit_tower', 4.91, 3.50, 0, {
    name: 'OTG / Microwave / Air-Fryer Tower', room: 'Kitchen', w: 0.66, d: 0.60, h: 2.82, maxW: 1.05, maxD: 0.75, maxH: 2.90
  }, g => {
    box(0.66, 2.82, 0.60, M.kitLoft, 0, 1.41, 0, g);
    box(0.56, 0.42, 0.04, M.blackMetal, 0, 0.98, -0.31, g);
    box(0.56, 0.34, 0.04, M.blackMetal, 0, 1.44, -0.31, g);
    cyl(0.14, 0.13, 0.28, M.charcoal, 0, 1.84, -0.18, 14, g);
  });

  // Sink Counter (X=[5.26, 6.55], right near East window plumbing!)
  box(1.29, 0.82, 0.56, M.wardInner, 5.90, 0.41, 3.52);
  box(1.31, 0.05, 0.62, M.granite, 5.90, 0.845, 3.50);
  const sDrw = box(1.22, 0.64, 0.46, M.kitCab, 5.90, 0.40, 3.44);
  registerStorage('kitSouthBase', sDrw, 'z', 3.16, 3.44);
  box(0.62, 0.04, 0.44, M.chrome, 5.95, 0.87, 3.50);
  cyl(0.015, 0.015, 0.28, M.chrome, 5.95, 1.01, 3.72, 10);
  // South Overhead Cabinet above sink (top-hinged hydraulic lift-up!)
  box(1.29, 0.72, 0.34, M.wardInner, 5.90, 1.82, 3.63);
  const sTopPivot = new THREE.Group();
  sTopPivot.position.set(5.90, 2.16, 3.44);
  box(1.25, 0.68, 0.03, M.kitCab, 0, -0.34, 0, sTopPivot);
  root.add(sTopPivot);
  registerStorage('kitSouthTop', sTopPivot, 'x', 1.25, 0, 'rot');
  box(1.29, 0.62, 0.44, M.kitLoft, 5.90, 2.52, 3.58);
  box(1.22, 0.015, 0.03, M.ledHouseCool, 5.90, 1.45, 3.48);

  buildFan(5.15, FC_DROP, 2.65, 0x3b2f26);

  // ---------- 7. MARVEL ROOM (FULL-WALL SLIDING WARDROBE WEST, DESK EAST, DOOR VISIBLE!) ----------
  box(1.40, 0.012, 1.32, new THREE.MeshStandardMaterial({ map: tex.avengersRug, roughness: 0.92 }), 1.60, 0.008, 7.05, root, false, true);

  // Queen Hydraulic Bed + Clickable Under-Bed Storage Drawer! (Shifted East slightly so spacious!)
  makeFurnGroup('bed_marvel', 1.60, 6.38, 0, {
    name: 'Queen Hydraulic Storage Bed', room: 'Marvel Room', w: 1.50, d: 1.94, h: 1.08, maxW: 1.95, maxD: 2.25, maxH: 1.45
  }, g => {
    box(1.46, 0.32, 1.92, M.marvelWard, 0, 0.16, 0, g);
    const mBedDrw = box(0.95, 0.22, 0.72, M.charcoal, 0.28, 0.15, 0.24, g);
    registerStorage('bedMarvel', mBedDrw, 'x', 0.78, 0.28);
    box(1.40, 0.018, 1.94, M.ledMarvel, 0, 0.03, 0, g);
    box(1.40, 0.18, 1.84, M.marvelBed, 0, 0.41, 0, g);
    box(1.42, 0.10, 1.20, M.marvelBed, 0, 0.48, 0.32, g);
    box(1.50, 1.05, 0.10, M.marvelWard, 0, 0.65, -0.96, g);
    box(0.40, 0.22, 0.18, M.marvelStripe, -0.32, 0.58, -0.66, g).rotation.x = -0.25;
    box(0.40, 0.22, 0.18, new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.8 }), 0.32, 0.58, -0.66, g).rotation.x = -0.25;
  });

  // SCULPTED 3D IRON MAN FACE ABOVE BED HEADBOARD (NO photo frames!) w/ 2 COLOR-CHANGING GLOWING EYES!
  const imGroup = new THREE.Group();
  imGroup.position.set(1.60, 1.72, 5.42);
  root.add(imGroup);
  // Subtle circular halo backing disk with soft metallic sheen
  cyl(0.56, 0.56, 0.025, M.charcoal, 0, 0, 0.01, 32, imGroup).rotation.x = Math.PI / 2;
  // Sculpted crimson outer helmet shell
  const helmetShape = new THREE.Shape();
  helmetShape.moveTo(0, 0.46);
  helmetShape.quadraticCurveTo(0.32, 0.42, 0.34, 0.14);
  helmetShape.lineTo(0.31, -0.18);
  helmetShape.quadraticCurveTo(0.24, -0.44, 0.11, -0.48);
  helmetShape.lineTo(-0.11, -0.48);
  helmetShape.quadraticCurveTo(-0.24, -0.44, -0.31, -0.18);
  helmetShape.lineTo(-0.34, 0.14);
  helmetShape.quadraticCurveTo(-0.32, 0.42, 0, 0.46);
  const redHelmet = new THREE.Mesh(
    new THREE.ExtrudeGeometry(helmetShape, { depth: 0.10, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.02, bevelSegments: 3 }),
    new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.25, metalness: 0.72 })
  );
  redHelmet.position.z = 0.02; redHelmet.castShadow = true; imGroup.add(redHelmet);
  // Side ear armor pods
  box(0.06, 0.22, 0.10, M.brass, -0.34, -0.02, 0.07, imGroup);
  box(0.06, 0.22, 0.10, M.brass, 0.34, -0.02, 0.07, imGroup);
  // Iconic gold faceplate mask
  const faceShape = new THREE.Shape();
  faceShape.moveTo(-0.16, 0.34);
  faceShape.lineTo(-0.07, 0.24);
  faceShape.lineTo(0.07, 0.24);
  faceShape.lineTo(0.16, 0.34);
  faceShape.lineTo(0.25, 0.18);
  faceShape.lineTo(0.24, -0.12);
  faceShape.lineTo(0.17, -0.34);
  faceShape.lineTo(0.10, -0.44);
  faceShape.lineTo(-0.10, -0.44);
  faceShape.lineTo(-0.17, -0.34);
  faceShape.lineTo(-0.24, -0.12);
  faceShape.lineTo(-0.25, 0.18);
  faceShape.closePath();
  const goldMask = new THREE.Mesh(
    new THREE.ExtrudeGeometry(faceShape, { depth: 0.055, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 2 }),
    new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.22, metalness: 0.85 })
  );
  goldMask.position.z = 0.11; goldMask.castShadow = true; imGroup.add(goldMask);
  // Jawline & mouth slit detailing
  box(0.22, 0.022, 0.02, M.charcoal, 0, -0.27, 0.185, imGroup);
  box(0.10, 0.015, 0.02, M.charcoal, -0.15, -0.21, 0.18, imGroup).rotation.z = 0.45;
  box(0.10, 0.015, 0.02, M.charcoal, 0.15, -0.21, 0.18, imGroup).rotation.z = -0.45;
  // 2 GLOWING COLOR-CHANGING LED EYES! (Controlled by RGB theme switcher & clickable!)
  const ironmanEyesMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x38bdf8, emissiveIntensity: 3.2, roughness: 0.1 });
  const eyeL = box(0.13, 0.042, 0.026, ironmanEyesMat, -0.115, 0.06, 0.182, imGroup, false, false);
  eyeL.rotation.z = -0.18;
  const eyeR = box(0.13, 0.042, 0.026, ironmanEyesMat, 0.115, 0.06, 0.182, imGroup, false, false);
  eyeR.rotation.z = 0.18;
  // Glowing eye spill point light
  const eyeLight = new THREE.PointLight(0x38bdf8, 1.8, 3.8, 1.5);
  eyeLight.position.set(0, 0.06, 0.42);
  imGroup.add(eyeLight);
  tagClickable(imGroup, 'ironman_eyes');
  registerFurniture('ironman_face', imGroup, {
    name: '3D Iron Man Glowing-Eye Mask', room: 'Marvel Room', w: 0.74, d: 0.20, h: 0.94, maxW: 1.35, maxD: 0.35, maxH: 1.45
  });
  refs.ironmanEyesMat = ironmanEyesMat;
  refs.ironmanEyeLight = eyeLight;

  // FULL-WALL THEMED SLIDING WARDROBE (WEST WALL, 3.20 m long!)
  buildSlidingWardrobe({
    x: 0.28, z: 7.02, rotY: Math.PI / 2, width: 3.16, depth: 0.52,
    doorTex: tex.wardMarvelTex, loftMat: M.marvelWard, trimMat: M.chrome, key: 'marvel'
  });
  // Pull-Out LED Mirror beside wardrobe (outer group movable, inner group slides out!)
  box(0.52, 2.18, 0.54, M.walnut, 0.28, 1.09, 8.92);
  for (let i = 0; i < 3; i++) box(0.30, 0.025, 0.44, M.marvelWard, 0.20, 1.05 + i * 0.34, 8.92);
  const mirrorOuter = new THREE.Group();
  mirrorOuter.position.set(0.58, 0, 8.92);
  root.add(mirrorOuter);
  const mirrorGroup = new THREE.Group();
  mirrorOuter.add(mirrorGroup);
  box(0.05, 2.14, 0.50, M.marvelWard, 0, 1.07, 0, mirrorGroup);
  box(0.055, 1.96, 0.40, M.mirror, 0.005, 1.07, 0, mirrorGroup);
  box(0.058, 2.02, 0.02, M.ledMarvelGold, 0.005, 1.07, -0.20, mirrorGroup);
  box(0.058, 2.02, 0.02, M.ledMarvelGold, 0.005, 1.07, 0.20, mirrorGroup);
  tagClickable(mirrorGroup, 'mirror');
  refs.mirrorGroup = mirrorGroup;
  registerFurniture('marvel_mirror', mirrorOuter, {
    name: 'Pull-Out LED Dressing Mirror', room: 'Marvel Room', w: 0.50, d: 0.06, h: 2.14, maxW: 0.78, maxD: 0.20, maxH: 2.40
  });
  buildStool(0.84, 8.92, M.charcoal, 'marvel_stool', 'Marvel Room', 'Round Storage Ottoman Stool');

  // Slimmer Gaming Desk on OPPOSITE EAST WALL (more spacious!)
  makeFurnGroup('marvel_desk', 2.90, 8.15, 0, {
    name: 'Gaming Desk & Monitor Setup', room: 'Marvel Room', w: 0.54, d: 1.48, h: 1.22, maxW: 0.80, maxD: 2.10, maxH: 1.55
  }, g => {
    box(0.54, 0.05, 1.48, M.marvelWard, 0, 0.74, 0, g);
    box(0.50, 0.72, 0.30, M.marvelWard, 0, 0.36, -0.59, g);
    box(0.50, 0.72, 0.30, M.marvelWard, 0, 0.36, 0.59, g);
    box(0.03, 0.02, 1.44, M.ledMarvel, 0.22, 0.76, 0, g);
    box(0.04, 0.34, 0.74, M.blackMetal, 0.14, 1.05, -0.03, g);
    box(0.045, 0.30, 0.70, M.ledMarvelGold, 0.135, 1.05, -0.03, g);
    box(0.40, 0.42, 0.20, M.charcoal, 0.02, 0.97, -0.57, g);
    box(0.02, 0.34, 0.14, M.ledMarvel, -0.18, 0.97, -0.57, g);
  });
  const gChair = new THREE.Group();
  gChair.position.set(2.38, 0, 8.12); gChair.rotation.y = -Math.PI / 2; root.add(gChair);
  cyl(0.22, 0.26, 0.06, M.blackMetal, 0, 0.12, 0, 10, gChair);
  cyl(0.03, 0.03, 0.34, M.blackMetal, 0, 0.29, 0, 10, gChair);
  box(0.44, 0.07, 0.42, M.charcoal, 0, 0.48, 0, gChair);
  box(0.42, 0.64, 0.08, M.marvelStripe, 0, 0.82, 0.17, gChair);
  registerFurniture('marvel_chair', gChair, {
    name: 'Ergonomic Gaming Chair', room: 'Marvel Room', w: 0.52, d: 0.52, h: 1.16, maxW: 0.75, maxD: 0.75, maxH: 1.40
  });
  cyl(0.11, 0.10, 0.24, M.marvelStripe, 3.08, 1.72, 8.60, 16);
  box(0.14, 0.14, 0.12, M.brass, 3.06, 1.70, 8.60);
  box(0.02, 0.025, 0.09, new THREE.MeshBasicMaterial({ color: 0x38bdf8 }), 2.98, 1.72, 8.60, root, false, false);
  box(0.20, 0.03, 0.98, M.marvelWard, 3.06, 1.50, 7.86);
  box(0.18, 0.015, 0.94, M.ledMarvel, 3.06, 1.48, 7.86);

  buildFan(1.60, FC_DROP, 7.35, 0x181a1e);
  // AC moved directly ABOVE South full-wall window for easy exterior ducting!
  buildAC(1.60, 2.54, 9.30, Math.PI, true, 'ac_marvel', 'Marvel Room');
  const mLight1 = new THREE.PointLight(0xef4444, 3.2, 8.0, 1.2);
  mLight1.position.set(1.60, 2.40, 7.25); root.add(mLight1);
  const mLight2 = new THREE.PointLight(0x38bdf8, 2.6, 7.0, 1.2);
  mLight2.position.set(2.35, 1.75, 8.10); root.add(mLight2);
  refs.marvelLights.push(mLight1, mLight2);
  addHouseLight(1.60, 2.20, 6.95, 2.1, 6.8, 0xfff3e4);

  // ---------- 8. PARENTS MASTER (FULL-WALL SLIDING WARDROBE EAST, DESK WEST!) ----------
  buildSlidingWardrobe({
    x: 6.27, z: 7.00, rotY: -Math.PI / 2, width: 3.12, depth: 0.52,
    doorTex: tex.wardParentsTex, loftMat: M.walnut, trimMat: M.parentsTrim, key: 'parents'
  });
  makeFurnGroup('parents_vanity', 6.33, 8.92, 0, {
    name: 'Backlit Arched Vanity Mirror', room: "Parents' Master", w: 0.42, d: 0.62, h: 2.04, maxW: 0.62, maxD: 0.95, maxH: 2.40
  }, g => {
    box(0.40, 0.78, 0.60, M.parentsWard, 0, 0.39, 0, g);
    box(0.42, 0.03, 0.62, M.darkMarble, 0, 0.80, 0, g);
    box(0.04, 1.18, 0.54, M.mirror, 0.17, 1.44, 0, g);
    box(0.045, 1.22, 0.58, M.parentsTrim, 0.18, 1.44, 0, g);
  });

  // Royal Bed + Clickable Under-Bed Storage Drawer!
  makeFurnGroup('bed_parents', 5.02, 6.38, 0, {
    name: 'Royal Bed (Under-Bed Storage)', room: "Parents' Master", w: 1.64, d: 1.94, h: 1.31, maxW: 2.05, maxD: 2.25, maxH: 1.65
  }, g => {
    box(1.52, 0.34, 1.94, M.walnut, 0, 0.17, 0, g);
    const pBedDrw = box(0.95, 0.22, 0.72, M.parentsWard, -0.28, 0.16, 0.24, g);
    registerStorage('bedParents', pBedDrw, 'x', -0.80, -0.28);
    box(1.46, 0.19, 1.86, M.linenWarm, 0, 0.43, 0, g);
    box(1.48, 0.10, 1.22, M.parentsAccent, 0, 0.50, 0.32, g);
    box(1.64, 1.18, 0.10, M.parentsAccent, 0, 0.72, -0.96, g);
  });
  box(0.03, 2.2, 0.03, M.parentsTrim, 4.18, 1.1, 5.39);
  box(0.03, 2.2, 0.03, M.parentsTrim, 5.86, 1.1, 5.39);
  [4.12, 5.88].forEach(bx => {
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 14), M.ledHouse);
    orb.position.set(bx, 1.55, 5.62); root.add(orb);
  });

  // Dad's Foldable Work Desk on West Wall
  const deskFrame = new THREE.Group();
  deskFrame.position.set(3.39, 0.75, 8.05); root.add(deskFrame);
  box(0.07, 1.12, 0.96, M.walnut, 0, 0.44, 0, deskFrame);
  box(0.08, 1.16, 1.00, M.parentsTrim, -0.005, 0.44, 0, deskFrame);
  const deskLeaf = new THREE.Group();
  deskLeaf.position.set(0.04, 0, 0);
  box(0.50, 0.035, 0.88, M.oak, 0.25, 0, 0, deskLeaf);
  box(0.24, 0.018, 0.34, M.charcoal, 0.26, 0.028, 0, deskLeaf);
  box(0.016, 0.22, 0.34, M.charcoal, 0.15, 0.13, 0, deskLeaf).rotation.z = 0.22;
  tagClickable(deskLeaf, 'desk');
  deskFrame.add(deskLeaf);
  refs.deskLeaf = deskLeaf;
  registerFurniture('parents_desk', deskFrame, {
    name: 'Foldable Laptop Work Desk', room: "Parents' Master", w: 0.54, d: 0.96, h: 1.16, maxW: 0.80, maxD: 1.50, maxH: 1.45
  });
  buildStool(4.02, 8.05, M.parentsAccent, 'parents_stool', "Parents' Master", 'Shared Desk & Vanity Stool');

  buildFan(4.95, FC_DROP, 7.35, 0xb48a54);
  // AC moved directly ABOVE South full-wall window for easy exterior ducting!
  buildAC(4.95, 2.54, 9.30, Math.PI, false, 'ac_parents', "Parents' Master");
  box(2.35, 0.003, 0.04, M.parentsTrim, 5.05, 0.003, 9.02, root, false, true);

  // ---------- 9. GRANDPARENTS MASTER (CHAIR REMOVED, FULL-WALL SLIDING WARDROBE WEST!) ----------
  box(0.56, 0.004, 1.95, M.oak, -1.96, 0.003, 0.25, root, false, true);
  box(0.52, 0.004, 1.25, M.oak, -1.92, 0.003, -0.32, root, false, true);

  // Low Ergonomic Double Bed + Clickable Easy-Pull Under-Bed Drawer! (Centered spaciously!)
  makeFurnGroup('bed_gp', -2.92, 0.30, 0, {
    name: 'Low Ergonomic Bed (Senior-Safe)', room: "Grandparents' Master", w: 1.68, d: 1.94, h: 1.10, maxW: 2.05, maxD: 2.25, maxH: 1.38
  }, g => {
    box(1.56, 0.28, 1.94, M.oak, 0, 0.14, 0, g);
    const gBedDrw = box(0.95, 0.20, 0.72, M.hallCab, 0.30, 0.13, 0.26, g);
    registerStorage('bedGP', gBedDrw, 'x', 0.78, 0.30);
    box(1.50, 0.016, 1.96, M.ledHouse, 0, 0.025, 0, g);
    box(1.50, 0.17, 1.86, M.linenWarm, 0, 0.36, 0, g);
    box(1.52, 0.09, 1.24, M.gpAccent, 0, 0.43, 0.30, g);
    box(1.68, 0.96, 0.12, M.linenWarm, 0, 0.62, -1.00, g);
  });
  [-3.94, -1.90].forEach((bx, idx) => {
    makeFurnGroup(`gp_nightstand_${idx}`, bx, -0.50, 0, {
      name: `Bedside Table #${idx + 1}`, room: "Grandparents' Master", w: 0.34, d: 0.34, h: 0.58, maxW: 0.60, maxD: 0.55, maxH: 0.75
    }, g => {
      box(0.34, 0.42, 0.34, M.oak, 0, 0.21, 0, g);
      cyl(0.075, 0.085, 0.15, M.ledHouse, 0, 0.50, 0, 12, g);
    });
  });

  // FULL-WALL SLIDING WARDROBE ON WEST WALL (3.30 m long, NO armchair/ottoman!)
  buildSlidingWardrobe({
    x: -4.54, z: 1.00, rotY: Math.PI / 2, width: 3.24, depth: 0.52,
    doorTex: tex.wardGPTex, loftMat: M.hallCab, trimMat: M.brass, key: 'gp', senior: true
  });
  makeFurnGroup('gp_vanity', -4.60, 3.04, 0, {
    name: 'Dressing Vanity & Mirror', room: "Grandparents' Master", w: 0.40, d: 0.58, h: 1.98, maxW: 0.62, maxD: 0.90, maxH: 2.35
  }, g => {
    box(0.40, 0.76, 0.58, M.hallCab, 0, 0.38, 0, g);
    box(0.04, 1.16, 0.52, M.mirror, -0.18, 1.40, 0, g);
  });
  buildStool(-4.18, 3.04, M.gpAccent, 'gp_stool', "Grandparents' Master", 'Round Sage Vanity Stool');

  buildFan(-3.16, FC_DROP, 1.35, 0xd8c3a5);
  // AC moved directly ABOVE South full-wall window for easy exterior ducting!
  buildAC(-3.16, 2.54, 3.50, Math.PI, false, 'ac_gp', "Grandparents' Master");

  // ---------- 10. FALSE CEILINGS ----------
  box(5.30, 0.10, 3.05, M.ceiling, 2.65, FC_DROP + 0.05, -0.175, ceilingGroup, false, true);
  box(5.10, 0.02, 0.04, M.ledHouse, 2.65, FC_DROP, -1.62, ceilingGroup, false, false);
  box(5.10, 0.02, 0.04, M.ledHouse, 2.65, FC_DROP, 1.26, ceilingGroup, false, false);
  [[1.4, -0.2, 0.55], [2.65, -0.2, 0.55], [3.95, -0.2, 0.55]].forEach(([lx, lz, rot]) => {
    box(0.95, 0.02, 0.05, M.ledHouseCool, lx, FC_DROP - 0.005, lz, ceilingGroup, false, false).rotation.y = rot;
  });
  addHouseLight(1.65, 2.45, -0.2, 1.9, 8.0);
  addHouseLight(4.10, 2.45, -0.2, 1.9, 8.0);

  box(3.20, 0.10, 2.45, M.ceiling, 1.60, FC_DROP + 0.05, 2.575, ceilingGroup, false, true);
  box(3.20, 0.10, 2.30, M.ceiling, 4.95, FC_DROP + 0.05, 2.65, ceilingGroup, false, true);
  box(2.10, 0.02, 0.08, M.ledHouseCool, 5.15, FC_DROP - 0.005, 2.65, ceilingGroup, false, false);
  addHouseLight(5.15, 2.45, 2.65, 1.7, 6.0);

  box(3.20, 0.12, 3.98, M.ceilingDark, 1.60, FC_DROP + 0.06, 7.34, ceilingGroup, false, true);
  box(2.20, 0.02, 0.05, M.ledMarvel, 1.60, FC_DROP - 0.005, 6.05, ceilingGroup, false, false);
  box(2.20, 0.02, 0.05, M.ledMarvel, 1.60, FC_DROP - 0.005, 8.65, ceilingGroup, false, false);
  box(0.05, 0.02, 2.65, M.ledMarvel, 0.50, FC_DROP - 0.005, 7.35, ceilingGroup, false, false);
  box(0.05, 0.02, 2.65, M.ledMarvel, 2.70, FC_DROP - 0.005, 7.35, ceilingGroup, false, false);
  const aRing = new THREE.Mesh(new THREE.RingGeometry(0.54, 0.62, 40), M.ledMarvelGold);
  aRing.rotation.x = Math.PI / 2; aRing.position.set(1.60, FC_DROP - 0.012, 7.35);
  ceilingGroup.add(aRing);
  box(0.075, 0.02, 1.18, M.ledMarvelGold, 1.38, FC_DROP - 0.012, 7.36, ceilingGroup, false, false).rotation.y = 0.34;
  box(0.075, 0.02, 0.96, M.ledMarvelGold, 1.79, FC_DROP - 0.012, 7.32, ceilingGroup, false, false).rotation.y = -0.14;
  box(0.56, 0.02, 0.075, M.ledMarvelGold, 1.60, FC_DROP - 0.012, 7.46, ceilingGroup, false, false);

  box(3.20, 0.10, 3.98, M.ceiling, 4.95, FC_DROP + 0.05, 7.34, ceilingGroup, false, true);
  box(2.20, 0.02, 0.04, M.ledHouse, 4.95, FC_DROP - 0.005, 6.10, ceilingGroup, false, false);
  box(2.20, 0.02, 0.04, M.ledHouse, 4.95, FC_DROP - 0.005, 8.58, ceilingGroup, false, false);
  addHouseLight(4.95, 2.45, 7.35, 2.0, 7.0);

  box(3.32, 0.10, 4.30, M.ceiling, -3.16, FC_DROP + 0.05, 1.37, ceilingGroup, false, true);
  box(2.35, 0.02, 0.04, M.ledHouse, -3.16, FC_DROP - 0.005, 0.12, ceilingGroup, false, false);
  box(2.35, 0.02, 0.04, M.ledHouse, -3.16, FC_DROP - 0.005, 2.58, ceilingGroup, false, false);
  addHouseLight(-3.16, 2.45, 1.35, 2.0, 7.5);

  box(1.52, 0.10, 1.00, M.ceiling, -0.75, FC_DROP + 0.05, -0.30, ceilingGroup, false, true);
  box(1.28, 0.10, 2.22, M.ceiling, -0.66, FC_DROP + 0.05, 1.28, ceilingGroup, false, true);
  box(3.27, 0.10, 1.55, M.ceiling, 1.60, FC_DROP + 0.05, 4.58, ceilingGroup, false, true);
  box(3.35, 0.10, 1.55, M.ceiling, 4.95, FC_DROP + 0.05, 4.58, ceilingGroup, false, true);

  return { root, ceilingGroup, refs };
}
