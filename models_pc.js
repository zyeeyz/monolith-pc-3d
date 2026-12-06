// MONOLITH SYSTEMS — Ultra-Detailed 3D PC Hardware Modeler
import * as THREE from './three.module.js';

function defaultBox(w, h, d, mat, x = 0, y = 0, z = 0, parent = null) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  if (parent) parent.add(m);
  return m;
}

// Helper: add a cylinder aligned along X, Y, or Z
function addCyl(rTop, rBot, h, seg, mat, x, y, z, axis = 'y', parent = null) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg), mat);
  m.position.set(x, y, z);
  if (axis === 'x') m.rotation.z = Math.PI / 2;
  else if (axis === 'z') m.rotation.x = Math.PI / 2;
  if (parent) parent.add(m);
  return m;
}

// Helper: add a cable comb along a CatmullRomCurve3 at parameter t
function addCableComb(curve, t, combW, combH, combD, mat, parent) {
  const pos = curve.getPoint(t);
  const tan = curve.getTangent(t).normalize();
  const comb = new THREE.Mesh(new THREE.BoxGeometry(combW, combH, combD), mat);
  comb.position.copy(pos);
  const up = new THREE.Vector3(0, 1, 0);
  if (Math.abs(tan.dot(up)) > 0.95) up.set(1, 0, 0);
  const mtx = new THREE.Matrix4().lookAt(pos, pos.clone().add(tan), up);
  comb.quaternion.setFromRotationMatrix(mtx);
  parent.add(comb);
  return comb;
}

/**
 * Upgraded 3D Cooling Fan:
 * - Outer square/octagonal beveled housing with 4 rubber anti-vibration corner pads
 * - Inner circular shroud + stator ring + rear support struts
 * - Optional glowing ARGB intake ring
 * - Brushed metallic central hub cap + 7 swept/angled fan blades pushed to fanBlades
 */
export function makeFan3D(
  radius,
  thickness,
  rgbMat,
  frameMat,
  parent,
  x,
  y,
  z,
  rx = 0,
  ry = 0,
  rz = 0,
  hasRgb = true,
  fanBlades = null
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.set(rx, ry, rz);

  const rubberMat = new THREE.MeshStandardMaterial({
    color: 0x14161b,
    roughness: 0.88,
    metalness: 0.08,
  });
  const hubCapMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.22,
    metalness: 0.9,
  });

  // 1. Inner circular shroud ring
  const shroud = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 0.96, thickness * 0.44, 8, 22),
    frameMat
  );
  g.add(shroud);

  // 2. Outer octagonal/square beveled frame rails & 4 corner mounting ears + rubber pads
  const half = radius * 1.02;
  const railLen = radius * 1.36;
  const railThick = radius * 0.14;
  const hRailGeo = new THREE.BoxGeometry(railLen, railThick, thickness * 0.88);
  const vRailGeo = new THREE.BoxGeometry(railThick, railLen, thickness * 0.88);

  const topRail = new THREE.Mesh(hRailGeo, frameMat);
  topRail.position.set(0, half - railThick * 0.35, 0);
  g.add(topRail);

  const botRail = new THREE.Mesh(hRailGeo, frameMat);
  botRail.position.set(0, -half + railThick * 0.35, 0);
  g.add(botRail);

  const leftRail = new THREE.Mesh(vRailGeo, frameMat);
  leftRail.position.set(-half + railThick * 0.35, 0, 0);
  g.add(leftRail);

  const rightRail = new THREE.Mesh(vRailGeo, frameMat);
  rightRail.position.set(half - railThick * 0.35, 0, 0);
  g.add(rightRail);

  const cornerGeo = new THREE.BoxGeometry(radius * 0.36, radius * 0.36, thickness * 0.86);
  const padGeo = new THREE.BoxGeometry(radius * 0.24, radius * 0.24, thickness * 0.96);
  const cOff = radius * 0.82;
  const corners = [
    [-cOff, -cOff],
    [cOff, -cOff],
    [-cOff, cOff],
    [cOff, cOff],
  ];
  for (let i = 0; i < 4; i++) {
    const [cx, cy] = corners[i];
    const ear = new THREE.Mesh(cornerGeo, frameMat);
    ear.position.set(cx, cy, 0);
    ear.rotation.z = Math.PI / 4;
    g.add(ear);

    const pad = new THREE.Mesh(padGeo, rubberMat);
    pad.position.set(cx * 1.03, cy * 1.03, 0);
    g.add(pad);
  }

  // 3. Rear stator ring + 4 thin stator support struts
  const statorRing = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 0.32, thickness * 0.14, 6, 16),
    frameMat
  );
  statorRing.position.z = -thickness * 0.28;
  g.add(statorRing);

  const strutGeo = new THREE.BoxGeometry(radius * 0.66, radius * 0.055, thickness * 0.14);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const strut = new THREE.Mesh(strutGeo, frameMat);
    strut.position.set(
      Math.cos(a) * radius * 0.62,
      Math.sin(a) * radius * 0.62,
      -thickness * 0.3
    );
    strut.rotation.z = a + 0.18;
    g.add(strut);
  }

  // 4. Optional glowing ARGB intake ring
  if (hasRgb && rgbMat) {
    const glow = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.91, thickness * 0.19, 6, 24),
      rgbMat
    );
    glow.position.z = thickness * 0.28;
    g.add(glow);
  }

  // 5. Spinning Rotor (brushed metallic central hub cap + 7 swept/angled fan blades)
  const rotor = new THREE.Group();

  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.29, radius * 0.29, thickness * 0.72, 16),
    frameMat
  );
  hub.rotation.x = Math.PI / 2;
  rotor.add(hub);

  const hubCap = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.21, radius * 0.22, thickness * 0.16, 16),
    hubCapMat
  );
  hubCap.rotation.x = Math.PI / 2;
  hubCap.position.z = thickness * 0.34;
  rotor.add(hubCap);

  const bladeGeo = new THREE.BoxGeometry(radius * 0.62, radius * 0.23, thickness * 0.11);
  const tipGeo = new THREE.BoxGeometry(radius * 0.26, radius * 0.18, thickness * 0.09);
  const bladeCount = 7;
  for (let i = 0; i < bladeCount; i++) {
    const a = (i / bladeCount) * Math.PI * 2;
    const bladeWrap = new THREE.Group();
    bladeWrap.rotation.z = a;

    // Main swept root blade
    const b = new THREE.Mesh(bladeGeo, frameMat);
    b.position.set(radius * 0.49, 0.0, 0);
    b.rotation.z = 0.28;
    b.rotation.x = 0.44; // aerodynamic pitch
    bladeWrap.add(b);

    // Swept outer winglet tip
    const tip = new THREE.Mesh(tipGeo, frameMat);
    tip.position.set(radius * 0.77, radius * 0.09, thickness * 0.04);
    tip.rotation.z = 0.56;
    tip.rotation.x = 0.36;
    bladeWrap.add(tip);

    rotor.add(bladeWrap);
  }

  g.add(rotor);
  if (Array.isArray(fanBlades)) {
    fanBlades.push(rotor);
  }
  if (parent) parent.add(g);
  return g;
}

/**
 * Builds the entire ultra-detailed 3D PC tower inside pcGroup.
 * Preserves exact outer bounds (W=0.25, H=0.52, D=0.50, yBase=0.02).
 */
export function buildPC3D({ pcGroup, evalData, state, RGB_THEMES, TEX, deskRgbMat, box }) {
  const b = typeof box === 'function' ? box : defaultBox;
  const fanBlades = [];
  const rgbEmissiveMats = deskRgbMat ? [deskRgbMat] : [];
  let coolerLcdCtx = null;
  let coolerLcdTex = null;
  let psuOledCtx = null;
  let psuOledTex = null;
  let gpuBadgeTex = null;

  const { case: cs, mobo, cpu, cooler, gpu, ram, ssd, psu, fans, cables } = evalData.parts;
  const rgbTheme = RGB_THEMES[state.rgbKey];
  const rgbActive = state.powerOn && state.rgbKey !== 'off';
  const emissiveInt = rgbActive ? 2.2 : 0;

  // Detect light vs dark case tone for cohesive dust filter, shroud & front mesh styling
  const caseCol = new THREE.Color(cs.color);
  const isWhiteCase = caseCol.r * 0.299 + caseCol.g * 0.587 + caseCol.b * 0.114 > 0.55;
  const shroudTone = isWhiteCase ? 0xd4dae4 : 0x111319;

  // ================= Shared PBR Materials =================
  const caseMat = new THREE.MeshStandardMaterial({
    color: cs.color,
    map: TEX.brushed,
    bumpMap: TEX.brushed,
    bumpScale: 0.0018,
    roughness: 0.34,
    metalness: 0.54,
  });
  const meshFrontMat = new THREE.MeshStandardMaterial({
    color: cs.color,
    map: TEX.meshPerf,
    bumpMap: TEX.meshPerf,
    bumpScale: 0.004,
    roughness: 0.48,
    metalness: 0.42,
  });
  const frontAirflowMeshMat = new THREE.MeshStandardMaterial({
    color: isWhiteCase ? 0xd4dae4 : 0x14171f,
    map: TEX.meshPerf,
    bumpMap: TEX.meshPerf,
    bumpScale: 0.0045,
    roughness: isWhiteCase ? 0.52 : 0.64,
    metalness: isWhiteCase ? 0.22 : 0.34,
    transparent: true,
    opacity: isWhiteCase ? 0.82 : 0.74,
    depthWrite: false,
    emissive: new THREE.Color(rgbTheme.primary),
    emissiveIntensity: rgbActive && fans.rgb ? 0.05 : 0,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: cs.accent,
    map: cs.woodFront ? TEX.walnut : TEX.brushed,
    bumpMap: cs.woodFront ? TEX.walnut : TEX.brushed,
    bumpScale: cs.woodFront ? 0.003 : 0.0015,
    roughness: cs.woodFront ? 0.66 : 0.28,
    metalness: cs.woodFront ? 0.06 : 0.78,
  });
  const darkMetal = new THREE.MeshStandardMaterial({
    color: 0x1a1d26,
    map: TEX.brushed,
    bumpMap: TEX.brushed,
    bumpScale: 0.0015,
    roughness: 0.38,
    metalness: 0.7,
  });
  const matteDark = new THREE.MeshStandardMaterial({
    color: 0x111319,
    roughness: 0.78,
    metalness: 0.15,
  });
  const rubberMat = new THREE.MeshStandardMaterial({
    color: 0x14171e,
    roughness: 0.88,
    metalness: 0.06,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xdce4ee,
    roughness: 0.16,
    metalness: 0.94,
  });
  const psuVentMat = new THREE.MeshStandardMaterial({
    color: shroudTone,
    map: TEX.meshPerf,
    bumpMap: TEX.meshPerf,
    bumpScale: 0.0032,
    roughness: isWhiteCase ? 0.56 : 0.76,
    metalness: isWhiteCase ? 0.16 : 0.22,
  });
  const shroudWallMat = new THREE.MeshStandardMaterial({
    color: shroudTone,
    map: TEX.brushed,
    bumpMap: TEX.brushed,
    bumpScale: 0.0015,
    roughness: isWhiteCase ? 0.44 : 0.54,
    metalness: isWhiteCase ? 0.22 : 0.34,
  });
  const copperMat = new THREE.MeshStandardMaterial({
    color: 0xd07e4a,
    map: TEX.brushed,
    roughness: 0.22,
    metalness: 0.92,
  });
  const silverFinMat = new THREE.MeshStandardMaterial({
    color: 0xc6ceda,
    map: TEX.finStack,
    bumpMap: TEX.finStack,
    bumpScale: 0.004,
    roughness: 0.26,
    metalness: 0.86,
  });
  const fanFrameMat = new THREE.MeshStandardMaterial({
    color: fans.color,
    map: TEX.deskSlate,
    roughness: 0.38,
    metalness: 0.36,
  });
  const rgbMat = new THREE.MeshStandardMaterial({
    color: rgbActive ? rgbTheme.primary : 0x262b36,
    emissive: rgbTheme.primary,
    emissiveIntensity: emissiveInt,
    roughness: 0.24,
  });
  const rgbMat2 = new THREE.MeshStandardMaterial({
    color: rgbActive ? rgbTheme.secondary : 0x262b36,
    emissive: rgbTheme.secondary,
    emissiveIntensity: emissiveInt,
    roughness: 0.24,
  });
  const cableMat = cables.rgb
    ? rgbMat
    : new THREE.MeshStandardMaterial({
        color: cables.color,
        map: TEX.braided,
        bumpMap: TEX.braided,
        bumpScale: 0.0035,
        roughness: 0.56,
        metalness: cables.color === 0xd4b47c ? 0.68 : 0.14,
      });
  const usbBlueMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    roughness: 0.4,
    metalness: 0.2,
  });

  rgbEmissiveMats.push(rgbMat, rgbMat2);

  // Exact Case Outer Bounds
  const W = 0.25;
  const H = 0.52;
  const D = 0.50;
  const yBase = 0.02;

  // ================= 1. SCULPTED ISOLATION FEET & CASE SHELL =================
  const footPositions = [
    [-W / 2 + 0.034, -D / 2 + 0.055],
    [W / 2 - 0.034, -D / 2 + 0.055],
    [-W / 2 + 0.034, D / 2 - 0.055],
    [W / 2 - 0.034, D / 2 - 0.055],
  ];
  footPositions.forEach(([fx, fz]) => {
    // Upper cylindrical foot body
    addCyl(0.021, 0.023, 0.015, 16, darkMetal, fx, 0.0125, fz, 'y', pcGroup);
    // Brushed metallic trim ring
    addCyl(0.0235, 0.0235, 0.0035, 16, chromeMat, fx, 0.009, fz, 'y', pcGroup);
    // Rubber isolation pad at bottom
    addCyl(0.020, 0.020, 0.004, 16, rubberMat, fx, 0.002, fz, 'y', pcGroup);
  });

  // Main beveled bottom, top, right & rear steel shell
  b(W, 0.018, D, caseMat, 0, yBase + 0.009, 0, pcGroup);
  b(W, 0.018, D, caseMat, 0, yBase + H - 0.009, 0, pcGroup);
  b(0.016, H, D, caseMat, W / 2 - 0.008, yBase + H / 2, 0, pcGroup);
  b(W, H, 0.016, caseMat, 0, yBase + H / 2, -D / 2 + 0.008, pcGroup);

  // Beveled metallic chamfer strips along top/bottom outer edges
  b(W + 0.002, 0.004, 0.006, accentMat, 0, yBase + H - 0.002, D / 2 - 0.003, pcGroup);
  b(W + 0.002, 0.004, 0.006, accentMat, 0, yBase + H - 0.002, -D / 2 + 0.003, pcGroup);
  b(0.006, 0.004, D, accentMat, W / 2 - 0.003, yBase + H - 0.002, 0, pcGroup);

  // Top Magnetic Perforated Dust Filter Mesh (matched cleanly to dark/white case tone)
  const filterW = W * 0.64;
  const filterD = D * 0.68;
  const filterZ = -0.032;
  const filterY = yBase + H + 0.0012;
  const filterBorderMat = isWhiteCase ? shroudWallMat : matteDark;
  b(filterW + 0.014, 0.0022, filterD + 0.014, filterBorderMat, -0.006, filterY, filterZ, pcGroup);
  b(filterW, 0.0028, filterD, psuVentMat, -0.006, filterY + 0.0005, filterZ, pcGroup);

  // Thin Recessed Internal Top LED Diffuser Strip along Upper-Left Interior Lip + Case Interior Light
  b(0.009, 0.005, D - 0.072, matteDark, -W / 2 + 0.015, yBase + H - 0.0205, 0, pcGroup);
  b(0.005, 0.005, D - 0.08, rgbMat, -W / 2 + 0.015, yBase + H - 0.0235, 0, pcGroup);

  const caseLight = new THREE.PointLight(
    rgbTheme.primary,
    rgbActive ? 0.85 : 0,
    0.72,
    1.8
  );
  caseLight.position.set(-0.04, yBase + 0.34, 0.04);
  pcGroup.add(caseLight);

  // Top Front I/O Panel (Power button with glowing LED ring, Reset, USB-C, 2x USB-A, Audio Jack)
  const ioY = yBase + H + 0.0018;
  const ioZ = D / 2 - 0.042;
  b(W * 0.72, 0.003, 0.032, matteDark, -0.005, ioY, ioZ, pcGroup);
  // Power button + glowing LED ring
  addCyl(0.0075, 0.0075, 0.0035, 16, darkMetal, -0.068, ioY + 0.0015, ioZ, 'y', pcGroup);
  const pwrRing = new THREE.Mesh(new THREE.TorusGeometry(0.0082, 0.0015, 6, 18), rgbMat);
  pwrRing.rotation.x = Math.PI / 2;
  pwrRing.position.set(-0.068, ioY + 0.0028, ioZ);
  pcGroup.add(pwrRing);
  // Reset button
  addCyl(0.0035, 0.0035, 0.0032, 10, chromeMat, -0.045, ioY + 0.0012, ioZ, 'y', pcGroup);
  // USB-C port
  b(0.012, 0.003, 0.005, chromeMat, -0.022, ioY + 0.001, ioZ, pcGroup);
  b(0.009, 0.0034, 0.0025, matteDark, -0.022, ioY + 0.0012, ioZ, pcGroup);
  // 2x USB-A ports with blue interior tongue
  [0.006, 0.028].forEach((ux) => {
    b(0.015, 0.003, 0.008, chromeMat, ux, ioY + 0.001, ioZ, pcGroup);
    b(0.012, 0.0034, 0.0055, matteDark, ux, ioY + 0.0012, ioZ, pcGroup);
    b(0.011, 0.0036, 0.002, usbBlueMat, ux, ioY + 0.0014, ioZ - 0.0012, pcGroup);
  });
  // 3.5mm Audio Jack
  addCyl(0.0042, 0.0042, 0.003, 12, chromeMat, 0.054, ioY + 0.0012, ioZ, 'y', pcGroup);
  addCyl(0.0022, 0.0022, 0.0036, 10, matteDark, 0.054, ioY + 0.0015, ioZ, 'y', pcGroup);

  // Internal Motherboard Tray & 3 Rubber Cable-Routing Grommets + Top EPS Grommet
  const trayX = W / 2 - 0.024;
  b(0.005, H - 0.04, D - 0.05, darkMetal, trayX, yBase + H / 2, -0.008, pcGroup);

  const grommetZ = 0.088;
  const grommetYs = [yBase + 0.39, yBase + 0.285, yBase + 0.18];
  grommetYs.forEach((gy) => {
    b(0.010, 0.068, 0.030, rubberMat, trayX - 0.003, gy, grommetZ, pcGroup);
    // Split cable pass-through slit detail
    b(0.012, 0.052, 0.003, matteDark, trayX - 0.004, gy, grommetZ, pcGroup);
  });
  // Top EPS cable routing grommet
  b(0.010, 0.024, 0.048, rubberMat, trayX - 0.003, yBase + H - 0.038, -0.145, pcGroup);

  // Rear Steel PCIe Slot Brackets (7 ventilated slots + thumbscrews)
  for (let i = 0; i < 7; i++) {
    const sy = yBase + 0.145 + i * 0.017;
    b(0.115, 0.011, 0.005, i % 2 === 0 ? silverFinMat : darkMetal, -0.022, sy, -D / 2 + 0.017, pcGroup);
    addCyl(0.0028, 0.0028, 0.006, 8, chromeMat, 0.042, sy, -D / 2 + 0.019, 'z', pcGroup);
  }
  // Rear Motherboard I/O Shield Frame
  b(0.048, 0.145, 0.006, darkMetal, 0.062, yBase + 0.345, -D / 2 + 0.017, pcGroup);

  // ================= 2. FRONT PANEL (GLASS / WALNUT WOOD / MESH + RGB) =================
  if (cs.glassFront) {
    // Panoramic tempered glass with sculpted corner posts & perimeter ceramic border
    b(0.022, H, 0.022, caseMat, W / 2 - 0.011, yBase + H / 2, D / 2 - 0.011, pcGroup);
    b(0.015, H, 0.015, accentMat, -W / 2 + 0.0075, yBase + H / 2, D / 2 - 0.0075, pcGroup);
    // Thin dark ceramic frame around front glass
    b(W - 0.018, 0.012, 0.008, matteDark, 0, yBase + H - 0.012, D / 2 - 0.004, pcGroup);
    b(W - 0.018, 0.012, 0.008, matteDark, 0, yBase + 0.012, D / 2 - 0.004, pcGroup);
    const fGlass = new THREE.Mesh(
      new THREE.PlaneGeometry(W - 0.022, H - 0.028),
      new THREE.MeshStandardMaterial({
        color: 0x94a3b8,
        roughness: 0.05,
        metalness: 0.88,
        transparent: true,
        opacity: 0.17,
        depthWrite: false,
      })
    );
    fGlass.position.set(0, yBase + H / 2, D / 2 - 0.002);
    pcGroup.add(fGlass);
  } else if (cs.woodFront) {
    // Perforated steel mesh backing + 8 sculpted walnut vertical slats
    b(W - 0.012, H - 0.024, 0.010, meshFrontMat, 0, yBase + H / 2, D / 2 - 0.016, pcGroup);
    b(W, 0.014, 0.022, darkMetal, 0, yBase + H - 0.007, D / 2 - 0.011, pcGroup);
    b(W, 0.014, 0.022, darkMetal, 0, yBase + 0.007, D / 2 - 0.011, pcGroup);
    for (let i = 0; i < 8; i++) {
      const sx = -W / 2 + 0.022 + i * ((W - 0.044) / 7);
      // Base slat + narrower beveled front ridge for sculpted wood profile
      b(0.016, H - 0.028, 0.014, accentMat, sx, yBase + H / 2, D / 2 - 0.008, pcGroup);
      b(0.011, H - 0.032, 0.006, accentMat, sx, yBase + H / 2, D / 2 + 0.001, pcGroup);
    }
  } else {
    // Slightly recessed hexagonal airflow mesh with subtle translucency so front intake RGB fans glow through
    b(W - 0.026, H - 0.030, 0.004, frontAirflowMeshMat, 0, yBase + H / 2, D / 2 - 0.011, pcGroup);
    // Dark recessed internal fan-mount side brackets framing the intake bay
    b(0.012, H - 0.036, 0.006, matteDark, -W / 2 + 0.024, yBase + H / 2, D / 2 - 0.020, pcGroup);
    b(0.012, H - 0.036, 0.006, matteDark, W / 2 - 0.024, yBase + H / 2, D / 2 - 0.020, pcGroup);
    // Sculpted 4-sided front intake bevel frame
    b(0.016, H, 0.022, caseMat, -W / 2 + 0.008, yBase + H / 2, D / 2 - 0.011, pcGroup);
    b(0.016, H, 0.022, caseMat, W / 2 - 0.008, yBase + H / 2, D / 2 - 0.011, pcGroup);
    b(W, 0.016, 0.022, caseMat, 0, yBase + H - 0.008, D / 2 - 0.011, pcGroup);
    b(W, 0.016, 0.022, caseMat, 0, yBase + 0.008, D / 2 - 0.011, pcGroup);
    // Twin angled RGB lightbars
    const lbL = b(0.009, H - 0.06, 0.007, rgbMat, -W / 2 + 0.018, yBase + H / 2, D / 2 + 0.001, pcGroup);
    lbL.rotation.y = -0.35;
    const lbR = b(0.009, H - 0.06, 0.007, rgbMat2, W / 2 - 0.018, yBase + H / 2, D / 2 + 0.001, pcGroup);
    lbR.rotation.y = 0.35;
  }

  // ================= 3. VENTILATED PSU SHROUD & PSU WITH LIVE OLED =================
  const shroudH = 0.105;
  const shroudTopY = yBase + 0.018 + shroudH;
  // Top perforated deck of PSU shroud (matched cleanly to dark/white case tone)
  b(W - 0.022, 0.010, D - 0.036, psuVentMat, 0.004, shroudTopY - 0.005, -0.005, pcGroup);
  // Front & rear side wall sections leaving a chamfered PSU display window at z = -0.13
  b(0.010, shroudH, 0.23, shroudWallMat, -W / 2 + 0.014, yBase + 0.018 + shroudH / 2, 0.095, pcGroup);
  b(0.010, shroudH, 0.048, shroudWallMat, -W / 2 + 0.014, yBase + 0.018 + shroudH / 2, -0.215, pcGroup);
  // Top & bottom chamfered window trim rails
  b(0.012, 0.016, 0.165, shroudWallMat, -W / 2 + 0.014, shroudTopY - 0.008, -0.125, pcGroup);
  b(0.012, 0.016, 0.165, shroudWallMat, -W / 2 + 0.014, yBase + 0.026, -0.125, pcGroup);
  // Subtle metallic accent line running along shroud edge
  b(0.003, 0.003, D - 0.05, accentMat, -W / 2 + 0.008, shroudTopY - 0.004, -0.005, pcGroup);

  // PSU Chassis visible inside window
  const psuBodyMat = new THREE.MeshStandardMaterial({
    color: 0x151822,
    map: TEX.brushed,
    roughness: 0.36,
    metalness: 0.65,
  });
  b(0.148, 0.084, 0.172, psuBodyMat, -0.036, yBase + 0.066, -0.13, pcGroup);

  if (psu.oled) {
    // Beveled metallic bezel around live OLED wattmeter
    b(0.005, 0.048, 0.088, chromeMat, -W / 2 + 0.011, yBase + 0.068, -0.13, pcGroup);
    const oc = document.createElement('canvas');
    oc.width = 128;
    oc.height = 64;
    psuOledCtx = oc.getContext('2d');
    psuOledTex = new THREE.CanvasTexture(oc);
    const oled = new THREE.Mesh(
      new THREE.PlaneGeometry(0.080, 0.040),
      new THREE.MeshBasicMaterial({ map: psuOledTex })
    );
    oled.rotation.y = -Math.PI / 2;
    oled.position.set(-W / 2 + 0.0075, yBase + 0.068, -0.13);
    pcGroup.add(oled);
  } else {
    // Brushed metallic PSU badge + RGB accent stripe
    b(0.004, 0.036, 0.105, chromeMat, -W / 2 + 0.011, yBase + 0.068, -0.13, pcGroup);
    b(0.005, 0.028, 0.095, darkMetal, -W / 2 + 0.010, yBase + 0.068, -0.13, pcGroup);
    b(0.004, 0.009, 0.086, rgbMat2, -W / 2 + 0.008, yBase + 0.068, -0.13, pcGroup);
  }

  // ================= 4. CASE FANS (FRONT INTAKE & REAR EXHAUST) =================
  const isMeshFront = !cs.glassFront && !cs.woodFront;
  const frontFanX = isMeshFront ? 0.0 : 0.008;
  const frontFanZ = isMeshFront ? D / 2 - 0.031 : D / 2 - 0.038;
  const frontFans = fans.count >= 4 ? 3 : 1;
  for (let i = 0; i < frontFans; i++) {
    makeFan3D(
      0.052,
      0.018,
      i % 2 === 0 ? rgbMat : rgbMat2,
      fanFrameMat,
      pcGroup,
      frontFanX,
      yBase + 0.165 + i * 0.122,
      frontFanZ,
      0,
      0,
      0,
      fans.rgb,
      fanBlades
    );
  }
  makeFan3D(
    0.050,
    0.018,
    rgbMat,
    fanFrameMat,
    pcGroup,
    -0.012,
    yBase + 0.37,
    -D / 2 + 0.028,
    0,
    0,
    0,
    fans.rgb,
    fanBlades
  );

  // ================= 5. ULTRA-DETAILED MOTHERBOARD =================
  const moboX = W / 2 - 0.034;
  const moboY = yBase + 0.295;
  const moboZ = -0.065;
  const pcbMat = new THREE.MeshStandardMaterial({
    color: mobo.pcbColor,
    map: TEX.moboPcb,
    bumpMap: TEX.moboPcb,
    bumpScale: 0.0025,
    roughness: 0.46,
    metalness: 0.32,
  });
  const hsMat = new THREE.MeshStandardMaterial({
    color: mobo.heatsinkColor,
    map: TEX.brushed,
    bumpMap: TEX.brushed,
    bumpScale: 0.002,
    roughness: 0.24,
    metalness: 0.82,
  });

  // Main PCB
  b(0.008, 0.308, 0.258, pcbMat, moboX, moboY, moboZ, pcGroup);

  // Multi-piece sculpted VRM I/O Armor + Rear Finned VRM Heatsink
  b(0.034, 0.118, 0.048, hsMat, moboX - 0.019, moboY + 0.078, moboZ - 0.098, pcGroup);
  b(0.006, 0.092, 0.034, darkMetal, moboX - 0.037, moboY + 0.078, moboZ - 0.098, pcGroup);
  for (let i = 0; i < 4; i++) {
    b(0.026, 0.004, 0.042, silverFinMat, moboX - 0.018, moboY + 0.032 + i * 0.008, moboZ - 0.098, pcGroup);
  }
  // Finned Top VRM Heatsink
  b(0.024, 0.026, 0.128, hsMat, moboX - 0.016, moboY + 0.128, moboZ - 0.018, pcGroup);
  for (let i = 0; i < 5; i++) {
    b(0.031, 0.0038, 0.124, hsMat, moboX - 0.019, moboY + 0.116 + i * 0.007, moboZ - 0.018, pcGroup);
  }
  // Copper VRM Heatpipe joining Rear & Top VRM Heatsinks
  const vrmPipeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(moboX - 0.024, moboY + 0.045, moboZ - 0.082),
    new THREE.Vector3(moboX - 0.024, moboY + 0.122, moboZ - 0.080),
    new THREE.Vector3(moboX - 0.024, moboY + 0.128, moboZ + 0.035),
  ]);
  pcGroup.add(new THREE.Mesh(new THREE.TubeGeometry(vrmPipeCurve, 14, 0.0034, 8, false), copperMat));

  // 10 Cylindrical Solid Capacitors + Metallic VRM Chokes
  const capGeo = new THREE.CylinderGeometry(0.0036, 0.0036, 0.010, 10);
  const chokeGeo = new THREE.BoxGeometry(0.011, 0.009, 0.009);
  for (let i = 0; i < 6; i++) {
    const cz = moboZ - 0.064 + i * 0.015;
    const ch = new THREE.Mesh(chokeGeo, darkMetal);
    ch.position.set(moboX - 0.009, moboY + 0.102, cz);
    pcGroup.add(ch);

    const cap = new THREE.Mesh(capGeo, chromeMat);
    cap.rotation.z = Math.PI / 2;
    cap.position.set(moboX - 0.009, moboY + 0.091, cz);
    pcGroup.add(cap);
  }
  for (let i = 0; i < 4; i++) {
    const cy = moboY + 0.032 + i * 0.016;
    const ch = new THREE.Mesh(chokeGeo, darkMetal);
    ch.position.set(moboX - 0.009, cy, moboZ - 0.068);
    pcGroup.add(ch);

    const cap = new THREE.Mesh(capGeo, chromeMat);
    cap.rotation.z = Math.PI / 2;
    cap.position.set(moboX - 0.009, cy, moboZ - 0.056);
    pcGroup.add(cap);
  }

  // Reinforced Steel PCIe x16 Slot with Retention Latch + Secondary PCIe Slot
  b(0.013, 0.011, 0.118, chromeMat, moboX - 0.0085, moboY - 0.048, moboZ - 0.025, pcGroup);
  b(0.014, 0.0045, 0.112, matteDark, moboX - 0.009, moboY - 0.048, moboZ - 0.025, pcGroup);
  // PCIe Retention Latch Tab
  b(0.014, 0.016, 0.008, darkMetal, moboX - 0.010, moboY - 0.045, moboZ + 0.038, pcGroup);
  // Secondary PCIe Slot
  b(0.011, 0.009, 0.115, darkMetal, moboX - 0.0075, moboY - 0.106, moboZ - 0.025, pcGroup);
  b(0.012, 0.004, 0.108, matteDark, moboX - 0.008, moboY - 0.106, moboZ - 0.025, pcGroup);

  // Silver CMOS Battery (CR2032) in dark holder
  addCyl(0.0125, 0.0125, 0.0045, 16, matteDark, moboX - 0.0055, moboY - 0.082, moboZ - 0.062, 'x', pcGroup);
  addCyl(0.0105, 0.0105, 0.0052, 16, chromeMat, moboX - 0.0062, moboY - 0.082, moboZ - 0.062, 'x', pcGroup);

  // Angled Chipset (PCH) Heatsink with Metallic Stripe
  b(0.016, 0.078, 0.090, hsMat, moboX - 0.011, moboY - 0.082, moboZ + 0.062, pcGroup);
  const pchStripe = b(0.004, 0.064, 0.012, chromeMat, moboX - 0.020, moboY - 0.082, moboZ + 0.062, pcGroup);
  pchStripe.rotation.x = 0.48;

  if (mobo.rgbAccent) {
    b(0.005, 0.072, 0.008, rgbMat, moboX - 0.039, moboY + 0.078, moboZ - 0.104, pcGroup);
    b(0.004, 0.007, 0.068, rgbMat2, moboX - 0.020, moboY - 0.110, moboZ + 0.062, pcGroup);
  }

  // 24-pin ATX Braided Power Cable curving into middle rubber grommet + 2 cable combs
  b(0.015, 0.062, 0.012, matteDark, moboX - 0.010, moboY + 0.005, moboZ + 0.120, pcGroup);
  const atxCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(moboX - 0.016, moboY + 0.005, moboZ + 0.120),
    new THREE.Vector3(moboX - 0.032, moboY + 0.005, moboZ + 0.140),
    new THREE.Vector3(trayX - 0.004, moboY - 0.005, grommetZ),
  ]);
  // 3 parallel cable strands for wide ribbon look
  [-0.016, 0, 0.016].forEach((oy) => {
    const strand = new THREE.CatmullRomCurve3(
      atxCurve.points.map((p) => new THREE.Vector3(p.x, p.y + oy, p.z))
    );
    pcGroup.add(new THREE.Mesh(new THREE.TubeGeometry(strand, 12, 0.0068, 6, false), cableMat));
  });
  addCableComb(atxCurve, 0.35, 0.016, 0.048, 0.007, darkMetal, pcGroup);
  addCableComb(atxCurve, 0.68, 0.016, 0.048, 0.007, darkMetal, pcGroup);

  // 8-pin EPS CPU Power Cable curving into top grommet + cable comb
  const epsCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(moboX - 0.012, moboY + 0.144, moboZ - 0.092),
    new THREE.Vector3(moboX - 0.026, moboY + 0.168, moboZ - 0.090),
    new THREE.Vector3(trayX - 0.004, yBase + H - 0.038, -0.145),
  ]);
  pcGroup.add(new THREE.Mesh(new THREE.TubeGeometry(epsCurve, 10, 0.0058, 6, false), cableMat));
  addCableComb(epsCurve, 0.45, 0.014, 0.014, 0.007, darkMetal, pcGroup);

  // ================= 6. CPU SOCKET & LASER-ETCHED NICKEL IHS =================
  const cpuY = moboY + 0.055;
  const cpuZ = moboZ - 0.02;
  const isAm5 = cpu?.socket === 'AM5';
  // Socket base + ILM retention bracket frame
  b(0.008, 0.062, 0.062, darkMetal, moboX - 0.006, cpuY, cpuZ, pcGroup);
  b(0.011, 0.056, 0.006, chromeMat, moboX - 0.008, cpuY, cpuZ - 0.028, pcGroup);
  b(0.011, 0.056, 0.006, chromeMat, moboX - 0.008, cpuY, cpuZ + 0.028, pcGroup);
  // Load lever arm
  addCyl(0.0018, 0.0018, 0.054, 6, chromeMat, moboX - 0.009, cpuY, cpuZ + 0.033, 'y', pcGroup);
  // Stepped Laser-Etched Nickel CPU IHS
  b(0.011, 0.046, 0.046, silverFinMat, moboX - 0.0085, cpuY, cpuZ, pcGroup);
  b(0.013, isAm5 ? 0.034 : 0.040, isAm5 ? 0.034 : 0.036, chromeMat, moboX - 0.010, cpuY, cpuZ, pcGroup);

  // ================= 7. SCULPTED MULTI-HEIGHT RAM STICKS =================
  const ramMat = new THREE.MeshStandardMaterial({
    color: ram.color,
    map: TEX.brushed,
    bumpMap: TEX.brushed,
    bumpScale: 0.002,
    roughness: 0.24,
    metalness: 0.8,
  });
  const stickIndices = ram.sticks === 4 ? [0, 1, 2, 3] : ram.sticks === 2 ? [1, 3] : [1];
  // Draw all 4 DIMM slots on motherboard
  for (let s = 0; s < 4; s++) {
    const sz = moboZ + 0.042 + s * 0.014;
    b(0.007, 0.136, 0.0065, matteDark, moboX - 0.0055, cpuY + 0.005, sz, pcGroup);
    // Top/bottom retention clips
    b(0.010, 0.006, 0.007, darkMetal, moboX - 0.007, cpuY + 0.075, sz, pcGroup);
    b(0.010, 0.006, 0.007, darkMetal, moboX - 0.007, cpuY - 0.065, sz, pcGroup);
  }
  stickIndices.forEach((idx) => {
    const rz = moboZ + 0.042 + idx * 0.014;
    // Lower main aluminum heatspreader
    b(0.036, 0.132, 0.0075, ramMat, moboX - 0.022, cpuY + 0.005, rz, pcGroup);
    // Upper sculpted multi-height heatspreader fins
    b(0.012, 0.096, 0.0082, ramMat, moboX - 0.042, cpuY + 0.005, rz, pcGroup);
    b(0.008, 0.056, 0.0086, chromeMat, moboX - 0.044, cpuY + 0.005, rz, pcGroup);
    // Crystal RGB lightbar diffuser (or brushed dark cap)
    if (ram.rgb) {
      b(0.010, 0.130, 0.0072, idx % 2 === 0 ? rgbMat : rgbMat2, moboX - 0.050, cpuY + 0.005, rz, pcGroup);
    } else {
      b(0.006, 0.128, 0.0072, darkMetal, moboX - 0.048, cpuY + 0.005, rz, pcGroup);
    }
  });

  // ================= 8. M.2 NVMe SSD WITH FINNED HEATSINK & MOUNTING SCREW =================
  const ssdMat = new THREE.MeshStandardMaterial({
    color: ssd.color,
    map: TEX.ssdLabel,
    bumpMap: TEX.brushed,
    bumpScale: 0.0015,
    roughness: 0.28,
    metalness: 0.7,
  });
  const ssdY = moboY - 0.018;
  const ssdZ = moboZ - 0.01;
  // M.2 Connector Socket
  b(0.008, 0.024, 0.008, matteDark, moboX - 0.006, ssdY, ssdZ + 0.044, pcGroup);
  // Main M.2 Heatsink Body
  b(0.013, 0.026, 0.084, ssdMat, moboX - 0.0095, ssdY, ssdZ, pcGroup);
  // Fin grooves & copper heatstrip inlay
  b(0.004, 0.0045, 0.072, copperMat, moboX - 0.017, ssdY + 0.005, ssdZ, pcGroup);
  b(0.003, 0.003, 0.072, silverFinMat, moboX - 0.0165, ssdY - 0.005, ssdZ, pcGroup);
  // Tiny silver standoff & mounting screw at far end
  addCyl(0.0032, 0.0032, 0.014, 10, chromeMat, moboX - 0.010, ssdY, ssdZ - 0.044, 'x', pcGroup);

  // ================= 9. ULTRA-DETAILED 3D CPU COOLERS =================
  const coolerMat = new THREE.MeshStandardMaterial({
    color: cooler.color,
    map: TEX.finStack,
    bumpMap: TEX.finStack,
    bumpScale: 0.004,
    roughness: 0.3,
    metalness: 0.72,
  });
  const coolerCapMat = new THREE.MeshStandardMaterial({
    color: cooler.color,
    map: TEX.brushed,
    roughness: 0.26,
    metalness: 0.76,
  });

  if (cooler.type === 'box') {
    // Cylindrical radial fin heatsink + mounting clips + top downdraft fan
    addCyl(0.036, 0.038, 0.032, 20, silverFinMat, moboX - 0.026, cpuY, cpuZ, 'x', pcGroup);
    // Radial fin blades around cylinder
    const finGeo = new THREE.BoxGeometry(0.028, 0.003, 0.046);
    for (let i = 0; i < 8; i++) {
      const f = new THREE.Mesh(finGeo, silverFinMat);
      f.position.set(moboX - 0.026, cpuY, cpuZ);
      f.rotation.x = (i / 8) * Math.PI;
      pcGroup.add(f);
    }
    // Copper core center
    addCyl(0.014, 0.014, 0.034, 12, copperMat, moboX - 0.025, cpuY, cpuZ, 'x', pcGroup);
    makeFan3D(0.038, 0.014, rgbMat, darkMetal, pcGroup, moboX - 0.048, cpuY, cpuZ, 0, -Math.PI / 2, 0, false, fanBlades);
  } else if (cooler.type === 'air-single') {
    // Coldplate base
    b(0.014, 0.046, 0.046, copperMat, moboX - 0.018, cpuY, cpuZ, pcGroup);
    // Fin-stack tower
    b(0.112, 0.136, 0.044, coolerMat, moboX - 0.070, cpuY, cpuZ, pcGroup);
    // Sculpted top cover plate
    b(0.008, 0.140, 0.048, coolerCapMat, moboX - 0.128, cpuY, cpuZ, pcGroup);
    // 4 Copper heatpipes + exposed end-caps on outer face
    for (let i = 0; i < 4; i++) {
      const hy = cpuY - 0.042 + i * 0.028;
      addCyl(0.0034, 0.0034, 0.124, 8, copperMat, moboX - 0.072, hy, cpuZ, 'x', pcGroup);
      addCyl(0.0042, 0.0042, 0.006, 10, copperMat, moboX - 0.133, hy, cpuZ, 'x', pcGroup);
    }
    // Fan wire mounting clips
    [-0.046, 0.046].forEach((dy) => {
      b(0.0025, 0.0025, 0.042, chromeMat, moboX - 0.070, cpuY + dy, cpuZ + 0.024, pcGroup);
    });
    makeFan3D(0.046, 0.018, rgbMat, fanFrameMat, pcGroup, moboX - 0.070, cpuY, cpuZ + 0.034, 0, 0, 0, true, fanBlades);
  } else if (cooler.type === 'air-dual' || cooler.type === 'air-digital') {
    // Copper coldplate base
    b(0.014, 0.052, 0.052, copperMat, moboX - 0.018, cpuY, cpuZ, pcGroup);
    // Twin fin-stack towers
    [-0.033, 0.033].forEach((tz) => {
      b(0.124, 0.148, 0.045, coolerMat, moboX - 0.076, cpuY, cpuZ + tz, pcGroup);
      b(0.008, 0.152, 0.049, coolerCapMat, moboX - 0.139, cpuY, cpuZ + tz, pcGroup);
    });
    // 6 Copper heatpipes + exposed end-caps
    for (let i = 0; i < 6; i++) {
      const hy = cpuY - 0.050 + i * 0.020;
      const tz = i % 2 === 0 ? -0.033 : 0.033;
      addCyl(0.0032, 0.0032, 0.134, 8, copperMat, moboX - 0.076, hy, cpuZ + tz, 'x', pcGroup);
      addCyl(0.0040, 0.0040, 0.006, 10, copperMat, moboX - 0.144, hy, cpuZ + tz, 'x', pcGroup);
    }
    // Fan wire clips
    [-0.052, 0.052].forEach((dy) => {
      b(0.0025, 0.0025, 0.095, chromeMat, moboX - 0.076, cpuY + dy, cpuZ + 0.018, pcGroup);
    });
    makeFan3D(0.048, 0.016, rgbMat, fanFrameMat, pcGroup, moboX - 0.076, cpuY, cpuZ, 0, 0, 0, false, fanBlades);
    makeFan3D(
      0.048,
      0.016,
      rgbMat,
      fanFrameMat,
      pcGroup,
      moboX - 0.076,
      cpuY,
      cpuZ + 0.064,
      0,
      0,
      0,
      cooler.type === 'air-digital',
      fanBlades
    );

    if (cooler.type === 'air-digital') {
      // Sculpted digital display shroud + live LCD
      b(0.010, 0.118, 0.112, darkMetal, moboX - 0.142, cpuY, cpuZ, pcGroup);
      b(0.004, 0.096, 0.096, chromeMat, moboX - 0.146, cpuY, cpuZ, pcGroup);
      const lc = document.createElement('canvas');
      lc.width = 128;
      lc.height = 128;
      coolerLcdCtx = lc.getContext('2d');
      coolerLcdTex = new THREE.CanvasTexture(lc);
      const disp = new THREE.Mesh(
        new THREE.PlaneGeometry(0.088, 0.088),
        new THREE.MeshBasicMaterial({ map: coolerLcdTex })
      );
      disp.rotation.y = -Math.PI / 2;
      disp.position.set(moboX - 0.149, cpuY, cpuZ);
      pcGroup.add(disp);
    }
  } else if (cooler.type === 'custom-loop') {
    // 360mm Top Radiator (end tanks + fin core + 3 fans)
    b(0.124, 0.028, 0.340, silverFinMat, -0.01, yBase + H - 0.032, 0.0, pcGroup);
    b(0.128, 0.032, 0.024, darkMetal, -0.01, yBase + H - 0.032, -0.175, pcGroup);
    b(0.128, 0.032, 0.028, darkMetal, -0.01, yBase + H - 0.032, 0.175, pcGroup);
    // Side radiator frame rails
    b(0.006, 0.032, 0.376, darkMetal, -0.072, yBase + H - 0.032, 0.0, pcGroup);
    b(0.006, 0.032, 0.376, darkMetal, 0.052, yBase + H - 0.032, 0.0, pcGroup);
    for (let i = 0; i < 3; i++) {
      makeFan3D(
        0.048,
        0.016,
        i % 2 === 0 ? rgbMat : rgbMat2,
        fanFrameMat,
        pcGroup,
        -0.01,
        yBase + H - 0.058,
        -0.12 + i * 0.12,
        Math.PI / 2,
        0,
        0,
        true,
        fanBlades
      );
    }

    // Transparent Acrylic CPU Waterblock with glowing coolant channels + chrome fittings
    const wbGlass = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.08,
      metalness: 0.18,
      transparent: true,
      opacity: 0.52,
    });
    b(0.006, 0.068, 0.068, chromeMat, moboX - 0.013, cpuY, cpuZ, pcGroup);
    b(0.024, 0.074, 0.074, wbGlass, moboX - 0.026, cpuY, cpuZ, pcGroup);
    b(0.014, 0.050, 0.050, rgbMat, moboX - 0.024, cpuY, cpuZ, pcGroup);
    // 4 Corner mounting thumbscrews
    [
      [-0.030, -0.030],
      [0.030, -0.030],
      [-0.030, 0.030],
      [0.030, 0.030],
    ].forEach(([dy, dz]) => {
      addCyl(0.0038, 0.0038, 0.010, 10, chromeMat, moboX - 0.036, cpuY + dy, cpuZ + dz, 'x', pcGroup);
    });
    // 2 Chrome compression fittings on CPU block
    addCyl(0.0085, 0.0085, 0.014, 12, chromeMat, moboX - 0.040, cpuY + 0.018, cpuZ - 0.008, 'x', pcGroup);
    addCyl(0.0085, 0.0085, 0.014, 12, chromeMat, moboX - 0.040, cpuY - 0.018, cpuZ + 0.014, 'x', pcGroup);

    // Tall Cylindrical D5 Pump / Reservoir with mounting brackets & internal coolant column
    const resX = 0.01;
    const resY = yBase + 0.25;
    const resZ = 0.135;
    // Heavy D5 pump base + mounting brackets to motherboard tray
    addCyl(0.036, 0.038, 0.056, 20, darkMetal, resX, resY - 0.095, resZ, 'y', pcGroup);
    addCyl(0.037, 0.037, 0.006, 20, chromeMat, resX, resY - 0.068, resZ, 'y', pcGroup);
    // Steel mounting brackets
    [resY - 0.04, resY + 0.05].forEach((by) => {
      b(0.088, 0.010, 0.016, darkMetal, resX + 0.048, by, resZ, pcGroup);
      const clamp = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.004, 6, 18), darkMetal);
      clamp.rotation.x = Math.PI / 2;
      clamp.position.set(resX, by, resZ);
      pcGroup.add(clamp);
    });
    // Internal glowing coolant column + acrylic outer cylinder + internal return tube
    addCyl(0.025, 0.025, 0.138, 20, rgbMat, resX, resY - 0.004, resZ, 'y', pcGroup);
    addCyl(0.006, 0.006, 0.155, 10, chromeMat, resX, resY + 0.004, resZ, 'y', pcGroup);
    addCyl(0.033, 0.033, 0.162, 20, wbGlass, resX, resY + 0.005, resZ, 'y', pcGroup);
    // Top multi-port cap + chrome fitting
    addCyl(0.036, 0.036, 0.018, 20, darkMetal, resX, resY + 0.092, resZ, 'y', pcGroup);
    addCyl(0.009, 0.009, 0.014, 12, chromeMat, resX, resY + 0.106, resZ, 'y', pcGroup);
    addCyl(0.009, 0.009, 0.014, 12, chromeMat, resX, resY - 0.075, resZ - 0.036, 'z', pcGroup);

    // Hard-line Acrylic Tubes + Metallic 90° Rotary Elbow Fittings
    const elbowPositions = [
      [resX, yBase + H - 0.062, resZ],
      [moboX - 0.068, yBase + H - 0.068, cpuZ - 0.008],
      [resX + 0.012, cpuY - 0.018, resZ - 0.034],
    ];
    elbowPositions.forEach(([ex, ey, ez]) => {
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.0105, 10, 10), chromeMat);
      sphere.position.set(ex, ey, ez);
      pcGroup.add(sphere);
    });

    const hardTube1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(resX, resY + 0.105, resZ),
      new THREE.Vector3(resX, yBase + H - 0.062, resZ),
      new THREE.Vector3(-0.01, yBase + H - 0.052, 0.165),
    ]);
    const hardTube2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(moboX - 0.044, cpuY + 0.018, cpuZ - 0.008),
      new THREE.Vector3(moboX - 0.068, cpuY + 0.018, cpuZ - 0.008),
      new THREE.Vector3(moboX - 0.068, yBase + H - 0.068, cpuZ - 0.008),
      new THREE.Vector3(-0.01, yBase + H - 0.052, cpuZ - 0.008),
    ]);
    const hardTube3 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(moboX - 0.044, cpuY - 0.018, cpuZ + 0.014),
      new THREE.Vector3(resX + 0.012, cpuY - 0.018, resZ - 0.034),
      new THREE.Vector3(resX, resY - 0.075, resZ - 0.034),
    ]);
    [hardTube1, hardTube2, hardTube3].forEach((crv) => {
      pcGroup.add(new THREE.Mesh(new THREE.TubeGeometry(crv, 18, 0.0072, 10, false), rgbMat2));
    });
  } else {
    // AIO 240mm / 360mm: Top radiator with end tanks + fin core + fans, sculpted LCD pump block + braided hoses + compression fittings
    const is240 = cooler.type === 'aio-240';
    const fanCount = is240 ? 2 : 3;
    const radLen = is240 ? 0.25 : 0.37;
    const radZ = is240 ? -0.03 : 0.0;
    // Radiator fin core + front/rear end tanks + side rails
    b(0.122, 0.025, radLen - 0.04, silverFinMat, -0.01, yBase + H - 0.032, radZ, pcGroup);
    b(0.128, 0.030, 0.024, darkMetal, -0.01, yBase + H - 0.032, radZ - radLen / 2 + 0.012, pcGroup);
    b(0.128, 0.030, 0.026, darkMetal, -0.01, yBase + H - 0.032, radZ + radLen / 2 - 0.013, pcGroup);
    b(0.005, 0.030, radLen, darkMetal, -0.072, yBase + H - 0.032, radZ, pcGroup);
    b(0.005, 0.030, radLen, darkMetal, 0.052, yBase + H - 0.032, radZ, pcGroup);

    for (let i = 0; i < fanCount; i++) {
      const fz = is240 ? -0.09 + i * 0.12 : -0.12 + i * 0.12;
      makeFan3D(
        0.048,
        0.016,
        i % 2 === 0 ? rgbMat : rgbMat2,
        fanFrameMat,
        pcGroup,
        -0.01,
        yBase + H - 0.056,
        fz,
        Math.PI / 2,
        0,
        0,
        true,
        fanBlades
      );
    }

    // Sculpted Pump Block with Beveled Metallic Bezel + Live LCD
    const isRound = cooler.type === 'aio-round' || cooler.type === 'aio-240';
    if (isRound) {
      addCyl(0.041, 0.043, 0.044, 24, coolerCapMat, moboX - 0.032, cpuY, cpuZ, 'x', pcGroup);
      // Beveled metallic bezel ring
      const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.0042, 8, 24), chromeMat);
      bezel.rotation.y = -Math.PI / 2;
      bezel.position.set(moboX - 0.055, cpuY, cpuZ);
      pcGroup.add(bezel);
      // Subtle ARGB halo ring around pump housing
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.041, 0.0022, 6, 24), rgbMat);
      halo.rotation.y = -Math.PI / 2;
      halo.position.set(moboX - 0.048, cpuY, cpuZ);
      pcGroup.add(halo);
    } else {
      b(0.046, 0.080, 0.080, coolerCapMat, moboX - 0.032, cpuY, cpuZ, pcGroup);
      // Beveled metallic frame around square LCD
      b(0.006, 0.072, 0.072, chromeMat, moboX - 0.056, cpuY, cpuZ, pcGroup);
      b(0.004, 0.082, 0.082, rgbMat, moboX - 0.048, cpuY, cpuZ, pcGroup);
    }

    const lc = document.createElement('canvas');
    lc.width = 128;
    lc.height = 128;
    coolerLcdCtx = lc.getContext('2d');
    coolerLcdTex = new THREE.CanvasTexture(lc);
    const lcdGeo = isRound ? new THREE.CircleGeometry(0.033, 24) : new THREE.PlaneGeometry(0.064, 0.064);
    const lcd = new THREE.Mesh(lcdGeo, new THREE.MeshBasicMaterial({ map: coolerLcdTex }));
    lcd.rotation.y = -Math.PI / 2;
    lcd.position.set(moboX - 0.060, cpuY, cpuZ);
    pcGroup.add(lcd);

    // Braided Curved Hoses + Metallic Compression Fittings
    const tubeMat = new THREE.MeshStandardMaterial({
      color: cooler.color === 0xdce2ea ? 0xcfd6e2 : 0x20242e,
      map: TEX.braided,
      bumpMap: TEX.braided,
      bumpScale: 0.0035,
      roughness: 0.64,
    });
    const radPortZ = is240 ? 0.08 : 0.155;
    [-0.012, 0.012].forEach((tz) => {
      // Metallic compression fitting at pump block
      addCyl(0.009, 0.009, 0.012, 10, chromeMat, moboX - 0.036, cpuY + 0.022, cpuZ + 0.036 + tz, 'z', pcGroup);
      // Metallic compression fitting at radiator end tank
      addCyl(0.009, 0.009, 0.014, 10, chromeMat, -0.018 + tz * 0.6, yBase + H - 0.048, radPortZ, 'y', pcGroup);

      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(moboX - 0.036, cpuY + 0.022, cpuZ + 0.036 + tz),
        new THREE.Vector3(moboX - 0.086, cpuY + 0.095, cpuZ + 0.125 + tz),
        new THREE.Vector3(-0.018 + tz * 0.6, yBase + H - 0.052, radPortZ),
      ]);
      pcGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.0072, 8, false), tubeMat));
    });
  }

  // ================= 10. ULTRA-DETAILED 3D GRAPHICS CARD (GPU) =================
  const gpuLen = 0.29 * gpu.length;
  const gpuThick = 0.066 * gpu.thickness;
  const gpuW = 0.140;
  const gpuX = moboX - gpuW / 2 - 0.008;
  const gpuY = moboY - 0.068;
  const gpuZ = moboZ + (gpuLen - 0.24) * 0.5 - 0.005;
  const gpuOuterX = gpuX - gpuW / 2;
  const gpuTopY = gpuY + gpuThick / 2;
  const gpuBotY = gpuY - gpuThick / 2;

  const gpuShroud = new THREE.MeshStandardMaterial({
    color: gpu.shroudColor,
    map: TEX.carbon,
    bumpMap: TEX.carbon,
    bumpScale: 0.0028,
    roughness: 0.28,
    metalness: 0.68,
  });
  const gpuAccent = new THREE.MeshStandardMaterial({
    color: gpu.accentColor,
    map: TEX.gpuBackplate,
    bumpMap: TEX.gpuBackplate,
    bumpScale: 0.0032,
    roughness: 0.24,
    metalness: 0.84,
  });

  // Exposed silver fin-stack core
  b(gpuW - 0.010, gpuThick * 0.66, gpuLen - 0.016, silverFinMat, gpuX, gpuY, gpuZ, pcGroup);

  // 4 Copper Heatpipes running cleanly along the visible exposed fin-stack window
  const hpSpread = Math.min(0.0115, gpuThick * 0.18);
  const hpOffsets = [
    [-hpSpread, 0.0028],
    [-hpSpread * 0.34, 0.001],
    [hpSpread * 0.34, 0.001],
    [hpSpread, 0.0028],
  ];
  hpOffsets.forEach(([hy, hx]) => {
    addCyl(0.003, 0.003, gpuLen * 0.84, 8, copperMat, gpuOuterX + 0.004 + hx, gpuY + hy, gpuZ, 'z', pcGroup);
  });

  // Beefier Multi-Piece Angular Shroud + Side Armor Plates flanking exposed fin-stack & heatpipes
  // Lower main fan deck housing
  b(gpuW, gpuThick * 0.28, gpuLen, gpuShroud, gpuX, gpuBotY + gpuThick * 0.14, gpuZ, pcGroup);
  // Lower outer chin armor strip + beveled metallic lower edge trim
  b(0.009, gpuThick * 0.24, gpuLen * 0.98, gpuShroud, gpuOuterX + 0.002, gpuBotY + gpuThick * 0.13, gpuZ, pcGroup);
  b(0.0045, 0.0036, gpuLen * 0.92, gpuAccent, gpuOuterX - 0.0022, gpuBotY + 0.0035, gpuZ, pcGroup);
  // Upper outer side armor fascia plate (above exposed fin-stack & copper heatpipes)
  b(0.010, gpuThick * 0.32, gpuLen * 0.98, gpuShroud, gpuOuterX + 0.002, gpuTopY - gpuThick * 0.16, gpuZ, pcGroup);
  // Rear & front vertical side armor buttresses flanking the exposed silver fin-stack + copper heatpipes
  b(0.011, gpuThick * 0.88, gpuLen * 0.125, gpuShroud, gpuOuterX + 0.001, gpuY, gpuZ - gpuLen * 0.432, pcGroup);
  b(0.011, gpuThick * 0.88, gpuLen * 0.135, gpuShroud, gpuOuterX + 0.001, gpuY, gpuZ + gpuLen * 0.426, pcGroup);
  // Crisp chamfered metallic accent inlays on rear & front side armor plates
  b(0.0045, gpuThick * 0.62, gpuLen * 0.055, gpuAccent, gpuOuterX - 0.0042, gpuY, gpuZ - gpuLen * 0.432, pcGroup);
  b(0.0045, gpuThick * 0.62, gpuLen * 0.055, gpuAccent, gpuOuterX - 0.0042, gpuY, gpuZ + gpuLen * 0.426, pcGroup);
  // Sculpted front GPU end-cap plate with recessed intake louvers
  b(gpuW * 0.97, gpuThick * 0.90, 0.009, gpuShroud, gpuX, gpuY, gpuZ + gpuLen / 2 - 0.003, pcGroup);
  b(gpuW * 0.72, gpuThick * 0.46, 0.004, darkMetal, gpuX, gpuY, gpuZ + gpuLen / 2 + 0.002, pcGroup);

  // Dynamic Brand-Accurate GPU Side Lightplate (GEFORCE RTX / GEFORCE GTX / RADEON RX / INTEL ARC)
  const gNameUpper = String(gpu.name || '').toUpperCase();
  let gpuBrandPrefix = 'GEFORCE';
  let gpuBrandSeries = 'RTX';
  let gpuBrandAccent = '#76b900';
  if (gNameUpper.includes('ARC') || gNameUpper.includes('INTEL')) {
    gpuBrandPrefix = 'INTEL';
    gpuBrandSeries = 'ARC';
    gpuBrandAccent = '#38bdf8';
  } else if (gNameUpper.includes('RADEON') || /\bRX\b/.test(gNameUpper) || gNameUpper.includes('AMD')) {
    gpuBrandPrefix = 'RADEON';
    gpuBrandSeries = 'RX';
    gpuBrandAccent = '#f43f5e';
  } else if (gNameUpper.includes('GTX') || /\bGT\b/.test(gNameUpper)) {
    gpuBrandPrefix = 'GEFORCE';
    gpuBrandSeries = 'GTX';
    gpuBrandAccent = '#76b900';
  }

  const rgbHex = '#' + new THREE.Color(rgbTheme.primary).getHexString();
  const bc = document.createElement('canvas');
  bc.width = 512;
  bc.height = 96;
  const bctx = bc.getContext('2d');
  // Deep anodized dark housing plate
  bctx.fillStyle = '#0b0e14';
  bctx.fillRect(0, 0, 512, 96);
  // Subtle horizontal brushed micro-lines
  bctx.fillStyle = 'rgba(255,255,255,0.025)';
  for (let y = 4; y < 92; y += 4) bctx.fillRect(4, y, 504, 1);
  // Chamfered metallic inner border
  bctx.strokeStyle = rgbActive ? 'rgba(255,255,255,0.16)' : 'rgba(148,163,184,0.18)';
  bctx.lineWidth = 3;
  bctx.strokeRect(4, 4, 504, 88);
  // Left signature brand accent bar + bottom hairline RGB theme accent
  bctx.fillStyle = rgbActive ? gpuBrandAccent : '#334155';
  bctx.fillRect(14, 18, 9, 60);
  if (rgbActive) {
    bctx.fillStyle = rgbHex;
    bctx.fillRect(32, 78, 464, 4);
  }
  // Crisp illuminated two-tone typography
  bctx.textBaseline = 'middle';
  bctx.font = '800 42px "Segoe UI", "Inter", Arial, sans-serif';
  const prefixText = gpuBrandPrefix + ' ';
  const prefixW = bctx.measureText(prefixText).width;
  const seriesW = bctx.measureText(gpuBrandSeries).width;
  const startTextX = Math.max(36, (512 - (prefixW + seriesW)) * 0.5 + 6);
  if (rgbActive) {
    bctx.shadowColor = rgbHex;
    bctx.shadowBlur = 14;
    bctx.fillStyle = '#f8fafc';
    bctx.fillText(prefixText, startTextX, 46);
    bctx.shadowColor = gpuBrandAccent;
    bctx.shadowBlur = 16;
    bctx.fillStyle = gpuBrandAccent;
    bctx.fillText(gpuBrandSeries, startTextX + prefixW, 46);
  } else {
    bctx.shadowBlur = 0;
    bctx.fillStyle = '#64748b';
    bctx.fillText(prefixText + gpuBrandSeries, startTextX, 46);
  }

  gpuBadgeTex = new THREE.CanvasTexture(bc);
  gpuBadgeTex.colorSpace = THREE.SRGBColorSpace;
  gpuBadgeTex.anisotropy = 4;

  const plateLen = Math.min(0.118, gpuLen * 0.45);
  const plateH = Math.max(0.011, Math.min(0.020, gpuThick * 0.29));
  const plateZ = gpuZ - gpuLen * 0.175;
  const plateY = gpuTopY - gpuThick * 0.155;
  // Recessed dark anodized bezel around brand lightplate
  b(0.0045, plateH + 0.0035, plateLen + 0.006, darkMetal, gpuOuterX - 0.0032, plateY, plateZ, pcGroup);
  const brandPlateMat = new THREE.MeshStandardMaterial({
    map: gpuBadgeTex,
    emissiveMap: gpuBadgeTex,
    emissive: new THREE.Color(rgbActive ? 0xffffff : 0x000000),
    emissiveIntensity: rgbActive ? 1.55 : 0,
    roughness: 0.22,
    metalness: 0.35,
  });
  const brandPlate = new THREE.Mesh(new THREE.PlaneGeometry(plateLen, plateH), brandPlateMat);
  brandPlate.rotation.y = -Math.PI / 2;
  brandPlate.position.set(gpuOuterX - 0.0058, plateY, plateZ);
  pcGroup.add(brandPlate);

  // Side RGB Accent Strips (cleanly clear of brand lightplate & power header)
  if (gpu.score >= 28) {
    b(0.0045, 0.006, gpuLen * 0.24, rgbMat, gpuOuterX - 0.004, gpuTopY - gpuThick * 0.14, gpuZ + gpuLen * 0.28, pcGroup);
    b(0.004, 0.0038, gpuLen * 0.38, rgbMat2, gpuOuterX - 0.0038, gpuBotY + gpuThick * 0.13, gpuZ + gpuLen * 0.06, pcGroup);
  }

  // Sharp Machined Metallic Backplate on top with Flow-Through & Exhaust Vent Cutouts
  b(gpuW + 0.003, 0.0065, gpuLen + 0.003, gpuAccent, gpuX, gpuTopY + 0.0028, gpuZ, pcGroup);
  // Machined chamfered outer edge rail along backplate
  b(0.0038, 0.0074, gpuLen + 0.003, chromeMat, gpuOuterX - 0.0022, gpuTopY + 0.0028, gpuZ, pcGroup);
  // GPU Die Rear Tension X-Bracket + 4 Silver Retention Screws
  const dieZ = gpuZ - gpuLen * 0.15;
  b(0.036, 0.0074, 0.036, darkMetal, gpuX + 0.004, gpuTopY + 0.0035, dieZ, pcGroup);
  b(0.024, 0.0078, 0.024, matteDark, gpuX + 0.004, gpuTopY + 0.0038, dieZ, pcGroup);
  [
    [-0.014, -0.014],
    [0.014, -0.014],
    [-0.014, 0.014],
    [0.014, 0.014],
  ].forEach(([dx, dz]) => {
    addCyl(0.002, 0.002, 0.0085, 8, chromeMat, gpuX + 0.004 + dx, gpuTopY + 0.004, dieZ + dz, 'y', pcGroup);
  });
  // Flow-through front vent cutout with dark bezel, exposed silver fins & machined cross-louvers
  const ventZ = gpuZ + gpuLen * 0.265;
  b(gpuW * 0.66, 0.0072, gpuLen * 0.30, darkMetal, gpuX - 0.006, gpuTopY + 0.0033, ventZ, pcGroup);
  b(gpuW * 0.58, 0.0076, gpuLen * 0.24, silverFinMat, gpuX - 0.006, gpuTopY + 0.0037, ventZ, pcGroup);
  for (let v = -1; v <= 1; v++) {
    b(gpuW * 0.60, 0.008, 0.0045, gpuAccent, gpuX - 0.006, gpuTopY + 0.0041, ventZ + v * (gpuLen * 0.072), pcGroup);
  }
  // Secondary machined rear vent slot cutout near I/O bracket
  b(gpuW * 0.44, 0.0072, gpuLen * 0.09, darkMetal, gpuX - 0.010, gpuTopY + 0.0033, gpuZ - gpuLen * 0.36, pcGroup);
  b(gpuW * 0.38, 0.0076, gpuLen * 0.06, silverFinMat, gpuX - 0.010, gpuTopY + 0.0037, gpuZ - gpuLen * 0.36, pcGroup);

  // Rear Stainless Steel I/O Bracket with display port cutouts
  b(gpuW * 0.94, gpuThick * 1.16, 0.005, chromeMat, gpuX + 0.004, gpuY, gpuZ - gpuLen / 2 - 0.003, pcGroup);
  for (let p = 0; p < 3; p++) {
    b(0.014, 0.006, 0.007, matteDark, gpuX - 0.028 + p * 0.024, gpuY + 0.006, gpuZ - gpuLen / 2 - 0.0035, pcGroup);
  }

  // Sculpted Chamfered Intake Rings + Spinning Underside GPU Fans
  const gpuFanR = gpu.fans === 3 ? Math.min(0.035, gpuLen * 0.145) : Math.min(0.036, gpuLen * 0.21);
  for (let i = 0; i < gpu.fans; i++) {
    const fz =
      gpu.fans === 1
        ? gpuZ
        : gpuZ - gpuLen * 0.32 + i * ((gpuLen * 0.64) / (gpu.fans - 1));
    // Outer chamfered intake shroud ring
    const outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(gpuFanR + 0.0045, 0.0048, 8, 24),
      gpuShroud
    );
    outerRing.rotation.x = Math.PI / 2;
    outerRing.position.set(gpuX, gpuBotY - 0.0018, fz);
    pcGroup.add(outerRing);

    // Inner machined metallic chamfered accent ring
    const innerChamfer = new THREE.Mesh(
      new THREE.TorusGeometry(gpuFanR + 0.0012, 0.0020, 6, 24),
      gpuAccent
    );
    innerChamfer.rotation.x = Math.PI / 2;
    innerChamfer.position.set(gpuX, gpuBotY - 0.0038, fz);
    pcGroup.add(innerChamfer);

    makeFan3D(
      gpuFanR,
      0.008,
      rgbMat2,
      darkMetal,
      pcGroup,
      gpuX,
      gpuBotY - 0.0032,
      fz,
      Math.PI / 2,
      0,
      0,
      gpu.score >= 48,
      fanBlades
    );
  }

  // 12VHPWR / PCIe Power Header + Cleanly Routed Curved Cable Terminating Inside PSU Shroud Grommet
  if (gpu.watts >= 70) {
    const pwrZ = gpuZ + 0.03;
    const gromX = gpuX - 0.01;
    const gromZ = gpuZ + 0.045;

    // GPU side power header socket + retention housing
    b(0.016, 0.014, 0.024, matteDark, gpuX - gpuW * 0.44, gpuY + 0.004, pwrZ, pcGroup);
    b(0.005, 0.016, 0.026, darkMetal, gpuX - gpuW * 0.49, gpuY + 0.004, pwrZ, pcGroup);

    // Dedicated rubber cable-routing grommet flush on top of the PSU shroud deck
    b(0.024, 0.006, 0.040, rubberMat, gromX, shroudTopY + 0.002, gromZ, pcGroup);
    b(0.014, 0.007, 0.028, matteDark, gromX, shroudTopY + 0.0026, gromZ, pcGroup);

    // Smooth S-curve starting flush at GPU header, sweeping down & inward, terminating INSIDE the shroud grommet
    const pwrCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(gpuX - gpuW * 0.42, gpuY + 0.004, pwrZ),
      new THREE.Vector3(gpuOuterX - 0.015, gpuY - 0.010, pwrZ + 0.003),
      new THREE.Vector3(gpuX - gpuW * 0.44, shroudTopY + 0.046, pwrZ + 0.009),
      new THREE.Vector3(gromX - 0.002, shroudTopY + 0.016, gromZ),
      new THREE.Vector3(gromX, shroudTopY - 0.004, gromZ),
    ]);
    [-0.0065, 0, 0.0065].forEach((oz) => {
      const strand = new THREE.CatmullRomCurve3(
        pwrCurve.points.map((p) => new THREE.Vector3(p.x, p.y, p.z + oz))
      );
      pcGroup.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(strand, 18, cables.rgb ? 0.0042 : 0.0036, 7, false),
          cableMat
        )
      );
    });
    // 3 neat parallel cable combs positioned cleanly along the visible curve
    addCableComb(pwrCurve, 0.30, 0.022, 0.010, 0.0055, darkMetal, pcGroup);
    addCableComb(pwrCurve, 0.54, 0.022, 0.010, 0.0055, darkMetal, pcGroup);
    addCableComb(pwrCurve, 0.76, 0.022, 0.010, 0.0055, darkMetal, pcGroup);
  }

  // ================= 11. HINGED TEMPERED GLASS SIDE PANEL =================
  const glassPivot = new THREE.Group();
  glassPivot.position.set(-W / 2, yBase + H / 2, -D / 2);

  // Reflective tempered glass pane
  const glassMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.005, H - 0.024, D - 0.016),
    new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.05,
      metalness: 0.88,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
    })
  );
  glassMesh.position.set(0, 0, D / 2);
  glassPivot.add(glassMesh);

  // Dark ceramic-painted perimeter frame (top, bottom, front, rear borders)
  b(0.0075, 0.014, D - 0.014, matteDark, 0, H / 2 - 0.015, D / 2, glassPivot);
  b(0.0075, 0.014, D - 0.014, matteDark, 0, -H / 2 + 0.015, D / 2, glassPivot);
  b(0.0075, H - 0.026, 0.014, matteDark, 0, 0, 0.014, glassPivot);
  b(0.0075, H - 0.026, 0.014, matteDark, 0, 0, D - 0.014, glassPivot);

  // Outer case-matched top/bottom trim rails
  b(0.009, 0.007, D - 0.014, caseMat, 0, H / 2 - 0.011, D / 2, glassPivot);
  b(0.009, 0.007, D - 0.014, caseMat, 0, -H / 2 + 0.011, D / 2, glassPivot);

  // Rear hinge barrels (top & bottom)
  addCyl(0.0045, 0.0045, 0.026, 10, darkMetal, 0.001, H / 2 - 0.08, 0.006, 'y', glassPivot);
  addCyl(0.0045, 0.0045, 0.026, 10, darkMetal, 0.001, -H / 2 + 0.08, 0.006, 'y', glassPivot);

  // Front magnetic pull-tab handle
  b(0.006, 0.052, 0.014, darkMetal, -0.005, 0, D - 0.005, glassPivot);
  b(0.003, 0.044, 0.004, chromeMat, -0.008, 0, D - 0.001, glassPivot);

  glassPivot.rotation.y = state.glassOpen ? 1.15 : 0;
  pcGroup.add(glassPivot);

  return {
    fanBlades,
    rgbEmissiveMats,
    coolerLcdCtx,
    coolerLcdTex,
    psuOledCtx,
    psuOledTex,
    glassPivot,
    caseLight,
    gpuBadgeTex,
  };
}
