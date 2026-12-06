import * as THREE from './three.module.js';

// ================= Shared Geometry & Procedural Texture Helpers =================
function makeRoundedRectShape(w, h, r) {
  const hw = w / 2;
  const hh = h / 2;
  const rad = Math.min(r, hw * 0.45, hh * 0.45);
  const s = new THREE.Shape();
  s.moveTo(-hw + rad, -hh);
  s.lineTo(hw - rad, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + rad);
  s.lineTo(hw, hh - rad);
  s.quadraticCurveTo(hw, hh, hw - rad, hh);
  s.lineTo(-hw + rad, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - rad);
  s.lineTo(-hw, -hh + rad);
  s.quadraticCurveTo(-hw, -hh, -hw + rad, -hh);
  return s;
}

function makeCurvedPlaneGeo(w, h, curved, curveDepth = 0.095) {
  const segs = curved ? 22 : 1;
  const geo = new THREE.PlaneGeometry(w, h, segs, 1);
  if (curved) {
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const norm = x / (w / 2);
      pos.setZ(i, curveDepth * (norm * norm));
    }
    geo.computeVertexNormals();
  }
  return geo;
}

function curveZ(x, halfW, curved, curveDepth = 0.095) {
  if (!curved || halfW <= 0) return 0;
  const norm = x / halfW;
  return curveDepth * (norm * norm);
}

// Cached procedural studio textures (built once, zero runtime allocation)
let _softShadowTex = null;
function getSoftShadowTex() {
  if (_softShadowTex) return _softShadowTex;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  g.addColorStop(0.0, 'rgba(2, 3, 7, 0.94)');
  g.addColorStop(0.36, 'rgba(2, 3, 7, 0.78)');
  g.addColorStop(0.64, 'rgba(2, 3, 7, 0.38)');
  g.addColorStop(0.84, 'rgba(2, 3, 7, 0.11)');
  g.addColorStop(1.0, 'rgba(2, 3, 7, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  _softShadowTex = new THREE.CanvasTexture(c);
  return _softShadowTex;
}

function makeShadowPlane(w, d, opacity = 0.55) {
  const mat = new THREE.MeshBasicMaterial({
    map: getSoftShadowTex(),
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const geo = new THREE.PlaneGeometry(w, d);
  geo.rotateX(-Math.PI / 2);
  return new THREE.Mesh(geo, mat);
}

let _wallGlowTex = null;
function getWallGlowTex() {
  if (_wallGlowTex) return _wallGlowTex;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 63);
  g.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
  g.addColorStop(0.28, 'rgba(255, 245, 236, 0.62)');
  g.addColorStop(0.58, 'rgba(255, 238, 224, 0.22)');
  g.addColorStop(0.82, 'rgba(255, 232, 214, 0.05)');
  g.addColorStop(1.0, 'rgba(255, 232, 214, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  _wallGlowTex = new THREE.CanvasTexture(c);
  return _wallGlowTex;
}

let _walnutSlatTex = null;
function getWalnutSlatTex() {
  if (_walnutSlatTex) return _walnutSlatTex;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#3b2e26';
  ctx.fillRect(0, 0, 128, 256);
  // Subtle smoked dark-walnut vertical grain fibers
  for (let x = 0; x < 128; x++) {
    const wave = Math.sin(x * 0.27) * 9 + Math.cos(x * 0.11) * 6;
    const n = ((x * 29) % 14) - 7;
    const r = Math.max(24, Math.min(82, 56 + wave + n));
    const g = Math.max(18, Math.min(64, 43 + wave * 0.78 + n * 0.8));
    const b = Math.max(15, Math.min(54, 35 + wave * 0.62 + n * 0.7));
    ctx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
    ctx.fillRect(x, 0, 1, 256);
  }
  for (let i = 0; i < 160; i++) {
    const x = (i * 19) % 128;
    const y = (i * 47) % 256;
    const len = 36 + (i % 90);
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,220,195,0.045)' : 'rgba(6,4,3,0.14)';
    ctx.fillRect(x, y, 1 + (i % 2), len);
  }
  _walnutSlatTex = new THREE.CanvasTexture(c);
  _walnutSlatTex.colorSpace = THREE.SRGBColorSpace;
  _walnutSlatTex.wrapS = THREE.RepeatWrapping;
  _walnutSlatTex.wrapT = THREE.RepeatWrapping;
  _walnutSlatTex.repeat.set(1, 2);
  return _walnutSlatTex;
}

let _dacOledTex = null;
function getDacOledTex() {
  if (_dacOledTex) return _dacOledTex;
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 56;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#05070b';
  ctx.fillRect(0, 0, 160, 56);
  // Subtle crisp border glow
  ctx.strokeStyle = 'rgba(217, 119, 87, 0.28)';
  ctx.lineWidth = 2;
  ctx.strokeRect(2, 2, 156, 52);
  // Audiophile sample rate & dB readout
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 15px monospace';
  ctx.fillText('-14.5 dB', 10, 22);
  ctx.fillStyle = '#d97757';
  ctx.font = 'bold 10px monospace';
  ctx.fillText('PCM 384k', 98, 21);
  // Stereo segmented VU level meter bars
  const barsL = 13;
  const barsR = 11;
  for (let i = 0; i < 16; i++) {
    const bx = 10 + i * 8.8;
    const peakCol = i >= 13 ? '#f43f5e' : i >= 10 ? '#f4a261' : '#d97757';
    ctx.fillStyle = i < barsL ? peakCol : 'rgba(255,255,255,0.09)';
    ctx.fillRect(bx, 31, 6.2, 6);
    ctx.fillStyle = i < barsR ? peakCol : 'rgba(255,255,255,0.09)';
    ctx.fillRect(bx, 40, 6.2, 6);
  }
  _dacOledTex = new THREE.CanvasTexture(c);
  _dacOledTex.colorSpace = THREE.SRGBColorSpace;
  return _dacOledTex;
}

// ================= Ergonomic Mouse Parametric Surface Helpers =================
const MOUSE_LEN = 0.116;
const MOUSE_Z0 = -MOUSE_LEN / 2; // nose (-0.058)
const MOUSE_BASE_Y = 0.0046;
const MOUSE_PEAK_H = 0.0312;

function mouseHalfWidth(u) {
  const uc = Math.max(0, Math.min(1, u));
  const env = Math.pow(Math.sin(Math.PI * uc), 0.56);
  const waist =
    1.0
    - 0.105 * Math.exp(-Math.pow((uc - 0.39) / 0.16, 2))
    + 0.075 * Math.exp(-Math.pow((uc - 0.74) / 0.22, 2));
  return 0.0305 * env * waist;
}

function mouseSpineHeight(u) {
  const uc = Math.max(0.0001, Math.min(0.9999, u));
  // Smooth asymmetric ergonomic profile peaking at u ~ 0.577 (palm dome), low sloping front hood
  const norm = (Math.pow(uc, 0.75) * Math.pow(1 - uc, 0.55)) / 0.413;
  return MOUSE_PEAK_H * Math.min(1.02, norm);
}

function makeSculptedMouseShellGeo() {
  const segU = 22;
  const segV = 16;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let iu = 0; iu <= segU; iu++) {
    const u = iu / segU;
    const z = MOUSE_Z0 + u * MOUSE_LEN;
    const hw = mouseHalfWidth(u);
    const sh = mouseSpineHeight(u);

    // Front finger-comfort groove & recessed center scroll channel weight
    const clickZone = Math.exp(-Math.pow((u - 0.20) / 0.13, 2));
    const wellZone = Math.exp(-Math.pow((u - 0.25) / 0.095, 2));

    for (let iv = 0; iv <= segV; iv++) {
      const v = iv / segV; // 0 (right skirt) -> 0.5 (center spine) -> 1 (left skirt)
      const theta = v * Math.PI;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      // Slight superellipse shoulder fullness on the upper deck
      const x = hw * Math.sign(cosT) * Math.pow(Math.abs(cosT), 0.90);
      let y = MOUSE_BASE_Y + sh * Math.pow(sinT, 0.76);

      // Gentle ergonomic L/R finger comfort concavity on the sloping front hood
      const fingerGroove = Math.exp(-Math.pow((Math.abs(cosT) - 0.44) / 0.22, 2));
      y -= 0.0010 * clickZone * fingerGroove * sinT;

      // Subtle center recess for flush scroll wheel well
      const centerChannel = Math.exp(-Math.pow(cosT / 0.16, 2));
      y -= 0.0028 * wellZone * centerChannel;

      positions.push(x, y, z);
      uvs.push(v, u);
    }
  }

  const stride = segV + 1;
  for (let iu = 0; iu < segU; iu++) {
    for (let iv = 0; iv < segV; iv++) {
      const a = iu * stride + iv;
      const b = (iu + 1) * stride + iv;
      const c = (iu + 1) * stride + iv + 1;
      const d = iu * stride + iv + 1;
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function makeMouseBaseGeo() {
  const pts = [];
  const steps = 20;
  // Right edge nose->tail
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const z = MOUSE_Z0 + u * MOUSE_LEN;
    const x = mouseHalfWidth(u) * 0.93;
    pts.push(new THREE.Vector2(x, -z));
  }
  // Left edge tail->nose
  for (let i = steps - 1; i >= 1; i--) {
    const u = i / steps;
    const z = MOUSE_Z0 + u * MOUSE_LEN;
    const x = -mouseHalfWidth(u) * 0.93;
    pts.push(new THREE.Vector2(x, -z));
  }
  const shape = new THREE.Shape(pts);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.0036,
    bevelEnabled: true,
    bevelThickness: 0.0008,
    bevelSize: 0.0009,
    bevelSegments: 1,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, 0.0018, 0);
  return geo;
}

// ================= 1. Executive Architectural Studio Desk, Slat Wall & Audio =================
export function buildDeskEnvironment3D({ deskGroup, TEX, deskRgbMat, box }) {
  // Subtle studio floor plane + soft radial contact shadow under desk (y = -0.76)
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x07080b,
    roughness: 0.92,
    metalness: 0.05,
  });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(7.2, 48), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.76;
  deskGroup.add(floor);

  const deskShadow = makeShadowPlane(3.25, 1.88, 0.64);
  deskShadow.position.set(0.08, -0.758, 0.0);
  deskGroup.add(deskShadow);

  // Materials
  const topMat = new THREE.MeshStandardMaterial({
    color: 0x161922,
    map: TEX.deskSlate,
    bumpMap: TEX.deskSlate,
    bumpScale: 0.0022,
    roughness: 0.48,
    metalness: 0.22,
  });
  const legMat = new THREE.MeshStandardMaterial({
    color: 0x1f2430,
    map: TEX.brushed,
    bumpMap: TEX.brushed,
    bumpScale: 0.0014,
    roughness: 0.30,
    metalness: 0.85,
  });
  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x12151c,
    roughness: 0.48,
    metalness: 0.72,
  });
  const copperTrimMat = new THREE.MeshStandardMaterial({
    color: 0xd97757,
    map: TEX.brushed,
    roughness: 0.24,
    metalness: 0.92,
  });
  const rubberMat = new THREE.MeshStandardMaterial({
    color: 0x0d0f14,
    roughness: 0.88,
    metalness: 0.05,
  });

  // ---- Architectural Acoustic Slat Studio Wall (behind desk at z = -0.66) ----
  const wallW = 4.6;
  const wallH = 2.4;
  const wallX = 0.08;
  const wallY = 0.42;
  const wallZ = -0.66;

  const feltWallMat = new THREE.MeshStandardMaterial({
    color: 0x0b0d12,
    map: TEX.clothPad,
    bumpMap: TEX.clothPad,
    bumpScale: 0.0035,
    roughness: 0.96,
    metalness: 0.02,
  });
  // Front-facing backing panel so front/side studio renders look solid while rear orbit stays unobstructed
  const feltBacking = new THREE.Mesh(new THREE.PlaneGeometry(wallW, wallH), feltWallMat);
  feltBacking.position.set(wallX, wallY, wallZ - 0.004);
  deskGroup.add(feltBacking);

  // Subtle architectural brushed-charcoal wall trim & baseboard plinth
  box(wallW + 0.04, 0.024, 0.030, darkSteelMat, wallX, wallY + wallH / 2 + 0.008, wallZ + 0.006, deskGroup);
  box(wallW + 0.04, 0.052, 0.032, darkSteelMat, wallX, -0.734, wallZ + 0.008, deskGroup);
  box(0.022, wallH, 0.028, darkSteelMat, wallX - wallW / 2 - 0.006, wallY, wallZ + 0.005, deskGroup);
  box(0.022, wallH, 0.028, darkSteelMat, wallX + wallW / 2 + 0.006, wallY, wallZ + 0.005, deskGroup);

  // Vertical dark-walnut / brushed-charcoal acoustic wood slats (single InstancedMesh = 1 draw call!)
  const slatCount = 66;
  const slatPitch = 0.068;
  const slatW = 0.038;
  const slatH = wallH - 0.04;
  const slatD = 0.022;
  const slatTex = getWalnutSlatTex();
  const slatMat = new THREE.MeshStandardMaterial({
    color: 0x3a2d25,
    map: slatTex,
    bumpMap: slatTex,
    bumpScale: 0.0018,
    roughness: 0.72,
    metalness: 0.06,
  });
  const slatGeo = new THREE.BoxGeometry(slatW, slatH, slatD);
  const slatsMesh = new THREE.InstancedMesh(slatGeo, slatMat, slatCount);
  const slatDummy = new THREE.Object3D();
  const firstSlatX = wallX - ((slatCount - 1) * slatPitch) / 2;
  for (let i = 0; i < slatCount; i++) {
    slatDummy.position.set(firstSlatX + i * slatPitch, wallY + 0.01, wallZ + 0.008);
    slatDummy.updateMatrix();
    slatsMesh.setMatrixAt(i, slatDummy.matrix);
  }
  slatsMesh.instanceMatrix.needsUpdate = true;
  deskGroup.add(slatsMesh);

  // ---- Soft Radial Ambient Wall-Wash Glow behind Rear Desk RGB Strip (z = -0.63) ----
  const glowTex = getWallGlowTex();
  const fallbackOffColor = new THREE.Color(0x000000);

  const wallWashWideMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xd97757,
    transparent: true,
    opacity: 0.28,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const wallWashWide = new THREE.Mesh(new THREE.PlaneGeometry(3.55, 1.12), wallWashWideMat);
  wallWashWide.position.set(wallX, 0.16, -0.631);
  wallWashWide.onBeforeRender = () => {
    const on = deskRgbMat && deskRgbMat.emissiveIntensity > 0.05;
    wallWashWideMat.color.copy(on ? deskRgbMat.emissive : fallbackOffColor);
    wallWashWideMat.opacity = on ? 0.28 : 0.0;
  };
  deskGroup.add(wallWashWide);

  const wallWashCoreMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xd97757,
    transparent: true,
    opacity: 0.40,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const wallWashCore = new THREE.Mesh(new THREE.PlaneGeometry(2.85, 0.34), wallWashCoreMat);
  wallWashCore.position.set(wallX, 0.035, -0.629);
  wallWashCore.onBeforeRender = () => {
    const on = deskRgbMat && deskRgbMat.emissiveIntensity > 0.05;
    wallWashCoreMat.color.copy(on ? deskRgbMat.emissive : fallbackOffColor);
    wallWashCoreMat.opacity = on ? 0.40 : 0.0;
  };
  deskGroup.add(wallWashCore);

  // ---- Chamfered/Beveled Dark Graphite-Slate Tabletop (2.65 x 0.042 x 1.08 centered at x=0.08, y=0, z=0) ----
  const topShape = makeRoundedRectShape(2.64, 1.07, 0.032);
  const topGeo = new THREE.ExtrudeGeometry(topShape, {
    depth: 0.032,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 2,
    curveSegments: 6,
  });
  topGeo.translate(0, 0, -0.016);
  const topUv = topGeo.attributes.uv;
  if (topUv) {
    for (let i = 0; i < topUv.count; i++) {
      topUv.setXY(i, topUv.getX(i) * 0.38, topUv.getY(i) * 0.38);
    }
  }
  const tabletop = new THREE.Mesh(topGeo, topMat);
  tabletop.rotation.x = -Math.PI / 2;
  tabletop.position.set(0.08, 0, 0);
  deskGroup.add(tabletop);

  // ---- Soft Radial Contact Shadows on Desk Surface (y = 0.0215) ----
  const pcShadow = makeShadowPlane(0.48, 0.68, 0.64);
  pcShadow.position.set(0.76, 0.0215, 0.04);
  pcShadow.rotation.y = -0.34;
  deskGroup.add(pcShadow);

  const monShadow = makeShadowPlane(0.48, 0.30, 0.54);
  monShadow.position.set(-0.24, 0.0215, -0.22);
  monShadow.rotation.y = 0.08;
  deskGroup.add(monShadow);

  const spkLShadow = makeShadowPlane(0.24, 0.26, 0.56);
  spkLShadow.position.set(-0.95, 0.0215, -0.18);
  spkLShadow.rotation.y = 0.16;
  deskGroup.add(spkLShadow);

  const spkRShadow = makeShadowPlane(0.24, 0.26, 0.56);
  spkRShadow.position.set(0.34, 0.0215, -0.18);
  spkRShadow.rotation.y = -0.16;
  deskGroup.add(spkRShadow);

  const padShadow = makeShadowPlane(1.18, 0.52, 0.36);
  padShadow.position.set(-0.22, 0.0215, 0.14);
  deskGroup.add(padShadow);

  const dacShadow = makeShadowPlane(0.165, 0.135, 0.52);
  dacShadow.position.set(0.22, 0.0215, -0.02);
  dacShadow.rotation.y = -0.10;
  deskGroup.add(dacShadow);

  // Subtle recessed metallic under-apron frame beneath tabletop
  box(2.54, 0.012, 0.98, darkSteelMat, 0.08, -0.025, 0, deskGroup);

  // Brushed copper front inlay strip + recessed reveal groove
  box(2.58, 0.009, 0.004, darkSteelMat, 0.08, 0.004, 0.539, deskGroup);
  box(2.56, 0.0055, 0.006, copperTrimMat, 0.08, 0.004, 0.5415, deskGroup);
  box(0.035, 0.0055, 0.006, copperTrimMat, 0.08 - 1.29, 0.004, 0.538, deskGroup);
  box(0.035, 0.0055, 0.006, copperTrimMat, 0.08 + 1.29, 0.004, 0.538, deskGroup);

  // Two flush metallic desk cable grommets (left & right rear)
  const grommetPositions = [
    [-0.68, -0.42],
    [0.56, -0.42],
  ];
  grommetPositions.forEach(([gx, gz]) => {
    const g = new THREE.Group();
    g.position.set(gx, 0.0216, gz);
    const outerRing = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.040, 0.004, 24), legMat);
    g.add(outerRing);
    const innerHole = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.029, 0.0046, 20), rubberMat);
    g.add(innerHole);
    const copperAccent = new THREE.Mesh(new THREE.TorusGeometry(0.031, 0.0018, 8, 24), copperTrimMat);
    copperAccent.rotation.x = Math.PI / 2;
    copperAccent.position.y = 0.0022;
    g.add(copperAccent);
    box(0.052, 0.003, 0.008, darkSteelMat, 0, 0.0015, 0.008, g);
    deskGroup.add(g);
  });

  // Rear cable-management channel / under-desk trough
  const trayGroup = new THREE.Group();
  trayGroup.position.set(0.08, -0.072, -0.43);
  box(1.92, 0.008, 0.14, darkSteelMat, 0, -0.032, 0, trayGroup);
  box(1.92, 0.068, 0.008, darkSteelMat, 0, 0, -0.068, trayGroup);
  box(1.92, 0.036, 0.008, darkSteelMat, 0, -0.016, 0.068, trayGroup);
  [-0.78, 0, 0.78].forEach((bx) => {
    box(0.024, 0.055, 0.016, legMat, bx, 0.024, -0.062, trayGroup);
    box(0.024, 0.055, 0.016, legMat, bx, 0.024, 0.062, trayGroup);
  });
  deskGroup.add(trayGroup);

  // Rear ambient RGB lightbar diffuser in aluminum channel
  box(2.58, 0.018, 0.012, darkSteelMat, 0.08, 0.008, -0.541, deskGroup);
  box(2.54, 0.011, 0.010, deskRgbMat, 0.08, 0.008, -0.546, deskGroup);
  box(0.014, 0.018, 0.016, legMat, 0.08 - 1.285, 0.008, -0.542, deskGroup);
  box(0.014, 0.018, 0.016, legMat, 0.08 + 1.285, 0.008, -0.542, deskGroup);

  // Sculpted cantilevered / angled steel leg frames (left & right)
  const legXs = [-1.08, 1.24];
  legXs.forEach((lx) => {
    const leg = new THREE.Group();
    leg.position.set(lx, 0, 0);

    box(0.085, 0.018, 0.76, darkSteelMat, 0, -0.030, 0, leg);

    const frontCol = box(0.054, 0.735, 0.064, legMat, 0, -0.388, 0.315, leg);
    frontCol.rotation.x = -0.085;
    const rearCol = box(0.054, 0.735, 0.064, legMat, 0, -0.388, -0.315, leg);
    rearCol.rotation.x = 0.085;

    const frontAccent = box(0.058, 0.56, 0.008, copperTrimMat, 0, -0.38, 0.348, leg);
    frontAccent.rotation.x = -0.085;
    const rearAccent = box(0.058, 0.56, 0.008, copperTrimMat, 0, -0.38, -0.348, leg);
    rearAccent.rotation.x = 0.085;

    box(0.032, 0.036, 0.64, darkSteelMat, 0, -0.54, 0, leg);
    box(0.064, 0.036, 0.86, legMat, 0, -0.732, 0, leg);

    [-0.38, 0.38].forEach((fz) => {
      const thread = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.014, 10), copperTrimMat);
      thread.position.set(0, -0.750, fz);
      leg.add(thread);
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.031, 0.010, 16), rubberMat);
      pad.position.set(0, -0.755, fz);
      leg.add(pad);
    });

    deskGroup.add(leg);
  });

  // Structural cross-brace support beam + twin longitudinal under-desk steel stringers
  box(2.30, 0.044, 0.034, legMat, 0.08, -0.54, -0.31, deskGroup);
  box(2.26, 0.008, 0.038, copperTrimMat, 0.08, -0.54, -0.31, deskGroup);
  box(2.28, 0.028, 0.036, darkSteelMat, 0.08, -0.036, -0.24, deskGroup);
  box(2.28, 0.028, 0.036, darkSteelMat, 0.08, -0.036, 0.24, deskGroup);

  // ================= Desktop Audio DAC / Headphone Amp (x=0.22, y=0.036, z=-0.02) =================
  const dacGroup = new THREE.Group();
  dacGroup.position.set(0.22, 0.036, -0.02);
  dacGroup.rotation.y = -0.10;

  const dacBodyMat = new THREE.MeshStandardMaterial({
    color: 0x151822,
    map: TEX.brushed,
    bumpMap: TEX.brushed,
    bumpScale: 0.0012,
    roughness: 0.28,
    metalness: 0.84,
  });
  const dacFaceMat = new THREE.MeshStandardMaterial({
    color: 0x0b0d13,
    roughness: 0.34,
    metalness: 0.52,
  });
  const dacChromeMat = new THREE.MeshStandardMaterial({
    color: 0xd8dee9,
    map: TEX.brushed,
    roughness: 0.18,
    metalness: 0.94,
  });
  const dacOledMat = new THREE.MeshBasicMaterial({
    map: getDacOledTex(),
  });
  const dacLedMat = new THREE.MeshStandardMaterial({
    color: 0xffb38a,
    emissive: 0xd97757,
    emissiveIntensity: 2.0,
    roughness: 0.2,
  });

  // Compact machined dark-aluminum enclosure (112 x 24 x 88 mm)
  box(0.112, 0.024, 0.088, dacBodyMat, 0, 0, 0, dacGroup);
  // Chamfered top lid plate & subtle hairline copper bevel reveal
  box(0.104, 0.0022, 0.080, dacBodyMat, 0, 0.0128, 0, dacGroup);
  box(0.113, 0.0016, 0.089, copperTrimMat, 0, 0.0095, 0, dacGroup);
  // Recessed matte-black front faceplate
  box(0.104, 0.019, 0.003, dacFaceMat, 0, -0.0005, 0.0432, dacGroup);

  // 4 low-profile rubber isolation feet reaching down to tabletop
  [[-0.044, -0.032], [0.044, -0.032], [-0.044, 0.032], [0.044, 0.032]].forEach(([fx, fz]) => {
    const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0072, 0.0032, 12), rubberMat);
    ft.position.set(fx, -0.0134, fz);
    dacGroup.add(ft);
  });

  // Brushed copper machined volume knob (right front)
  const knobCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.0096, 0.0102, 0.003, 18), darkSteelMat);
  knobCollar.rotation.x = Math.PI / 2;
  knobCollar.position.set(0.034, -0.0005, 0.0455);
  dacGroup.add(knobCollar);

  const volKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.0084, 0.0088, 0.012, 20), copperTrimMat);
  volKnob.rotation.x = Math.PI / 2;
  volKnob.position.set(0.034, -0.0005, 0.051);
  dacGroup.add(volKnob);

  // Machined index tick on volume knob
  box(0.0012, 0.0036, 0.0014, dacChromeMat, 0.034, 0.0042, 0.0572, dacGroup);

  // Tiny crisp OLED level indicator screen (center)
  box(0.036, 0.013, 0.0018, darkSteelMat, -0.002, -0.0005, 0.0445, dacGroup);
  const oledPane = new THREE.Mesh(new THREE.PlaneGeometry(0.033, 0.0112), dacOledMat);
  oledPane.position.set(-0.002, -0.0005, 0.0456);
  dacGroup.add(oledPane);

  // 6.35mm (1/4") headphone jack (left front) with metallic hex nut collar & dark socket recess
  const jackRing = new THREE.Mesh(new THREE.CylinderGeometry(0.0054, 0.0054, 0.0032, 6), dacChromeMat);
  jackRing.rotation.x = Math.PI / 2;
  jackRing.position.set(-0.038, -0.0008, 0.0452);
  dacGroup.add(jackRing);

  const jackInner = new THREE.Mesh(new THREE.CylinderGeometry(0.0034, 0.0034, 0.0038, 14), rubberMat);
  jackInner.rotation.x = Math.PI / 2;
  jackInner.position.set(-0.038, -0.0008, 0.0455);
  dacGroup.add(jackInner);

  // Tiny copper gain toggle & warm status LED beside jack
  const togglePin = new THREE.Mesh(new THREE.CylinderGeometry(0.0011, 0.0011, 0.0045, 8), dacChromeMat);
  togglePin.rotation.x = Math.PI / 2 - 0.25;
  togglePin.position.set(-0.026, -0.0015, 0.0462);
  dacGroup.add(togglePin);

  const dacLed = new THREE.Mesh(new THREE.SphereGeometry(0.0013, 8, 8), dacLedMat);
  dacLed.position.set(-0.026, 0.0048, 0.0452);
  dacGroup.add(dacLed);

  deskGroup.add(dacGroup);

  // ================= Studio Reference Speakers =================
  const foamMat = new THREE.MeshStandardMaterial({
    color: 0x111318,
    map: TEX.deskSlate,
    bumpMap: TEX.deskSlate,
    bumpScale: 0.003,
    roughness: 0.94,
    metalness: 0.02,
  });
  const spkBodyMat = new THREE.MeshStandardMaterial({
    color: 0x171a22,
    map: TEX.brushed,
    bumpMap: TEX.brushed,
    bumpScale: 0.0014,
    roughness: 0.36,
    metalness: 0.56,
  });
  const spkBaffleMat = new THREE.MeshStandardMaterial({
    color: 0x101319,
    roughness: 0.48,
    metalness: 0.35,
  });
  const spkConeMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: TEX.speakerCone,
    bumpMap: TEX.speakerCone,
    bumpScale: 0.0035,
    roughness: 0.32,
    metalness: 0.64,
  });
  const tweeterDomeMat = new THREE.MeshStandardMaterial({
    color: 0x2a2f3a,
    roughness: 0.18,
    metalness: 0.82,
  });
  const spkLedMat = new THREE.MeshStandardMaterial({
    color: 0xff9b6a,
    emissive: 0xd97757,
    emissiveIntensity: 2.2,
    roughness: 0.2,
  });

  // Acoustic isolation wedge geometry (sloped top tilting speaker slightly upward)
  const wedgeShape = new THREE.Shape();
  wedgeShape.moveTo(-0.082, 0);
  wedgeShape.lineTo(0.082, 0);
  wedgeShape.lineTo(0.082, 0.026);
  wedgeShape.lineTo(-0.082, 0.012);
  wedgeShape.closePath();
  const wedgeGeo = new THREE.ExtrudeGeometry(wedgeShape, {
    depth: 0.136,
    bevelEnabled: true,
    bevelThickness: 0.002,
    bevelSize: 0.002,
    bevelSegments: 1,
  });
  wedgeGeo.translate(0, 0, -0.068);
  wedgeGeo.rotateY(-Math.PI / 2);

  const spkPlacements = [
    [-0.95, 0.16],
    [0.34, -0.16],
  ];
  spkPlacements.forEach(([sx, rotY]) => {
    const spkRoot = new THREE.Group();
    spkRoot.position.set(sx, 0.021, -0.18);
    spkRoot.rotation.y = rotY;

    const wedge = new THREE.Mesh(wedgeGeo, foamMat);
    spkRoot.add(wedge);

    const cab = new THREE.Group();
    cab.position.set(0, 0.138, 0.0);
    cab.rotation.x = -0.085;
    spkRoot.add(cab);

    box(0.136, 0.236, 0.154, spkBodyMat, 0, 0, 0, cab);
    box(0.006, 0.228, 0.146, legMat, -0.068, 0, 0, cab);
    box(0.006, 0.228, 0.146, legMat, 0.068, 0, 0, cab);
    box(0.122, 0.222, 0.008, spkBaffleMat, 0, 0, 0.075, cab);
    box(0.132, 0.006, 0.010, legMat, 0, 0.115, 0.075, cab);
    box(0.132, 0.006, 0.010, legMat, 0, -0.115, 0.075, cab);

    box(0.084, 0.015, 0.010, rubberMat, 0, -0.090, 0.077, cab);
    box(0.088, 0.002, 0.004, copperTrimMat, 0, -0.082, 0.080, cab);

    const wgGroup = new THREE.Group();
    wgGroup.position.set(0, 0.058, 0.078);
    const wgRing = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.0045, 10, 22), legMat);
    wgGroup.add(wgRing);
    const wgRecess = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.014, 0.009, 20), spkBaffleMat);
    wgRecess.rotation.x = Math.PI / 2;
    wgRecess.position.z = -0.002;
    wgGroup.add(wgRecess);
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.0125, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
      tweeterDomeMat
    );
    dome.rotation.x = Math.PI / 2;
    dome.position.z = -0.002;
    wgGroup.add(dome);
    cab.add(wgGroup);

    const wGroup = new THREE.Group();
    wGroup.position.set(0, -0.022, 0.078);
    const trimRing = new THREE.Mesh(new THREE.TorusGeometry(0.047, 0.0038, 10, 28), copperTrimMat);
    trimRing.position.z = 0.002;
    wGroup.add(trimRing);
    const surround = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.0042, 10, 24), rubberMat);
    surround.position.z = 0.001;
    wGroup.add(surround);
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.016, 0.016, 24), spkConeMat);
    cone.rotation.x = Math.PI / 2;
    cone.position.z = -0.006;
    wGroup.add(cone);
    const dustCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.013, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5),
      rubberMat
    );
    dustCap.rotation.x = Math.PI / 2;
    dustCap.position.z = -0.008;
    wGroup.add(dustCap);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0022, 0.003, 8), legMat);
      screw.rotation.x = Math.PI / 2;
      screw.position.set(Math.cos(a) * 0.048, Math.sin(a) * 0.048, 0.0035);
      wGroup.add(screw);
    }
    cab.add(wGroup);

    const led = new THREE.Mesh(new THREE.SphereGeometry(0.0024, 8, 8), spkLedMat);
    led.position.set(0.049, -0.098, 0.080);
    cab.add(led);

    deskGroup.add(spkRoot);
  });
}

// ================= 2. Ergonomic Sculpted Studio / Gaming Monitor + ScreenBar =================
export function buildMonitor3D({ monitorGroup, mon, TEX, deskRgbMat, screenTex, box }) {
  const monW = mon.width || 0.72;
  const monH = mon.height || 0.34;
  const curved = Boolean(mon.curved);
  const curveDepth = curved ? 0.095 : 0;

  const monMat = new THREE.MeshStandardMaterial({
    color: mon.frameColor ?? 0x222733,
    map: TEX.brushed,
    bumpMap: TEX.brushed,
    bumpScale: 0.0012,
    roughness: 0.25,
    metalness: 0.84,
  });
  const darkBackMat = new THREE.MeshStandardMaterial({
    color: 0x161922,
    map: TEX.carbon,
    bumpMap: TEX.carbon,
    bumpScale: 0.0018,
    roughness: 0.36,
    metalness: 0.56,
  });
  const matteAccentMat = new THREE.MeshStandardMaterial({
    color: 0x0e1016,
    roughness: 0.65,
    metalness: 0.22,
  });
  const silverAccentMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    map: TEX.brushed,
    roughness: 0.22,
    metalness: 0.90,
  });
  const lightBarBodyMat = new THREE.MeshStandardMaterial({
    color: 0x181c24,
    map: TEX.brushed,
    bumpMap: TEX.brushed,
    bumpScale: 0.001,
    roughness: 0.26,
    metalness: 0.86,
  });
  const lightBarGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfff5e6,
    emissive: 0xffe4c4,
    emissiveIntensity: 1.4,
    roughness: 0.18,
    metalness: 0.05,
  });

  // ---- Ultra-Sleek Tapered Y/V-Shaped Brushed Aluminum Base ----
  const baseHub = box(0.086, 0.0095, 0.068, monMat, 0, 0.0064, -0.050, monitorGroup);
  baseHub.rotation.x = 0.025;

  // Razor-sleek swept-forward V-legs
  [-1, 1].forEach((side) => {
    const leg = box(0.022, 0.0075, 0.215, monMat, side * 0.104, 0.0052, 0.016, monitorGroup);
    leg.rotation.y = side * 0.78;
    // Precision chamfered highlight ridge along top of each V-leg
    const ridge = box(0.0065, 0.0018, 0.198, silverAccentMat, side * 0.104, 0.0096, 0.016, monitorGroup);
    ridge.rotation.y = side * 0.78;
    // Low-profile rubber foot pad under front tip
    box(0.020, 0.0022, 0.026, matteAccentMat, side * 0.174, 0.0011, 0.084, monitorGroup);
  });
  // Sleek rear stabilizer tail + rubber pad
  box(0.038, 0.0075, 0.058, monMat, 0, 0.0052, -0.095, monitorGroup);
  box(0.034, 0.0022, 0.026, matteAccentMat, 0, 0.0011, -0.112, monitorGroup);

  // ---- Slim Tapered Ergonomic Height-Adjustable Stand Column ----
  const standGroup = new THREE.Group();
  standGroup.position.set(0, 0, -0.056);
  standGroup.rotation.x = 0.05;

  // Lower solid section
  box(0.050, 0.084, 0.023, monMat, 0, 0.048, 0, standGroup);
  // Cable-routing cutout section
  box(0.012, 0.084, 0.021, monMat, -0.018, 0.132, 0, standGroup);
  box(0.012, 0.084, 0.021, monMat, 0.018, 0.132, 0, standGroup);
  box(0.024, 0.0045, 0.023, silverAccentMat, 0, 0.091, 0, standGroup);
  box(0.024, 0.0045, 0.023, silverAccentMat, 0, 0.173, 0, standGroup);
  // Upper slim tapered column rising to VESA hinge
  box(0.044, 0.232, 0.020, monMat, 0, 0.290, 0, standGroup);
  // Rear spine accent rib
  box(0.012, 0.34, 0.006, darkBackMat, 0, 0.215, -0.012, standGroup);
  monitorGroup.add(standGroup);

  // ---- Rear Tilt Hinge & Compact VESA Mounting Plate ----
  const hingeBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.064, 16), silverAccentMat);
  hingeBarrel.rotation.z = Math.PI / 2;
  hingeBarrel.position.set(0, 0.405, -0.025);
  monitorGroup.add(hingeBarrel);

  box(0.040, 0.030, 0.028, monMat, 0, 0.405, -0.015, monitorGroup);

  box(0.112, 0.112, 0.013, darkBackMat, 0, 0.41, -0.006, monitorGroup);
  box(0.098, 0.098, 0.015, monMat, 0, 0.41, -0.005, monitorGroup);
  [[-0.040, -0.040], [0.040, -0.040], [-0.040, 0.040], [0.040, 0.040]].forEach(([vx, vy]) => {
    const sc = new THREE.Mesh(new THREE.CylinderGeometry(0.0028, 0.0028, 0.004, 8), silverAccentMat);
    sc.rotation.x = Math.PI / 2;
    sc.position.set(vx, 0.41 + vy, -0.0135);
    monitorGroup.add(sc);
  });

  // ---- Rear Ambient RGB Light Ring & Wing Bars ----
  const rgbRing = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.005, 10, 32), deskRgbMat);
  rgbRing.position.set(0, 0.41, -0.011);
  monitorGroup.add(rgbRing);

  const wingLen = monW * 0.20;
  [-1, 1].forEach((side) => {
    const wx = side * (monW * 0.25);
    const wz = curveZ(wx, monW / 2, curved, curveDepth) - 0.006;
    const bar = box(wingLen, 0.007, 0.007, deskRgbMat, wx, 0.41, wz, monitorGroup);
    if (curved) bar.rotation.y = -side * 0.22;
  });

  // ---- Ultra-Thin Sculpted Bezel & Carbon Rear Housing ----
  const bezelPadX = 0.011;
  const bezelTop = 0.0065;
  const chinH = 0.0135;
  const housingW = monW + bezelPadX;
  const housingH = monH + bezelTop + chinH;
  const housingY = 0.41 - (chinH - bezelTop) / 2;

  const frontBezel = new THREE.Mesh(
    makeCurvedPlaneGeo(housingW, housingH, curved, curveDepth),
    monMat
  );
  frontBezel.position.set(0, housingY, 0.0145);
  monitorGroup.add(frontBezel);

  const rearShell = new THREE.Mesh(
    makeCurvedPlaneGeo(housingW, housingH, curved, curveDepth),
    darkBackMat
  );
  rearShell.rotation.y = Math.PI;
  rearShell.position.set(0, housingY, 0.003);
  monitorGroup.add(rearShell);

  const bulgeW = monW * 0.56;
  const bulgeH = monH * 0.58;
  box(bulgeW, bulgeH, 0.016, darkBackMat, 0, 0.41, 0.002, monitorGroup);

  const edgeSegs = curved ? 10 : 1;
  const segW = housingW / edgeSegs;
  for (let i = 0; i < edgeSegs; i++) {
    const x0 = -housingW / 2 + i * segW;
    const x1 = x0 + segW;
    const xm = (x0 + x1) / 2;
    const z0 = curveZ(x0, housingW / 2, curved, curveDepth);
    const z1 = curveZ(x1, housingW / 2, curved, curveDepth);
    const zm = (z0 + z1) / 2;
    const ang = Math.atan2(z1 - z0, segW);
    const segLen = Math.hypot(segW, z1 - z0) + 0.001;

    const topRim = box(segLen, 0.0055, 0.0135, monMat, xm, housingY + housingH / 2 - 0.002, zm + 0.009, monitorGroup);
    topRim.rotation.y = -ang;
    const botRim = box(segLen, 0.006, 0.0145, monMat, xm, housingY - housingH / 2 + 0.002, zm + 0.009, monitorGroup);
    botRim.rotation.y = -ang;
  }
  [-1, 1].forEach((side) => {
    const ex = side * (housingW / 2 - 0.002);
    const ez = curveZ(ex, housingW / 2, curved, curveDepth) + 0.009;
    box(0.0055, housingH, 0.0135, monMat, ex, housingY, ez, monitorGroup);
  });

  // Tightened ultra-sleek bottom chin logo bar & refined micro status LED
  const chinY = 0.41 - monH / 2 - chinH * 0.48;
  box(0.034, 0.0024, 0.0022, silverAccentMat, 0, chinY, 0.0166, monitorGroup);
  const statusLed = new THREE.Mesh(new THREE.SphereGeometry(0.0015, 8, 8), deskRgbMat);
  const ledX = monW / 2 - 0.022;
  statusLed.position.set(ledX, chinY, curveZ(ledX, monW / 2, curved, curveDepth) + 0.0172);
  monitorGroup.add(statusLed);

  // ---- BenQ ScreenBar-Style Monitor Light Bar (clipped neatly to top center of bezel) ----
  const barW = Math.min(0.42, monW * 0.52);
  const barY = 0.41 + monH / 2 + 0.018;
  const barGroup = new THREE.Group();
  barGroup.position.set(0, barY, 0);

  // Main brushed dark aluminum cylindrical lamp housing overhanging front bezel cleanly
  const barCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.0092, 0.0092, barW, 18), lightBarBodyMat);
  barCyl.rotation.z = Math.PI / 2;
  barCyl.position.set(0, 0, 0.029);
  barGroup.add(barCyl);

  // Precision machined end-cap trim rings
  [-1, 1].forEach((side) => {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.0096, 0.0096, 0.0045, 16), silverAccentMat);
    cap.rotation.z = Math.PI / 2;
    cap.position.set(side * (barW / 2 - 0.002), 0, 0.029);
    barGroup.add(cap);
  });

  // Subtle warm-white downward diffuser strip along underside of light bar
  const diffuser = box(barW * 0.88, 0.0032, 0.0068, lightBarGlowMat, 0, -0.0082, 0.030, barGroup);
  diffuser.rotation.x = 0.22;

  // Counterweight clamp assembly gripping top center bezel
  // Top saddle + front lip resting securely on bezel
  box(0.056, 0.0055, 0.022, lightBarBodyMat, 0, -0.010, 0.009, barGroup);
  box(0.048, 0.008, 0.0035, matteAccentMat, 0, -0.0155, 0.0185, barGroup);
  // Forward bridge clip arm holding lamp cylinder
  box(0.044, 0.006, 0.018, lightBarBodyMat, 0, -0.005, 0.020, barGroup);
  // Angled rear counterweight arm + weighted cylindrical barrel behind monitor top edge
  const cwArm = box(0.034, 0.006, 0.030, lightBarBodyMat, 0, -0.015, -0.009, barGroup);
  cwArm.rotation.x = 0.42;
  const cwBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.0105, 0.0105, 0.054, 14), lightBarBodyMat);
  cwBarrel.rotation.z = Math.PI / 2;
  cwBarrel.position.set(0, -0.022, -0.021);
  barGroup.add(cwBarrel);

  monitorGroup.add(barGroup);

  // ---- Display Screen Mesh (exact position (0, 0.41, 0.018) for camera framing & raycasting) ----
  const monitorScreenMesh = new THREE.Mesh(
    makeCurvedPlaneGeo(monW, monH, curved, curveDepth),
    new THREE.MeshBasicMaterial({ map: screenTex })
  );
  monitorScreenMesh.position.set(0, 0.41, 0.018);
  monitorGroup.add(monitorScreenMesh);

  return monitorScreenMesh;
}

// ================= 3. Mechanical Keyboard & Sculpted Ergonomic Gaming Mouse =================
export function buildPeripherals3D({ kbGroup, mouseGroup, kb, ms, TEX, deskRgbMat, box }) {
  // ---------------- A. CNC Gasket-Mount Mechanical Keyboard ----------------
  const kw = kb.width || 0.34;
  const kd = 0.144;

  const kbBodyMat = new THREE.MeshStandardMaterial({
    color: kb.bodyColor ?? 0x1e222c,
    map: TEX.brushed,
    bumpMap: TEX.brushed,
    bumpScale: 0.0012,
    roughness: 0.28,
    metalness: 0.76,
  });
  const kbPlateMat = new THREE.MeshStandardMaterial({
    color: 0x11141b,
    roughness: 0.55,
    metalness: 0.45,
  });
  const keyMat = new THREE.MeshStandardMaterial({
    color: kb.keyColor ?? 0x2a2f3b,
    map: TEX.deskSlate,
    bumpMap: TEX.deskSlate,
    bumpScale: 0.0009,
    roughness: 0.54,
    metalness: 0.12,
  });
  const accKeyMat = new THREE.MeshStandardMaterial({
    color: kb.accentKey ?? 0xd97757,
    map: TEX.brushed,
    roughness: 0.34,
    metalness: 0.42,
  });
  const railMat = new THREE.MeshStandardMaterial({
    color: kb.accentKey ?? 0xcbd5e1,
    map: TEX.brushed,
    roughness: 0.22,
    metalness: 0.88,
  });
  const darkCableMat = new THREE.MeshStandardMaterial({
    color: 0x1d212b,
    map: TEX.braided,
    bumpMap: TEX.braided,
    bumpScale: 0.0022,
    roughness: 0.62,
    metalness: 0.18,
  });
  const aviatorMat = new THREE.MeshStandardMaterial({
    color: 0xd8dee9,
    map: TEX.brushed,
    roughness: 0.18,
    metalness: 0.94,
  });

  // Inner tilted keyboard group for realistic ergonomic typing angle (~3.8 deg)
  const kbTilt = new THREE.Group();
  kbTilt.rotation.x = 0.066;
  kbGroup.add(kbTilt);

  // Lower CNC aluminum chassis + gasket mid-seam + recessed dark switch plate
  box(kw - 0.006, 0.011, kd - 0.006, kbBodyMat, 0, -0.003, 0, kbTilt);
  box(kw + 0.002, 0.009, kd + 0.002, kbBodyMat, 0, 0.005, 0, kbTilt);
  box(kw - 0.018, 0.0036, kd - 0.018, kbPlateMat, 0, 0.0085, 0, kbTilt);

  // Raised CNC top bezel perimeter walls around key well
  const wallT = 0.008;
  box(kw + 0.002, 0.0085, wallT, kbBodyMat, 0, 0.0112, -kd / 2 + wallT / 2, kbTilt);
  box(kw + 0.002, 0.0075, wallT, kbBodyMat, 0, 0.0108, kd / 2 - wallT / 2, kbTilt);
  box(wallT, 0.0085, kd - wallT * 2, kbBodyMat, -kw / 2 + wallT / 2, 0.0112, 0, kbTilt);
  box(wallT, 0.0085, kd - wallT * 2, kbBodyMat, kw / 2 - wallT / 2, 0.0112, 0, kbTilt);

  // Metallic side accent rails
  box(0.0035, 0.006, kd * 0.76, railMat, -kw / 2 - 0.001, 0.006, 0, kbTilt);
  box(0.0035, 0.006, kd * 0.76, railMat, kw / 2 + 0.001, 0.006, 0, kbTilt);

  // Rubber feet under keyboard
  [[-kw * 0.42, -kd * 0.38], [kw * 0.42, -kd * 0.38], [-kw * 0.42, kd * 0.38], [kw * 0.42, kd * 0.38]].forEach(([fx, fz]) => {
    box(0.022, 0.003, 0.009, kbPlateMat, fx, -0.009, fz, kbTilt);
  });

  // Translucent RGB underglow diffuser & backlit glowing switch-plate layer beneath keycaps
  const innerW = kw - 0.022;
  if (kb.rgb) {
    box(kw + 0.005, 0.0040, kd + 0.005, deskRgbMat, 0, -0.0065, 0, kbTilt);
    // Subtle backlit switch-plate diffuser cleanly seated right under keycaps so RGB gleams between every row
    box(innerW - 0.004, 0.0011, kd - 0.030, deskRgbMat, 0, 0.0109, 0, kbTilt);
  }

  const hasKnob = ['keychron-q1', 'rog-azoth-ext', 'ajazz-ak820', 'akko-5075b', 'blackwidow-v4'].includes(kb.id);

  // Collect keycap transforms and render in just 2 InstancedMesh draw calls (regular + accent)
  const regularKeys = [];
  const accentKeys = [];
  function pushKeycap(w, h, d, x, y, z, isAccent) {
    (isAccent ? accentKeys : regularKeys).push({ w, h, d, x, y, z });
  }

  const cols = Math.max(12, Math.round(kw * 36));
  const unitW = innerW / cols;
  const rowZ = [-0.048, -0.024, 0.0, 0.024, 0.048];
  const rowH = [0.0115, 0.0108, 0.0102, 0.0106, 0.0110];

  for (let r = 0; r < 5; r++) {
    const kz = rowZ[r];
    const kh = rowH[r];
    // Seated 0.6mm above glowing switch-plate so RGB backlight shines cleanly between every sculpted row
    const ky = 0.0118 + kh * 0.48;

    if (r === 4) {
      const leftMods = [1.25, 1.25, 1.25];
      let cursor = -innerW / 2;
      leftMods.forEach((u) => {
        const w = u * unitW;
        pushKeycap(w * 0.88, kh, 0.0186, cursor + w / 2, ky, kz, false);
        cursor += w;
      });
      const spaceU = Math.max(4.5, cols - 7.75);
      const spaceW = spaceU * unitW;
      pushKeycap(spaceW * 0.94, kh * 1.06, 0.0192, cursor + spaceW / 2, ky + 0.0005, kz, true);
      cursor += spaceW;

      const remW = innerW / 2 - cursor;
      const rightCount = Math.max(3, Math.round(remW / unitW));
      const rStep = remW / rightCount;
      for (let i = 0; i < rightCount; i++) {
        pushKeycap(rStep * 0.86, kh, 0.0186, cursor + (i + 0.5) * rStep, ky, kz, false);
      }
    } else if (r === 2) {
      let cursor = -innerW / 2;
      const capsW = unitW * 1.75;
      pushKeycap(capsW * 0.88, kh, 0.0186, cursor + capsW / 2, ky, kz, false);
      cursor += capsW;

      const enterW = unitW * 2.25;
      const alphaSpan = innerW - capsW - enterW;
      const alphaCount = Math.max(8, Math.round(alphaSpan / unitW));
      const aStep = alphaSpan / alphaCount;
      for (let i = 0; i < alphaCount; i++) {
        pushKeycap(aStep * 0.86, kh, 0.0186, cursor + (i + 0.5) * aStep, ky, kz, false);
      }
      cursor += alphaSpan;
      pushKeycap(enterW * 0.90, kh, 0.0186, cursor + enterW / 2, ky, kz, true);
    } else if (r === 3) {
      let cursor = -innerW / 2;
      const lShiftW = unitW * 2.25;
      pushKeycap(lShiftW * 0.90, kh, 0.0186, cursor + lShiftW / 2, ky, kz, false);
      cursor += lShiftW;

      const rShiftW = unitW * 2.5;
      const alphaSpan = innerW - lShiftW - rShiftW;
      const alphaCount = Math.max(7, Math.round(alphaSpan / unitW));
      const aStep = alphaSpan / alphaCount;
      for (let i = 0; i < alphaCount; i++) {
        pushKeycap(aStep * 0.86, kh, 0.0186, cursor + (i + 0.5) * aStep, ky, kz, false);
      }
      cursor += alphaSpan;
      pushKeycap(rShiftW * 0.90, kh, 0.0186, cursor + rShiftW / 2, ky, kz, false);
    } else {
      const maxCols = (r === 0 && hasKnob) ? cols - 1 : cols;
      for (let c = 0; c < maxCols; c++) {
        const kx = -innerW / 2 + (c + 0.5) * unitW;
        const isEsc = r === 0 && c === 0;
        pushKeycap(unitW * 0.86, kh, 0.0186, kx, ky, kz, isEsc);
      }
    }
  }

  const keyDummy = new THREE.Object3D();
  function buildKeyInstanced(list, mat) {
    if (!list.length) return;
    const geo = new THREE.CylinderGeometry(0.54, 0.70, 1, 4);
    geo.rotateY(Math.PI / 4);
    const inst = new THREE.InstancedMesh(geo, mat, list.length);
    for (let i = 0; i < list.length; i++) {
      const k = list[i];
      keyDummy.position.set(k.x, k.y, k.z);
      keyDummy.scale.set(k.w, k.h, k.d);
      keyDummy.updateMatrix();
      inst.setMatrixAt(i, keyDummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    kbTilt.add(inst);
  }
  buildKeyInstanced(regularKeys, keyMat);
  buildKeyInstanced(accentKeys, accKeyMat);

  // CNC Knurled Rotary Volume Knob for enthusiast 75%/full boards
  if (hasKnob) {
    const knobGroup = new THREE.Group();
    knobGroup.position.set(kw / 2 - 0.017, 0.0175, -kd / 2 + 0.020);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.0095, 0.0014, 8, 18), kbPlateMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = -0.004;
    knobGroup.add(collar);
    const knobBody = new THREE.Mesh(new THREE.CylinderGeometry(0.0082, 0.0086, 0.013, 18), railMat);
    knobGroup.add(knobBody);
    const knobTop = new THREE.Mesh(new THREE.CylinderGeometry(0.0068, 0.0082, 0.0022, 18), aviatorMat);
    knobTop.position.y = 0.0074;
    knobGroup.add(knobTop);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const flute = box(0.0012, 0.010, 0.0012, kbPlateMat, Math.cos(a) * 0.0083, 0, Math.sin(a) * 0.0083, knobGroup);
      flute.rotation.y = -a;
    }
    kbTilt.add(knobGroup);
  }

  // ---- Coiled Aviator USB-C Cable extending toward rear of desk ----
  const portX = -kw * 0.30;
  const portZ = -kd / 2 - 0.004;
  box(0.011, 0.007, 0.018, kbPlateMat, portX, 0.004, portZ - 0.007, kbGroup);
  box(0.007, 0.0045, 0.006, aviatorMat, portX, 0.004, portZ + 0.001, kbGroup);

  const leadPts = [
    new THREE.Vector3(portX, 0.003, portZ - 0.015),
    new THREE.Vector3(portX, 0.000, portZ - 0.040),
    new THREE.Vector3(portX + 0.018, -0.003, portZ - 0.056),
    new THREE.Vector3(portX + 0.042, -0.003, portZ - 0.058),
  ];
  const leadGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(leadPts), 14, 0.0026, 6, false);
  kbGroup.add(new THREE.Mesh(leadGeo, darkCableMat));

  const coilPts = [];
  const coilStartX = portX + 0.044;
  const coilLen = Math.min(0.14, kw * 0.42);
  const turns = 9;
  const coilSamples = 64;
  const coilRadius = 0.0075;
  const coilZ = portZ - 0.058;
  for (let i = 0; i <= coilSamples; i++) {
    const t = i / coilSamples;
    const ang = t * turns * Math.PI * 2;
    coilPts.push(
      new THREE.Vector3(
        coilStartX + t * coilLen,
        -0.001 + Math.sin(ang) * coilRadius,
        coilZ + Math.cos(ang) * coilRadius
      )
    );
  }
  const coilGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coilPts), 64, 0.0024, 6, false);
  kbGroup.add(new THREE.Mesh(coilGeo, darkCableMat));

  const avX = coilStartX + coilLen + 0.022;
  const avGroup = new THREE.Group();
  avGroup.position.set(avX, -0.001, coilZ);
  avGroup.rotation.z = Math.PI / 2;
  avGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.0062, 0.0062, 0.036, 14), aviatorMat));
  avGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.0076, 0.0076, 0.010, 14), railMat));
  const bootL = new THREE.Mesh(new THREE.CylinderGeometry(0.0036, 0.0054, 0.008, 10), kbPlateMat);
  bootL.position.y = 0.021;
  avGroup.add(bootL);
  const bootR = new THREE.Mesh(new THREE.CylinderGeometry(0.0054, 0.0036, 0.008, 10), kbPlateMat);
  bootR.position.y = -0.021;
  avGroup.add(bootR);
  kbGroup.add(avGroup);

  const tailPts = [
    new THREE.Vector3(avX + 0.024, -0.001, coilZ),
    new THREE.Vector3(avX + 0.052, -0.004, coilZ - 0.018),
    new THREE.Vector3(avX + 0.048, -0.005, coilZ - 0.115),
    new THREE.Vector3(avX + 0.020, -0.005, coilZ - 0.255),
  ];
  const tailGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tailPts), 18, 0.0026, 6, false);
  kbGroup.add(new THREE.Mesh(tailGeo, darkCableMat));

  // ---------------- B. Continuous Sculpted Ergonomic Gaming Mouse ----------------
  const msTex = ms.holes ? TEX.carbon : TEX.deskSlate;
  const msMat = new THREE.MeshStandardMaterial({
    color: ms.color ?? 0x1a1e28,
    map: msTex,
    bumpMap: msTex,
    bumpScale: ms.holes ? 0.0028 : 0.0009,
    roughness: ms.holes ? 0.28 : 0.32,
    metalness: ms.holes ? 0.44 : 0.22,
  });
  const msAccMat = new THREE.MeshStandardMaterial({
    color: ms.accent ?? 0xd97757,
    map: TEX.brushed,
    roughness: 0.24,
    metalness: 0.82,
  });
  const msDarkMat = new THREE.MeshStandardMaterial({
    color: 0x0b0d12,
    roughness: 0.64,
    metalness: 0.16,
  });
  const ptfeMat = new THREE.MeshStandardMaterial({
    color: 0xeef2f7,
    roughness: 0.14,
    metalness: 0.05,
  });

  // White PTFE bottom glide skates (front, rear & center sensor ring)
  box(0.032, 0.0014, 0.014, ptfeMat, 0, 0.0007, -0.038, mouseGroup);
  box(0.038, 0.0014, 0.016, ptfeMat, 0, 0.0007, 0.039, mouseGroup);
  const sensorRing = new THREE.Mesh(new THREE.TorusGeometry(0.0075, 0.0011, 6, 16), ptfeMat);
  sensorRing.rotation.x = Math.PI / 2;
  sensorRing.position.set(0, 0.0007, 0.002);
  mouseGroup.add(sensorRing);

  // Contoured undercut matte lower base matching the exact mouse planform
  const baseMesh = new THREE.Mesh(makeMouseBaseGeo(), msDarkMat);
  mouseGroup.add(baseMesh);

  // Continuous seamless sculpted ergonomic upper shell (rear palm dome -> gently sloping front hood)
  const shellMesh = new THREE.Mesh(makeSculptedMouseShellGeo(), msMat);
  mouseGroup.add(shellMesh);

  // Thin hairline center click-split groove (width 0.0016) flush along the sloping front hood
  const splitPts = [];
  for (let i = 0; i <= 10; i++) {
    const u = 0.03 + (i / 10) * 0.34; // from front tip back to behind scroll well
    const z = MOUSE_Z0 + u * MOUSE_LEN;
    const wellZone = Math.exp(-Math.pow((u - 0.25) / 0.095, 2));
    const y = MOUSE_BASE_Y + mouseSpineHeight(u) - 0.0028 * wellZone + 0.0003;
    splitPts.push(new THREE.Vector3(0, y, z));
  }
  const splitGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(splitPts), 14, 0.0008, 5, false);
  mouseGroup.add(new THREE.Mesh(splitGeo, msDarkMat));

  // Sleek recessed scroll well pocket flush inside center channel
  const wheelU = 0.245;
  const wheelZ = MOUSE_Z0 + wheelU * MOUSE_LEN; // -0.0296
  const wheelDeckY = MOUSE_BASE_Y + mouseSpineHeight(wheelU) - 0.0028;
  box(0.0074, 0.006, 0.024, msDarkMat, 0, wheelDeckY - 0.0018, wheelZ, mouseGroup);

  // Sleek recessed knurled scroll wheel (CylinderGeometry) with metallic or RGB rims
  const wheelGroup = new THREE.Group();
  wheelGroup.position.set(0, wheelDeckY + 0.0012, wheelZ);
  const wheelTire = new THREE.Mesh(new THREE.CylinderGeometry(0.0068, 0.0068, 0.0050, 16), msDarkMat);
  wheelTire.rotation.z = Math.PI / 2;
  wheelGroup.add(wheelTire);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rib = box(0.0046, 0.0010, 0.0010, msMat, 0, Math.cos(a) * 0.0069, Math.sin(a) * 0.0069, wheelGroup);
    rib.rotation.x = -a;
  }
  const rimMat = ms.rgb ? deskRgbMat : msAccMat;
  [-0.0027, 0.0027].forEach((rx) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.0062, 0.00085, 8, 16), rimMat);
    rim.rotation.y = Math.PI / 2;
    rim.position.x = rx;
    wheelGroup.add(rim);
  });
  mouseGroup.add(wheelGroup);

  // Low-profile flush DPI button tucked behind scroll wheel
  const dpiU = 0.39;
  const dpiZ = MOUSE_Z0 + dpiU * MOUSE_LEN;
  const dpiY = MOUSE_BASE_Y + mouseSpineHeight(dpiU) + 0.0002;
  box(0.0038, 0.0022, 0.0075, msAccMat, 0, dpiY, dpiZ, mouseGroup);

  // Two slim metallic side thumb buttons contoured tightly to the left flank
  const thumbSpecs = [
    { u: 0.35, len: 0.0135, yaw: -0.09 },
    { u: 0.49, len: 0.0145, yaw: 0.08 },
  ];
  thumbSpecs.forEach(({ u, len, yaw }) => {
    const tz = MOUSE_Z0 + u * MOUSE_LEN;
    const hw = mouseHalfWidth(u);
    const sh = mouseSpineHeight(u);
    // Seated tightly along the left curvature at ~52% up the sidewall
    const tx = -(hw * 0.90);
    const ty = MOUSE_BASE_Y + sh * 0.48;
    const btn = box(0.0028, 0.0038, len, msAccMat, tx, ty, tz, mouseGroup);
    btn.rotation.y = yaw;
    btn.rotation.z = 0.24;
  });

  // Surface-conforming honeycomb weight-reduction cutouts on palm dome (ms.holes)
  if (ms.holes) {
    const holeRows = [
      { u: 0.57, vs: [0.38, 0.50, 0.62] },
      { u: 0.67, vs: [0.33, 0.44, 0.56, 0.67] },
      { u: 0.77, vs: [0.38, 0.50, 0.62] },
    ];
    const hexGeo = new THREE.CylinderGeometry(0.0028, 0.0028, 0.0016, 6);
    holeRows.forEach(({ u, vs }) => {
      const z = MOUSE_Z0 + u * MOUSE_LEN;
      const hw = mouseHalfWidth(u);
      const sh = mouseSpineHeight(u);
      const shNext = mouseSpineHeight(Math.min(0.98, u + 0.03));
      const slopeX = Math.atan2(sh - shNext, 0.03 * MOUSE_LEN);
      vs.forEach((v) => {
        const theta = v * Math.PI;
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);
        const hx = hw * Math.sign(cosT) * Math.pow(Math.abs(cosT), 0.90);
        const hy = MOUSE_BASE_Y + sh * Math.pow(sinT, 0.76) + 0.0002;
        const hMesh = new THREE.Mesh(hexGeo, msDarkMat);
        hMesh.position.set(hx, hy, z);
        hMesh.rotation.x = slopeX;
        hMesh.rotation.z = -cosT * 0.55;
        mouseGroup.add(hMesh);
      });
    });
  }

  // Subtle rear RGB underglow diffuser arc tucked cleanly under the rear palm curve (ms.rgb)
  if (ms.rgb) {
    const arcPts = [];
    const arcSamples = 16;
    for (let i = 0; i <= arcSamples; i++) {
      const t = i / arcSamples;
      const ang = -Math.PI * 0.38 + t * Math.PI * 0.76; // symmetric wrap around rear tail
      const u = 0.78 + Math.cos(ang) * 0.205;
      const z = MOUSE_Z0 + u * MOUSE_LEN;
      const hw = mouseHalfWidth(u) * 0.95;
      const x = Math.sin(ang) * hw;
      arcPts.push(new THREE.Vector3(x, 0.0048, z));
    }
    const arcGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arcPts), 20, 0.0017, 6, false);
    mouseGroup.add(new THREE.Mesh(arcGeo, deskRgbMat));
  }
}

// ================= 4. Cloth, Glass & RGB Desk Mats =================
export function buildDeskMat3D({ matGroup, mp, TEX, deskRgbMat, box }) {
  const w = mp.width || 1.12;
  const d = mp.depth || 0.46;
  const h = mp.glass ? 0.006 : 0.005;

  if (mp.glass) {
    const glassMat = new THREE.MeshStandardMaterial({
      color: mp.color ?? 0x1e2532,
      map: TEX.brushed,
      bumpMap: TEX.brushed,
      bumpScale: 0.0006,
      roughness: 0.10,
      metalness: 0.28,
      transparent: true,
      opacity: 0.92,
    });
    const bevelMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      map: TEX.brushed,
      roughness: 0.16,
      metalness: 0.78,
    });
    const gripMat = new THREE.MeshStandardMaterial({
      color: 0x0b0d12,
      roughness: 0.92,
      metalness: 0.02,
    });

    box(w, h, d, glassMat, 0, 0.0005, 0, matGroup);

    const t = 0.0042;
    const bh = h * 0.76;
    box(w + t * 2, bh, t, bevelMat, 0, 0, -d / 2 - t / 2, matGroup);
    box(w + t * 2, bh, t, bevelMat, 0, 0, d / 2 + t / 2, matGroup);
    box(t, bh, d, bevelMat, -w / 2 - t / 2, 0, 0, matGroup);
    box(t, bh, d, bevelMat, w / 2 + t / 2, 0, 0, matGroup);

    const gx = w / 2 - 0.032;
    const gz = d / 2 - 0.032;
    [[-gx, -gz], [gx, -gz], [-gx, gz], [gx, gz]].forEach(([px, pz]) => {
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.0016, 12), gripMat);
      pad.position.set(px, -h / 2 - 0.0002, pz);
      matGroup.add(pad);
    });
  } else {
    const clothMat = new THREE.MeshStandardMaterial({
      color: mp.color ?? 0x181c24,
      map: TEX.clothPad,
      bumpMap: TEX.clothPad,
      bumpScale: 0.0028,
      roughness: 0.90,
      metalness: 0.04,
    });
    const stitchMat = new THREE.MeshStandardMaterial({
      color: mp.color ?? 0x181c24,
      map: TEX.braided,
      bumpMap: TEX.braided,
      bumpScale: 0.0032,
      roughness: 0.84,
      metalness: 0.08,
    });
    const tagMat = new THREE.MeshStandardMaterial({
      color: 0x262c3a,
      map: TEX.brushed,
      roughness: 0.36,
      metalness: 0.65,
    });
    const tagAccentMat = new THREE.MeshStandardMaterial({
      color: 0xd97757,
      roughness: 0.30,
      metalness: 0.80,
    });

    box(w, h, d, clothMat, 0, 0, 0, matGroup);

    if (!mp.rgb) {
      const st = 0.005;
      const sh = h + 0.0014;
      box(w, sh, st, stitchMat, 0, 0.0004, -d / 2 + st / 2, matGroup);
      box(w, sh, st, stitchMat, 0, 0.0004, d / 2 - st / 2, matGroup);
      box(st, sh, d - st * 2, stitchMat, -w / 2 + st / 2, 0.0004, 0, matGroup);
      box(st, sh, d - st * 2, stitchMat, w / 2 - st / 2, 0.0004, 0, matGroup);
    }

    box(0.036, 0.0016, 0.011, tagMat, w / 2 - 0.034, h / 2 + 0.0008, d / 2 - 0.016, matGroup);
    box(0.010, 0.0018, 0.004, tagAccentMat, w / 2 - 0.044, h / 2 + 0.0010, d / 2 - 0.016, matGroup);
  }

  if (mp.rgb) {
    const r = 0.0034;
    const ly = 0.0006;

    const topBar = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 10), deskRgbMat);
    topBar.rotation.z = Math.PI / 2;
    topBar.position.set(0, ly, -d / 2 - r * 0.7);
    matGroup.add(topBar);

    const botBar = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 10), deskRgbMat);
    botBar.rotation.z = Math.PI / 2;
    botBar.position.set(0, ly, d / 2 + r * 0.7);
    matGroup.add(botBar);

    const leftBar = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d, 10), deskRgbMat);
    leftBar.rotation.x = Math.PI / 2;
    leftBar.position.set(-w / 2 - r * 0.7, ly, 0);
    matGroup.add(leftBar);

    const rightBar = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d, 10), deskRgbMat);
    rightBar.rotation.x = Math.PI / 2;
    rightBar.position.set(w / 2 + r * 0.7, ly, 0);
    matGroup.add(rightBar);

    const cornerGeo = new THREE.SphereGeometry(r * 1.04, 8, 8);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
      const c = new THREE.Mesh(cornerGeo, deskRgbMat);
      c.position.set(sx * (w / 2 + r * 0.7), ly, sz * (d / 2 + r * 0.7));
      matGroup.add(c);
    });

    const ctrlMat = new THREE.MeshStandardMaterial({
      color: 0x14171f,
      map: TEX.brushed,
      roughness: 0.34,
      metalness: 0.62,
    });
    const btnMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.25,
      metalness: 0.85,
    });
    const ctrl = new THREE.Group();
    ctrl.position.set(-w / 2 + 0.032, 0.0038, -d / 2 - 0.008);
    box(0.048, 0.010, 0.020, ctrlMat, 0, 0, 0, ctrl);
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.0038, 0.0042, 0.003, 12), btnMat);
    btn.position.set(-0.008, 0.0055, 0);
    ctrl.add(btn);
    box(0.012, 0.0018, 0.003, deskRgbMat, 0.011, 0.0054, 0, ctrl);
    const usbStubPts = [
      new THREE.Vector3(0, -0.001, -0.010),
      new THREE.Vector3(-0.004, -0.002, -0.045),
      new THREE.Vector3(-0.022, -0.002, -0.095),
    ];
    const usbMat = new THREE.MeshStandardMaterial({
      color: 0x1a1e28,
      map: TEX.braided,
      roughness: 0.65,
      metalness: 0.15,
    });
    ctrl.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(usbStubPts), 10, 0.0022, 6, false), usbMat));
    matGroup.add(ctrl);
  }
}
