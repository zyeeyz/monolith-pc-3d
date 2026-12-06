import * as THREE from './three.module.js';
import { OrbitControls } from './OrbitControls.js';
import { RoomEnvironment } from './RoomEnvironment.js';
import { CATEGORIES, PARTS, STARTER_BUILD, RGB_THEMES, getPart, evaluateBuild } from './parts.js?v=21';
import { buildDeskEnvironment3D, buildMonitor3D, buildPeripherals3D, buildDeskMat3D } from './models_desk.js?v=20';
import { buildPC3D } from './models_pc.js?v=20';

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// ================= Persistent Economy + Hybrid SQLite Backend Sync =================
const SAVE_KEY = 'aero_pc_tycoon_v1';
const USER_ID_KEY = 'monolith_uid_v1';
const LOCAL_RANK_KEY = 'monolith_rank_local_v1';

const safeStorage = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} },
  remove(k) { try { localStorage.removeItem(k); } catch {} },
};

function getUserId() {
  let uid = safeStorage.get(USER_ID_KEY);
  if (!uid) {
    uid = 'u_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    safeStorage.set(USER_ID_KEY, uid);
  }
  return uid;
}
const USER_ID = getUserId();
let backendOnline = false;
let saveSyncTimer = 0;

function createDefaultState() {
  const owned = {};
  CATEGORIES.forEach((c) => { owned[`${c.id}:${STARTER_BUILD[c.id]}`] = true; });
  return {
    balance: 25000,
    earnedTotal: 0,
    owned,
    build: { ...STARTER_BUILD },
    rgbKey: 'gold',
    ocLevel: 0,
    nickname: 'Инженер',
  };
}

function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    const def = createDefaultState();
    return {
      balance: typeof parsed.balance === 'number' ? parsed.balance : def.balance,
      earnedTotal: typeof parsed.earnedTotal === 'number' ? parsed.earnedTotal : 0,
      owned: { ...def.owned, ...(parsed.owned || {}) },
      build: { ...def.build, ...(parsed.build || {}) },
      rgbKey: RGB_THEMES[parsed.rgbKey] ? parsed.rgbKey : 'gold',
      ocLevel: typeof parsed.ocLevel === 'number' ? parsed.ocLevel : 0,
      nickname: typeof parsed.nickname === 'string' && parsed.nickname ? parsed.nickname : 'Инженер',
    };
  } catch {
    return createDefaultState();
  }
}

const saved = loadSave();
const state = {
  ...saved,
  activeCat: 'gpu',
  searchQuery: '',
  filterOwnedOnly: false,
  powerOn: true,
  glassOpen: false,
  miningOn: false,
  coinMult: 1.0,
  coinName: 'Kaspa (KAS)',
  stressLoad: 0,
  resolution: '1440p',
  activeApp: 'mining',
};

function persist() {
  const payload = {
    userId: USER_ID,
    nickname: state.nickname,
    balance: state.balance,
    earnedTotal: state.earnedTotal,
    owned: state.owned,
    build: state.build,
    rgbKey: state.rgbKey,
    ocLevel: state.ocLevel,
  };
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(payload)); } catch { /* ignore */ }
  if (backendOnline) {
    clearTimeout(saveSyncTimer);
    saveSyncTimer = setTimeout(() => {
      fetch('/api/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }).catch(() => {});
    }, 350);
  }
}

function isOwned(cat, id) {
  return !!state.owned[`${cat}:${id}`];
}

let evalData = evaluateBuild(state.build, state.ocLevel);

// ================= Renderer / Scene (Fast, crisp, zero FPS cap) =================
const IS_MOBILE = matchMedia('(max-width: 820px), (pointer: coarse)').matches;
const DPR = Math.min(devicePixelRatio || 1, IS_MOBILE ? 1.5 : 1.35);

const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x080a0f);
scene.fog = new THREE.Fog(0x080a0f, 5.5, 13);

const camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 0.05, 30);
camera.position.set(0.35, 0.92, 2.35);

let renderer;
try {
  renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
    stencil: false,
  });
} catch {
  renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'default' });
}
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(DPR);
renderer.shadowMap.enabled = false;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
container.appendChild(renderer.domElement);

renderer.domElement.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
});
renderer.domElement.addEventListener('webglcontextrestored', () => {
  wake();
});

try {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  scene.environment = pmrem.fromScene(roomEnv, 0.04).texture;
  scene.environmentIntensity = 0.95;
  roomEnv.dispose();
  pmrem.dispose();
} catch {
  scene.add(new THREE.AmbientLight(0xffffff, 0.65));
}

scene.add(new THREE.HemisphereLight(0xeef4ff, 0x1a1c24, 0.48));
const keyLight = new THREE.DirectionalLight(0xeef4ff, 1.3);
keyLight.position.set(2.4, 4.2, 3.0);
scene.add(keyLight);

// Subtle warm studio rim light + ScreenBar desk pool light
const rimLight = new THREE.DirectionalLight(0xffd2b8, 0.62);
rimLight.position.set(-2.4, 2.2, -1.8);
scene.add(rimLight);
const deskPoolLight = new THREE.PointLight(0xffe6cc, 0.52, 1.9, 1.6);
deskPoolLight.position.set(-0.22, 0.64, 0.04);
scene.add(deskPoolLight);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minDistance = 0.55;
controls.maxDistance = 6.8;
controls.maxPolarAngle = Math.PI * 0.52;
controls.target.set(0.18, 0.34, 0);

// ================= Dynamic 3D References =================
let fanBlades = [];
let rgbEmissiveMats = [];
let screenCanvas = null;
let screenCtx = null;
let screenTex = null;
let coolerLcdTex = null;
let coolerLcdCtx = null;
let psuOledTex = null;
let psuOledCtx = null;
let glassPivot = null;
let caseLight = null;
let gpuBadgeTex = null;
let monitorScreenMesh = null;

const pcGroup = new THREE.Group();
pcGroup.position.set(0.76, 0.02, 0.04);
pcGroup.rotation.y = -0.34;
scene.add(pcGroup);

function box(w, h, d, mat, x = 0, y = 0, z = 0, parent = null) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  if (parent) parent.add(m);
  return m;
}

function makeFan(radius, thickness, rgbMat, frameMat, parent, x, y, z, rx = 0, ry = 0, rz = 0, hasRgb = true) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.set(rx, ry, rz);

  g.add(new THREE.Mesh(new THREE.TorusGeometry(radius, thickness * 0.44, 8, 20), frameMat));
  if (hasRgb) {
    const glow = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.92, thickness * 0.22, 6, 20), rgbMat);
    glow.position.z = thickness * 0.24;
    g.add(glow);
  }

  const rotor = new THREE.Group();
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.27, radius * 0.27, thickness * 0.8, 12), frameMat);
  hub.rotation.x = Math.PI / 2;
  rotor.add(hub);

  const bladeGeo = new THREE.BoxGeometry(radius * 0.72, radius * 0.22, thickness * 0.16);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const b = new THREE.Mesh(bladeGeo, frameMat);
    b.position.set(Math.cos(a) * radius * 0.48, Math.sin(a) * radius * 0.48, 0);
    b.rotation.z = a + 0.35;
    b.rotation.y = 0.28;
    rotor.add(b);
  }
  g.add(rotor);
  fanBlades.push(rotor);

  if (parent) parent.add(g);
  return g;
}

// ================= Build Desk Setup =================
const deskGroup = new THREE.Group();
scene.add(deskGroup);
const monitorGroup = new THREE.Group();
monitorGroup.position.set(-0.24, 0.02, -0.22);
monitorGroup.rotation.y = 0.08;
deskGroup.add(monitorGroup);

const kbGroup = new THREE.Group();
kbGroup.position.set(-0.28, 0.032, 0.16);
kbGroup.rotation.y = 0.04;
deskGroup.add(kbGroup);

const mouseGroup = new THREE.Group();
mouseGroup.position.set(0.11, 0.026, 0.17);
deskGroup.add(mouseGroup);

const matGroup = new THREE.Group();
matGroup.position.set(-0.22, 0.023, 0.14);
deskGroup.add(matGroup);

const deskRgbMat = new THREE.MeshStandardMaterial({
  color: 0xd97757, emissive: 0xd97757, emissiveIntensity: 2.0, roughness: 0.2,
});

// ================= Procedural High-Detail PBR Texture Library (Cached Once, Zero Runtime Lag) =================
const MAX_ANISO = Math.min(4, renderer.capabilities?.getMaxAnisotropy?.() || 1);
function makeProcTex(w, h, drawFn, rx = 1, ry = 1, isColor = true) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  drawFn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (isColor) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = MAX_ANISO;
  return t;
}

const TEX = {
  // Brushed anodized aluminum / titanium
  brushed: makeProcTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#c8ced8';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y++) {
      const v = 182 + ((y * 37) % 36) - 18;
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
      ctx.fillRect(0, y, w, 1);
    }
    for (let i = 0; i < 420; i++) {
      const x = (i * 73) % w, y = (i * 29) % h, len = 24 + (i % 64);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect(x, y, len, 1);
    }
  }, 2, 2, true),

  // Dark slate / micro-grain desk surface
  deskSlate: makeProcTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#c8cdd6';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      for (let x = 0; x < w; x += 2) {
        const n = ((x * 19 + y * 37 + ((x ^ y) * 13)) % 28) - 14;
        const v = 198 + n;
        ctx.fillStyle = `rgb(${v},${v + 1},${v + 3})`;
        ctx.fillRect(x, y, 2, 2);
      }
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.045)';
    for (let i = 0; i < h; i += 16) {
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
    }
  }, 5, 3, true),

  // 2x2 Twill carbon-fiber weave (GPU shroud, backplate, carbon mouse)
  carbon: makeProcTex(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#a0a6b2';
    ctx.fillRect(0, 0, w, h);
    const s = 16;
    for (let y = 0; y < h; y += s) {
      for (let x = 0; x < w; x += s) {
        const shift = ((y / s) % 2) * (s / 2);
        const g = ctx.createLinearGradient(x + shift, y, x + shift + s, y + s);
        g.addColorStop(0, '#dfe4ec');
        g.addColorStop(0.5, '#8a919e');
        g.addColorStop(1, '#585e6a');
        ctx.fillStyle = g;
        ctx.fillRect((x + shift) % w, y, s / 2, s - 1);
        ctx.fillStyle = '#6d7380';
        ctx.fillRect((x + shift + s / 2) % w, y, s / 2 - 1, s / 2);
      }
    }
  }, 4, 4, true),

  // Hexagonal perforated airflow mesh (PC cases & PSU grille)
  meshPerf: makeProcTex(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#d4dae4';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1b1e24';
    const r = 5.2, dx = 16, dy = 14;
    for (let row = 0; row * dy < h + dy; row++) {
      const ox = (row % 2) * (dx / 2);
      for (let col = -1; col * dx < w + dx; col++) {
        ctx.beginPath();
        ctx.arc(col * dx + ox, row * dy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, 4, 7, true),

  // Natural walnut wood grain (Fractal Design North front slats)
  walnut: makeProcTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#c4956e';
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 2) {
      const wave = Math.sin(x * 0.08) * 14 + Math.cos(x * 0.21) * 7;
      const r = Math.max(85, Math.min(220, Math.round(176 + wave)));
      const g = Math.max(55, Math.min(180, Math.round(128 + wave * 0.72)));
      const b = Math.max(35, Math.min(140, Math.round(92 + wave * 0.5)));
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(x, 0, 2, h);
    }
    ctx.strokeStyle = 'rgba(42,22,10,0.18)';
    for (let i = 0; i < 32; i++) {
      ctx.beginPath();
      const x0 = (i * 19) % w;
      ctx.moveTo(x0, 0);
      ctx.bezierCurveTo(x0 + 6, h * 0.33, x0 - 6, h * 0.66, x0 + 2, h);
      ctx.stroke();
    }
  }, 1, 2, true),

  // Motherboard PCB with copper/silver circuit traces & SMD pads
  moboPcb: makeProcTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#b4bac6';
    ctx.fillRect(0, 0, w, h);
    // Subtle fiberglass weave
    ctx.fillStyle = 'rgba(0,0,0,0.06)';
    for (let y = 0; y < h; y += 6) ctx.fillRect(0, y, w, 1);
    for (let x = 0; x < w; x += 6) ctx.fillRect(x, 0, 1, h);
    // Crisp circuit trace buses
    ctx.strokeStyle = 'rgba(235,240,250,0.28)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 28; i++) {
      const y = 36 + i * 16;
      ctx.beginPath();
      ctx.moveTo(20, y);
      ctx.lineTo(140 + (i % 5) * 28, y);
      ctx.lineTo(170 + (i % 5) * 28, y + 26);
      ctx.lineTo(w - 24, y + 26);
      ctx.stroke();
    }
    // Copper/gold vias & solder pads
    for (let i = 0; i < 95; i++) {
      const x = 24 + ((i * 67) % (w - 48));
      const y = 24 + ((i * 113) % (h - 48));
      ctx.fillStyle = i % 3 === 0 ? '#e5c17b' : '#dce3ef';
      ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2); ctx.fill();
    }
    // Silkscreen zone boxes
    ctx.strokeStyle = 'rgba(255,255,255,0.34)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(18, 18, w - 36, h - 36);
    ctx.strokeRect(150, 90, 160, 160);
  }, 1, 1, true),

  // Aluminum heatsink fin-stack (coolers, radiators, GPU fin core)
  finStack: makeProcTex(128, 256, (ctx, w, h) => {
    ctx.fillStyle = '#404652';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 6) {
      ctx.fillStyle = '#e4e9f2';
      ctx.fillRect(0, y, w, 3);
      ctx.fillStyle = '#9aa3b2';
      ctx.fillRect(0, y + 3, w, 1);
    }
  }, 1, 4, true),

  // Micro-woven cloth mousepad texture
  clothPad: makeProcTex(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#c4c9d2';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) {
      for (let x = 0; x < w; x += 4) {
        const bright = ((x + y) / 4) % 2 === 0;
        ctx.fillStyle = bright ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.14)';
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }, 10, 5, true),

  // Braided nylon sleeve (CableMod cables & AIO tubes)
  braided: makeProcTex(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#b4bac4';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 4;
    for (let i = -h; i < w + h; i += 14) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + h, h); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(i + h, 0); ctx.lineTo(i, h); ctx.stroke();
    }
  }, 1, 8, true),

  // GPU Sculpted Backplate with airflow cutouts & accent lines
  gpuBackplate: makeProcTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#cbd2de';
    ctx.fillRect(0, 0, w, h);
    // Fine brushed lines
    for (let y = 0; y < h; y += 2) {
      ctx.fillStyle = y % 4 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';
      ctx.fillRect(0, y, w, 1);
    }
    // Geometric tech lines
    ctx.strokeStyle = 'rgba(20,24,32,0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(28, 28); ctx.lineTo(290, 28); ctx.lineTo(320, 62); ctx.lineTo(w - 28, 62);
    ctx.stroke();
    // Diagonal flow-through vent slats on right third
    ctx.fillStyle = '#242934';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(345 + i * 22, 92, 12, 120);
    }
    // Corner Torx screw heads
    [[22, 22], [w - 22, 22], [22, h - 22], [w - 22, h - 22], [256, 22], [256, h - 22]].forEach(([sx, sy]) => {
      ctx.fillStyle = '#525b6c';
      ctx.beginPath(); ctx.arc(sx, sy, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath(); ctx.arc(sx, sy, 2.5, 0, Math.PI * 2); ctx.fill();
    });
  }, 1, 1, true),

  // NVMe M.2 SSD Heatspreader label
  ssdLabel: makeProcTex(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#cfd5e0';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#d97757';
    ctx.fillRect(14, 18, 42, h - 36);
    ctx.fillStyle = '#1e222b';
    ctx.fillRect(68, 26, 160, 14);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(68, 52, 120, 8);
    ctx.fillRect(68, 70, 92, 8);
    // Gold M.2 connector fingers
    ctx.fillStyle = '#e5c17b';
    for (let y = 16; y < h - 16; y += 10) ctx.fillRect(w - 14, y, 14, 6);
  }, 1, 1, true),

  // Studio speaker concentric woven Kevlar/copper cone
  speakerCone: makeProcTex(256, 256, (ctx, w, h) => {
    const cx = w / 2, cy = h / 2;
    const g = ctx.createRadialGradient(cx, cy, 8, cx, cy, w / 2);
    g.addColorStop(0, '#2a2e38');
    g.addColorStop(0.24, '#20242d');
    g.addColorStop(0.28, '#e8a27c');
    g.addColorStop(0.75, '#c46c44');
    g.addColorStop(1, '#1a1d24');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(0,0,0,0.16)';
    for (let r = 36; r < w / 2 - 8; r += 8) {
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    }
  }, 1, 1, true),
};

function buildDeskEnvironment() {
  buildDeskEnvironment3D({ deskGroup, TEX, deskRgbMat, box });
  // Live Canvas Screen Texture (reused across monitor upgrades)
  screenCanvas = document.createElement('canvas');
  screenCanvas.width = 640; screenCanvas.height = 280;
  screenCtx = screenCanvas.getContext('2d');
  screenTex = new THREE.CanvasTexture(screenCanvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;
}
buildDeskEnvironment();

function rebuildMonitor3D() {
  disposeGroup(monitorGroup);
  monitorScreenMesh = buildMonitor3D({
    monitorGroup,
    mon: evalData.parts.monitor,
    TEX,
    deskRgbMat,
    screenTex,
    box,
  });
}

function rebuildPeripherals3D() {
  disposeGroup(kbGroup);
  disposeGroup(mouseGroup);
  buildPeripherals3D({
    kbGroup,
    mouseGroup,
    kb: evalData.parts.keyboard,
    ms: evalData.parts.mouse,
    TEX,
    deskRgbMat,
    box,
  });
}

function rebuildDeskMat3D() {
  disposeGroup(matGroup);
  buildDeskMat3D({
    matGroup,
    mp: evalData.parts.mousepad,
    TEX,
    deskRgbMat,
    box,
  });
}

// ================= Live 3D Displays (Monitor + Cooler LCD + PSU OLED) =================
function getEffectiveLoad() {
  const mineLoad = state.miningOn ? Math.min(1, 0.72 * state.coinMult) : 0;
  return Math.max(state.stressLoad, mineLoad);
}

function getLiveTemps() {
  const ld = getEffectiveLoad();
  return {
    cpu: Math.round(evalData.temps.idleCpuTemp + (evalData.temps.loadCpuTemp - evalData.temps.idleCpuTemp) * ld),
    gpu: Math.round(evalData.temps.idleGpuTemp + (evalData.temps.loadGpuTemp - evalData.temps.idleGpuTemp) * ld),
  };
}

function drawMonitorScreen() {
  if (!screenCtx) return;
  const w = screenCanvas.width, h = screenCanvas.height, ctx = screenCtx;
  const rgb = RGB_THEMES[state.rgbKey];

  const en = typeof currentLang !== 'undefined' && currentLang === 'en';
  if (!state.powerOn) {
    ctx.fillStyle = '#05070b';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.font = '600 16px Manrope, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(en ? 'PC OFF · PRESS POWER' : 'ПК ВЫКЛЮЧЕН · НАЖМИТЕ «ПИТАНИЕ»', w / 2, h / 2);
    screenTex.needsUpdate = true;
    return;
  }

  if (!evalData.canBoot) {
    ctx.fillStyle = '#18060b';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fb7185';
    ctx.font = '700 22px Unbounded, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(en ? 'BIOS BOOT ERROR' : 'ОШИБКА ЗАПУСКА BIOS', w / 2, h / 2 - 18);
    ctx.fillStyle = '#fecdd3';
    ctx.font = '500 14px Manrope, sans-serif';
    ctx.fillText(evalData.issues[0]?.title || (en ? 'Check compatibility' : 'Проверьте совместимость'), w / 2, h / 2 + 16);
    screenTex.needsUpdate = true;
    return;
  }

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#101014');
  grad.addColorStop(0.55, state.miningOn ? '#0c241d' : '#1b1713');
  grad.addColorStop(1, '#09090b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const orb = ctx.createRadialGradient(w * 0.72, h * 0.35, 10, w * 0.72, h * 0.35, 190);
  orb.addColorStop(0, rgb.css === '#4b5563' ? 'rgba(212,180,124,0.22)' : `${rgb.css}44`);
  orb.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = orb;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(9,9,11,0.86)';
  ctx.fillRect(0, 0, w, 28);
  ctx.fillStyle = state.miningOn ? '#34d399' : '#d97757';
  ctx.font = '700 11.5px Unbounded, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.miningOn ? `⛏ ${en ? 'MINING' : 'МАЙНИНГ'}: +${Math.round(evalData.miningPerSec * state.coinMult).toLocaleString('ru-RU')} ₽/${en ? 's' : 'с'}` : 'MONOLITH OS 4.0', 14, 18);
  ctx.fillStyle = '#f29b7c';
  ctx.font = '700 11px Unbounded, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.round(state.balance).toLocaleString('ru-RU')} ₽`, w - 14, 18);

  ctx.fillStyle = 'rgba(15,15,19,0.88)';
  ctx.fillRect(28, 46, w - 56, 180);
  ctx.strokeStyle = 'rgba(212,180,124,0.32)';
  ctx.strokeRect(28, 46, w - 56, 180);

  ctx.fillStyle = '#f3efe8';
  ctx.font = '700 17px Unbounded, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(evalData.parts.gpu.name, 46, 80);
  ctx.fillStyle = '#a8a29e';
  ctx.font = '600 12.5px Manrope, sans-serif';
  ctx.fillText(`${evalData.parts.cpu.name}  ·  ${evalData.parts.monitor.name}`, 46, 104);

  const t = getLiveTemps();
  const cards = [
    [en ? 'CPU TEMP' : 'CPU ТЕМП', `${t.cpu}°C`],
    [en ? 'GPU TEMP' : 'GPU ТЕМП', `${t.gpu}°C`],
    [en ? 'MINING' : 'МАЙНИНГ', `${evalData.hashRate} MH/s`],
    ['CS2 FPS', `${evalData.games[1].fps} FPS`],
  ];
  cards.forEach(([lbl, val], idx) => {
    const cx = 46 + idx * 138;
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.fillRect(cx, 124, 126, 74);
    ctx.fillStyle = '#a8a29e';
    ctx.font = '600 10px Manrope, sans-serif';
    ctx.fillText(lbl, cx + 10, 146);
    ctx.fillStyle = idx === 2 ? '#34d399' : '#e5cb9a';
    ctx.font = '700 17px Unbounded, sans-serif';
    ctx.fillText(val, cx + 10, 178);
  });

  ctx.fillStyle = 'rgba(226,232,240,0.68)';
  ctx.font = '600 11px Manrope, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(en ? 'Click monitor to open Mining, Games & Benchmark' : 'Кликните по монитору, чтобы открыть Майнинг, Игры и Бенчмарк', w / 2, h - 18);
  screenTex.needsUpdate = true;
}

function updateCoolerAndPsuDisplays() {
  const t = getLiveTemps();
  if (coolerLcdCtx && coolerLcdTex) {
    const ctx = coolerLcdCtx;
    ctx.fillStyle = state.powerOn ? '#060913' : '#050507';
    ctx.fillRect(0, 0, 128, 128);
    if (state.powerOn) {
      ctx.strokeStyle = t.cpu >= 88 ? '#f43f5e' : RGB_THEMES[state.rgbKey].css;
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(64, 64, 54, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = t.cpu >= 88 ? '#fb7185' : '#ffffff';
      ctx.font = '700 34px Unbounded, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${t.cpu}°`, 64, 72);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 13px Manrope, sans-serif';
      ctx.fillText('CPU TEMP', 64, 96);
    }
    coolerLcdTex.needsUpdate = true;
  }
  if (psuOledCtx && psuOledTex) {
    const ctx = psuOledCtx;
    ctx.fillStyle = '#06080e';
    ctx.fillRect(0, 0, 128, 64);
    if (state.powerOn) {
      const liveW = Math.round(evalData.totalWatts * (0.28 + 0.72 * getEffectiveLoad()));
      ctx.fillStyle = '#38bdf8';
      ctx.font = '700 28px Unbounded, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${liveW}W`, 64, 42);
    }
    psuOledTex.needsUpdate = true;
  }
}

// ================= Dynamic 3D PC Tower Builder (Upgraded Coolers & Hardware!) =================
function disposeGroup(group) {
  while (group.children.length) {
    const child = group.children[0];
    group.remove(child);
    child.traverse((o) => {
      if (o.isMesh) {
        o.geometry?.dispose();
        if (Array.isArray(o.material)) o.material.forEach((m) => { if (m && m !== deskRgbMat) m.dispose(); });
        else if (o.material && o.material !== deskRgbMat) o.material.dispose();
      }
    });
  }
}

function rebuildPC3D() {
  disposeGroup(pcGroup);
  coolerLcdTex?.dispose();
  psuOledTex?.dispose();
  gpuBadgeTex?.dispose();
  gpuBadgeTex = null;
  caseLight = null;
  const built = buildPC3D({
    pcGroup,
    evalData,
    state,
    RGB_THEMES,
    TEX,
    deskRgbMat,
    box,
  });
  fanBlades = built.fanBlades;
  rgbEmissiveMats = built.rgbEmissiveMats;
  coolerLcdCtx = built.coolerLcdCtx;
  coolerLcdTex = built.coolerLcdTex;
  psuOledCtx = built.psuOledCtx;
  psuOledTex = built.psuOledTex;
  glassPivot = built.glassPivot;
  caseLight = built.caseLight || null;
  gpuBadgeTex = built.gpuBadgeTex || null;

  updateCoolerAndPsuDisplays();
  drawMonitorScreen();
  syncRgbMaterials();
  wake();
}

function syncRgbMaterials() {
  const theme = RGB_THEMES[state.rgbKey];
  const on = state.powerOn && state.rgbKey !== 'off';
  rgbEmissiveMats.forEach((m, idx) => {
    const hex = idx % 2 === 0 ? theme.primary : theme.secondary;
    m.color.setHex(on ? hex : 0x262b36);
    m.emissive.setHex(hex);
    m.emissiveIntensity = on ? 2.2 : 0;
  });
  if (caseLight) {
    caseLight.color.setHex(on ? theme.primary : 0xffffff);
    caseLight.intensity = state.powerOn ? (on ? 0.9 : 0.35) : 0;
  }
  drawMonitorScreen();
  updateCoolerAndPsuDisplays();
  wake();
}

// ================= Camera Views =================
const VIEWS = {
  desk: { pos: [0.28, 0.88, 2.38], target: [0.16, 0.34, 0] },
  pc: { pos: [0.12, 0.44, 1.08], target: [0.74, 0.30, 0.04] },
  inside: { pos: [-0.04, 0.35, 0.34], target: [0.76, 0.31, 0.03] },
  gpu: { pos: [0.08, 0.25, 0.26], target: [0.76, 0.23, 0.04] },
  top: { pos: [0.25, 1.85, 0.95], target: [0.22, 0.26, 0] },
  monitor: { pos: [-0.20, 0.46, 1.22], target: [-0.24, 0.44, -0.20] },
};

let camAnim = null;
const viewBtns = Array.from(document.querySelectorAll('.view-btn'));

function goToView(key, dur = 1.0) {
  const v = VIEWS[key];
  if (!v) return;
  const endPos = new THREE.Vector3(...v.pos);
  const endTarget = new THREE.Vector3(...v.target);
  if (camera.aspect < 1) {
    if (key === 'desk') {
      endTarget.x = 0.08;
      const fit = THREE.MathUtils.clamp(1.06 / camera.aspect, 1.45, 2.25);
      endPos.sub(endTarget).multiplyScalar(fit).add(endTarget);
    } else {
      const fit = THREE.MathUtils.clamp(0.96 / camera.aspect, 1, 2.05);
      endPos.sub(endTarget).multiplyScalar(fit).add(endTarget);
    }
  }
  camAnim = { startPos: camera.position.clone(), endPos, startTarget: controls.target.clone(), endTarget, t: 0, dur };
  if ((key === 'inside' || key === 'gpu') && !state.glassOpen) setGlassOpen(true);
  viewBtns.forEach((b) => b.classList.toggle('active', b.dataset.view === key));
  wake();
}
viewBtns.forEach((b) => b.addEventListener('click', () => goToView(b.dataset.view)));

// Click on 3D monitor -> Open AERO OS
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downX = 0, downY = 0;

renderer.domElement.addEventListener('pointerdown', (e) => {
  downX = e.clientX; downY = e.clientY;
  if (innerWidth <= 820 && builderPanel.classList.contains('open')) setMobileSheet(false);
}, { passive: true });

renderer.domElement.addEventListener('pointerup', (e) => {
  if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
  if (!monitorScreenMesh) return;
  pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
  if (raycaster.intersectObject(monitorScreenMesh, false).length > 0) openVirtualDesktop();
}, { passive: true });

// ================= UI & Buy-Once Shop =================
const builderPanel = document.getElementById('builder-panel');
const compatBadge = document.getElementById('compat-badge');
const compatAlert = document.getElementById('compat-alert');
const compatAlertText = document.getElementById('compat-alert-text');
const compatFixBtn = document.getElementById('compat-fix-btn');
const statBalance = document.getElementById('stat-balance');
const mobileBalance = document.getElementById('mobile-balance');
const osBalanceEl = document.getElementById('os-balance');
const miningRateTop = document.getElementById('mining-rate-top');
const statWatts = document.getElementById('stat-watts');
const statPrice = document.getElementById('stat-price');
const teleCpu = document.getElementById('tele-cpu');
const teleGpu = document.getElementById('tele-gpu');
const teleTier = document.getElementById('tele-tier');
const teleHash = document.getElementById('tele-hash');
const catTabs = document.getElementById('cat-tabs');
const partsList = document.getElementById('parts-list');
const rgbDots = document.getElementById('rgb-dots');
const partSearch = document.getElementById('part-search');
const btnFilterOwned = document.getElementById('btn-filter-owned');
const btnPower = document.getElementById('btn-power');
const btnGlass = document.getElementById('btn-glass');
const toastEl = document.getElementById('toast');

function showToast(msg, isErr = false) {
  toastEl.textContent = msg;
  toastEl.className = isErr ? 'toast err' : 'toast';
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toastEl.classList.add('hidden'), 2600);
}

function updateBalanceUI() {
  const bStr = `${Math.round(state.balance).toLocaleString('ru-RU')} ₽`;
  statBalance.textContent = bStr;
  mobileBalance.textContent = bStr;
  osBalanceEl.textContent = bStr;
  if (state.miningOn && state.powerOn && evalData.canBoot) {
    const rate = Math.round(evalData.miningPerSec * state.coinMult);
    miningRateTop.textContent = `+${rate.toLocaleString('ru-RU')} ₽/с`;
    miningRateTop.classList.remove('hidden');
  } else {
    miningRateTop.classList.add('hidden');
  }
}

function addMoney(amount) {
  state.balance += amount;
  state.earnedTotal += amount;
  updateBalanceUI();
  persist();
}

// Buy once -> own forever -> equip freely!
function handlePartClick(cat, item) {
  if (state.build[cat] === item.id) return;

  if (isOwned(cat, item.id)) {
    state.build[cat] = item.id;
    persist();
    refreshAll();
    showToast(`Установлено: ${item.name}`);
    return;
  }

  if (state.balance < item.price) {
    const need = Math.ceil(item.price - state.balance);
    showToast(`Не хватает ${need.toLocaleString('ru-RU')} ₽! Заработайте в Майнинге или Играх`, true);
    return;
  }

  state.balance -= item.price;
  state.owned[`${cat}:${item.id}`] = true;
  state.build[cat] = item.id;
  persist();
  refreshAll();
  showToast(`Куплено навсегда и установлено: ${item.name}!`);
}

function autoFixWithOwned() {
  evalData = evaluateBuild(state.build, state.ocLevel);
  const cpu = evalData.parts.cpu;
  const mobo = evalData.parts.mobo;
  if (cpu.socket !== mobo.socket) {
    const ownedMobo = PARTS.mobo.find((m) => m.socket === cpu.socket && isOwned('mobo', m.id));
    if (ownedMobo) state.build.mobo = ownedMobo.id;
    else {
      const ownedCpu = PARTS.cpu.find((c) => c.socket === mobo.socket && isOwned('cpu', c.id));
      if (ownedCpu) state.build.cpu = ownedCpu.id;
      else {
        state.activeCat = 'mobo';
        renderCatTabs(); renderPartsList();
        showToast(currentLang === 'en' ? `Buy a motherboard with socket ${cpu.socket}` : `Купите материнскую плату с сокетом ${cpu.socket}`, true);
        return false;
      }
    }
  }
  evalData = evaluateBuild(state.build, state.ocLevel);
  if (evalData.parts.psu.capacity < evalData.totalWatts + 40) {
    const ownedPsu = [...PARTS.psu].sort((a, b) => b.capacity - a.capacity).find((p) => isOwned('psu', p.id) && p.capacity >= evalData.totalWatts + 40);
    if (ownedPsu) state.build.psu = ownedPsu.id;
    else {
      state.activeCat = 'psu';
      renderCatTabs(); renderPartsList();
      showToast(currentLang === 'en' ? `Buy a PSU rated ${evalData.recommendedPsu}W+` : `Купите БП от ${evalData.recommendedPsu} Вт`, true);
      return false;
    }
  }
  persist();
  refreshAll();
  showToast(currentLang === 'en' ? 'Compatible parts equipped!' : 'Совместимые детали установлены!');
  return evalData.canBoot;
}
compatFixBtn.addEventListener('click', autoFixWithOwned);

partSearch.addEventListener('input', () => {
  state.searchQuery = partSearch.value.trim().toLowerCase();
  renderPartsList();
});

btnFilterOwned.addEventListener('click', () => {
  state.filterOwnedOnly = !state.filterOwnedOnly;
  btnFilterOwned.classList.toggle('active', state.filterOwnedOnly);
  renderPartsList();
});

const CAT_SHORT_EN = {
  case: 'Case', mobo: 'Mobo', cpu: 'CPU', cooler: 'Cooler', gpu: 'GPU', ram: 'RAM',
  ssd: 'SSD', psu: 'PSU', fans: 'Fans', cables: 'Cables', monitor: 'Monitor',
  keyboard: 'Keyboard', mouse: 'Mouse', mousepad: 'Mousepad',
};
const CAT_LABEL_EN = {
  case: 'PC Case', mobo: 'Motherboard', cpu: 'Processor (CPU)', cooler: 'Cooling',
  gpu: 'Graphics Card (GPU)', ram: 'Memory (RAM)', ssd: 'SSD Storage', psu: 'Power Supply',
  fans: 'Case Fans', cables: 'PSU Cables', monitor: 'Monitor', keyboard: 'Keyboard',
  mouse: 'Mouse', mousepad: 'Mousepad',
};
const RGB_NAME_EN = {
  gold: 'Titanium Copper', white: 'Platinum', cyber: 'Cobalt',
  crimson: 'Crimson', emerald: 'Emerald', off: 'Off',
};
let currentLang = safeStorage.get('monolith_lang') === 'en' ? 'en' : 'ru';

function trPartText(str) {
  if (currentLang !== 'en' || !str) return str;
  return str
    .replace(/\b(\d+)\s*яд(?:ер|ра|ро)\b/gi, '$1 cores')
    .replace(/\b(\d+)\s*поток(?:ов|а)?\b/gi, '$1 threads')
    .replace(/(\d+)\s*шт/gi, '$1 pcs')
    .replace(/(\d+)\s*мм\b/gi, '$1mm')
    .replace(/\bГГц\b/g, 'GHz')
    .replace(/\bМТ\/с\b/g, 'MT/s')
    .replace(/\bМБ\/с\b/g, 'MB/s')
    .replace(/\bГБ\b/g, 'GB')
    .replace(/\bТБ\b/g, 'TB')
    .replace(/\bВт\b/g, 'W')
    .replace(/\bГц\b/g, 'Hz')
    .replace(/\bмс\b/g, 'ms')
    .replace(/СЖО/g, 'AIO Liquid')
    .replace(/Закалённое стекло/gi, 'Tempered glass')
    .replace(/Панорамное закалённое стекло с 3 сторон/gi, '3-sided panoramic tempered glass')
    .replace(/Фронтальная сетка/gi, 'Front mesh')
    .replace(/Перфорированная стальная панель/gi, 'Perforated steel front')
    .replace(/вентиляторов/gi, 'fans')
    .replace(/вентилятора/gi, 'fans')
    .replace(/вентилятор/gi, 'fan')
    .replace(/медные тепловые трубки/gi, 'copper heatpipes')
    .replace(/тепловых трубок/gi, 'heatpipes')
    .replace(/медных трубок/gi, 'copper heatpipes')
    .replace(/Двойная башня/gi, 'Dual-tower')
    .replace(/Две башни/gi, 'Dual-tower')
    .replace(/Башенный кулер/gi, 'Tower cooler')
    .replace(/Компактная башня/gi, 'Compact tower')
    .replace(/Бесшумная/gi, 'Silent')
    .replace(/Беспроводная/gi, 'Wireless')
    .replace(/беспроводная/gi, 'wireless')
    .replace(/Мембранная/gi, 'Membrane')
    .replace(/Офисная/gi, 'Office')
    .replace(/Изогнутый/gi, 'Curved')
    .replace(/к доходу от игр и стримов/gi, 'games & streams income')
    .replace(/к доходу от игр/gi, 'game income')
    .replace(/к доходу в играх/gi, 'game income')
    .replace(/к доходу/gi, 'income')
    .replace(/в Аиме/gi, 'Aim income')
    .replace(/Классический тканевый коврик/gi, 'Classic cloth mousepad')
    .replace(/Большой чёрный игровой ковёр/gi, 'Large black gaming desk mat')
    .replace(/Легенда киберспорта/gi, 'Esports legend')
    .replace(/Прошитые края/gi, 'Stitched edges')
    .replace(/Скоростное покрытие/gi, 'Speed surface')
    .replace(/RGB-подсветка по периметру/gi, 'Perimeter RGB lighting')
    .replace(/Двухзонная RGB-лента/gi, 'Dual-zone RGB strip')
    .replace(/Японский эталон контроля/gi, 'Japanese control benchmark')
    .replace(/Бордовый японский жаккард/gi, 'Wine red Japanese jacquard')
    .replace(/Белое закалённое стекло/gi, 'White tempered glass pad')
    .replace(/Комплектные кабели блока питания/gi, 'Stock PSU Cables')
    .replace(/Заводские чёрные кабели из коробки БП/gi, 'Standard black factory PSU cables')
    .replace(/Светящиеся ARGB-кабели питания в 3D!/gi, 'Glowing 3D ARGB power cables')
    .replace(/с радиатором/gi, 'with heatsink')
    .replace(/Надёжный/gi, 'Reliable')
    .replace(/Модульный/gi, 'Modular')
    .replace(/Стартовый БП/gi, 'Entry PSU')
    .replace(/Для среднего ПК/gi, 'Mid-range PC')
    .replace(/Для RTX 5090/gi, 'RTX 5090 ready')
    .replace(/Серверный запас/gi, 'Workstation headroom')
    .replace(/Базовая бюджетная плата/gi, 'Entry budget motherboard')
    .replace(/Отличная база для/gi, 'Solid base for')
    .replace(/Надёжная база под/gi, 'Reliable base for')
    .replace(/Флагман/gi, 'Flagship')
    .replace(/Абсолютный игровой флагман мира/gi, 'Ultimate gaming flagship')
    .replace(/Монстр вычислений мира/gi, 'Workstation compute monster')
    .replace(/Профессиональная станция/gi, 'Pro workstation')
    .replace(/Рабочая станция/gi, 'Workstation')
    .replace(/Народный хит/gi, 'Best value')
    .replace(/Легенда игр/gi, 'Gaming legend')
    .replace(/Топ для FPS/gi, 'Top FPS leader');
}

function getPartDescEn(cat, item) {
  if (cat === 'case') {
    const style = item.woodFront ? 'Walnut Wood Front' : item.glassFront ? 'Panoramic Tempered Glass' : 'High-Airflow Mesh';
    return `${style} · Airflow ${item.airflow} · ${item.watts}W`;
  }
  if (cat === 'mobo') {
    return `Socket ${item.socket} · ${item.rgbAccent ? 'ARGB Sync · ' : ''}${item.watts}W`;
  }
  if (cat === 'cpu') {
    const clk = (item.clock || '').replace('ГГц', 'GHz');
    return `Socket ${item.socket} · ${item.cores}C / ${item.threads}T · ${clk} · ${item.watts}W`;
  }
  if (cat === 'cooler') {
    const kind = item.type === 'custom-loop' ? 'Custom Water Loop' : item.type.startsWith('aio') ? 'AIO Liquid Cooler' : item.type === 'box' ? 'Stock Air Cooler' : 'Tower Air Cooler';
    return `${kind} · Cooling ${item.coolingPower} · ${item.watts}W`;
  }
  if (cat === 'gpu') {
    const vram = (item.vram || '').replace('ГБ', 'GB');
    return `${vram} VRAM · ${item.fans} ${item.fans === 1 ? 'Fan' : 'Fans'} · ${item.hashRate} MH/s · ${item.watts}W`;
  }
  if (cat === 'ram') {
    const spd = (item.speed || '').replace('МТ/с', 'MT/s');
    return `${item.sticks}×${Math.round(item.gb / item.sticks)}GB (${item.gb}GB) · ${spd}${item.rgb ? ' · RGB' : ''}`;
  }
  if (cat === 'ssd') {
    const cap = (item.tb || '').replace('ГБ', 'GB').replace('ТБ', 'TB');
    const spd = (item.speed || '').replace('МБ/с', 'MB/s');
    return `${cap} Storage · Up to ${spd}`;
  }
  if (cat === 'psu') {
    return `${item.capacity}W · ${item.rating}${item.oled ? ' · Live OLED Wattmeter' : ''}`;
  }
  if (cat === 'fans') {
    return `${item.count}× 120mm Fans · Airflow +${item.airflowBonus}${item.rgb ? ' · ARGB' : ''}`;
  }
  if (cat === 'cables') {
    return item.rgb ? 'Addressable 3D ARGB Power Cables' : item.price === 0 ? 'Standard Factory PSU Cables' : 'Custom Braided Sleeved Cable Kit';
  }
  if (cat === 'monitor') {
    return `${item.curved ? 'Curved Ultrawide' : 'Flat Display'} · Game & Stream Income ×${item.bonus.toFixed(2)}`;
  }
  if (cat === 'keyboard') {
    return `${item.rgb ? 'RGB Backlit' : 'Standard'} Keyboard · Game Income ×${item.bonus.toFixed(2)}`;
  }
  if (cat === 'mouse') {
    return `${item.holes ? 'Ultralight Shell' : 'Ergonomic'} Mouse${item.rgb ? ' · RGB' : ''} · Aim Income ×${item.bonus.toFixed(2)}`;
  }
  if (cat === 'mousepad') {
    const surf = item.glass ? 'Tempered Glass Surface' : item.rgb ? 'Cloth + Perimeter RGB' : 'Pro Cloth Surface';
    return `${surf} · Game Income ×${item.bonus.toFixed(2)}`;
  }
  return trPartText(item.desc);
}

function renderCatTabs() {
  catTabs.innerHTML = '';
  CATEGORIES.forEach((cat) => {
    const b = document.createElement('button');
    b.className = `cat-tab${state.activeCat === cat.id ? ' active' : ''}`;
    b.textContent = currentLang === 'en' ? (CAT_SHORT_EN[cat.id] || cat.short) : cat.short;
    b.addEventListener('click', () => {
      state.activeCat = cat.id;
      renderCatTabs();
      renderPartsList();
      if (cat.id === 'gpu') goToView('gpu', 0.75);
      else if (cat.id === 'case' || cat.id === 'fans') goToView('pc', 0.75);
      else if (cat.id === 'monitor') goToView('monitor', 0.75);
      else if (cat.id === 'keyboard' || cat.id === 'mouse' || cat.id === 'mousepad') goToView('desk', 0.75);
      else if (cat.id === 'cooler' || cat.id === 'ram' || cat.id === 'mobo' || cat.id === 'cables') goToView('inside', 0.75);
    });
    catTabs.appendChild(b);
  });
}

function renderPartsList() {
  partsList.innerHTML = '';
  const list = PARTS[state.activeCat];
  const selectedId = state.build[state.activeCat];
  const currentCpu = getPart('cpu', state.build.cpu);
  const currentMobo = getPart('mobo', state.build.mobo);

  const filtered = list.filter((item) => {
    if (state.filterOwnedOnly && !isOwned(state.activeCat, item.id)) return false;
    if (state.searchQuery) {
      const hay = (currentLang === 'en'
        ? `${item.name} ${trPartText(item.name)} ${getPartDescEn(state.activeCat, item)} ${item.desc}`
        : `${item.name} ${item.desc}`
      ).toLowerCase();
      if (!hay.includes(state.searchQuery)) return false;
    }
    return true;
  });

  if (filtered.length === 0) {
    partsList.innerHTML = `<div style="text-align:center;color:var(--muted);font-size:12px;padding:24px 10px">${currentLang === 'en' ? 'Nothing found' : 'Ничего не найдено'}</div>`;
    return;
  }

  filtered.forEach((item) => {
    const equipped = item.id === selectedId;
    const owned = isOwned(state.activeCat, item.id);
    const canAfford = state.balance >= item.price;

    const card = document.createElement('button');
    card.dataset.partId = item.id;
    card.className = `part-card${equipped ? ' selected' : owned ? ' owned' : canAfford ? '' : ' locked'}`;

    let statusCls = 'buy';
    let statusText = currentLang === 'en'
      ? `Buy · ${item.price.toLocaleString('ru-RU')} ₽`
      : `Купить · ${item.price.toLocaleString('ru-RU')} ₽`;
    if (equipped) { statusCls = 'equipped'; statusText = currentLang === 'en' ? 'Equipped' : 'Установлено'; }
    else if (owned) { statusCls = 'owned'; statusText = currentLang === 'en' ? 'Owned · Equip' : 'Куплено · Поставить'; }
    else if (!canAfford) { statusCls = 'cant'; statusText = `${item.price.toLocaleString('ru-RU')} ₽`; }

    const wUnit = currentLang === 'en' ? 'W' : 'Вт';
    const badges = [];
    if (state.activeCat === 'mobo') {
      const ok = item.socket === currentCpu.socket;
      badges.push(`<span class="part-badge${ok ? ' good' : ' bad'}">${item.socket}</span>`);
    } else if (state.activeCat === 'cpu') {
      const ok = item.socket === currentMobo.socket;
      badges.push(`<span class="part-badge${ok ? ' good' : ' bad'}">${item.socket}</span>`);
      badges.push(`<span class="part-badge">${item.watts} ${wUnit}</span>`);
    } else if (state.activeCat === 'gpu') {
      badges.push(`<span class="part-badge good">${item.hashRate} MH/s</span>`);
      badges.push(`<span class="part-badge">${item.watts} ${wUnit}</span>`);
    } else if (state.activeCat === 'cooler') {
      badges.push(`<span class="part-badge good">${currentLang === 'en' ? 'Cooling' : 'Охлаждение'} ${item.coolingPower}</span>`);
    } else if (state.activeCat === 'fans') {
      badges.push(`<span class="part-badge good">${currentLang === 'en' ? 'Airflow' : 'Поток'} +${item.airflowBonus}</span>`);
    } else if (state.activeCat === 'monitor' || state.activeCat === 'keyboard' || state.activeCat === 'mouse' || state.activeCat === 'mousepad') {
      badges.push(`<span class="part-badge good">${currentLang === 'en' ? 'Game income' : 'Доход в играх'} ×${item.bonus.toFixed(2)}</span>`);
    } else if (state.activeCat === 'psu') {
      const ok = item.capacity >= evalData.totalWatts + 40;
      badges.push(`<span class="part-badge${ok ? ' good' : ' bad'}">${item.capacity} ${wUnit}</span>`);
    }

    card.innerHTML = `
      <div class="part-top">
        <span class="part-name">${trPartText(item.name)}</span>
        <span class="part-status ${statusCls}">${statusText}</span>
      </div>
      <div class="part-desc">${currentLang === 'en' ? getPartDescEn(state.activeCat, item) : item.desc}</div>
      ${badges.length ? `<div class="part-badges">${badges.join('')}</div>` : ''}
    `;
    card.addEventListener('click', () => handlePartClick(state.activeCat, item));
    partsList.appendChild(card);
  });
}

function refreshPartCardAffordability() {
  const list = PARTS[state.activeCat];
  if (!list) return;
  const selectedId = state.build[state.activeCat];
  const byId = new Map(list.map((it) => [it.id, it]));
  partsList.querySelectorAll('.part-card').forEach((card) => {
    const id = card.dataset.partId;
    const item = byId.get(id);
    if (!item || id === selectedId || isOwned(state.activeCat, id)) return;
    const canAfford = state.balance >= item.price;
    card.classList.toggle('locked', !canAfford);
    const statusEl = card.querySelector('.part-status');
    if (statusEl) {
      statusEl.className = `part-status ${canAfford ? 'buy' : 'cant'}`;
      statusEl.textContent = canAfford
        ? (currentLang === 'en' ? `Buy · ${item.price.toLocaleString('ru-RU')} ₽` : `Купить · ${item.price.toLocaleString('ru-RU')} ₽`)
        : `${item.price.toLocaleString('ru-RU')} ₽`;
    }
  });
}

function renderRgbDots() {
  rgbDots.innerHTML = '';
  Object.entries(RGB_THEMES).forEach(([key, t]) => {
    const d = document.createElement('button');
    d.className = `rgb-dot${state.rgbKey === key ? ' active' : ''}`;
    d.style.setProperty('--c', t.css);
    d.title = currentLang === 'en' ? (RGB_NAME_EN[key] || t.name) : t.name;
    d.addEventListener('click', () => {
      state.rgbKey = key;
      persist();
      renderRgbDots();
      renderOsRgb();
      syncRgbMaterials();
    });
    rgbDots.appendChild(d);
  });
}

function updateStatsUI() {
  evalData = evaluateBuild(state.build, state.ocLevel);
  updateBalanceUI();
  statPrice.textContent = `${evalData.totalPrice.toLocaleString('ru-RU')} ₽`;
  statWatts.textContent = `${evalData.totalWatts} / ${evalData.parts.psu.capacity} ${currentLang === 'en' ? 'W' : 'Вт'}`;

  const t = getLiveTemps();
  teleCpu.textContent = state.powerOn ? `${t.cpu}°C` : 'OFF';
  teleGpu.textContent = state.powerOn ? `${t.gpu}°C` : 'OFF';
  teleTier.textContent = evalData.canBoot ? evalData.tier : (currentLang === 'en' ? 'ERROR' : 'ОШИБКА');
  teleHash.textContent = evalData.canBoot ? `${evalData.hashRate} MH/s` : '—';

  const errIssue = evalData.issues.find((i) => i.severity === 'error');
  const warnIssue = evalData.issues.find((i) => i.severity === 'warn');

  if (errIssue) {
    compatBadge.textContent = currentLang === 'en' ? 'Compatibility Error' : 'Ошибка совместимости';
    compatBadge.className = 'brand-sub err';
    compatAlert.className = 'compat-alert';
    compatAlertText.textContent = errIssue.title;
    if (state.miningOn) stopMining();
  } else if (warnIssue) {
    compatBadge.textContent = currentLang === 'en' ? 'Recommendation' : 'Есть рекомендация';
    compatBadge.className = 'brand-sub warn';
    compatAlert.className = 'compat-alert warn';
    compatAlertText.textContent = warnIssue.title;
  } else {
    compatBadge.textContent = currentLang === 'en' ? 'Fully Compatible Build' : 'Сборка полностью совместима';
    compatBadge.className = 'brand-sub';
    compatAlert.className = 'compat-alert hidden';
  }
}

function refreshAll() {
  updateStatsUI();
  renderPartsList();
  renderRgbDots();
  rebuildMonitor3D();
  rebuildPeripherals3D();
  rebuildDeskMat3D();
  rebuildPC3D();
  updateMiningPaneUI();
  if (!osOverlay.classList.contains('hidden')) {
    renderOsSystem();
    renderOsGames();
    renderOsRgb();
  }
}

function setPower(on) {
  state.powerOn = on;
  btnPower.classList.toggle('on', on);
  btnPower.textContent = currentLang === 'en' ? (on ? 'Power' : 'Off') : (on ? 'Питание' : 'Выкл');
  if (!on && state.miningOn) stopMining();
  updateStatsUI();
  syncRgbMaterials();
}
btnPower.addEventListener('click', () => setPower(!state.powerOn));

function setGlassOpen(open) {
  state.glassOpen = open;
  btnGlass.classList.toggle('active', open);
  wake();
}
btnGlass.addEventListener('click', () => setGlassOpen(!state.glassOpen));

function setMobileSheet(open) {
  builderPanel.classList.toggle('open', open);
  document.body.classList.toggle('sheet-open', open);
  updateLens();
  wake();
}
document.getElementById('builder-toggle').addEventListener('click', () => {
  if (innerWidth <= 820) setMobileSheet(!builderPanel.classList.contains('open'));
});

// ================= Virtual Desktop / AERO OS 3.0 =================
const osOverlay = document.getElementById('os-overlay');
const osBoot = document.getElementById('os-boot');
const biosLines = document.getElementById('bios-lines');
const biosErrorActions = document.getElementById('bios-error-actions');
const osDesktop = document.getElementById('os-desktop');
const osClock = document.getElementById('os-clock');
const gamesListEl = document.getElementById('games-list');
const sysGridEl = document.getElementById('sys-grid');
const osRgbGrid = document.getElementById('os-rgb-grid');
const benchFill = document.getElementById('bench-fill');
const benchStatus = document.getElementById('bench-status');
const bCpuT = document.getElementById('b-cpu-t');
const bGpuT = document.getElementById('b-gpu-t');
const bWatts = document.getElementById('b-watts');
const bScore = document.getElementById('b-score');
const benchCanvas = document.getElementById('bench-chart');
const benchCtx = benchCanvas.getContext('2d');
const btnToggleMining = document.getElementById('btn-toggle-mining');
const mHash = document.getElementById('m-hash');
const mIncome = document.getElementById('m-income');
const mTemps = document.getElementById('m-temps');
const mEarned = document.getElementById('m-earned');
const miningLog = document.getElementById('mining-log');
const aimArena = document.getElementById('aim-arena');
const aimPlaceholder = document.getElementById('aim-placeholder');
const aimRewardInfo = document.getElementById('aim-reward-info');

let bootTimers = [];
let benchTimer = 0;
let miningInterval = 0;
let aimInterval = 0;
let streamInterval = 0;

function clearBootTimers() {
  bootTimers.forEach((t) => clearTimeout(t));
  bootTimers = [];
}

function openVirtualDesktop() {
  if (!state.powerOn) setPower(true);
  goToView('monitor', 0.65);
  osOverlay.classList.remove('hidden');
  osBoot.classList.remove('hidden');
  osDesktop.classList.add('hidden');
  biosErrorActions.classList.add('hidden');
  biosLines.innerHTML = '';
  clearBootTimers();

  const p = evalData.parts;
  const en = currentLang === 'en';
  const lines = [
    { text: `MONOLITH UEFI v6.0 · ${en ? 'Board' : 'Плата'} ${p.mobo.name} (${p.mobo.socket})...`, cls: '' },
    { text: `CPU: ${p.cpu.name} (${p.cpu.cores}C/${p.cpu.threads}T) — ${p.cpu.socket === p.mobo.socket ? 'OK' : (en ? 'SOCKET ERROR!' : 'ОШИБКА СОКЕТА!')}`, cls: p.cpu.socket === p.mobo.socket ? 'ok' : 'err' },
    { text: `COOLER: ${p.cooler.name} (${en ? 'Cooling' : 'Мощность'} ${p.cooler.coolingPower}) — OK`, cls: 'ok' },
    { text: `GPU: ${p.gpu.name} (${p.gpu.hashRate} MH/s) — PCIe OK`, cls: 'ok' },
    { text: `RAM: ${p.ram.name} (${p.ram.gb} ${en ? 'GB' : 'ГБ'}) · SSD: ${p.ssd.name} — OK`, cls: 'ok' },
    { text: `PSU: ${p.psu.name} (${p.psu.capacity}${en ? 'W / Load ' : ' Вт / Нагрузка '}${evalData.totalWatts}${en ? 'W' : ' Вт'}) — ${p.psu.capacity >= evalData.totalWatts + 40 ? 'OK' : (en ? 'INSUFFICIENT POWER!' : 'НЕХВАТКА ПИТАНИЯ!')}`, cls: p.psu.capacity >= evalData.totalWatts + 40 ? 'ok' : 'err' },
  ];

  lines.forEach((ln, i) => {
    bootTimers.push(setTimeout(() => {
      const div = document.createElement('div');
      div.className = `bios-line ${ln.cls}`;
      div.textContent = ln.text;
      biosLines.appendChild(div);
    }, i * 130));
  });

  bootTimers.push(setTimeout(() => {
    if (!evalData.canBoot) {
      const errDiv = document.createElement('div');
      errDiv.className = 'bios-line err';
      errDiv.textContent = 'SYSTEM HALTED: Исправьте несовместимость комплектующих.';
      biosLines.appendChild(errDiv);
      biosErrorActions.classList.remove('hidden');
    } else {
      osBoot.classList.add('hidden');
      osDesktop.classList.remove('hidden');
      osClock.textContent = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
      updateBalanceUI();
      updateMiningPaneUI();
      renderOsGames();
      renderOsSystem();
      renderOsRgb();
      resetBenchUI();
    }
  }, lines.length * 130 + 220));
}

function closeVirtualDesktop() {
  clearBootTimers();
  stopBenchmark();
  stopAimGame();
  osOverlay.classList.add('hidden');
  goToView('desk', 0.85);
}

document.getElementById('btn-desktop').addEventListener('click', openVirtualDesktop);
document.getElementById('btn-test-cta').addEventListener('click', openVirtualDesktop);
document.getElementById('os-exit-btn').addEventListener('click', closeVirtualDesktop);
document.getElementById('bios-exit-btn').addEventListener('click', closeVirtualDesktop);
document.getElementById('bios-fix-btn').addEventListener('click', () => {
  if (autoFixWithOwned()) openVirtualDesktop();
  else closeVirtualDesktop();
});
document.getElementById('os-reboot-btn').addEventListener('click', openVirtualDesktop);
document.getElementById('os-toggle-glass').addEventListener('click', () => {
  setGlassOpen(!state.glassOpen);
  showToast(state.glassOpen ? 'Стекло корпуса открыто' : 'Стекло корпуса закрыто');
});
osOverlay.addEventListener('click', (e) => {
  if (e.target === osOverlay) closeVirtualDesktop();
});
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!resetModal.classList.contains('hidden')) resetModal.classList.add('hidden');
    else if (!osOverlay.classList.contains('hidden')) closeVirtualDesktop();
  }
});

// App Tabs
document.querySelectorAll('.os-app-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.activeApp = btn.dataset.app;
    document.querySelectorAll('.os-app-btn').forEach((b) => b.classList.toggle('active', b === btn));
    document.querySelectorAll('.os-pane').forEach((p) => p.classList.toggle('hidden', p.dataset.pane !== state.activeApp));
    if (state.activeApp === 'bench') drawBenchChart();
  });
});

// ================= Mining App (Runs Live & In Background!) =================
function pushMiningLog(text, cls = '') {
  const line = document.createElement('div');
  line.className = `log-line ${cls}`;
  line.textContent = `[${new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}] ${text}`;
  miningLog.prepend(line);
  while (miningLog.children.length > 24) miningLog.removeChild(miningLog.lastChild);
}

function updateMiningPaneUI() {
  const income = Math.round(evalData.miningPerSec * state.coinMult);
  const t = getLiveTemps();
  const en = currentLang === 'en';
  mHash.textContent = `${Math.round(evalData.hashRate * state.coinMult)} MH/s`;
  mIncome.textContent = `+${income.toLocaleString('ru-RU')} ₽/${en ? 's' : 'с'}`;
  mTemps.textContent = `${t.cpu}° / ${t.gpu}°`;
  mEarned.textContent = `${Math.round(state.earnedTotal).toLocaleString('ru-RU')} ₽`;
  btnToggleMining.textContent = state.miningOn ? (en ? 'Stop Mining' : 'Остановить майнинг') : (en ? 'Start Mining' : 'Запустить майнинг');
  btnToggleMining.className = state.miningOn ? 'os-btn mining-on' : 'os-btn primary';
}

function startMining() {
  if (!evalData.canBoot || !state.powerOn) return;
  state.miningOn = true;
  updateMiningPaneUI();
  updateBalanceUI();
  drawMonitorScreen();
  updateCoolerAndPsuDisplays();
  pushMiningLog(`Старт добычи ${state.coinName} на ${evalData.parts.gpu.name} (${Math.round(evalData.hashRate * state.coinMult)} MH/s)`, 'good');
  if (evalData.temps.thermalThrottle < 1) {
    pushMiningLog(`Внимание! Перегрев CPU (${evalData.temps.loadCpuTemp}°C) снижает доход — улучшите кулер!`, 'warn');
  }

  clearInterval(miningInterval);
  miningInterval = setInterval(() => {
    if (!state.miningOn || !state.powerOn || !evalData.canBoot) { stopMining(); return; }
    const earn = Math.round(evalData.miningPerSec * state.coinMult);
    addMoney(earn);
    updateMiningPaneUI();
    updateStatsUI();
    drawMonitorScreen();
    updateCoolerAndPsuDisplays();
    refreshPartCardAffordability(); // Unlock newly affordable cards in-place without destroying DOM!
    if (Math.random() < 0.35) {
      pushMiningLog(`Блок найден (${state.coinName}): +${earn.toLocaleString('ru-RU')} ₽`, 'good');
    }
  }, 1000);
}

function stopMining() {
  state.miningOn = false;
  clearInterval(miningInterval);
  miningInterval = 0;
  updateMiningPaneUI();
  updateBalanceUI();
  updateStatsUI();
  drawMonitorScreen();
  updateCoolerAndPsuDisplays();
}

btnToggleMining.addEventListener('click', () => (state.miningOn ? stopMining() : startMining()));

document.querySelectorAll('.coin-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.coinMult = parseFloat(btn.dataset.mult);
    state.coinName = btn.textContent.split('·')[0].trim();
    document.querySelectorAll('.coin-btn').forEach((b) => b.classList.toggle('active', b === btn));
    updateMiningPaneUI();
    updateBalanceUI();
    if (state.miningOn) pushMiningLog(`Переключено на ${state.coinName}`, 'good');
  });
});

// ================= Games, Aim Mini-Game & Stream Earning =================
document.querySelectorAll('.res-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.resolution = btn.dataset.res;
    document.querySelectorAll('.res-btn').forEach((b) => b.classList.toggle('active', b === btn));
    renderOsGames();
  });
});

function renderOsGames() {
  const en = currentLang === 'en';
  aimRewardInfo.textContent = en
    ? `+${evalData.gameClickReward.toLocaleString('ru-RU')} ₽ per target (scales with CS2: ${evalData.games[1].fps} FPS)`
    : `+${evalData.gameClickReward.toLocaleString('ru-RU')} ₽ за мишень (зависит от CS2: ${evalData.games[1].fps} FPS)`;
  if (!streamBusy && streamBtn) {
    streamBtn.textContent = `${en ? 'Stream' : 'Стрим'} (+${evalData.streamReward.toLocaleString('ru-RU')} ₽)`;
  }

  const mult = state.resolution === '1080p' ? 1.32 : state.resolution === '4k' ? 0.68 : 1.0;
  gamesListEl.innerHTML = '';
  evalData.games.forEach((g) => {
    const fps = Math.round(g.fps * mult);
    const pct = Math.min(100, Math.round((fps / 240) * 100));
    const row = document.createElement('div');
    row.className = 'game-row';
    row.innerHTML = `
      <div class="game-row-top">
        <span>${g.name} <small style="color:var(--muted);font-weight:400">(${state.resolution.toUpperCase()})</small></span>
        <span class="game-fps">${fps} FPS</span>
      </div>
      <div class="game-bar"><span style="width:${pct}%"></span></div>
    `;
    gamesListEl.appendChild(row);
  });
}

function stopAimGame() {
  clearInterval(aimInterval);
  aimInterval = 0;
  aimArena.innerHTML = '';
  aimArena.appendChild(aimPlaceholder);
  aimPlaceholder.classList.remove('hidden');
}

document.getElementById('btn-start-aim').addEventListener('click', () => {
  stopAimGame();
  let timeLeft = 15;
  let hits = 0;
  let earned = 0;
  aimPlaceholder.classList.add('hidden');
  aimArena.innerHTML = '';

  const hud = document.createElement('div');
  hud.className = 'aim-hud';
  aimArena.appendChild(hud);

  const spawnTarget = () => {
    const old = aimArena.querySelector('.aim-target');
    if (old) old.remove();
    const tgt = document.createElement('button');
    tgt.className = 'aim-target';
    tgt.style.left = `${14 + Math.random() * 72}%`;
    tgt.style.top = `${26 + Math.random() * 58}%`;
    tgt.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      hits++;
      const gain = evalData.gameClickReward;
      earned += gain;
      addMoney(gain);
      hud.innerHTML = `<span>Время: ${timeLeft}с</span><span>Попаданий: ${hits} (+${earned.toLocaleString('ru-RU')} ₽)</span>`;
      spawnTarget();
    });
    aimArena.appendChild(tgt);
  };

  hud.innerHTML = `<span>Время: ${timeLeft}с</span><span>Попаданий: 0 (+0 ₽)</span>`;
  spawnTarget();

  aimInterval = setInterval(() => {
    timeLeft--;
    hud.innerHTML = `<span>Время: ${timeLeft}с</span><span>Попаданий: ${hits} (+${earned.toLocaleString('ru-RU')} ₽)</span>`;
    if (timeLeft <= 0) {
      stopAimGame();
      aimPlaceholder.textContent = `Раунд завершён! Попаданий: ${hits} · Заработано: +${earned.toLocaleString('ru-RU')} ₽`;
      showToast(`Кибер-Аим: +${earned.toLocaleString('ru-RU')} ₽!`);
      renderPartsList();
    }
  }, 1000);
});

const streamBtn = document.getElementById('btn-start-stream');
let streamBusy = false;

function stopStream() {
  if (streamInterval) {
    clearInterval(streamInterval);
    streamInterval = 0;
  }
  streamBusy = false;
  if (streamBtn) {
    const en = currentLang === 'en';
    streamBtn.textContent = `${en ? 'Stream' : 'Стрим'} (+${evalData.streamReward.toLocaleString('ru-RU')} ₽)`;
  }
}

streamBtn.addEventListener('click', () => {
  if (streamBusy) return;
  streamBusy = true;
  let sec = 3;
  const en = currentLang === 'en';
  streamBtn.textContent = en ? `Streaming... (${sec}s)` : `Идёт стрим... (${sec}с)`;
  streamInterval = setInterval(() => {
    sec--;
    if (sec > 0) {
      streamBtn.textContent = currentLang === 'en' ? `Streaming... (${sec}s)` : `Идёт стрим... (${sec}с)`;
    } else {
      const gain = evalData.streamReward;
      stopStream();
      addMoney(gain);
      showToast(currentLang === 'en' ? `Stream finished! Donations: +${gain.toLocaleString('ru-RU')} ₽` : `Стрим завершён! Донаты: +${gain.toLocaleString('ru-RU')} ₽`);
      refreshPartCardAffordability();
    }
  }, 1000);
});

// ================= System, Inventory, Sell Parts (70%) & Reset =================
const sellListEl = document.getElementById('sell-list');
const rankListEl = document.getElementById('rank-list');
const rankNickInput = document.getElementById('rank-nick');
const backendStatusText = document.getElementById('backend-status-text');
const ocSlider = document.getElementById('oc-slider');
const ocValEl = document.getElementById('oc-val');

if (ocSlider) {
  ocSlider.value = String(state.ocLevel);
  ocValEl.textContent = `+${state.ocLevel}%`;
  ocSlider.addEventListener('input', () => {
    state.ocLevel = parseInt(ocSlider.value, 10) || 0;
    ocValEl.textContent = `+${state.ocLevel}%`;
    persist();
    updateStatsUI();
    updateMiningPaneUI();
    renderOsGames();
    drawMonitorScreen();
    updateCoolerAndPsuDisplays();
  });
}

function renderOsSystem() {
  sysGridEl.innerHTML = '';
  CATEGORIES.forEach((cat) => {
    const p = evalData.parts[cat.id];
    const ownedCount = PARTS[cat.id].filter((x) => isOwned(cat.id, x.id)).length;
    const div = document.createElement('div');
    div.className = 'sys-card';
    const catTitle = currentLang === 'en' ? (CAT_LABEL_EN[cat.id] || cat.label) : cat.label;
    const ownedWord = currentLang === 'en' ? 'Owned' : 'Куплено';
    div.innerHTML = `<span>${catTitle} (${ownedWord}: ${ownedCount}/${PARTS[cat.id].length})</span><b>${trPartText(p.name)}</b><small>${p.price.toLocaleString('ru-RU')} ₽</small>`;
    sysGridEl.appendChild(div);
  });

  // Spare owned parts available to sell for 70%
  if (!sellListEl) return;
  sellListEl.innerHTML = '';
  let spareCount = 0;
  CATEGORIES.forEach((cat) => {
    PARTS[cat.id].forEach((item) => {
      if (isOwned(cat.id, item.id) && state.build[cat.id] !== item.id && item.price > 0) {
        spareCount++;
        const refund = Math.round(item.price * 0.7);
        const row = document.createElement('div');
        row.className = 'sell-item';
        row.innerHTML = `<span>${item.name}</span><button class="sell-btn">+${refund.toLocaleString('ru-RU')} ₽</button>`;
        row.querySelector('.sell-btn').addEventListener('click', () => {
          delete state.owned[`${cat.id}:${item.id}`];
          addMoney(refund);
          refreshAll();
          showToast(`Продано: ${item.name} (+${refund.toLocaleString('ru-RU')} ₽)`);
        });
        sellListEl.appendChild(row);
      }
    });
  });
  if (spareCount === 0) {
    sellListEl.innerHTML = `<div style="font-size:11.5px;color:var(--muted)">${currentLang === 'en' ? 'No spare parts — all owned hardware is currently installed in your PC' : 'Нет запасных деталей — все купленные детали сейчас установлены в ПК'}</div>`;
  }
}

// ================= Global Leaderboard (SQLite Backend + Local Fallback) =================
const DEFAULT_RANKS = [
  { nickname: 'Kuroda Lab', cpu: 'AMD Ryzen 9 9950X3D', gpu: 'NVIDIA RTX 5090 32GB GDDR7', score: 39240, tier: 'MONOLITH S++', price: 965000 },
  { nickname: 'NordicRig', cpu: 'AMD Ryzen 7 9800X3D', gpu: 'NVIDIA RTX 4090 24GB', score: 31850, tier: 'APEX S+', price: 548000 },
  { nickname: 'ApexPro', cpu: 'Intel Core Ultra 9 285K', gpu: 'NVIDIA RTX 5080 16GB GDDR7', score: 29620, tier: 'APEX S+', price: 492000 },
  { nickname: 'VortexFPS', cpu: 'AMD Ryzen 7 7800X3D', gpu: 'ASUS ROG Strix RTX 4080 Super', score: 26880, tier: 'TITANIUM S', price: 389000 },
];

function getLocalRanks() {
  try {
    const raw = localStorage.getItem(LOCAL_RANK_KEY);
    return raw ? JSON.parse(raw) : [...DEFAULT_RANKS];
  } catch { return [...DEFAULT_RANKS]; }
}

async function loadLeaderboard() {
  let items = getLocalRanks();
  if (backendOnline) {
    try {
      const res = await fetch('/api/leaderboard');
      if (res.ok) {
        const j = await res.json();
        if (j.ok && Array.isArray(j.items)) items = j.items;
      }
    } catch { /* fallback to local */ }
  }
  items.sort((a, b) => b.score - a.score);
  if (!rankListEl) return;
  rankListEl.innerHTML = '';
  items.slice(0, 15).forEach((it, idx) => {
    const row = document.createElement('div');
    row.className = `rank-row${idx === 0 ? ' top1' : ''}`;
    row.innerHTML = `
      <div class="rank-left">
        <span class="rank-pos">#${idx + 1}</span>
        <div class="rank-info">
          <b>${escapeHtml(it.nickname)}</b>
          <small>${escapeHtml(it.cpu)} · ${escapeHtml(it.gpu)}</small>
        </div>
      </div>
      <div class="rank-right">
        <b>${Number(it.score).toLocaleString('ru-RU')} pts</b>
        <small>${escapeHtml(it.tier)} · ${Number(it.price).toLocaleString('ru-RU')} ₽</small>
      </div>
    `;
    rankListEl.appendChild(row);
  });
}

if (rankNickInput) rankNickInput.value = state.nickname;
const publishRankBtn = document.getElementById('btn-publish-rank');
if (publishRankBtn) {
  publishRankBtn.addEventListener('click', async () => {
    if (!evalData.canBoot || evalData.benchScore <= 0) {
      showToast('Сначала соберите совместимый ПК!', true);
      return;
    }
    const nick = (rankNickInput.value || 'Инженер').trim().slice(0, 24) || 'Инженер';
    state.nickname = nick;
    persist();
    const entry = {
      nickname: nick,
      cpu: evalData.parts.cpu.name,
      gpu: evalData.parts.gpu.name,
      score: evalData.benchScore,
      tier: evalData.tier,
      price: evalData.totalPrice,
    };
    if (backendOnline) {
      try {
        await fetch('/api/leaderboard', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(entry),
        });
      } catch { /* ignore */ }
    } else {
      const local = getLocalRanks();
      local.push(entry);
      local.sort((a, b) => b.score - a.score);
      safeStorage.set(LOCAL_RANK_KEY, JSON.stringify(local.slice(0, 20)));
    }
    await loadLeaderboard();
    showToast(`Сборка опубликована в рейтинг (${evalData.benchScore.toLocaleString('ru-RU')} pts)!`);
  });
}

async function initBackend() {
  const en = currentLang === 'en';
  if (location.hostname.endsWith('github.io')) {
    if (backendStatusText) backendStatusText.textContent = en ? 'GitHub Pages Mode · Local Save Active' : 'Режим GitHub Pages · Локальное сохранение активно';
    loadLeaderboard();
    return;
  }
  try {
    const res = await fetch('/api/health');
    if (res.ok) {
      const j = await res.json();
      if (j.ok) {
        backendOnline = true;
        if (backendStatusText) backendStatusText.textContent = en ? '● Backend Connected: MONOLITH SQLite3 REST API' : '● Бэкенд подключён: MONOLITH SQLite3 REST API';
        // Sync saved profile from SQLite if exists
        const pr = await fetch(`/api/profile?id=${encodeURIComponent(USER_ID)}`);
        if (pr.ok) {
          const pj = await pr.json();
          if (pj.found) {
            state.balance = pj.balance;
            state.earnedTotal = pj.earnedTotal;
            state.owned = { ...createDefaultState().owned, ...pj.owned };
            state.build = { ...state.build, ...pj.build };
            state.rgbKey = RGB_THEMES[pj.rgbKey] ? pj.rgbKey : 'gold';
            state.ocLevel = pj.ocLevel || 0;
            state.nickname = pj.nickname || 'Инженер';
            if (ocSlider) { ocSlider.value = String(state.ocLevel); ocValEl.textContent = `+${state.ocLevel}%`; }
            if (rankNickInput) rankNickInput.value = state.nickname;
            refreshAll();
          } else {
            persist();
          }
        }
        loadLeaderboard();
        return;
      }
    }
  } catch { /* static server without backend */ }
  if (backendStatusText) backendStatusText.textContent = en ? 'Local Mode · Run python server.py for SQLite backend' : 'Локальный режим · Запустите python server.py для SQLite бэкенда';
  loadLeaderboard();
}

document.getElementById('btn-copy-build').addEventListener('click', () => {
  const text = CATEGORIES.map((c) => `${c.label}: ${evalData.parts[c.id].name} (${evalData.parts[c.id].price.toLocaleString('ru-RU')} ₽)`).join('\n')
    + `\n\nИтого: ${evalData.totalPrice.toLocaleString('ru-RU')} ₽ | Майнинг: ${evalData.hashRate} MH/s | Ранг: ${evalData.tier}`;
  navigator.clipboard?.writeText(text).then(() => showToast('Список сборки скопирован!')).catch(() => showToast('Сборка готова'));
});

function performFullReset() {
  clearTimeout(saveSyncTimer);
  stopMining();
  stopBenchmark();
  stopAimGame();
  stopStream();
  safeStorage.remove(SAVE_KEY);
  const def = createDefaultState();
  Object.assign(state, def);
  if (ocSlider) { ocSlider.value = '0'; ocValEl.textContent = '+0%'; }
  refreshAll();
  if (backendOnline) {
    fetch('/api/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: USER_ID }),
    }).catch(() => {}).finally(() => persist());
  } else {
    persist();
  }
  showToast(currentLang === 'en' ? 'Progress reset! Starter PC and 25,000 ₽' : 'Всё сброшено! Стартовый ПК и 25 000 ₽');
}

const resetModal = document.getElementById('reset-modal');
document.getElementById('btn-reset-top').addEventListener('click', () => resetModal.classList.remove('hidden'));
document.getElementById('reset-cancel').addEventListener('click', () => resetModal.classList.add('hidden'));
document.getElementById('reset-confirm').addEventListener('click', () => {
  resetModal.classList.add('hidden');
  performFullReset();
});
document.getElementById('btn-reset-save').addEventListener('click', () => {
  closeVirtualDesktop();
  resetModal.classList.remove('hidden');
});

function renderOsRgb() {
  osRgbGrid.innerHTML = '';
  Object.entries(RGB_THEMES).forEach(([key, t]) => {
    const btn = document.createElement('button');
    btn.className = `os-rgb-card${state.rgbKey === key ? ' active' : ''}`;
    btn.innerHTML = `<span class="os-rgb-swatch" style="--c:${t.css}"></span><span>${currentLang === 'en' ? (RGB_NAME_EN[key] || t.name) : t.name}</span>`;
    btn.addEventListener('click', () => {
      state.rgbKey = key;
      persist();
      renderRgbDots();
      renderOsRgb();
      syncRgbMaterials();
    });
    osRgbGrid.appendChild(btn);
  });
}

// ================= Benchmark App =================
let chartCpuPts = [], chartGpuPts = [];

function resetBenchUI() {
  stopBenchmark();
  const t = getLiveTemps();
  const en = currentLang === 'en';
  bCpuT.textContent = `${t.cpu}°C`;
  bGpuT.textContent = `${t.gpu}°C`;
  bWatts.textContent = `${Math.round(evalData.totalWatts * 0.3)} ${en ? 'W' : 'Вт'}`;
  bScore.textContent = '—';
  benchFill.style.width = '0%';
  benchStatus.textContent = en ? 'Click "Run Benchmark" to test cooling and build score' : 'Нажмите «Запустить тест», чтобы проверить охлаждение и балл сборки';
  chartCpuPts = []; chartGpuPts = [];
  drawBenchChart();
}

function stopBenchmark() {
  if (benchTimer) { clearInterval(benchTimer); benchTimer = 0; }
  state.stressLoad = 0;
  updateCoolerAndPsuDisplays();
  drawMonitorScreen();
}

function drawBenchChart() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const cw = benchCanvas.clientWidth || 640;
  const ch = benchCanvas.clientHeight || 160;
  const tw = Math.round(cw * dpr);
  const th = Math.round(ch * dpr);
  if (benchCanvas.width !== tw || benchCanvas.height !== th) {
    benchCanvas.width = tw;
    benchCanvas.height = th;
  }
  benchCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const w = cw, h = ch;
  benchCtx.fillStyle = '#090d18';
  benchCtx.fillRect(0, 0, w, h);
  benchCtx.strokeStyle = 'rgba(255,255,255,0.06)';
  for (let i = 1; i < 4; i++) {
    const y = (h / 4) * i;
    benchCtx.beginPath(); benchCtx.moveTo(0, y); benchCtx.lineTo(w, y); benchCtx.stroke();
  }
  const plot = (pts, color) => {
    if (pts.length < 2) return;
    benchCtx.strokeStyle = color; benchCtx.lineWidth = 2.5; benchCtx.beginPath();
    pts.forEach((v, idx) => {
      const x = (idx / 59) * (w - 20) + 10;
      const y = h - 14 - ((v - 25) / 80) * (h - 28);
      if (idx === 0) benchCtx.moveTo(x, y); else benchCtx.lineTo(x, y);
    });
    benchCtx.stroke();
  };
  plot(chartCpuPts, '#38bdf8');
  plot(chartGpuPts, '#a855f7');
  benchCtx.font = '600 11px Manrope, sans-serif';
  benchCtx.fillStyle = '#38bdf8'; benchCtx.fillText('● CPU °C', 14, 18);
  benchCtx.fillStyle = '#a855f7'; benchCtx.fillText('● GPU °C', 86, 18);
}

document.getElementById('btn-run-bench').addEventListener('click', () => {
  stopBenchmark();
  chartCpuPts = []; chartGpuPts = [];
  let step = 0;
  benchStatus.textContent = 'Идёт стресс-тест CPU + GPU... Вентиляторы на 100%!';
  bScore.textContent = '...';

  benchTimer = setInterval(() => {
    step++;
    const prog = step / 60;
    state.stressLoad = Math.sin(Math.min(1, prog * 1.15) * (Math.PI / 2));
    const jitter = (Math.random() - 0.5) * 2;
    const cpuT = Math.round(evalData.temps.idleCpuTemp + (evalData.temps.loadCpuTemp - evalData.temps.idleCpuTemp) * state.stressLoad + jitter);
    const gpuT = Math.round(evalData.temps.idleGpuTemp + (evalData.temps.loadGpuTemp - evalData.temps.idleGpuTemp) * state.stressLoad + jitter);
    const watts = Math.round(evalData.totalWatts * (0.3 + 0.7 * state.stressLoad));

    bCpuT.textContent = `${cpuT}°C`; bGpuT.textContent = `${gpuT}°C`; bWatts.textContent = `${watts} Вт`;
    teleCpu.textContent = `${cpuT}°C`; teleGpu.textContent = `${gpuT}°C`;
    benchFill.style.width = `${Math.round(prog * 100)}%`;

    chartCpuPts.push(cpuT); chartGpuPts.push(gpuT);
    drawBenchChart(); updateCoolerAndPsuDisplays(); drawMonitorScreen();

    if (step >= 60) {
      stopBenchmark();
      bScore.textContent = `${evalData.benchScore.toLocaleString('ru-RU')}`;
      const warn = evalData.temps.loadCpuTemp >= 88 ? ' (Есть троттлинг — купите кулер мощнее!)' : ' (Отличное охлаждение!)';
      benchStatus.textContent = `Готово! Ранг: ${evalData.tier} · Макс CPU ${evalData.temps.loadCpuTemp}°C / GPU ${evalData.temps.loadGpuTemp}°C${warn}`;
    }
  }, 100);
});

// ================= Viewport & Loop (Zero FPS Cap!) =================
function updateLens() {
  const w = innerWidth, h = innerHeight;
  camera.aspect = w / h;
  camera.fov = camera.aspect < 1 ? 56 : 38;
  if (w > 820) {
    camera.setViewOffset(w, h, 150, 0, w, h);
  } else {
    const yOff = builderPanel.classList.contains('open') ? Math.round(h * 0.24) : -Math.round(h * 0.03);
    camera.setViewOffset(w, h, 0, yOff, w, h);
  }
  camera.updateProjectionMatrix();
}
updateLens();

let resizeRaf = 0;
addEventListener('resize', () => {
  if (resizeRaf) return;
  resizeRaf = requestAnimationFrame(() => {
    resizeRaf = 0;
    updateLens();
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, IS_MOBILE ? 1.5 : 1.35));
    renderer.setSize(innerWidth, innerHeight);
    if (!osOverlay.classList.contains('hidden') && state.activeApp === 'bench') drawBenchChart();
    wake();
  });
}, { passive: true });

const clock = new THREE.Clock();
const _prevPos = new THREE.Vector3();
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
let dirty = true, rafId = 0, inAnimate = false;

function wake() {
  dirty = true;
  if (!rafId && !document.hidden) {
    clock.getDelta();
    rafId = requestAnimationFrame(animate);
  }
}

controls.addEventListener('start', () => { camAnim = null; wake(); });
controls.addEventListener('change', () => { if (!inAnimate) wake(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });

function animate() {
  rafId = 0;
  if (document.hidden) return;
  inAnimate = true;

  const rawDt = Math.min(clock.getDelta(), 0.05);
  const k = 1 - Math.exp(-7 * rawDt);
  let moving = false;

  if (glassPivot) {
    const target = state.glassOpen ? 1.15 : 0;
    const cur = glassPivot.rotation.y;
    if (Math.abs(target - cur) > 0.002) { glassPivot.rotation.y = THREE.MathUtils.lerp(cur, target, k); moving = true; }
    else if (cur !== target) { glassPivot.rotation.y = target; moving = true; }
  }

  if (state.powerOn && fanBlades.length) {
    const spinSpeed = 7.5 + getEffectiveLoad() * 16;
    const dA = rawDt * spinSpeed;
    for (let i = 0; i < fanBlades.length; i++) fanBlades[i].rotation.z -= dA;
    moving = true;
  }

  if (camAnim) {
    if (camAnim.start === undefined) camAnim.start = performance.now();
    camAnim.t = Math.min((performance.now() - camAnim.start) / (camAnim.dur * 1000), 1);
    const t = ease(camAnim.t);
    camera.position.lerpVectors(camAnim.startPos, camAnim.endPos, t);
    controls.target.lerpVectors(camAnim.startTarget, camAnim.endTarget, t);
    if (camAnim.t >= 1) camAnim = null;
    moving = true;
  }

  _prevPos.copy(camera.position);
  if (controls.update() && _prevPos.distanceToSquared(camera.position) > 1e-6) moving = true;

  if (dirty || moving) {
    renderer.render(scene, camera);
    dirty = false;
  }

  inAnimate = false;
  if (moving) rafId = requestAnimationFrame(animate);
}

// ================= Interface Language Switcher (RU / EN) =================
const PC_I18N = {
  ru: {
    title: 'MONOLITH SYSTEMS — 3D Инженерная Лаборатория ПК',
    langBtn: 'EN',
    reset: 'Сброс',
    powerOn: 'Питание',
    powerOff: 'Выкл',
    glass: 'Стекло',
    desktop: 'Рабочий стол',
    statLabels: ['Баланс', 'Мощность', 'Цена ПК'],
    railLabel: 'Камера',
    views: { desk: 'Стол', pc: 'Корпус', inside: 'Внутри', gpu: 'Видеокарта', top: 'Сверху', monitor: 'Монитор' },
    teleLabels: ['CPU', 'GPU', 'Ранг', 'Майнинг'],
    shopTitle: 'Магазин ПК',
    searchPh: 'Поиск: RTX 5090, Ryzen...',
    ownedBtn: 'Мои',
    fixBtn: 'Подобрать',
    cta: 'Заработать: Майнинг и Игры',
    osExit: 'К 3D столу',
    apps: { mining: 'Майнинг', games: 'Игры', bench: 'Бенчмарк', rank: 'Рейтинг', system: 'Система', rgb: 'RGB' },
    miningStart: 'Запустить майнинг',
    miningStop: 'Остановить майнинг',
    resetTitle: 'Полный сброс прогресса',
    resetDesc: 'Все деньги, заработок и купленные комплектующие будут удалены. Вы начнёте заново со стартовым ПК и 25 000 ₽.',
    resetCancel: 'Отмена',
    resetConfirm: 'Да, сбросить всё',
  },
  en: {
    title: 'MONOLITH SYSTEMS — 3D PC Engineering Lab',
    langBtn: 'RU',
    reset: 'Reset',
    powerOn: 'Power',
    powerOff: 'Off',
    glass: 'Glass',
    desktop: 'Desktop',
    statLabels: ['Balance', 'Power', 'PC Price'],
    railLabel: 'Camera',
    views: { desk: 'Desk', pc: 'Case', inside: 'Inside', gpu: 'GPU', top: 'Top', monitor: 'Monitor' },
    teleLabels: ['CPU', 'GPU', 'Tier', 'Mining'],
    shopTitle: 'PC Shop',
    searchPh: 'Search: RTX 5090, Ryzen...',
    ownedBtn: 'Owned',
    fixBtn: 'Auto-Fix',
    cta: 'Earn: Mining & Games',
    osExit: '3D Desk',
    apps: { mining: 'Mining', games: 'Games', bench: 'Benchmark', rank: 'Ranks', system: 'System', rgb: 'RGB' },
    miningStart: 'Start Mining',
    miningStop: 'Stop Mining',
    resetTitle: 'Full Progress Reset',
    resetDesc: 'All money, earnings, and purchased hardware will be deleted. You will restart with the starter PC and 25,000 ₽.',
    resetCancel: 'Cancel',
    resetConfirm: 'Yes, Reset All',
  },
};

const btnLang = document.getElementById('btn-lang');
function applyPcLanguage(lang) {
  currentLang = lang === 'en' ? 'en' : 'ru';
  safeStorage.set('monolith_lang', currentLang);
  document.documentElement.lang = currentLang;
  const t = PC_I18N[currentLang];
  document.title = t.title;
  if (btnLang) btnLang.textContent = t.langBtn;
  const resetTop = document.getElementById('btn-reset-top');
  if (resetTop) resetTop.textContent = t.reset;
  btnPower.textContent = state.powerOn ? t.powerOn : t.powerOff;
  btnGlass.textContent = t.glass;
  const deskBtn = document.getElementById('btn-desktop');
  if (deskBtn) deskBtn.textContent = t.desktop;

  const chips = document.querySelectorAll('.top-stats .stat-chip .stat-label');
  if (chips[0]) chips[0].childNodes[0].textContent = `${t.statLabels[0]} `;
  if (chips[1]) chips[1].textContent = t.statLabels[1];
  if (chips[2]) chips[2].textContent = t.statLabels[2];

  const railLbl = document.querySelector('.rail-label');
  if (railLbl) railLbl.textContent = t.railLabel;
  document.querySelectorAll('.view-btn').forEach((b, i) => {
    const lbl = t.views[b.dataset.view];
    if (lbl) b.innerHTML = `<i>0${i + 1}</i>${lbl}`;
  });
  document.querySelectorAll('.telemetry .tele-item span').forEach((el, i) => {
    if (t.teleLabels[i]) el.textContent = t.teleLabels[i];
  });
  const shopT = document.querySelector('.builder-title');
  if (shopT) shopT.textContent = t.shopTitle;
  if (partSearch) partSearch.placeholder = t.searchPh;
  if (btnFilterOwned) btnFilterOwned.textContent = t.ownedBtn;
  if (compatFixBtn) compatFixBtn.textContent = t.fixBtn;
  const ctaBtn = document.getElementById('btn-test-cta');
  if (ctaBtn) ctaBtn.textContent = t.cta;

  const osExit = document.getElementById('os-exit-btn');
  if (osExit) osExit.textContent = t.osExit;
  document.querySelectorAll('.os-app-btn').forEach((b) => {
    const sp = b.querySelector('span:last-child');
    if (sp && t.apps[b.dataset.app]) sp.textContent = t.apps[b.dataset.app];
  });
  if (btnToggleMining) btnToggleMining.textContent = state.miningOn ? t.miningStop : t.miningStart;

  // Full MONOLITH OS panes translation
  const en = currentLang === 'en';
  const osBalPill = document.querySelector('.os-balance-pill');
  if (osBalPill) osBalPill.childNodes[0].textContent = en ? 'Balance: ' : 'Баланс: ';

  const setPaneHead = (pane, h2, p) => {
    const el = document.querySelector(`.os-pane[data-pane="${pane}"] .pane-head`);
    if (!el) return;
    const h = el.querySelector('h2'); if (h && h2) h.textContent = h2;
    const sub = el.querySelector('p'); if (sub && p) sub.textContent = p;
  };
  setPaneHead('mining', 'MONOLITH Compute Miner', en ? 'Earn money in real time — income scales with GPU, CPU & cooling' : 'Добывайте деньги в реальном времени — доход зависит от GPU, CPU и охлаждения');
  setPaneHead('games', en ? 'Games, Streams & Cyber-Aim' : 'Игры, Стримы и Кибер-Аим', en ? 'Higher PC FPS means bigger rewards for every click and stream!' : 'Чем выше FPS вашего ПК — тем больше денег приносит каждый клик и стрим!');
  setPaneHead('bench', en ? 'Stress Test & Benchmark' : 'Стресс-тест и Бенчмарк', en ? 'Verify CPU, GPU and cooling stability under 100% load' : 'Проверка стабильности CPU, GPU и охлаждения под 100% нагрузкой');
  setPaneHead('rank', en ? 'Global Build Leaderboard' : 'Глобальный рейтинг сборок', null);
  setPaneHead('system', en ? 'System Passport & Inventory' : 'Паспорт системы и инвентарь', en ? 'Every purchased part stays yours forever — swap freely anytime' : 'Все купленные детали остаются у вас навсегда — менять их можно бесплатно');
  setPaneHead('rgb', 'MONOLITH Light Sync', en ? 'Sync RGB lighting across case, fans, GPU, RAM and desk' : 'Синхронизация подсветки корпуса, кулеров, видеокарты, ОЗУ и рабочего стола');

  const coinBtns = document.querySelectorAll('#coin-row .coin-btn');
  const coinTxt = en
    ? ['Kaspa (KAS) · Stable', 'Ethereum AI · +15% hotter', 'GPU Render Farm · +30% load']
    : ['Kaspa (KAS) · Стабильный', 'Ethereum AI · +15% жарче', 'GPU Render Farm · +30% нагрузка'];
  coinBtns.forEach((b, i) => { if (coinTxt[i]) b.textContent = coinTxt[i]; });

  const mCards = document.querySelectorAll('.os-pane[data-pane="mining"] .metric-card span');
  const mLabels = en ? ['Hashrate', 'Income', 'CPU/GPU Temp', 'Total Mined'] : ['Хешрейт', 'Доход', 'Темп. CPU/GPU', 'Добыто всего'];
  mCards.forEach((el, i) => { if (mLabels[i]) el.textContent = mLabels[i]; });

  const bCards = document.querySelectorAll('.os-pane[data-pane="bench"] .metric-card span');
  const bLabels = en ? ['CPU Temp', 'GPU Temp', 'Power Draw', 'Score'] : ['CPU Темп.', 'GPU Темп.', 'Потребление', 'Оценка'];
  bCards.forEach((el, i) => { if (bLabels[i]) el.textContent = bLabels[i]; });

  const ocSpan = document.querySelector('.oc-head span');
  if (ocSpan) ocSpan.textContent = en ? '🔥 CPU / GPU Overclocking' : '🔥 Разгон CPU / GPU (Overclocking)';
  const ocSmall = document.querySelector('.oc-box small');
  if (ocSmall) ocSmall.textContent = en ? 'Boosts FPS, hashrate & score, while increasing heat and wattage' : 'Повышает FPS, хешрейт и балл, но усиливает нагрев и потребление Вт';
  const benchBtn = document.getElementById('btn-run-bench');
  if (benchBtn) benchBtn.textContent = en ? 'Run Benchmark' : 'Запустить тест';
  const benchSt = document.getElementById('bench-status');
  if (benchSt && !benchTimer) benchSt.textContent = en ? 'Click "Run Benchmark" to test cooling and build score' : 'Нажмите «Запустить тест», чтобы проверить охлаждение и балл сборки';

  const aimB = document.querySelector('.aim-header b');
  if (aimB) aimB.textContent = en ? 'Cyber-Aim (Earn per hit)' : 'Кибер-Аим (Заработок за попадания)';
  const aimPlay = document.getElementById('btn-start-aim');
  if (aimPlay && !aimInterval) aimPlay.textContent = en ? 'Play (15s)' : 'Играть (15с)';
  const aimPh = document.getElementById('aim-placeholder');
  if (aimPh) aimPh.textContent = en ? 'Click "Play (15s)" and hit targets to quickly earn money for your next GPU!' : 'Нажмите «Играть (15с)» и кликайте по мишеням, чтобы быстро заработать на новую видеокарту!';

  const rankInput = document.getElementById('rank-nick');
  if (rankInput) rankInput.placeholder = en ? 'Your nickname (e.g. ProBuilder)' : 'Ваш никнейм (например: ProBuilder)';
  const rankBtn = document.getElementById('btn-publish-rank');
  if (rankBtn) rankBtn.textContent = en ? 'Publish Build' : 'Опубликовать сборку';

  const copyBtn = document.getElementById('btn-copy-build');
  if (copyBtn) copyBtn.textContent = en ? 'Copy Build' : 'Скопировать';
  const resetSave = document.getElementById('btn-reset-save');
  if (resetSave) resetSave.textContent = en ? 'Reset Progress' : 'Сброс прогресса';
  const sellLbl = document.querySelector('.sell-section .section-label');
  if (sellLbl) sellLbl.textContent = en ? 'Spare Owned Parts (sell for 70% refund)' : 'Купленные запасные детали (можно продать за 70%)';

  const osGlass = document.getElementById('os-toggle-glass');
  if (osGlass) osGlass.textContent = en ? 'Open / Close Glass Panel' : 'Открыть / закрыть стекло';
  const osReboot = document.getElementById('os-reboot-btn');
  if (osReboot) osReboot.textContent = en ? 'Reboot PC' : 'Перезагрузить ПК';

  const rmH3 = document.querySelector('#reset-modal h3');
  if (rmH3) rmH3.textContent = t.resetTitle;
  const rmP = document.querySelector('#reset-modal p');
  if (rmP) rmP.textContent = t.resetDesc;
  const rmC = document.getElementById('reset-cancel');
  if (rmC) rmC.textContent = t.resetCancel;
  const rmOk = document.getElementById('reset-confirm');
  if (rmOk) rmOk.textContent = t.resetConfirm;

  renderCatTabs();
  renderPartsList();
  renderRgbDots();
  updateStatsUI();
  updateMiningPaneUI();
  renderOsGames();
  renderOsSystem();
  renderOsRgb();
  drawMonitorScreen();
  if (miningLog && miningLog.children.length === 1) {
    miningLog.children[0].textContent = en
      ? 'Ready to mine. Runs in the background while you shop for parts!'
      : 'Готов к майнингу. Работает даже в фоне, когда вы покупаете детали!';
  }
  if (!benchTimer && bWatts) {
    bWatts.textContent = `${Math.round(evalData.totalWatts * 0.3)} ${en ? 'W' : 'Вт'}`;
  }
  if (backendStatusText) {
    if (backendOnline) backendStatusText.textContent = en ? '● Backend Connected: MONOLITH SQLite3 REST API' : '● Бэкенд подключён: MONOLITH SQLite3 REST API';
    else if (location.hostname.endsWith('github.io')) backendStatusText.textContent = en ? 'GitHub Pages Mode · Local Save Active' : 'Режим GitHub Pages · Локальное сохранение активно';
    else backendStatusText.textContent = en ? 'Local Mode · Run python server.py for SQLite backend' : 'Локальный режим · Запустите python server.py для SQLite бэкенда';
  }
}
if (btnLang) {
  btnLang.addEventListener('click', () => applyPcLanguage(currentLang === 'ru' ? 'en' : 'ru'));
}

// ================= Init =================
renderCatTabs();
refreshAll();
if (currentLang === 'en') applyPcLanguage('en');
goToView('desk', 0.01);
initBackend();
wake();
