import * as THREE from './three.module.js';

// ================= Shared Geometry Helpers =================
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

// ================= 1. Executive Architectural Studio Desk & Speakers =================
export function buildDeskEnvironment3D({ deskGroup, TEX, deskRgbMat, box }) {
  // Subtle studio floor plane + soft contact shadow under desk (y = -0.76)
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x07080b,
    roughness: 0.92,
    metalness: 0.05,
  });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(7.2, 48), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.76;
  deskGroup.add(floor);

  const shadowMat = new THREE.MeshBasicMaterial({
    color: 0x020305,
    transparent: true,
    opacity: 0.58,
    depthWrite: false,
  });
  const deskShadow = new THREE.Mesh(new THREE.CircleGeometry(1.55, 36), shadowMat);
  deskShadow.rotation.x = -Math.PI / 2;
  deskShadow.scale.set(1.08, 0.56, 1);
  deskShadow.position.set(0.08, -0.758, 0.0);
  deskGroup.add(deskShadow);

  // Materials
  const topMat = new THREE.MeshStandardMaterial({
    color: 0x1a1e28,
    map: TEX.deskSlate,
    bumpMap: TEX.deskSlate,
    bumpScale: 0.0024,
    roughness: 0.42,
    metalness: 0.28,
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

  // Chamfered/beveled dark slate tabletop (2.65 x 0.042 x 1.08 centered at x=0.08, y=0, z=0)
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
  // Normalize UVs so TEX.deskSlate tiles cleanly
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

  // Subtle recessed metallic under-apron frame beneath tabletop
  box(2.54, 0.012, 0.98, darkSteelMat, 0.08, -0.025, 0, deskGroup);

  // Brushed copper front inlay strip + recessed reveal groove
  box(2.58, 0.009, 0.004, darkSteelMat, 0.08, 0.004, 0.539, deskGroup);
  box(2.56, 0.0055, 0.006, copperTrimMat, 0.08, 0.004, 0.5415, deskGroup);
  // Subtle front-corner copper end caps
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
    // Brush slot divider bar
    box(0.052, 0.003, 0.008, darkSteelMat, 0, 0.0015, 0.008, g);
    deskGroup.add(g);
  });

  // Rear cable-management channel / under-desk trough
  const trayGroup = new THREE.Group();
  trayGroup.position.set(0.08, -0.072, -0.43);
  box(1.92, 0.008, 0.14, darkSteelMat, 0, -0.032, 0, trayGroup); // bottom pan
  box(1.92, 0.068, 0.008, darkSteelMat, 0, 0, -0.068, trayGroup); // rear wall
  box(1.92, 0.036, 0.008, darkSteelMat, 0, -0.016, 0.068, trayGroup); // front lip
  // Mounting brackets up to desk underside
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

    // Top steel mounting gusset plate
    box(0.085, 0.018, 0.76, darkSteelMat, 0, -0.030, 0, leg);

    // Sculpted angled front & rear columns (A-frame / cantilevered architectural silhouette)
    const frontCol = box(0.054, 0.735, 0.064, legMat, 0, -0.388, 0.315, leg);
    frontCol.rotation.x = -0.085;
    const rearCol = box(0.054, 0.735, 0.064, legMat, 0, -0.388, -0.315, leg);
    rearCol.rotation.x = 0.085;

    // Inner chamfered accent strips along leg columns
    const frontAccent = box(0.058, 0.56, 0.008, copperTrimMat, 0, -0.38, 0.348, leg);
    frontAccent.rotation.x = -0.085;
    const rearAccent = box(0.058, 0.56, 0.008, copperTrimMat, 0, -0.38, -0.348, leg);
    rearAccent.rotation.x = 0.085;

    // Mid-height architectural diagonal brace inside each leg frame
    const midTie = box(0.032, 0.036, 0.64, darkSteelMat, 0, -0.54, 0, leg);
    midTie.position.z = 0;

    // Lower steel runner skid
    box(0.064, 0.036, 0.86, legMat, 0, -0.732, 0, leg);

    // Adjustable leveling feet (resting cleanly on y = -0.76 floor)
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
  // Under-desk steel stringers
  box(2.28, 0.028, 0.036, darkSteelMat, 0.08, -0.036, -0.24, deskGroup);
  box(2.28, 0.028, 0.036, darkSteelMat, 0.08, -0.036, 0.24, deskGroup);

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
  wedgeGeo.rotateY(-Math.PI / 2); // now slope rises toward +Z (front)

  const spkPlacements = [
    [-0.95, 0.16],
    [0.34, -0.16],
  ];
  spkPlacements.forEach(([sx, rotY]) => {
    const spkRoot = new THREE.Group();
    spkRoot.position.set(sx, 0.021, -0.18);
    spkRoot.rotation.y = rotY;

    // Angled acoustic isolation foam wedge underneath
    const wedge = new THREE.Mesh(wedgeGeo, foamMat);
    spkRoot.add(wedge);

    // Speaker cabinet tilted slightly upward (~4.8 deg) on the foam wedge
    const cab = new THREE.Group();
    cab.position.set(0, 0.138, 0.0);
    cab.rotation.x = -0.085;
    spkRoot.add(cab);

    // Main matte-metal cabinet body
    box(0.136, 0.236, 0.154, spkBodyMat, 0, 0, 0, cab);
    // Beveled side accent rails
    box(0.006, 0.228, 0.146, legMat, -0.068, 0, 0, cab);
    box(0.006, 0.228, 0.146, legMat, 0.068, 0, 0, cab);
    // Recessed front acoustic baffle plate
    box(0.122, 0.222, 0.008, spkBaffleMat, 0, 0, 0.075, cab);
    // Top/bottom chamfered metallic trim lips on front
    box(0.132, 0.006, 0.010, legMat, 0, 0.115, 0.075, cab);
    box(0.132, 0.006, 0.010, legMat, 0, -0.115, 0.075, cab);

    // Bass-reflex front port slot (recessed dark slot at bottom)
    box(0.084, 0.015, 0.010, rubberMat, 0, -0.090, 0.077, cab);
    box(0.088, 0.002, 0.004, copperTrimMat, 0, -0.082, 0.080, cab);

    // Recessed tweeter waveguide + dome tweeter (upper front)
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

    // Recessed copper-cone woofer with rubber surround & metallic trim ring
    const wGroup = new THREE.Group();
    wGroup.position.set(0, -0.022, 0.078);
    // Outer metallic surround ring
    const trimRing = new THREE.Mesh(new THREE.TorusGeometry(0.047, 0.0038, 10, 28), copperTrimMat);
    trimRing.position.z = 0.002;
    wGroup.add(trimRing);
    // Rubber roll surround
    const surround = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.0042, 10, 24), rubberMat);
    surround.position.z = 0.001;
    wGroup.add(surround);
    // Recessed cone mapped with TEX.speakerCone
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.016, 0.016, 24), spkConeMat);
    cone.rotation.x = Math.PI / 2;
    cone.position.z = -0.006;
    wGroup.add(cone);
    // Center dust cap
    const dustCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.013, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.5),
      rubberMat
    );
    dustCap.rotation.x = Math.PI / 2;
    dustCap.position.z = -0.008;
    wGroup.add(dustCap);
    // 4 tiny mounting screws around woofer trim ring
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0022, 0.003, 8), legMat);
      screw.rotation.x = Math.PI / 2;
      screw.position.set(Math.cos(a) * 0.048, Math.sin(a) * 0.048, 0.0035);
      wGroup.add(screw);
    }
    cab.add(wGroup);

    // Tiny warm power status LED on bottom-right corner
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.0024, 8, 8), spkLedMat);
    led.position.set(0.049, -0.098, 0.080);
    cab.add(led);

    deskGroup.add(spkRoot);
  });
}

// ================= 2. Ergonomic Sculpted Studio / Gaming Monitor =================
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

  // ---- Sculpted Y/V-Shaped Brushed Aluminum Base + Rubber Foot Pads ----
  const baseHub = box(0.11, 0.014, 0.085, monMat, 0, 0.009, -0.048, monitorGroup);
  baseHub.rotation.x = 0.03;

  // Swept-forward V-legs
  [-1, 1].forEach((side) => {
    const leg = box(0.034, 0.011, 0.23, monMat, side * 0.112, 0.007, 0.022, monitorGroup);
    leg.rotation.y = side * 0.74;
    // Chamfered top highlight strip on each leg
    const ridge = box(0.012, 0.003, 0.21, silverAccentMat, side * 0.112, 0.013, 0.022, monitorGroup);
    ridge.rotation.y = side * 0.74;
    // Rubber foot pad under front tip
    box(0.030, 0.003, 0.034, matteAccentMat, side * 0.185, 0.0015, 0.095, monitorGroup);
  });
  // Rear stabilizer tail of Y-base + rubber pad
  box(0.056, 0.011, 0.072, monMat, 0, 0.007, -0.105, monitorGroup);
  box(0.052, 0.003, 0.034, matteAccentMat, 0, 0.0015, -0.122, monitorGroup);

  // ---- Tapered Ergonomic Height-Adjustable Stand Column with Cable Cutout ----
  const standGroup = new THREE.Group();
  standGroup.position.set(0, 0, -0.058);
  standGroup.rotation.x = 0.055; // subtle ergonomic backward rake

  // Lower solid section (below cable cutout)
  box(0.068, 0.085, 0.032, monMat, 0, 0.050, 0, standGroup);
  // Cable-routing cutout section (left & right rails + inner dark frame)
  box(0.017, 0.086, 0.030, monMat, -0.024, 0.135, 0, standGroup);
  box(0.017, 0.086, 0.030, monMat, 0.024, 0.135, 0, standGroup);
  box(0.030, 0.006, 0.032, silverAccentMat, 0, 0.093, 0, standGroup);
  box(0.030, 0.006, 0.032, silverAccentMat, 0, 0.177, 0, standGroup);
  // Upper tapered column rising to VESA hinge
  box(0.058, 0.225, 0.028, monMat, 0, 0.292, 0, standGroup);
  // Rear spine accent rib
  box(0.018, 0.34, 0.008, darkBackMat, 0, 0.215, -0.016, standGroup);
  monitorGroup.add(standGroup);

  // ---- Rear Tilt Hinge & VESA Mounting Plate ----
  const hingeBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.078, 16), silverAccentMat);
  hingeBarrel.rotation.z = Math.PI / 2;
  hingeBarrel.position.set(0, 0.405, -0.026);
  monitorGroup.add(hingeBarrel);

  // Articulated arm connecting hinge to VESA plate
  box(0.048, 0.036, 0.032, monMat, 0, 0.405, -0.016, monitorGroup);

  // Chamfered VESA mounting plate
  box(0.118, 0.118, 0.014, darkBackMat, 0, 0.41, -0.006, monitorGroup);
  box(0.104, 0.104, 0.016, monMat, 0, 0.41, -0.005, monitorGroup);
  // 4 VESA corner screws
  [[-0.042, -0.042], [0.042, -0.042], [-0.042, 0.042], [0.042, 0.042]].forEach(([vx, vy]) => {
    const sc = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0032, 0.004, 8), silverAccentMat);
    sc.rotation.x = Math.PI / 2;
    sc.position.set(vx, 0.41 + vy, -0.014);
    monitorGroup.add(sc);
  });

  // ---- Rear Ambient RGB Light Ring & Wing Bars ----
  const rgbRing = new THREE.Mesh(new THREE.TorusGeometry(0.076, 0.0055, 10, 32), deskRgbMat);
  rgbRing.position.set(0, 0.41, -0.011);
  monitorGroup.add(rgbRing);

  // Twin subtle rear ambient wing lightbars
  const wingLen = monW * 0.20;
  [-1, 1].forEach((side) => {
    const wx = side * (monW * 0.25);
    const wz = curveZ(wx, monW / 2, curved, curveDepth) - 0.006;
    const bar = box(wingLen, 0.008, 0.008, deskRgbMat, wx, 0.41, wz, monitorGroup);
    if (curved) bar.rotation.y = -side * 0.22;
  });

  // ---- Sculpted Carbon Rear Housing & Electronics Bulge ----
  const bezelPadX = 0.014;
  const bezelTop = 0.008;
  const chinH = 0.018;
  const housingW = monW + bezelPadX;
  const housingH = monH + bezelTop + chinH;
  const housingY = 0.41 - (chinH - bezelTop) / 2;

  // Front metallic bezel frame plane (sits just behind screen)
  const frontBezel = new THREE.Mesh(
    makeCurvedPlaneGeo(housingW, housingH, curved, curveDepth),
    monMat
  );
  frontBezel.position.set(0, housingY, 0.0145);
  monitorGroup.add(frontBezel);

  // Sculpted carbon rear shell
  const rearShell = new THREE.Mesh(
    makeCurvedPlaneGeo(housingW, housingH, curved, curveDepth),
    darkBackMat
  );
  rearShell.rotation.y = Math.PI;
  rearShell.position.set(0, housingY, 0.003);
  monitorGroup.add(rearShell);

  // Raised central carbon electronics housing on rear
  const bulgeW = monW * 0.56;
  const bulgeH = monH * 0.58;
  box(bulgeW, bulgeH, 0.016, darkBackMat, 0, 0.41, 0.002, monitorGroup);
  // Subtle top/bottom perimeter edge strips so display has real metallic thickness from side angles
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

    // Top edge rim
    const topRim = box(segLen, 0.006, 0.014, monMat, xm, housingY + housingH / 2 - 0.002, zm + 0.009, monitorGroup);
    topRim.rotation.y = -ang;
    // Bottom chin rim
    const botRim = box(segLen, 0.007, 0.015, monMat, xm, housingY - housingH / 2 + 0.002, zm + 0.009, monitorGroup);
    botRim.rotation.y = -ang;
  }
  // Left & right side metallic thickness rims
  [-1, 1].forEach((side) => {
    const ex = side * (housingW / 2 - 0.002);
    const ez = curveZ(ex, housingW / 2, curved, curveDepth) + 0.009;
    box(0.006, housingH, 0.014, monMat, ex, housingY, ez, monitorGroup);
  });

  // Subtle bottom chin metallic accent logo bar & micro status LED
  const chinY = 0.41 - monH / 2 - chinH * 0.48;
  box(0.052, 0.0036, 0.003, silverAccentMat, 0, chinY, 0.017, monitorGroup);
  const statusLed = new THREE.Mesh(new THREE.SphereGeometry(0.002, 8, 8), deskRgbMat);
  const ledX = monW / 2 - 0.025;
  statusLed.position.set(ledX, chinY, curveZ(ledX, monW / 2, curved, curveDepth) + 0.0175);
  monitorGroup.add(statusLed);

  // ---- Display Screen Mesh (centered at y=0.41, z=0.018 for exact camera framing & raycasting) ----
  const monitorScreenMesh = new THREE.Mesh(
    makeCurvedPlaneGeo(monW, monH, curved, curveDepth),
    new THREE.MeshBasicMaterial({ map: screenTex })
  );
  monitorScreenMesh.position.set(0, 0.41, 0.018);
  monitorGroup.add(monitorScreenMesh);

  return monitorScreenMesh;
}

// ================= 3. Mechanical Keyboard & Ergonomic Gaming Mouse =================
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

  // Lower CNC aluminum chassis + gasket mid-seam + switch plate
  box(kw - 0.006, 0.011, kd - 0.006, kbBodyMat, 0, -0.003, 0, kbTilt);
  box(kw + 0.002, 0.009, kd + 0.002, kbBodyMat, 0, 0.005, 0, kbTilt);
  box(kw - 0.018, 0.004, kd - 0.018, kbPlateMat, 0, 0.009, 0, kbTilt);

  // Raised CNC top bezel perimeter walls around key well
  const wallT = 0.008;
  box(kw + 0.002, 0.008, wallT, kbBodyMat, 0, 0.011, -kd / 2 + wallT / 2, kbTilt);
  box(kw + 0.002, 0.007, wallT, kbBodyMat, 0, 0.0105, kd / 2 - wallT / 2, kbTilt);
  box(wallT, 0.008, kd - wallT * 2, kbBodyMat, -kw / 2 + wallT / 2, 0.011, 0, kbTilt);
  box(wallT, 0.008, kd - wallT * 2, kbBodyMat, kw / 2 - wallT / 2, 0.011, 0, kbTilt);

  // Metallic side accent rails (left & right CNC inlay strips)
  box(0.0035, 0.006, kd * 0.76, railMat, -kw / 2 - 0.001, 0.006, 0, kbTilt);
  box(0.0035, 0.006, kd * 0.76, railMat, kw / 2 + 0.001, 0.006, 0, kbTilt);

  // Rubber feet under keyboard
  [[-kw * 0.42, -kd * 0.38], [kw * 0.42, -kd * 0.38], [-kw * 0.42, kd * 0.38], [kw * 0.42, kd * 0.38]].forEach(([fx, fz]) => {
    box(0.022, 0.003, 0.009, kbPlateMat, fx, -0.009, fz, kbTilt);
  });

  // Translucent RGB underglow diffuser & subtle switch-plate glow
  if (kb.rgb) {
    box(kw + 0.005, 0.0042, kd + 0.005, deskRgbMat, 0, -0.0065, 0, kbTilt);
    // Subtle plate under-key glow bars
    box(kw - 0.026, 0.0015, kd - 0.028, deskRgbMat, 0, 0.0105, 0, kbTilt);
  }

  // Sculpted tapered keycap geometry (4-sided frustum rotated 45 deg = crisp sculpted keycap, 16 tris each)
  const keyGeo = new THREE.CylinderGeometry(0.54, 0.70, 1, 4);
  keyGeo.rotateY(Math.PI / 4);

  const hasKnob = ['keychron-q1', 'rog-azoth-ext', 'ajazz-ak820', 'akko-5075b', 'blackwidow-v4'].includes(kb.id);

  function addKeycap(w, h, d, x, y, z, mat) {
    const m = new THREE.Mesh(keyGeo, mat);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    kbTilt.add(m);
  }

  // 5 sculpted keycap rows with realistic modifiers, Enter, Shift, Esc & Spacebar
  const innerW = kw - 0.022;
  const cols = Math.max(12, Math.round(kw * 36));
  const unitW = innerW / cols;
  const rowZ = [-0.048, -0.024, 0.0, 0.024, 0.048];
  const rowH = [0.0115, 0.0108, 0.0102, 0.0106, 0.0110];

  for (let r = 0; r < 5; r++) {
    const kz = rowZ[r];
    const kh = rowH[r];
    const ky = 0.011 + kh * 0.48;

    if (r === 4) {
      // Bottom row: left modifiers, sculpted accent spacebar, right modifiers/arrows
      const leftMods = [1.25, 1.25, 1.25];
      let cursor = -innerW / 2;
      leftMods.forEach((u) => {
        const w = u * unitW;
        addKeycap(w * 0.88, kh, 0.019, cursor + w / 2, ky, kz, keyMat);
        cursor += w;
      });
      const spaceU = Math.max(4.5, cols - 7.75);
      const spaceW = spaceU * unitW;
      addKeycap(spaceW * 0.94, kh * 1.06, 0.0195, cursor + spaceW / 2, ky + 0.0005, kz, accKeyMat);
      cursor += spaceW;

      const remW = innerW / 2 - cursor;
      const rightCount = Math.max(3, Math.round(remW / unitW));
      const rStep = remW / rightCount;
      for (let i = 0; i < rightCount; i++) {
        addKeycap(rStep * 0.86, kh, 0.019, cursor + (i + 0.5) * rStep, ky, kz, keyMat);
      }
    } else if (r === 2) {
      // Home row: CapsLock (1.75u), alphas, accent Enter (2.25u)
      let cursor = -innerW / 2;
      const capsW = unitW * 1.75;
      addKeycap(capsW * 0.88, kh, 0.019, cursor + capsW / 2, ky, kz, keyMat);
      cursor += capsW;

      const enterW = unitW * 2.25;
      const alphaSpan = innerW - capsW - enterW;
      const alphaCount = Math.max(8, Math.round(alphaSpan / unitW));
      const aStep = alphaSpan / alphaCount;
      for (let i = 0; i < alphaCount; i++) {
        addKeycap(aStep * 0.86, kh, 0.019, cursor + (i + 0.5) * aStep, ky, kz, keyMat);
      }
      cursor += alphaSpan;
      addKeycap(enterW * 0.90, kh, 0.019, cursor + enterW / 2, ky, kz, accKeyMat);
    } else if (r === 3) {
      // Shift row: Left Shift (2.25u), alphas, Right Shift (2.75u)
      let cursor = -innerW / 2;
      const lShiftW = unitW * 2.25;
      addKeycap(lShiftW * 0.90, kh, 0.019, cursor + lShiftW / 2, ky, kz, keyMat);
      cursor += lShiftW;

      const rShiftW = unitW * 2.5;
      const alphaSpan = innerW - lShiftW - rShiftW;
      const alphaCount = Math.max(7, Math.round(alphaSpan / unitW));
      const aStep = alphaSpan / alphaCount;
      for (let i = 0; i < alphaCount; i++) {
        addKeycap(aStep * 0.86, kh, 0.019, cursor + (i + 0.5) * aStep, ky, kz, keyMat);
      }
      cursor += alphaSpan;
      addKeycap(rShiftW * 0.90, kh, 0.019, cursor + rShiftW / 2, ky, kz, keyMat);
    } else {
      // Top row (r=0) & QWERTY row (r=1)
      const maxCols = (r === 0 && hasKnob) ? cols - 1 : cols;
      for (let c = 0; c < maxCols; c++) {
        const kx = -innerW / 2 + (c + 0.5) * unitW;
        const isEsc = r === 0 && c === 0;
        addKeycap(unitW * 0.86, kh, 0.019, kx, ky, kz, isEsc ? accKeyMat : keyMat);
      }
    }
  }

  // CNC Knurled Rotary Volume Knob for enthusiast 75%/full boards
  if (hasKnob) {
    const knobGroup = new THREE.Group();
    knobGroup.position.set(kw / 2 - 0.017, 0.017, -kd / 2 + 0.020);
    // Recessed collar ring
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.0095, 0.0014, 8, 18), kbPlateMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = -0.004;
    knobGroup.add(collar);
    // Main CNC cylinder
    const knobBody = new THREE.Mesh(new THREE.CylinderGeometry(0.0082, 0.0086, 0.013, 18), railMat);
    knobGroup.add(knobBody);
    // Top chamfer cap
    const knobTop = new THREE.Mesh(new THREE.CylinderGeometry(0.0068, 0.0082, 0.0022, 18), aviatorMat);
    knobTop.position.y = 0.0074;
    knobGroup.add(knobTop);
    // Subtle knurl flutes around perimeter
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
  // Molded USB-C plug housing
  box(0.011, 0.007, 0.018, kbPlateMat, portX, 0.004, portZ - 0.007, kbGroup);
  box(0.007, 0.0045, 0.006, aviatorMat, portX, 0.004, portZ + 0.001, kbGroup);

  // Short lead from USB-C plug into the coiled section
  const leadPts = [
    new THREE.Vector3(portX, 0.003, portZ - 0.015),
    new THREE.Vector3(portX, 0.000, portZ - 0.040),
    new THREE.Vector3(portX + 0.018, -0.003, portZ - 0.056),
    new THREE.Vector3(portX + 0.042, -0.003, portZ - 0.058),
  ];
  const leadGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(leadPts), 14, 0.0026, 6, false);
  kbGroup.add(new THREE.Mesh(leadGeo, darkCableMat));

  // Tight helical coil running parallel to rear edge of keyboard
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

  // Metallic GX16 Aviator quick-disconnect connector
  const avX = coilStartX + coilLen + 0.022;
  const avGroup = new THREE.Group();
  avGroup.position.set(avX, -0.001, coilZ);
  avGroup.rotation.z = Math.PI / 2;
  avGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.0062, 0.0062, 0.036, 14), aviatorMat));
  // Center knurled coupling nut
  avGroup.add(new THREE.Mesh(new THREE.CylinderGeometry(0.0076, 0.0076, 0.010, 14), railMat));
  // Strain-relief end boots
  const bootL = new THREE.Mesh(new THREE.CylinderGeometry(0.0036, 0.0054, 0.008, 10), kbPlateMat);
  bootL.position.y = 0.021;
  avGroup.add(bootL);
  const bootR = new THREE.Mesh(new THREE.CylinderGeometry(0.0054, 0.0036, 0.008, 10), kbPlateMat);
  bootR.position.y = -0.021;
  avGroup.add(bootR);
  kbGroup.add(avGroup);

  // Trailing braided cable sweeping neatly toward the rear of the desk
  const tailPts = [
    new THREE.Vector3(avX + 0.024, -0.001, coilZ),
    new THREE.Vector3(avX + 0.052, -0.004, coilZ - 0.018),
    new THREE.Vector3(avX + 0.048, -0.005, coilZ - 0.115),
    new THREE.Vector3(avX + 0.020, -0.005, coilZ - 0.255),
  ];
  const tailGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tailPts), 18, 0.0026, 6, false);
  kbGroup.add(new THREE.Mesh(tailGeo, darkCableMat));

  // ---------------- B. Multi-Part Sculpted Ergonomic Gaming Mouse ----------------
  const msTex = ms.holes ? TEX.carbon : TEX.deskSlate;
  const msMat = new THREE.MeshStandardMaterial({
    color: ms.color ?? 0x1a1e28,
    map: msTex,
    bumpMap: msTex,
    bumpScale: ms.holes ? 0.0032 : 0.0011,
    roughness: ms.holes ? 0.30 : 0.34,
    metalness: ms.holes ? 0.46 : 0.24,
  });
  const msAccMat = new THREE.MeshStandardMaterial({
    color: ms.accent ?? 0xd97757,
    map: TEX.brushed,
    roughness: 0.25,
    metalness: 0.78,
  });
  const msDarkMat = new THREE.MeshStandardMaterial({
    color: 0x0d0f14,
    roughness: 0.62,
    metalness: 0.18,
  });
  const ptfeMat = new THREE.MeshStandardMaterial({
    color: 0xeef2f7,
    roughness: 0.14,
    metalness: 0.05,
  });

  // Subtle white PTFE glide skates underneath (front, rear & center sensor ring)
  box(0.036, 0.0016, 0.016, ptfeMat, 0, 0.0008, -0.036, mouseGroup);
  box(0.040, 0.0016, 0.018, ptfeMat, 0, 0.0008, 0.038, mouseGroup);
  const sensorRing = new THREE.Mesh(new THREE.TorusGeometry(0.008, 0.0012, 6, 16), ptfeMat);
  sensorRing.rotation.x = Math.PI / 2;
  sensorRing.position.set(0, 0.0008, 0.002);
  mouseGroup.add(sensorRing);

  // Lower contoured matte base + flared palm & thumb/pinky grip skirts
  box(0.054, 0.006, 0.104, msDarkMat, 0, 0.004, 0.002, mouseGroup);
  // Flared left thumb-rest & right pinky-rest grip skirts
  const leftSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.013, 0.056, 10), msDarkMat);
  leftSkirt.rotation.x = Math.PI / 2;
  leftSkirt.scale.set(0.65, 1.0, 0.65);
  leftSkirt.position.set(-0.028, 0.0075, 0.006);
  mouseGroup.add(leftSkirt);

  const rightSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.012, 0.054, 10), msDarkMat);
  rightSkirt.rotation.x = Math.PI / 2;
  rightSkirt.scale.set(0.60, 1.0, 0.60);
  rightSkirt.position.set(0.027, 0.0075, 0.006);
  mouseGroup.add(rightSkirt);

  // Contoured ergonomic upper palm shell
  const palmShell = new THREE.Mesh(
    new THREE.SphereGeometry(0.0355, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.54),
    msMat
  );
  palmShell.scale.set(0.92, 0.84, 1.52);
  palmShell.position.set(0, 0.0045, 0.010);
  mouseGroup.add(palmShell);

  // Separated L/R click paddles with tactile center gap
  [-1, 1].forEach((side) => {
    const paddle = box(0.0235, 0.007, 0.046, msMat, side * 0.014, 0.0225, -0.027, mouseGroup);
    paddle.rotation.x = 0.24;
    paddle.rotation.z = -side * 0.10;
    // Slight front-edge bevel lip on each click paddle
    const tip = box(0.022, 0.004, 0.008, msMat, side * 0.0135, 0.0155, -0.050, mouseGroup);
    tip.rotation.x = 0.42;
  });

  // Recessed center scroll well
  box(0.007, 0.009, 0.036, msDarkMat, 0, 0.022, -0.026, mouseGroup);

  // Knurled scroll wheel with metallic / RGB side rims
  const wheelGroup = new THREE.Group();
  wheelGroup.position.set(0, 0.0255, -0.027);
  const wheelTire = new THREE.Mesh(new THREE.CylinderGeometry(0.0072, 0.0072, 0.0056, 16), msDarkMat);
  wheelTire.rotation.z = Math.PI / 2;
  wheelGroup.add(wheelTire);
  // Subtle rubber tread ribs
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rib = box(0.0052, 0.0012, 0.0012, msMat, 0, Math.cos(a) * 0.0073, Math.sin(a) * 0.0073, wheelGroup);
    rib.rotation.x = -a;
  }
  // Metallic or glowing RGB side rims
  const rimMat = ms.rgb ? deskRgbMat : msAccMat;
  [-0.0031, 0.0031].forEach((rx) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.0066, 0.0009, 8, 16), rimMat);
    rim.rotation.y = Math.PI / 2;
    rim.position.x = rx;
    wheelGroup.add(rim);
  });
  mouseGroup.add(wheelGroup);

  // Crisp DPI pill button just behind scroll wheel
  box(0.0046, 0.004, 0.0095, msAccMat, 0, 0.0298, -0.008, mouseGroup);

  // Dual contoured side thumb buttons on left flank
  const thumbFwd = box(0.0045, 0.0058, 0.015, msAccMat, -0.0315, 0.0155, -0.011, mouseGroup);
  thumbFwd.rotation.z = 0.18;
  const thumbBack = box(0.0045, 0.0058, 0.015, msAccMat, -0.0320, 0.0155, 0.007, mouseGroup);
  thumbBack.rotation.z = 0.18;

  // Recessed honeycomb / carbon weight-reduction cutouts (ms.holes)
  if (ms.holes) {
    const holeRows = [
      { z: 0.012, y: 0.0332, xs: [-0.009, 0, 0.009], rx: -0.14 },
      { z: 0.024, y: 0.0308, xs: [-0.013, -0.0045, 0.0045, 0.013], rx: -0.28 },
      { z: 0.036, y: 0.0265, xs: [-0.009, 0, 0.009], rx: -0.44 },
    ];
    const hexGeo = new THREE.CylinderGeometry(0.0032, 0.0032, 0.0022, 6);
    holeRows.forEach((row) => {
      row.xs.forEach((hx) => {
        const hMesh = new THREE.Mesh(hexGeo, msDarkMat);
        hMesh.position.set(hx, row.y - Math.abs(hx) * 0.12, row.z);
        hMesh.rotation.x = row.rx;
        mouseGroup.add(hMesh);
      });
    });
  }

  // Rear RGB underglow diffuser arc (ms.rgb)
  if (ms.rgb) {
    const rearGlow = new THREE.Mesh(
      new THREE.TorusGeometry(0.026, 0.0026, 8, 18, Math.PI * 0.72),
      deskRgbMat
    );
    rearGlow.rotation.x = Math.PI / 2;
    rearGlow.rotation.z = Math.PI * 0.14;
    rearGlow.position.set(0, 0.0068, 0.034);
    mouseGroup.add(rearGlow);
  }
}

// ================= 4. Cloth, Glass & RGB Desk Mats =================
export function buildDeskMat3D({ matGroup, mp, TEX, deskRgbMat, box }) {
  const w = mp.width || 1.12;
  const d = mp.depth || 0.46;
  const h = mp.glass ? 0.006 : 0.005;

  if (mp.glass) {
    // Glossy/frosted beveled glass slab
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

    // Metallic edge chamfer perimeter
    const t = 0.0042;
    const bh = h * 0.76;
    box(w + t * 2, bh, t, bevelMat, 0, 0, -d / 2 - t / 2, matGroup);
    box(w + t * 2, bh, t, bevelMat, 0, 0, d / 2 + t / 2, matGroup);
    box(t, bh, d, bevelMat, -w / 2 - t / 2, 0, 0, matGroup);
    box(t, bh, d, bevelMat, w / 2 + t / 2, 0, 0, matGroup);

    // Subtle silicone corner grip pads underneath
    const gx = w / 2 - 0.032;
    const gz = d / 2 - 0.032;
    [[-gx, -gz], [gx, -gz], [-gx, gz], [gx, gz]].forEach(([px, pz]) => {
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.0016, 12), gripMat);
      pad.position.set(px, -h / 2 - 0.0002, pz);
      matGroup.add(pad);
    });
  } else {
    // Woven cloth mousepad with subtle raised stitched-edge border & tiny corner brand tag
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

    // Subtle raised stitched-edge border all around (if not replaced by RGB lightguide)
    if (!mp.rgb) {
      const st = 0.005;
      const sh = h + 0.0014;
      box(w, sh, st, stitchMat, 0, 0.0004, -d / 2 + st / 2, matGroup);
      box(w, sh, st, stitchMat, 0, 0.0004, d / 2 - st / 2, matGroup);
      box(st, sh, d - st * 2, stitchMat, -w / 2 + st / 2, 0.0004, 0, matGroup);
      box(st, sh, d - st * 2, stitchMat, w / 2 - st / 2, 0.0004, 0, matGroup);
    }

    // Tiny woven/metallic corner brand tag (bottom-right corner)
    box(0.036, 0.0016, 0.011, tagMat, w / 2 - 0.034, h / 2 + 0.0008, d / 2 - 0.016, matGroup);
    box(0.010, 0.0018, 0.004, tagAccentMat, w / 2 - 0.044, h / 2 + 0.0010, d / 2 - 0.016, matGroup);
  }

  // RGB perimeter fiber-optic lightguide + miniature top-left USB controller module
  if (mp.rgb) {
    const r = 0.0034;
    const ly = 0.0006;

    // 4 glowing fiber-optic lightguide tubes around perimeter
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

    // Rounded corner joints
    const cornerGeo = new THREE.SphereGeometry(r * 1.04, 8, 8);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
      const c = new THREE.Mesh(cornerGeo, deskRgbMat);
      c.position.set(sx * (w / 2 + r * 0.7), ly, sz * (d / 2 + r * 0.7));
      matGroup.add(c);
    });

    // Sleek miniature USB controller module at top-left corner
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
    // Main controller pod
    box(0.048, 0.010, 0.020, ctrlMat, 0, 0, 0, ctrl);
    // Tactile RGB mode button
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.0038, 0.0042, 0.003, 12), btnMat);
    btn.position.set(-0.008, 0.0055, 0);
    ctrl.add(btn);
    // Micro RGB status indicator strip
    box(0.012, 0.0018, 0.003, deskRgbMat, 0.011, 0.0054, 0, ctrl);
    // Short braided USB pigtail exiting toward rear of desk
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
