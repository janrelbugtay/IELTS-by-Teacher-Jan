import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { buildRealisticCharacter3D } from './realisticCharacterBuilder';

export type MegaArenaPresetId = 'stadium' | 'trampoline' | 'obstacle' | 'skyfortress' | 'speedball';

export interface ArenaObstacleCollider {
  x: number;
  z: number;
  r: number;
  h: number;
  baseY: number;
}

export interface ArenaTrampoline {
  x: number;
  z: number;
  baseY: number;
  r: number;
  bounceVy: number;
  colorHex: number;
  mesh: THREE.Group;
  matMesh: THREE.Group;
  pulseRing: THREE.Mesh;
  lastTriggeredAt: number;
}

export interface ArenaBoostPad {
  x: number;
  z: number;
  baseY: number;
  r: number;
  rotY: number;
  mesh: THREE.Group;
  lastTriggeredAt: number;
}

export interface ArenaSpinningHazard {
  x: number;
  z: number;
  baseY: number;
  armLen: number;
  speed: number;
  angle: number;
  pivot: THREE.Group;
}

export interface ArenaPowerupItem {
  id: string;
  type: 'health' | 'shield';
  x: number;
  z: number;
  active: boolean;
  respawnAt: number;
  mesh: THREE.Group;
}

export interface ArenaBuiltPresetData {
  obstacles: ArenaObstacleCollider[];
  trampolines: ArenaTrampoline[];
  boostPads: ArenaBoostPad[];
  spinningHazards: ArenaSpinningHazard[];
  animatedFlags: Array<{ mesh: THREE.Object3D; phase: number }>;
}

export const MEGA_ARENA_PRESETS: Array<{
  id: MegaArenaPresetId;
  label: string;
  tagline: string;
  accent: string;
}> = [
  { id: 'stadium', label: 'Mega Stadium', tagline: 'Multi-Deck & Trampolines', accent: '#ec4899' },
  { id: 'trampoline', label: 'Trampoline Park', tagline: '14 Super Bounce Pads', accent: '#06b6d4' },
  { id: 'obstacle', label: 'Wipeout Course', tagline: 'Spinning Sweeper Arms', accent: '#f97316' },
  { id: 'skyfortress', label: 'Sky Fortress', tagline: 'Twin Skybridges & Towers', accent: '#8b5cf6' },
  { id: 'speedball', label: 'Pro Speedball', tagline: 'Tournament X-50 Bunkers', accent: '#10b981' }
];

export const ARENA_HALF_W = 58;
export const ARENA_HALF_D = 48;

export interface HamsterSkinSpec {
  id: string;
  name: string;
  furHex: string;
  bellyHex: string;
  outfitColor: number;
  outfitAccent: number;
  paintColor: number;
  paintHex: string;
  goggleColor: number;
  noseColor: number;
}

export const HAMSTER_SKINS: HamsterSkinSpec[] = [
  {
    id: 'sunny',
    name: 'Sunny',
    furHex: '#f59e0b',
    bellyHex: '#fef3c7',
    outfitColor: 0x10b981,
    outfitAccent: 0xfacc15,
    paintColor: 0x10b981,
    paintHex: '#10b981',
    goggleColor: 0xfacc15,
    noseColor: 0xf472b6
  },
  {
    id: 'pip',
    name: 'Cinnamon Pip',
    furHex: '#ea580c',
    bellyHex: '#ffedd5',
    outfitColor: 0x2563eb,
    outfitAccent: 0x38bdf8,
    paintColor: 0x2563eb,
    paintHex: '#2563eb',
    goggleColor: 0x38bdf8,
    noseColor: 0xfb7185
  },
  {
    id: 'pearl',
    name: 'Snowy Pearl',
    furHex: '#e2e8f0',
    bellyHex: '#ffffff',
    outfitColor: 0xec4899,
    outfitAccent: 0xfde047,
    paintColor: 0xec4899,
    paintHex: '#ec4899',
    goggleColor: 0xec4899,
    noseColor: 0xf9a8d4
  },
  {
    id: 'mocha',
    name: 'Mocha Cheer',
    furHex: '#92400e',
    bellyHex: '#fde68a',
    outfitColor: 0xe11d48,
    outfitAccent: 0xfacc15,
    paintColor: 0xf43f5e,
    paintHex: '#f43f5e',
    goggleColor: 0xf43f5e,
    noseColor: 0xfda4af
  },
  {
    id: 'caramel',
    name: 'Caramel Sprout',
    furHex: '#d97706',
    bellyHex: '#fef9c3',
    outfitColor: 0x9333ea,
    outfitAccent: 0x38bdf8,
    paintColor: 0xa855f7,
    paintHex: '#a855f7',
    goggleColor: 0xa855f7,
    noseColor: 0xf472b6
  },
  {
    id: 'pudding',
    name: 'Pudding Hop',
    furHex: '#fbbf24',
    bellyHex: '#fffbeb',
    outfitColor: 0x06b6d4,
    outfitAccent: 0xfacc15,
    paintColor: 0x06b6d4,
    paintHex: '#06b6d4',
    goggleColor: 0x06b6d4,
    noseColor: 0xfb7185
  }
];

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

// Shared cached procedural bump texture for ribbed inflatable bunkers (authentic hamsterenglish.online look)
let cachedRibBumpTex: THREE.CanvasTexture | null = null;
function getInflatableBumpTexture(): THREE.CanvasTexture {
  if (cachedRibBumpTex) return cachedRibBumpTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  for (let y = 0; y < 256; y++) {
    const wave = Math.sin((y / 32) * Math.PI);
    const v = Math.floor(128 + wave * 110);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, 256, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  cachedRibBumpTex = tex;
  return tex;
}

const bunkerTexCache = new Map<string, THREE.CanvasTexture>();
export function createInflatableBunkerTexture(
  primaryHex: string,
  chevronHex: string,
  stripeHex: string,
  label = 'PRO X'
): THREE.CanvasTexture {
  const key = `${primaryHex}|${chevronHex}|${stripeHex}|${label}`;
  const hit = bunkerTexCache.get(key);
  if (hit) return hit;

  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = primaryHex;
  ctx.fillRect(0, 0, 512, 512);

  // Iconic chevron stripes
  ctx.fillStyle = chevronHex;
  ctx.beginPath();
  ctx.moveTo(0, 110);
  ctx.lineTo(256, 250);
  ctx.lineTo(512, 110);
  ctx.lineTo(512, 220);
  ctx.lineTo(256, 360);
  ctx.lineTo(0, 220);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = stripeHex;
  ctx.fillRect(0, 390, 512, 46);
  ctx.fillRect(232, 0, 48, 512);

  // Ribbed glossy shading
  for (let sy = 0; sy < 512; sy += 64) {
    const grad = ctx.createLinearGradient(0, sy, 0, sy + 64);
    grad.addColorStop(0, 'rgba(0,0,0,0.22)');
    grad.addColorStop(0.2, 'rgba(255,255,255,0.22)');
    grad.addColorStop(0.8, 'rgba(255,255,255,0.06)');
    grad.addColorStop(1, 'rgba(0,0,0,0.25)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, sy, 512, 64);
  }

  // Center badge
  ctx.fillStyle = '#0f172a';
  drawRoundedRect(ctx, 136, 196, 240, 96, 18);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();

  ctx.font = '900 36px "Poppins", "Inter", system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 256, 244);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  bunkerTexCache.set(key, tex);
  return tex;
}

export function createArenaTurfTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d')!;

  // Bright sunny stadium turf stripes matching both exterior and interior views
  const stripeCount = 16;
  const stripeH = 1024 / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#54c747' : '#47b83c';
    ctx.fillRect(0, i * stripeH, 1024, stripeH);
  }

  // Subtle turf grain
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let i = 0; i < 900; i++) {
    ctx.fillRect(Math.random() * 1024, Math.random() * 1024, 3, 7);
  }

  // Subtle golden diamond lane guide
  ctx.save();
  ctx.strokeStyle = 'rgba(254, 249, 195, 0.30)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(512, 180);
  ctx.lineTo(180, 512);
  ctx.lineTo(512, 844);
  ctx.lineTo(844, 512);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  // Crisp white court markings
  ctx.strokeStyle = 'rgba(255,255,255,0.92)';
  ctx.lineWidth = 10;
  ctx.strokeRect(46, 46, 932, 932);
  ctx.beginPath();
  ctx.moveTo(512, 46);
  ctx.lineTo(512, 978);
  ctx.stroke();

  // Center arena dark pad + yellow & cyan rings
  ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
  ctx.beginPath();
  ctx.arc(512, 512, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.95)';
  ctx.lineWidth = 9;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.88)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(512, 512, 78, 0, Math.PI * 2);
  ctx.stroke();

  ctx.setLineDash([22, 18]);
  ctx.strokeStyle = 'rgba(255,255,255,0.56)';
  ctx.lineWidth = 6;
  ctx.strokeRect(180, 140, 664, 744);
  ctx.setLineDash([]);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createStadiumBannerSign(
  title: string,
  subtitle: string,
  bgHex: string,
  borderHex: string,
  textHex = '#ffffff',
  w = 14,
  h = 3.2
): THREE.Group {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 1024, 256);
  grad.addColorStop(0, bgHex);
  grad.addColorStop(1, '#0f172a');
  ctx.fillStyle = grad;
  drawRoundedRect(ctx, 8, 8, 1008, 240, 32);
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = borderHex;
  ctx.stroke();

  ctx.font = '900 66px "Poppins", "Inter", system-ui, sans-serif';
  ctx.fillStyle = textHex;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 512, subtitle ? 100 : 128);

  if (subtitle) {
    ctx.font = '800 32px "Poppins", "Inter", system-ui, sans-serif';
    ctx.fillStyle = '#fef08a';
    ctx.fillText(subtitle, 512, 184);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;

  const group = new THREE.Group();
  const backing = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.4, h + 0.4, 0.45),
    new THREE.MeshStandardMaterial({ color: borderHex, roughness: 0.25, metalness: 0.2 })
  );
  group.add(backing);

  const front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
  front.position.z = 0.25;
  group.add(front);

  const back = front.clone();
  back.rotation.y = Math.PI;
  back.position.z = -0.25;
  group.add(back);

  return group;
}

export function createLiveScoreboardTexture(): {
  texture: THREE.CanvasTexture;
  update: (blueScore: number, redScore: number, secondsLeft: number, aliveCount: number, statusText: string) => void;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  let lastKey = '';

  const update = (
    blueScore: number,
    redScore: number,
    secondsLeft: number,
    aliveCount: number,
    statusText: string
  ) => {
    const mins = String(Math.floor(Math.max(0, secondsLeft) / 60)).padStart(2, '0');
    const secs = String(Math.floor(Math.max(0, secondsLeft) % 60)).padStart(2, '0');
    const key = `${blueScore}|${redScore}|${mins}:${secs}|${aliveCount}|${statusText}`;
    if (key === lastKey) return;
    lastKey = key;

    ctx.clearRect(0, 0, 1024, 512);
    const bg = ctx.createLinearGradient(0, 0, 0, 512);
    bg.addColorStop(0, '#0f172a');
    bg.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = bg;
    drawRoundedRect(ctx, 10, 10, 1004, 492, 36);
    ctx.fill();
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#ec4899';
    ctx.stroke();

    ctx.fillStyle = '#9333ea';
    drawRoundedRect(ctx, 32, 28, 960, 74, 20);
    ctx.fill();
    ctx.font = '900 34px "Poppins", system-ui, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('HAMSTER PAINTBALL BATTLE STADIUM • LIVE SCOREBOARD', 512, 65);

    // Red Team panel
    ctx.fillStyle = 'rgba(244, 63, 94, 0.24)';
    drawRoundedRect(ctx, 36, 122, 300, 248, 24);
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#f43f5e';
    ctx.stroke();
    ctx.font = '900 28px "Poppins", system-ui, sans-serif';
    ctx.fillStyle = '#fda4af';
    ctx.fillText('PLAYER / RED TEAM', 186, 166);
    ctx.font = '900 100px "Poppins", monospace';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(String(redScore), 186, 274);

    // Center timer
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    drawRoundedRect(ctx, 356, 122, 312, 248, 24);
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#facc15';
    ctx.stroke();
    ctx.font = '800 24px "Poppins", system-ui, sans-serif';
    ctx.fillStyle = '#fde047';
    ctx.fillText('TIME REMAINING', 512, 162);
    ctx.font = '900 84px "Poppins", monospace';
    ctx.fillStyle = secondsLeft <= 30 ? '#fb7185' : '#38bdf8';
    ctx.fillText(`${mins}:${secs}`, 512, 248);
    ctx.font = '800 22px "Poppins", system-ui, sans-serif';
    ctx.fillStyle = '#4ade80';
    ctx.fillText(statusText, 512, 332);

    // Blue / AI Computer team panel
    ctx.fillStyle = 'rgba(37, 99, 235, 0.28)';
    drawRoundedRect(ctx, 688, 122, 300, 248, 24);
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#38bdf8';
    ctx.stroke();
    ctx.font = '900 28px "Poppins", system-ui, sans-serif';
    ctx.fillStyle = '#bae6fd';
    ctx.fillText('COMPUTER AI TEAM', 838, 166);
    ctx.font = '900 100px "Poppins", monospace';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(String(blueScore), 838, 274);

    // Footer strip
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    drawRoundedRect(ctx, 36, 392, 952, 84, 20);
    ctx.fill();
    ctx.font = '800 28px "Poppins", system-ui, sans-serif';
    ctx.fillStyle = '#facc15';
    ctx.textAlign = 'left';
    ctx.fillText(`🐹 FIGHTERS IN ARENA: ${aliveCount}`, 68, 434);
    ctx.fillStyle = '#67e8f9';
    ctx.textAlign = 'right';
    ctx.fillText('🏆 CHAMPIONS COLOSSEUM • VS AI', 956, 434);

    texture.needsUpdate = true;
  };

  update(0, 0, 180, 6, 'VS COMPUTER AI • READY');
  return { texture, update };
}

// Authentic ground height query ported directly from hamsterenglish.online
export function getMegaArenaGroundHeight(
  x: number,
  z: number,
  curY: number,
  preset: MegaArenaPresetId
): number {
  if (preset === 'stadium') {
    if (z >= 10.8 && z <= 20.6 && ((x >= -10.4 && x <= -5.2) || (x >= 5.2 && x <= 10.4))) {
      return THREE.MathUtils.clamp((20.6 - z) / 9.8, 0, 1) * 4.6;
    }
    if (x >= -24.8 && x <= -15.8 && Math.abs(z) <= 3.45) {
      return THREE.MathUtils.clamp((x + 24.8) / 9, 0, 1) * 4.6;
    }
    if (x >= 15.8 && x <= 24.8 && Math.abs(z) <= 3.45) {
      return THREE.MathUtils.clamp((24.8 - x) / 9, 0, 1) * 4.6;
    }
    for (const sx of [-7.8, 7.8]) {
      if (Math.abs(x - sx) <= 2.35 && z >= -17 && z <= -10.8) {
        return 1.85 + THREE.MathUtils.clamp((z + 17) / 6.2, 0, 1) * (4.6 - 1.85);
      }
      if (Math.hypot(x - sx, z + 17.2) <= 2.75) return 1.85;
    }
    if (Math.abs(x) <= 2.65 && z >= 5.6 && z <= 10.4 && curY >= 3.8) {
      return 4.6 + THREE.MathUtils.clamp((10.4 - z) / 4.8, 0, 1) * 4.0;
    }
    if (Math.abs(x) <= 7.8 && Math.abs(z) <= 5.8 && curY >= 6.8) return 8.6;
    if (Math.abs(x) <= 15.8 && Math.abs(z) <= 10.8 && curY >= 3.0) return 4.6;
    return 0;
  }
  if (preset === 'trampoline') {
    if (Math.abs(x) <= 5.2 && Math.abs(z) <= 4.2 && curY >= 7.2) return 9.2;
    if (Math.abs(x) <= 9.8 && Math.abs(z) <= 7.8 && curY >= 3.4) return 5.0;
    const pods: Array<[number, number]> = [
      [-20, -15],
      [20, -15],
      [-20, 15],
      [20, 15]
    ];
    for (const [px, pz] of pods) {
      if (Math.hypot(x - px, z - pz) <= 5.65 && curY >= 2.8) return 4.4;
    }
    return 0;
  }
  if (preset === 'obstacle') {
    if (Math.abs(z) <= 4.25) {
      if (x >= -17.5 && x <= -9.5) return THREE.MathUtils.clamp((x + 17.5) / 8, 0, 1) * 3.8;
      if (x >= 9.5 && x <= 17.5) return THREE.MathUtils.clamp((17.5 - x) / 8, 0, 1) * 3.8;
      if (Math.abs(x) <= 9.5) return curY >= 2.3 ? 3.8 : 0;
    }
    const pads: Array<[number, number]> = [
      [-18, -14],
      [18, -14],
      [-18, 14],
      [18, 14]
    ];
    for (const [px, pz] of pads) {
      if (Math.hypot(x - px, z - pz) <= 4.2 && curY >= 1.2) return 2.4;
    }
    return 0;
  }
  if (preset === 'skyfortress') {
    for (const fx of [-20, 20]) {
      if (Math.abs(x - fx) <= 3.25 && Math.abs(z) >= 8.4 && Math.abs(z) <= 16.4) {
        return THREE.MathUtils.clamp((16.4 - Math.abs(z)) / 8, 0, 1) * 4.6;
      }
      if (Math.abs(x - fx) <= 8.4 && Math.abs(z) <= 8.4) {
        if (Math.abs(x - fx) <= 5.4 && Math.abs(z) <= 5.4 && curY >= 6.8) return 8.6;
        if (curY >= 3.0) return 4.6;
      }
    }
    if (Math.abs(x) <= 14.6 && Math.abs(z) <= 2.4 && curY >= 6.8) return 8.6;
    if (Math.abs(x) <= 11.6 && Math.abs(z) <= 3.6 && curY >= 3.0) return 4.6;
    return 0;
  }
  return 0;
}

// ============================================================================
// BUILD FULL-SCALE 3D ARENA PRESET GEOMETRY (PORTED FROM HAMSTERENGLISH.ONLINE)
// ============================================================================
export function buildMegaArenaPresetObjects(
  container: THREE.Group,
  preset: MegaArenaPresetId,
  enableShadows: boolean
): ArenaBuiltPresetData {
  const obstacles: ArenaObstacleCollider[] = [];
  const trampolines: ArenaTrampoline[] = [];
  const boostPads: ArenaBoostPad[] = [];
  const spinningHazards: ArenaSpinningHazard[] = [];
  const animatedFlags: Array<{ mesh: THREE.Object3D; phase: number }> = [];

  const ribBump = getInflatableBumpTexture();
  const glossyMatCache = new Map<string, THREE.MeshPhysicalMaterial>();
  const glossy = (hex: number, rough = 0.18) => {
    const key = `${hex}_${rough}`;
    let m = glossyMatCache.get(key);
    if (!m) {
      m = new THREE.MeshPhysicalMaterial({
        color: hex,
        bumpMap: ribBump,
        bumpScale: 0.025,
        roughness: rough,
        metalness: 0.05,
        clearcoat: 0.9,
        clearcoatRoughness: 0.1
      });
      glossyMatCache.set(key, m);
    }
    return m;
  };

  const bunkerMat = (tex: THREE.CanvasTexture) =>
    new THREE.MeshPhysicalMaterial({
      map: tex,
      bumpMap: ribBump,
      bumpScale: 0.04,
      roughness: 0.18,
      metalness: 0.06,
      clearcoat: 0.95,
      clearcoatRoughness: 0.09
    });

  const addCol = (x: number, z: number, r: number, h: number, baseY = 0) => {
    obstacles.push({ x, z, r, h, baseY });
  };

  const addDorito = (
    x: number,
    z: number,
    c1: string,
    c2: string,
    c3: string,
    rotY = 0,
    baseY = 0
  ) => {
    const g = new THREE.Group();
    const m = new THREE.Mesh(
      new THREE.CylinderGeometry(1.05, 2.65, 4.45, 3),
      bunkerMat(createInflatableBunkerTexture(c1, c2, c3, 'DORITO'))
    );
    m.position.y = 2.225;
    m.castShadow = enableShadows;
    m.receiveShadow = enableShadows;
    g.add(m);
    const cap = new THREE.Mesh(
      new THREE.TorusGeometry(1.0, 0.26, 10, 18),
      new THREE.MeshStandardMaterial({ color: c3, roughness: 0.2 })
    );
    cap.rotation.x = Math.PI / 2;
    cap.position.y = 4.45;
    g.add(cap);
    g.position.set(x, baseY, z);
    g.rotation.y = rotY;
    container.add(g);
    addCol(x, z, 2.38, baseY + 4.55, baseY);
  };

  const addProCan = (
    x: number,
    z: number,
    c1: string,
    c2: string,
    c3: string,
    baseY = 0
  ) => {
    const g = new THREE.Group();
    const m = new THREE.Mesh(
      new THREE.CylinderGeometry(2.18, 2.3, 4.55, 20),
      bunkerMat(createInflatableBunkerTexture(c1, c2, c3, 'PRO CAN'))
    );
    m.position.y = 2.275;
    m.castShadow = enableShadows;
    m.receiveShadow = enableShadows;
    g.add(m);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.12, 0.24, 10, 22),
      new THREE.MeshStandardMaterial({ color: c2, roughness: 0.2 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 4.55;
    g.add(ring);
    g.position.set(x, baseY, z);
    container.add(g);
    addCol(x, z, 2.26, baseY + 4.6, baseY);
  };

  const addShieldWall = (
    x: number,
    z: number,
    rotY: number,
    c1: string,
    c2: string,
    label = 'SHIELD'
  ) => {
    const g = new THREE.Group();
    const mat = bunkerMat(createInflatableBunkerTexture(c1, c2, '#facc15', label));
    for (let i = 0; i < 4; i++) {
      const tube = new THREE.Mesh(new THREE.CapsuleGeometry(0.66, 7.2, 10, 16), mat);
      tube.rotation.z = Math.PI / 2;
      tube.position.y = 0.66 + i * 1.12;
      tube.castShadow = enableShadows;
      tube.receiveShadow = enableShadows;
      g.add(tube);
    }
    const postMat = new THREE.MeshStandardMaterial({ color: c2, roughness: 0.22 });
    [-3.85, 0, 3.85].forEach((px) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.66, 4.55, 14), postMat);
      post.position.set(px, 2.275, 0);
      g.add(post);
    });
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    container.add(g);
    const cos = Math.cos(rotY);
    const sin = Math.sin(rotY);
    [-2.3, 0, 2.3].forEach((off) => {
      addCol(Number((x + off * cos).toFixed(2)), Number((z - off * sin).toFixed(2)), 2.05, 4.65, 0);
    });
  };

  const addFortressWall = (
    x: number,
    z: number,
    rotY: number,
    c1: string,
    c2: string,
    baseY = 0
  ) => {
    const g = new THREE.Group();
    const mat = bunkerMat(createInflatableBunkerTexture(c1, c2, '#facc15', 'FORTRESS'));
    for (let i = 0; i < 3; i++) {
      const tube = new THREE.Mesh(new THREE.CapsuleGeometry(0.7, 4.1, 10, 16), mat);
      tube.rotation.z = Math.PI / 2;
      tube.position.y = 0.7 + i * 1.24;
      tube.castShadow = enableShadows;
      g.add(tube);
    }
    const postMat = new THREE.MeshStandardMaterial({ color: c2, roughness: 0.22 });
    [-2.1, 2.1].forEach((px) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.66, 4.15, 14), postMat);
      p.position.set(px, 2.075, 0);
      g.add(p);
    });
    g.position.set(x, baseY, z);
    g.rotation.y = rotY;
    container.add(g);
    addCol(x, z, 2.42, baseY + 4.2, baseY);
  };

  const addX50 = (x: number, z: number, scale = 1.06, baseY = 0) => {
    const g = new THREE.Group();
    const mat = bunkerMat(createInflatableBunkerTexture('#0284c7', '#f43f5e', '#facc15', 'X-50'));
    const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.96 * scale, 5.1 * scale, 12, 18), mat);
    a.position.y = 2.75 * scale;
    a.rotation.z = Math.PI / 4;
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.96 * scale, 5.1 * scale, 12, 18), mat);
    b.position.y = 2.75 * scale;
    b.rotation.z = -Math.PI / 4;
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(1.25 * scale, 1.25 * scale, 1.2 * scale, 16),
      glossy(0xfacc15, 0.16)
    );
    hub.rotation.x = Math.PI / 2;
    hub.position.y = 2.75 * scale;
    g.add(a, b, hub);
    g.position.set(x, baseY, z);
    container.add(g);
    addCol(x, z, 2.6 * scale, baseY + 5.1 * scale, baseY);
  };

  const addCubeCrate = (
    x: number,
    z: number,
    size: number,
    c1: number,
    c2: number,
    rotY = 0,
    baseY = 0
  ) => {
    const g = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), glossy(c1));
    box.position.y = size / 2;
    box.castShadow = enableShadows;
    g.add(box);
    const edge = size * 0.48;
    const cornerGeo = new THREE.CylinderGeometry(size * 0.14, size * 0.14, size * 0.96, 10);
    const cornerMat = glossy(c2);
    [
      [-edge, -edge],
      [edge, -edge],
      [-edge, edge],
      [edge, edge]
    ].forEach(([cx, cz]) => {
      const m = new THREE.Mesh(cornerGeo, cornerMat);
      m.position.set(cx, size / 2, cz);
      g.add(m);
    });
    g.position.set(x, baseY, z);
    g.rotation.y = rotY;
    container.add(g);
    addCol(x, z, size * 0.62, baseY + size, baseY);
  };

  const addColorStack = (x: number, z: number, rotY: number, colors: number[], baseY = 0) => {
    const g = new THREE.Group();
    colors.forEach((col, i) => {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(3.8 - i * 0.35, 1.22, 2.0 - i * 0.12),
        glossy(col)
      );
      m.position.set((i % 2 === 0 ? 1 : -1) * 0.15, 0.61 + i * 1.18, 0);
      m.rotation.y = (i - 1) * 0.08;
      g.add(m);
    });
    g.position.set(x, baseY, z);
    g.rotation.y = rotY;
    container.add(g);
    addCol(x, z, 2.1, baseY + 3.6, baseY);
  };

  const addClimbWall = (x: number, z: number, rotY: number, c1: number, c2: number, baseY = 0) => {
    const g = new THREE.Group();
    const wall = new THREE.Mesh(new THREE.BoxGeometry(4.6, 4.4, 0.95), glossy(c1));
    wall.position.y = 2.2;
    g.add(wall);
    [-2.35, 2.35].forEach((px) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 4.6, 12), glossy(c2));
      p.position.set(px, 2.3, 0);
      g.add(p);
    });
    const holdCols = [0xfacc15, 0xec4899, 0x38bdf8, 0x4ade80, 0xffffff];
    const holdGeo = new THREE.SphereGeometry(0.2, 8, 8);
    for (let r = 0; r < 3; r++) {
      for (let colIdx = 0; colIdx < 4; colIdx++) {
        const hold = new THREE.Mesh(holdGeo, glossy(holdCols[(r * 4 + colIdx) % holdCols.length]));
        hold.position.set(-1.4 + colIdx * 0.95 + (r % 2) * 0.2, 0.95 + r * 1.15, 0.52);
        g.add(hold);
      }
    }
    g.position.set(x, baseY, z);
    g.rotation.y = rotY;
    container.add(g);
    addCol(x, z, 2.4, baseY + 4.5, baseY);
  };

  const addGateArch = (x: number, z: number, rotY: number, c1: number, c2: number, baseY = 0) => {
    const g = new THREE.Group();
    const span = 3.2;
    const h = 4.2;
    [-span, span].forEach((px) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.08, h, 14), glossy(c1));
      p.position.set(px, h / 2, 0);
      g.add(p);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.22, 8, 16), glossy(c2));
      ring.rotation.x = Math.PI / 2;
      ring.position.set(px, h * 0.55, 0);
      g.add(ring);
    });
    const topBar = new THREE.Mesh(new THREE.CapsuleGeometry(0.98, span * 2, 10, 16), glossy(c2));
    topBar.rotation.z = Math.PI / 2;
    topBar.position.set(0, h + 0.3, 0);
    g.add(topBar);
    g.position.set(x, baseY, z);
    g.rotation.y = rotY;
    container.add(g);
    const cos = Math.cos(rotY);
    const sin = Math.sin(rotY);
    [-span, span].forEach((px) => {
      addCol(Number((x + px * cos).toFixed(2)), Number((z - px * sin).toFixed(2)), 1.15, baseY + h + 1.1, baseY);
    });
  };

  const addTrampoline = (
    x: number,
    z: number,
    baseY = 0,
    radius = 2.65,
    bounceVy = 22.8,
    rimHex = 0xec4899,
    glowHex = 0x38bdf8
  ) => {
    const g = new THREE.Group();
    g.position.set(x, baseY, z);
    const legMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.75, roughness: 0.25 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.56, 8), legMat);
      leg.position.set(Math.cos(a) * radius * 0.88, 0.28, Math.sin(a) * radius * 0.88);
      g.add(leg);
    }
    const rim = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.92, 0.34, 12, 24), glossy(rimHex, 0.16));
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.56;
    g.add(rim);

    const matGroup = new THREE.Group();
    matGroup.position.y = 0.54;
    const matDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.78, radius * 0.78, 0.1, 20),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55 })
    );
    matGroup.add(matDisc);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(radius * 0.42, radius * 0.58, 22),
      new THREE.MeshBasicMaterial({ color: glowHex, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.06;
    matGroup.add(ring);
    const center = new THREE.Mesh(
      new THREE.CircleGeometry(radius * 0.24, 18),
      new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide })
    );
    center.rotation.x = -Math.PI / 2;
    center.position.y = 0.065;
    matGroup.add(center);
    g.add(matGroup);

    const pulseRing = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.68, 0.08, 8, 20),
      new THREE.MeshBasicMaterial({ color: glowHex, transparent: true, opacity: 0.82 })
    );
    pulseRing.rotation.x = Math.PI / 2;
    pulseRing.position.y = 1.05;
    g.add(pulseRing);

    container.add(g);
    trampolines.push({
      x,
      z,
      baseY,
      r: radius * 0.96,
      bounceVy,
      colorHex: glowHex,
      mesh: g,
      matMesh: matGroup,
      pulseRing,
      lastTriggeredAt: 0
    });
  };

  const addBoostPad = (x: number, z: number, baseY = 0, rotY = 0) => {
    const g = new THREE.Group();
    g.position.set(x, baseY + 0.04, z);
    g.rotation.y = rotY;
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.12, 4.8),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.45 })
    );
    g.add(base);
    [-1.4, 0, 1.4].forEach((cz, idx) => {
      const col = idx === 1 ? 0x38bdf8 : 0xfacc15;
      const chev = new THREE.Group();
      chev.position.set(0, 0.09, cz);
      const l = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.06, 0.34), new THREE.MeshBasicMaterial({ color: col }));
      l.position.set(-0.42, 0, 0);
      l.rotation.y = 0.52;
      const r = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.06, 0.34), new THREE.MeshBasicMaterial({ color: col }));
      r.position.set(0.42, 0, 0);
      r.rotation.y = -0.52;
      chev.add(l, r);
      g.add(chev);
    });
    container.add(g);
    boostPads.push({ x, z, baseY, r: 2.35, rotY, mesh: g, lastTriggeredAt: 0 });
  };

  const addSpinningSweeper = (
    x: number,
    z: number,
    baseY = 0,
    armLen = 5.4,
    speed = 1.65,
    hubCol = 0xec4899,
    armCol = 0xfacc15
  ) => {
    const g = new THREE.Group();
    g.position.set(x, baseY, z);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.45, 2.2, 16), glossy(hubCol, 0.18));
    base.position.y = 1.1;
    g.add(base);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(1.28, 14, 12), glossy(0x2563eb, 0.16));
    cap.position.y = 2.25;
    g.add(cap);

    const pivot = new THREE.Group();
    pivot.position.y = 1.25;
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, armLen * 2, 10, 16), glossy(armCol, 0.16));
    arm.rotation.z = Math.PI / 2;
    pivot.add(arm);
    [-armLen, armLen].forEach((endX) => {
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 10), glossy(0xec4899, 0.15));
      tip.position.set(endX, 0, 0);
      pivot.add(tip);
    });
    g.add(pivot);
    container.add(g);
    addCol(x, z, 1.45, baseY + 2.8, baseY);
    spinningHazards.push({ x, z, baseY, armLen, speed, angle: Math.random() * Math.PI * 2, pivot });
  };

  const addSlide = (x: number, z: number, h: number, rotY: number, c1 = 0xfacc15, c2 = 0xec4899) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rotY;
    const run = 8.4;
    const tilt = Math.atan2(h, run);
    const len = Math.hypot(run, h);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.28, len), glossy(c1, 0.15));
    deck.position.set(0, h / 2, run / 2);
    deck.rotation.x = tilt;
    g.add(deck);
    [-1.45, 1.45].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, len, 10, 14), glossy(c2, 0.15));
      rail.position.set(rx, h / 2 + 0.35, run / 2);
      rail.rotation.x = Math.PI / 2 + tilt;
      g.add(rail);
    });
    container.add(g);
  };

  if (preset === 'stadium') {
    const fort = new THREE.Group();
    const deck1 = new THREE.Mesh(new THREE.BoxGeometry(31.6, 0.44, 21.6), glossy(0x2563eb, 0.25));
    deck1.position.set(0, 4.38, 0);
    deck1.receiveShadow = enableShadows;
    fort.add(deck1);

    const deck2 = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.4, 11.6), glossy(0x9333ea, 0.22));
    deck2.position.set(0, 8.4, 0);
    deck2.receiveShadow = enableShadows;
    fort.add(deck2);

    // Upper ramp to Deck 2
    const upperRampLen = Math.hypot(4.8, 4.0);
    const upperRamp = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.3, upperRampLen), glossy(0xfacc15, 0.2));
    upperRamp.position.set(0, 6.6, 8.0);
    upperRamp.rotation.x = Math.atan2(4.0, 4.8);
    fort.add(upperRamp);

    // Support pillars under Deck 1
    [
      [-14.6, -9.6, 0xec4899],
      [14.6, -9.6, 0xec4899],
      [-14.6, 9.6, 0xec4899],
      [14.6, 9.6, 0xec4899],
      [-4.2, -9.6, 0x9333ea],
      [4.2, -9.6, 0x9333ea],
      [-4.2, 9.6, 0x9333ea],
      [4.2, 9.6, 0x9333ea]
    ].forEach(([px, pz, col]) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.02, 4.6, 14), glossy(col));
      p.position.set(px, 2.3, pz);
      fort.add(p);
      addCol(px, pz, 1.08, 4.6, 0);
    });

    // Iconic pastel colosseum towers with golden rings, matching yellow orb caps & waving pennant flags
    const addTower = (
      tx: number,
      tz: number,
      baseY: number,
      rad: number,
      h: number,
      flagCol: number,
      phase: number,
      pillarCol = 0xec4899,
      capCol = 0xfacc15
    ) => {
      const tg = new THREE.Group();
      tg.position.set(tx, baseY, tz);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(rad * 0.9, rad * 1.05, h, 18), glossy(pillarCol, 0.16));
      col.position.y = h / 2;
      tg.add(col);
      [0.25, 0.55, 0.85].forEach((f, idx) => {
        const r = new THREE.Mesh(
          new THREE.TorusGeometry(rad * 1.02, 0.24, 10, 18),
          glossy(idx === 1 ? 0x9333ea : 0xfacc15, 0.16)
        );
        r.rotation.x = Math.PI / 2;
        r.position.y = h * f;
        tg.add(r);
      });
      const dome = new THREE.Mesh(new THREE.SphereGeometry(rad * 1.22, 16, 14), glossy(capCol, 0.14));
      dome.scale.set(1, 0.92, 1);
      dome.position.y = h + rad * 0.42;
      tg.add(dome);
      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.11, 3.0, 8),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 })
      );
      pole.position.y = h + rad * 1.15 + 1.2;
      tg.add(pole);
      const flagPivot = new THREE.Group();
      flagPivot.position.set(0, h + rad * 1.15 + 2.2, 0);
      const flag = new THREE.Mesh(
        new THREE.ConeGeometry(0.65, 2.0, 3),
        new THREE.MeshStandardMaterial({ color: flagCol, emissive: flagCol, emissiveIntensity: 0.22 })
      );
      flag.rotation.z = -Math.PI / 2;
      flag.position.x = 1.0;
      flagPivot.add(flag);
      tg.add(flagPivot);
      animatedFlags.push({ mesh: flagPivot, phase });
      fort.add(tg);
      addCol(tx, tz, rad * 1.05, baseY + h + 2.5, baseY);
    };

    // Match the 4 iconic exterior corner pillar colors (pink, blue, purple, cyan) with yellow orb caps
    addTower(-14.6, -9.6, 4.6, 2.15, 13.2, 0xf43f5e, 0, 0xec4899, 0xfacc15);
    addTower(14.6, -9.6, 4.6, 2.15, 13.2, 0x2563eb, 1.4, 0x2563eb, 0xfacc15);
    addTower(-14.6, 9.6, 4.6, 2.15, 13.2, 0xfacc15, 2.8, 0x9333ea, 0xfacc15);
    addTower(14.6, 9.6, 4.6, 2.15, 13.2, 0xf43f5e, 4.2, 0x06b6d4, 0xfacc15);
    addTower(0, -10, 4.6, 1.65, 10.4, 0x38bdf8, 0.8, 0xec4899, 0xfacc15);
    addTower(0, 10, 4.6, 1.65, 10.4, 0xfacc15, 3.5, 0x06b6d4, 0xfacc15);
    addTower(-6.8, -4.8, 8.6, 1.35, 8.8, 0xec4899, 2.1, 0x9333ea, 0xfacc15);
    addTower(6.8, -4.8, 8.6, 1.35, 8.8, 0x4ade80, 5.0, 0x2563eb, 0xfacc15);

    // Front stairways & side ramps
    [-7.8, 7.8].forEach((sx) => {
      const rampLen = Math.hypot(9.8, 4.6);
      const r = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.4, rampLen), glossy(0xfacc15, 0.22));
      r.position.set(sx, 2.3, 15.7);
      r.rotation.x = Math.atan2(4.6, 9.8);
      fort.add(r);
    });
    const westRampLen = Math.hypot(9, 4.6);
    const westRamp = new THREE.Mesh(new THREE.BoxGeometry(westRampLen, 0.35, 6.8), glossy(0x06b6d4, 0.22));
    westRamp.position.set(-20.3, 2.3, 0);
    westRamp.rotation.z = Math.atan2(4.6, 9);
    fort.add(westRamp);

    const eastRamp = new THREE.Mesh(new THREE.BoxGeometry(westRampLen, 0.35, 6.8), glossy(0x10b981, 0.22));
    eastRamp.position.set(20.3, 2.3, 0);
    eastRamp.rotation.z = -Math.atan2(4.6, 9);
    fort.add(eastRamp);

    container.add(fort);

    // Trampolines, slides, boost pads, and spinning sweepers
    addTrampoline(-19.5, 13.5, 0, 2.7, 23.2, 0xec4899, 0x38bdf8);
    addTrampoline(19.5, 13.5, 0, 2.7, 23.2, 0x2563eb, 0xfacc15);
    addTrampoline(-19.5, -13.5, 0, 2.7, 23.2, 0x9333ea, 0x4ade80);
    addTrampoline(19.5, -13.5, 0, 2.7, 23.2, 0x10b981, 0xec4899);
    addTrampoline(0, 23.8, 0, 2.85, 23.8, 0xf97316, 0x38bdf8);
    addTrampoline(0, -23.8, 0, 2.85, 23.8, 0x06b6d4, 0xfacc15);
    addTrampoline(-11.2, 0, 4.6, 2.25, 19.5, 0xec4899, 0xfacc15);
    addTrampoline(11.2, 0, 4.6, 2.25, 19.5, 0x38bdf8, 0xfacc15);

    addSlide(-13.2, -10.8, 4.6, Math.PI, 0xfacc15, 0xec4899);
    addSlide(13.2, -10.8, 4.6, Math.PI, 0x38bdf8, 0x9333ea);

    addBoostPad(-29.5, 0, 0, Math.PI / 2);
    addBoostPad(29.5, 0, 0, -Math.PI / 2);
    addBoostPad(-14, 22, 0, 0);
    addBoostPad(14, 22, 0, 0);
    addBoostPad(-14, -22, 0, Math.PI);
    addBoostPad(14, -22, 0, Math.PI);

    addSpinningSweeper(-25, 0, 0, 4.2, 1.45, 0xec4899, 0xfacc15);
    addSpinningSweeper(25, 0, 0, 4.2, -1.45, 0x2563eb, 0x38bdf8);

    // Inflatable bunkers & cover across the stadium
    addGateArch(0, 0, 0, 0xec4899, 0xfacc15, 8.6);
    addShieldWall(-35.5, 0, Math.PI / 2, '#ec4899', '#facc15', 'RED BASE');
    addShieldWall(35.5, 0, Math.PI / 2, '#2563eb', '#38bdf8', 'BLUE BASE');
    addShieldWall(0, 29.5, 0, '#10b981', '#ffffff', 'SOUTH');
    addShieldWall(0, -29.5, 0, '#f97316', '#fef08a', 'NORTH');
    addClimbWall(-21.5, -22.5, 0.35, 0xec4899, 0x2563eb, 0);
    addClimbWall(21.5, -22.5, -0.35, 0x06b6d4, 0xfacc15, 0);
    addClimbWall(-21.5, 22.5, -0.35, 0x9333ea, 0x10b981, 0);
    addClimbWall(21.5, 22.5, 0.35, 0xf97316, 0x2563eb, 0);
    addCubeCrate(-16.5, 28.5, 3.2, 0xec4899, 0xfacc15, 0.22, 0);
    addCubeCrate(16.5, 28.5, 3.2, 0x2563eb, 0xffffff, -0.22, 0);
    addCubeCrate(-16.5, -28.5, 3.2, 0x10b981, 0xfacc15, -0.22, 0);
    addCubeCrate(16.5, -28.5, 3.2, 0xf97316, 0x06b6d4, 0.22, 0);
    addColorStack(-32.5, -26.5, 0.4, [0xec4899, 0x38bdf8, 0xfacc15], 0);
    addColorStack(32.5, -26.5, -0.4, [0x2563eb, 0xec4899, 0xfacc15], 0);
    addColorStack(-32.5, 26.5, -0.4, [0x10b981, 0x9333ea, 0xfacc15], 0);
    addColorStack(32.5, 26.5, 0.4, [0xf97316, 0x06b6d4, 0xffffff], 0);
    addProCan(-44, -31, '#ec4899', '#2563eb', '#fef08a', 0);
    addProCan(44, -31, '#06b6d4', '#9333ea', '#bae6fd', 0);
    addProCan(-44, 31, '#10b981', '#ec4899', '#a7f3d0', 0);
    addProCan(44, 31, '#f97316', '#2563eb', '#fef08a', 0);
    addDorito(-43.5, -19.5, '#ec4899', '#facc15', '#ffffff', 0.45, 0);
    addDorito(43.5, -19.5, '#2563eb', '#facc15', '#ffffff', -0.45, 0);
    addDorito(-43.5, 19.5, '#9333ea', '#06b6d4', '#ffffff', -0.45, 0);
    addDorito(43.5, 19.5, '#10b981', '#facc15', '#ffffff', 0.45, 0);
  } else if (preset === 'trampoline') {
    const mid = new THREE.Mesh(new THREE.BoxGeometry(19.6, 0.44, 15.6), glossy(0x06b6d4, 0.22));
    mid.position.set(0, 4.78, 0);
    container.add(mid);
    const top = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.4, 8.4), glossy(0xec4899, 0.2));
    top.position.set(0, 9.0, 0);
    container.add(top);

    [
      [-20, -15, 0xec4899],
      [20, -15, 0x2563eb],
      [-20, 15, 0x10b981],
      [20, 15, 0xf97316]
    ].forEach(([px, pz, col]) => {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.2, 0.55, 22), glossy(col, 0.2));
      pod.position.set(px, 4.12, pz);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.35, 4.4, 14), glossy(0x9333ea, 0.2));
      stem.position.set(px, 2.2, pz);
      container.add(pod, stem);
      addCol(px, pz, 1.4, 4.4, 0);
    });

    addTrampoline(0, 11.5, 0, 2.9, 24.2, 0xec4899, 0x38bdf8);
    addTrampoline(0, -11.5, 0, 2.9, 24.2, 0x2563eb, 0xfacc15);
    addTrampoline(-13.5, 0, 0, 2.9, 24.2, 0x9333ea, 0x4ade80);
    addTrampoline(13.5, 0, 0, 2.9, 24.2, 0x10b981, 0xec4899);
    addTrampoline(-20, -7.2, 0, 2.6, 22.8, 0xf97316, 0x38bdf8);
    addTrampoline(20, -7.2, 0, 2.6, 22.8, 0x06b6d4, 0xfacc15);
    addTrampoline(-20, 7.2, 0, 2.6, 22.8, 0xec4899, 0x4ade80);
    addTrampoline(20, 7.2, 0, 2.6, 22.8, 0x2563eb, 0xfacc15);
    addTrampoline(-28.5, -15, 0, 2.6, 22.8, 0x9333ea, 0x38bdf8);
    addTrampoline(28.5, -15, 0, 2.6, 22.8, 0x10b981, 0xfacc15);
    addTrampoline(-28.5, 15, 0, 2.6, 22.8, 0xf97316, 0xec4899);
    addTrampoline(28.5, 15, 0, 2.6, 22.8, 0x06b6d4, 0x4ade80);
    addTrampoline(-7.2, 0, 5.0, 2.2, 20.5, 0xfacc15, 0xec4899);
    addTrampoline(7.2, 0, 5.0, 2.2, 20.5, 0xfacc15, 0x38bdf8);

    addBoostPad(-24, 0, 0, Math.PI / 2);
    addBoostPad(24, 0, 0, -Math.PI / 2);
    addShieldWall(-35.5, 0, Math.PI / 2, '#ec4899', '#facc15', 'RED BASE');
    addShieldWall(35.5, 0, Math.PI / 2, '#2563eb', '#38bdf8', 'BLUE BASE');
    addShieldWall(0, 29.5, 0, '#10b981', '#ffffff', 'SOUTH');
    addShieldWall(0, -29.5, 0, '#f97316', '#fef08a', 'NORTH');
    addGateArch(0, 0, 0, 0xfacc15, 0x38bdf8, 9.2);
  } else if (preset === 'obstacle') {
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(19, 0.42, 8.4), glossy(0xec4899, 0.22));
    bridge.position.set(0, 3.59, 0);
    container.add(bridge);
    [-1, 1].forEach((s) => {
      const r = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(8, 3.8), 0.36, 8.2), glossy(0x06b6d4, 0.22));
      r.position.set(s * 13.5, 1.9, 0);
      r.rotation.z = -s * Math.atan2(3.8, 8);
      container.add(r);
    });
    [
      [-18, -14, 0xfacc15],
      [18, -14, 0xec4899],
      [-18, 14, 0x10b981],
      [18, 14, 0x2563eb]
    ].forEach(([px, pz, col]) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(4, 4.2, 2.4, 20), glossy(col, 0.2));
      p.position.set(px, 1.2, pz);
      container.add(p);
    });
    addSpinningSweeper(0, -13.5, 0, 5.2, 1.75, 0xec4899, 0xfacc15);
    addSpinningSweeper(0, 13.5, 0, 5.2, -1.75, 0x2563eb, 0x38bdf8);
    addSpinningSweeper(-24.5, 0, 0, 4.5, 1.55, 0x9333ea, 0x4ade80);
    addSpinningSweeper(24.5, 0, 0, 4.5, -1.55, 0xf97316, 0xfacc15);
    addTrampoline(-10.5, -14, 0, 2.5, 21.5, 0xec4899, 0x38bdf8);
    addTrampoline(10.5, -14, 0, 2.5, 21.5, 0x2563eb, 0xfacc15);
    addTrampoline(-10.5, 14, 0, 2.5, 21.5, 0x10b981, 0xec4899);
    addTrampoline(10.5, 14, 0, 2.5, 21.5, 0xf97316, 0x38bdf8);
    addBoostPad(-18, 0, 0, Math.PI / 2);
    addBoostPad(18, 0, 0, -Math.PI / 2);
    addShieldWall(-35.5, 0, Math.PI / 2, '#ec4899', '#ffffff', 'WIPEOUT');
    addShieldWall(35.5, 0, Math.PI / 2, '#2563eb', '#38bdf8', 'WIPEOUT');
    addClimbWall(-27, -11, 0.4, 0xec4899, 0xfacc15, 0);
    addClimbWall(27, -11, -0.4, 0x2563eb, 0x06b6d4, 0);
    addClimbWall(-27, 11, -0.4, 0x9333ea, 0x10b981, 0);
    addClimbWall(27, 11, 0.4, 0xf97316, 0xfacc15, 0);
  } else if (preset === 'skyfortress') {
    [-20, 20].forEach((fx, idx) => {
      const c1 = idx === 0 ? 0xec4899 : 0x2563eb;
      const c2 = idx === 0 ? 0xfacc15 : 0x38bdf8;
      const d1 = new THREE.Mesh(new THREE.BoxGeometry(16.8, 0.44, 16.8), glossy(c1, 0.22));
      d1.position.set(fx, 4.38, 0);
      const d2 = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.4, 10.8), glossy(0x9333ea, 0.2));
      d2.position.set(fx, 8.4, 0);
      container.add(d1, d2);
      [
        [-7.2, -7.2],
        [7.2, -7.2],
        [-7.2, 7.2],
        [7.2, 7.2]
      ].forEach(([cx, cz]) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.35, 16.5, 16), glossy(c1, 0.16));
        col.position.set(fx + cx, 8.25, cz);
        const orb = new THREE.Mesh(new THREE.SphereGeometry(1.5, 14, 12), glossy(c2, 0.14));
        orb.position.set(fx + cx, 16.8, cz);
        container.add(col, orb);
        addCol(fx + cx, cz, 1.38, 17.5, 0);
      });
      [-1, 1].forEach((side) => {
        const rLen = Math.hypot(8, 4.6);
        const ramp = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.34, rLen), glossy(c2, 0.22));
        ramp.position.set(fx, 2.3, side * 12.4);
        ramp.rotation.x = side * Math.atan2(4.6, 8);
        container.add(ramp);
      });
    });
    const lowBridge = new THREE.Mesh(new THREE.BoxGeometry(23.2, 0.4, 7.2), glossy(0x06b6d4, 0.22));
    lowBridge.position.set(0, 4.38, 0);
    const highBridge = new THREE.Mesh(new THREE.BoxGeometry(29.2, 0.38, 4.8), glossy(0xfacc15, 0.2));
    highBridge.position.set(0, 8.41, 0);
    container.add(lowBridge, highBridge);

    addTrampoline(-8.5, 8.5, 0, 2.7, 23.5, 0xec4899, 0x38bdf8);
    addTrampoline(8.5, 8.5, 0, 2.7, 23.5, 0x2563eb, 0xfacc15);
    addTrampoline(-8.5, -8.5, 0, 2.7, 23.5, 0x9333ea, 0x4ade80);
    addTrampoline(8.5, -8.5, 0, 2.7, 23.5, 0x10b981, 0xec4899);
    addSpinningSweeper(0, 0, 0, 5.0, 1.6, 0xec4899, 0xfacc15);
    addShieldWall(-35.5, 0, Math.PI / 2, '#ec4899', '#facc15', 'RED BASE');
    addShieldWall(35.5, 0, Math.PI / 2, '#2563eb', '#38bdf8', 'BLUE BASE');
    addGateArch(0, 0, Math.PI / 2, 0xec4899, 0xfacc15, 8.6);
  } else {
    // speedball
    addShieldWall(-35, 0, Math.PI / 2, '#e11d48', '#ffffff', 'FORTRESS');
    addShieldWall(35, 0, Math.PI / 2, '#2563eb', '#38bdf8', 'FORTRESS');
    addShieldWall(0, 27.5, 0, '#10b981', '#ffffff', 'FORTRESS');
    addShieldWall(0, -27.5, 0, '#d97706', '#fef08a', 'FORTRESS');
    addTrampoline(-18, -21, 0, 2.5, 21.5, 0xec4899, 0x38bdf8);
    addTrampoline(18, -21, 0, 2.5, 21.5, 0x2563eb, 0xfacc15);
    addTrampoline(-18, 21, 0, 2.5, 21.5, 0x10b981, 0xec4899);
    addTrampoline(18, 21, 0, 2.5, 21.5, 0xf97316, 0x38bdf8);
    addBoostPad(-28, 0, 0, Math.PI / 2);
    addBoostPad(28, 0, 0, -Math.PI / 2);
    addX50(0, 0, 1.14);
    addX50(-22.5, 0, 0.94);
    addX50(22.5, 0, 0.94);
    addX50(0, -16.5, 0.92);
    addX50(0, 16.5, 0.92);
    addFortressWall(-11.8, 0, Math.PI / 2, '#0ea5e9', '#ffffff');
    addFortressWall(11.8, 0, Math.PI / 2, '#f43f5e', '#facc15');
    addFortressWall(0, -8.8, 0, '#f59e0b', '#0f172a');
    addFortressWall(0, 8.8, 0, '#10b981', '#0f172a');
    addProCan(-11.2, -9.2, '#eab308', '#0f172a', '#fef08a');
    addProCan(11.2, -9.2, '#0ea5e9', '#0f172a', '#bae6fd');
    addProCan(-11.2, 9.2, '#10b981', '#0f172a', '#a7f3d0');
    addProCan(11.2, 9.2, '#f43f5e', '#0f172a', '#fecdd3');
    addDorito(-22.5, -14.5, '#0284c7', '#facc15', '#ffffff', 0.35);
    addDorito(22.5, -14.5, '#f43f5e', '#facc15', '#ffffff', -0.35);
    addDorito(-22.5, 14.5, '#10b981', '#facc15', '#ffffff', -0.35);
    addDorito(22.5, 14.5, '#d97706', '#38bdf8', '#ffffff', 0.35);
  }

  return { obstacles, trampolines, boostPads, spinningHazards, animatedFlags };
}

// ============================================================================
// BUILD 3D HAMSTER PAINTBALL FIGHTER RIG (PORTED FROM HAMSTERENGLISH.ONLINE)
// ============================================================================
export function buildHamsterFighter3D(
  skin: HamsterSkinSpec,
  callsign: string,
  team: 'red' | 'blue'
): THREE.Group {
  const root = new THREE.Group();
  const teamColor = team === 'red' ? 0xf20d45 : 0x2583f5;
  const furMat = new THREE.MeshStandardMaterial({ color: skin.furHex, roughness: 0.78 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: skin.bellyHex, roughness: 0.85 });
  const jerseyMat = new THREE.MeshStandardMaterial({ color: teamColor, roughness: 0.42 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45 });

  const bodyGroup = new THREE.Group();

  // Legs
  const leftLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.32, 6, 10), furMat);
  leftLeg.position.set(-0.32, 0.36, 0);
  const rightLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.32, 6, 10), furMat);
  rightLeg.position.set(0.32, 0.36, 0);
  root.add(leftLeg, rightLeg);

  // Plump hamster torso + team vest + belly patch
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.84, 22, 18), furMat);
  torso.scale.set(1.02, 1.06, 0.96);
  torso.position.y = 1.02;
  torso.castShadow = true;
  bodyGroup.add(torso);

  const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.83, 0.86, 0.78, 22), jerseyMat);
  vest.position.y = 0.98;
  bodyGroup.add(vest);

  // Back paintball pods pack (visible from 3rd-person camera just like hamsterenglish.online!)
  const podPack = new THREE.Group();
  podPack.position.set(0, 0.85, -0.86);
  const packBase = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.28, 0.22), darkMat);
  podPack.add(packBase);
  [-0.2, 0, 0.2].forEach((px) => {
    const pod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.075, 0.44, 10),
      new THREE.MeshPhysicalMaterial({ color: 0xfacc15, clearcoat: 1, roughness: 0.14 })
    );
    pod.position.set(px, 0.04, -0.09);
    podPack.add(pod);
  });
  bodyGroup.add(podPack);

  // Fluffy tail
  const tail = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), furMat);
  tail.position.set(0, 0.56, -0.82);
  bodyGroup.add(tail);

  // Head + chubby cheeks + ears + eyes + goggles
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.72, 0.04);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.76, 22, 18), furMat);
  head.scale.set(1.06, 0.95, 0.98);
  head.castShadow = true;
  headGroup.add(head);

  [-0.46, 0.46].forEach((cx) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.4, 14, 12), bellyMat);
    cheek.scale.set(1.1, 0.85, 0.92);
    cheek.position.set(cx, -0.15, 0.34);
    headGroup.add(cheek);
  });

  [-1, 1].forEach((side) => {
    const ear = new THREE.Group();
    ear.position.set(side * 0.56, 0.58, -0.02);
    ear.rotation.z = -side * 0.35;
    const outer = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.14, 16), furMat);
    outer.rotation.x = Math.PI / 2;
    const inner = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.15, 14),
      new THREE.MeshStandardMaterial({ color: 0xfda4af, roughness: 0.7 })
    );
    inner.rotation.x = Math.PI / 2;
    inner.position.z = 0.02;
    ear.add(outer, inner);
    headGroup.add(ear);
  });

  // Glossy eyes & nose
  const eyeMat = new THREE.MeshPhysicalMaterial({ color: 0x0f172a, roughness: 0.06, clearcoat: 1 });
  [-1, 1].forEach((s) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), eyeMat);
    eye.position.set(s * 0.3, 0.14, 0.69);
    const shine = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    shine.position.set(s * 0.27 - 0.03, 0.19, 0.78);
    headGroup.add(eye, shine);
  });

  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 10, 10),
    new THREE.MeshPhysicalMaterial({ color: skin.noseColor, clearcoat: 0.8, roughness: 0.2 })
  );
  nose.position.set(0, -0.02, 0.88);
  headGroup.add(nose);

  // Paintball goggles resting on forehead
  const goggleFrameMat = new THREE.MeshStandardMaterial({ color: teamColor, roughness: 0.3, metalness: 0.25 });
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: 0x7dd3fc,
    emissive: teamColor,
    emissiveIntensity: 0.25,
    roughness: 0.08,
    clearcoat: 1
  });
  [-0.22, 0.22].forEach((gx) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.04, 8, 16), goggleFrameMat);
    rim.position.set(gx, 0.44, 0.64);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.135, 14), lensMat);
    lens.position.set(gx, 0.44, 0.65);
    headGroup.add(rim, lens);
  });
  bodyGroup.add(headGroup);

  // Paintball Marker Blaster (Right side)
  const markerGroup = new THREE.Group();
  markerGroup.position.set(0.48, 1.18, 0.68);
  const gunPrimary = new THREE.MeshPhysicalMaterial({
    color: teamColor,
    metalness: 0.72,
    roughness: 0.18,
    clearcoat: 0.9
  });
  const gunAccent = new THREE.MeshPhysicalMaterial({
    color: 0xfacc15,
    metalness: 0.8,
    roughness: 0.18,
    clearcoat: 0.85
  });
  const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 1.0), gunPrimary);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.08, 1.25, 12), gunAccent);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.05, 1.05);
  const hopper = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 14, 12),
    new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.58, roughness: 0.1, clearcoat: 1 })
  );
  hopper.scale.set(0.95, 0.85, 1.38);
  hopper.position.set(0, 0.42, 0.04);

  const muzzleTip = new THREE.Object3D();
  muzzleTip.position.set(0, 0.05, 1.72);

  const muzzleFlash = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.92 })
  );
  muzzleFlash.position.set(0, 0.05, 1.78);
  muzzleFlash.visible = false;

  markerGroup.add(receiver, barrel, hopper, muzzleTip, muzzleFlash);
  bodyGroup.add(markerGroup);
  root.add(bodyGroup);

  // Team ground ring
  const teamRing = new THREE.Mesh(
    new THREE.RingGeometry(0.92, 1.18, 28),
    new THREE.MeshBasicMaterial({ color: teamColor, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
  );
  teamRing.rotation.x = -Math.PI / 2;
  teamRing.position.y = 0.05;
  root.add(teamRing);

  // Smooth translucent immunity shield bubble (activated during English quiz reload / spawn protection)
  const shieldBubble = new THREE.Mesh(
    new THREE.SphereGeometry(1.58, 22, 18),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  );
  shieldBubble.position.y = 1.25;
  shieldBubble.visible = false;
  root.add(shieldBubble);

  // Overhead nameplate & HP bar sprite
  const plateCanvas = document.createElement('canvas');
  plateCanvas.width = 512;
  plateCanvas.height = 160;
  const plateTex = new THREE.CanvasTexture(plateCanvas);
  plateTex.colorSpace = THREE.SRGBColorSpace;
  const plateSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: plateTex, transparent: true }));
  plateSprite.scale.set(2.5, 0.78, 1);
  plateSprite.position.set(0, 2.95, 0);
  root.add(plateSprite);

  const updateNameplate = (hp: number, shield: number, immune = false) => {
    const ctx = plateCanvas.getContext('2d')!;
    ctx.clearRect(0, 0, 512, 160);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    drawRoundedRect(ctx, 14, 12, 484, 136, 30);
    ctx.fill();
    ctx.lineWidth = 7;
    ctx.strokeStyle = immune ? '#facc15' : team === 'red' ? '#f43f5e' : '#38bdf8';
    ctx.stroke();

    ctx.fillStyle = team === 'red' ? '#f43f5e' : '#2563eb';
    drawRoundedRect(ctx, 30, 26, 114, 46, 16);
    ctx.fill();
    ctx.font = '900 22px "Poppins", system-ui, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(team === 'red' ? 'RED' : 'AI', 87, 49);

    ctx.font = '900 28px "Poppins", system-ui, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(callsign.toUpperCase().slice(0, 14), 312, 49);

    // Shield bar
    ctx.fillStyle = '#334155';
    drawRoundedRect(ctx, 32, 86, 448, 15, 7);
    ctx.fill();
    if (shield > 0) {
      ctx.fillStyle = '#38bdf8';
      drawRoundedRect(ctx, 32, 86, Math.max(12, (448 * Math.min(100, shield)) / 100), 15, 7);
      ctx.fill();
    }

    // HP bar
    ctx.fillStyle = '#334155';
    drawRoundedRect(ctx, 32, 110, 448, 22, 10);
    ctx.fill();
    if (hp > 0) {
      ctx.fillStyle = hp > 35 ? '#10b981' : '#f43f5e';
      drawRoundedRect(ctx, 32, 110, Math.max(14, (448 * Math.min(100, hp)) / 100), 22, 10);
      ctx.fill();
    }
    plateTex.needsUpdate = true;
  };
  updateNameplate(100, 100, false);

  root.userData = {
    bodyGroup,
    headGroup,
    leftLeg,
    rightLeg,
    markerGroup,
    markerBaseZ: 0.68,
    muzzleTip,
    muzzleFlash,
    shieldBubble,
    teamRing,
    plateSprite,
    updateNameplate,
    recoil: 0
  };
  return root;
}

// ============================================================================
// PLAYER'S EXACT ERAVERSE CHARACTER ARMED FOR PAINTBALL (NOT A HAMSTER)
// ============================================================================
export function buildAvatarPaintballFighter3D(
  avatarProfile: Record<string, any> | null | undefined,
  callsign: string,
  team: 'red' | 'blue' = 'red'
): THREE.Group {
  const root = new THREE.Group();
  const teamColor = team === 'red' ? 0xf43f5e : 0x2563eb;
  const prof = avatarProfile || {};

  // Reuse the exact EraVerse 3D avatar builder (hair, skin, clothes, hat/crown, glasses, wings, etc.)
  const built = buildRealisticCharacter3D(
    {
      ...prof,
      skinTone: prof.skinTone || prof.skinColor || '#f1c27d',
      topColor: prof.topColor || prof.shirtColor || '#10b981',
      bottomColor: prof.bottomColor || prof.pantsColor || '#1e293b',
      hatStyle: prof.hatStyle || prof.hatType || 'none',
      beltStyle: prof.beltStyle || prof.beltType || 'none',
      rideStyle: 'none',
      vehicleType: 'none'
    },
    'campus'
  );
  // Match arena visual height (~2.35m standing)
  built.root.scale.setScalar(1.08);
  root.add(built.root);

  // Paintball Marker Blaster mounted at right-side aim position facing +Z
  const markerGroup = new THREE.Group();
  markerGroup.position.set(0.38, 0.24, 0.44);
  const gunPrimary = new THREE.MeshPhysicalMaterial({
    color: teamColor,
    metalness: 0.65,
    roughness: 0.22,
    clearcoat: 0.85
  });
  const gunAccent = new THREE.MeshPhysicalMaterial({
    color: 0xfacc15,
    metalness: 0.72,
    roughness: 0.2,
    clearcoat: 0.8
  });
  const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.78), gunPrimary);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.062, 0.98, 12), gunAccent);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.04, 0.82);
  const hopper = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 12, 10),
    new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.6, roughness: 0.12, clearcoat: 0.9 })
  );
  hopper.scale.set(0.95, 0.85, 1.35);
  hopper.position.set(0, 0.32, 0.04);

  const muzzleTip = new THREE.Object3D();
  muzzleTip.position.set(0, 0.04, 1.35);

  const muzzleFlash = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.92 })
  );
  muzzleFlash.position.set(0, 0.04, 1.4);
  muzzleFlash.visible = false;

  markerGroup.add(receiver, barrel, hopper, muzzleTip, muzzleFlash);
  built.torsoGroup.add(markerGroup);

  // Raise right arm forward to hold the paintball marker cleanly
  built.rightArmGroup.rotation.x = -1.12;
  built.rightArmGroup.rotation.z = -0.14;

  // Team ground ring
  const teamRing = new THREE.Mesh(
    new THREE.RingGeometry(0.72, 0.94, 28),
    new THREE.MeshBasicMaterial({ color: teamColor, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
  );
  teamRing.rotation.x = -Math.PI / 2;
  teamRing.position.y = 0.04;
  root.add(teamRing);

  // Subtle bright translucent immunity shield bubble (quiz reload / spawn grace)
  const shieldBubble = new THREE.Mesh(
    new THREE.SphereGeometry(1.42, 22, 18),
    new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  );
  shieldBubble.position.y = 1.25;
  shieldBubble.visible = false;
  root.add(shieldBubble);

  root.userData = {
    isEraAvatar: true,
    hipsGroup: built.hipsGroup,
    defaultHipsY: built.hipsGroup.position.y,
    bodyGroup: built.torsoGroup,
    headGroup: built.headGroup,
    leftLeg: built.leftLegGroup,
    rightLeg: built.rightLegGroup,
    leftArm: built.leftArmGroup,
    rightArm: built.rightArmGroup,
    markerGroup,
    markerBaseZ: 0.44,
    muzzleTip,
    muzzleFlash,
    shieldBubble,
    callsign,
    recoil: 0
  };
  return root;
}

// ============================================================================
// SHARED 3D PAINTBALL MARKER GUN (FOR REAL PLAYER CHARACTERS & SHOOTERS)
// ============================================================================
export function createPaintballMarkerMesh(
  primaryHex: number = 0x10b981,
  accentHex: number = 0xfacc15
): {
  markerGroup: THREE.Group;
  muzzleTip: THREE.Object3D;
  muzzleFlash: THREE.Mesh;
} {
  const markerGroup = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: primaryHex,
    metalness: 0.42,
    roughness: 0.3
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    metalness: 0.55,
    roughness: 0.25
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.45,
    roughness: 0.45
  });
  const hopperMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    transparent: true,
    opacity: 0.72,
    roughness: 0.16,
    metalness: 0.08
  });

  // Pistol grip sits at local origin (0, 0, 0) so mounting markerGroup at RightHand seats the hand right around the handle!
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.28, 0.13), darkMat);
  grip.position.set(0, -0.02, 0);
  grip.rotation.x = 0.22;
  const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.2, 0.72), bodyMat);
  receiver.position.set(0, 0.19, 0.16);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.056, 0.92, 10), accentMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.23, 0.92);
  const barrelTip = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.14, 10), darkMat);
  barrelTip.rotation.x = Math.PI / 2;
  barrelTip.position.set(0, 0.23, 1.34);
  const foregrip = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.22, 0.13), darkMat);
  foregrip.position.set(0, 0.04, 0.46);
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.34, 10), darkMat);
  tank.rotation.x = Math.PI / 2;
  tank.position.set(0, 0.09, -0.26);
  const hopper = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), hopperMat);
  hopper.scale.set(0.88, 0.8, 1.26);
  hopper.position.set(0, 0.46, 0.18);

  const muzzleTip = new THREE.Object3D();
  muzzleTip.position.set(0, 0.23, 1.46);

  const muzzleFlash = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.92 })
  );
  muzzleFlash.position.set(0, 0.23, 1.52);
  muzzleFlash.visible = false;

  markerGroup.add(receiver, barrel, barrelTip, grip, foregrip, tank, hopper, muzzleTip, muzzleFlash);
  return { markerGroup, muzzleTip, muzzleFlash };
}

// ============================================================================
// WORLD-SPACE TWO-HANDED PAINTBALL GUN POSE SOLVER (WORKS ON ALL MIXAMO GLBs)
// ============================================================================
export interface CachedArmBones {
  rightArm: THREE.Object3D | null;
  rightForeArm: THREE.Object3D | null;
  rightHand: THREE.Object3D | null;
  leftArm: THREE.Object3D | null;
  leftForeArm: THREE.Object3D | null;
  leftHand: THREE.Object3D | null;
}

export function findMixamoArmBones(root: THREE.Object3D): CachedArmBones {
  const res: CachedArmBones = {
    rightArm: null,
    rightForeArm: null,
    rightHand: null,
    leftArm: null,
    leftForeArm: null,
    leftHand: null
  };
  root.traverse((obj) => {
    const nm = obj.name || '';
    if (!nm) return;
    if (!res.rightArm && /RightArm$/i.test(nm)) res.rightArm = obj;
    else if (!res.rightForeArm && /RightForeArm$/i.test(nm)) res.rightForeArm = obj;
    else if (!res.rightHand && /RightHand$/i.test(nm)) res.rightHand = obj;
    else if (!res.leftArm && /LeftArm$/i.test(nm)) res.leftArm = obj;
    else if (!res.leftForeArm && /LeftForeArm$/i.test(nm)) res.leftForeArm = obj;
    else if (!res.leftHand && /LeftHand$/i.test(nm)) res.leftHand = obj;
  });
  return res;
}

// Pre-allocated scratch math objects (zero allocations per frame)
const _pbBodyQ = new THREE.Quaternion();
const _pbWorldFwd = new THREE.Vector3();
const _pbWorldRight = new THREE.Vector3();
const _pbWorldUp = new THREE.Vector3();
const _pbTargetDir = new THREE.Vector3();
const _pbCurDir = new THREE.Vector3();
const _pbBPos = new THREE.Vector3();
const _pbCPos = new THREE.Vector3();
const _pbDeltaQ = new THREE.Quaternion();
const _pbParentQ = new THREE.Quaternion();
const _pbParentQInv = new THREE.Quaternion();
const _pbBoneQ = new THREE.Quaternion();
const _pbNewWorldQ = new THREE.Quaternion();
const _pbHandLocal = new THREE.Vector3();
const _pbForegripWorld = new THREE.Vector3();

function alignBoneToWorldDir(
  bone: THREE.Object3D,
  childBone: THREE.Object3D,
  targetWorldDir: THREE.Vector3
): void {
  bone.updateWorldMatrix(true, true);
  bone.getWorldPosition(_pbBPos);
  childBone.getWorldPosition(_pbCPos);
  _pbCurDir.subVectors(_pbCPos, _pbBPos);
  if (_pbCurDir.lengthSq() < 1e-6) return;
  _pbCurDir.normalize();
  _pbDeltaQ.setFromUnitVectors(_pbCurDir, targetWorldDir);
  if (bone.parent) {
    bone.parent.getWorldQuaternion(_pbParentQ);
    bone.getWorldQuaternion(_pbBoneQ);
    _pbNewWorldQ.multiplyQuaternions(_pbDeltaQ, _pbBoneQ);
    _pbParentQInv.copy(_pbParentQ).invert();
    bone.quaternion.multiplyQuaternions(_pbParentQInv, _pbNewWorldQ);
  } else {
    bone.quaternion.premultiply(_pbDeltaQ);
  }
  bone.updateWorldMatrix(true, true);
}

/**
 * Raises the character's right arm to grip the paintball marker handle on the RIGHT side (-X when facing +Z),
 * snaps markerGroup straight onto the posed RightHand bone, and guides the left hand toward the foregrip.
 */
export function poseCharacterHoldingPaintballGun(
  bodyGroup: THREE.Group,
  markerGroup: THREE.Group,
  bones: CachedArmBones | null,
  recoilAmount = 0,
  aimPitch = 0
): void {
  if (!bones || !bones.rightArm || !bones.rightForeArm || !bones.rightHand) {
    // Fallback while GLB is still downloading: right side (-X) at chest height facing +Z
    markerGroup.position.set(-0.36, 1.18, 0.36 - recoilAmount * 0.14);
    markerGroup.rotation.set(THREE.MathUtils.clamp(-aimPitch * 0.6, -0.35, 0.35), 0, 0);
    return;
  }

  bodyGroup.updateMatrixWorld(true);
  bodyGroup.getWorldQuaternion(_pbBodyQ);
  _pbWorldFwd.set(0, 0, 1).applyQuaternion(_pbBodyQ).normalize();
  // Facing +Z with +Y up: character's RIGHT side is -X
  _pbWorldRight.set(-1, 0, 0).applyQuaternion(_pbBodyQ).normalize();
  _pbWorldUp.set(0, 1, 0).applyQuaternion(_pbBodyQ).normalize();

  const pitchLift = THREE.MathUtils.clamp(-aimPitch * 0.45, -0.3, 0.3);

  // 1. Right upper arm: forward, slightly down, slightly outward right
  _pbTargetDir
    .set(0, 0, 0)
    .addScaledVector(_pbWorldFwd, 0.72)
    .addScaledVector(_pbWorldUp, -0.52 + pitchLift * 0.4)
    .addScaledVector(_pbWorldRight, 0.28)
    .normalize();
  alignBoneToWorldDir(bones.rightArm, bones.rightForeArm, _pbTargetDir);

  // 2. Right forearm: straight forward along gun line so grip sits comfortably in front of right shoulder
  _pbTargetDir
    .set(0, 0, 0)
    .addScaledVector(_pbWorldFwd, 0.96)
    .addScaledVector(_pbWorldUp, 0.18 + pitchLift * 0.6)
    .addScaledVector(_pbWorldRight, -0.14)
    .normalize();
  alignBoneToWorldDir(bones.rightForeArm, bones.rightHand, _pbTargetDir);

  // 3. Snap paintball marker pistol grip directly inside RightHand bone
  bodyGroup.updateMatrixWorld(true);
  bones.rightHand.getWorldPosition(_pbHandLocal);
  bodyGroup.worldToLocal(_pbHandLocal);
  markerGroup.position.set(
    _pbHandLocal.x,
    _pbHandLocal.y - 0.02,
    _pbHandLocal.z - recoilAmount * 0.14
  );
  markerGroup.rotation.set(THREE.MathUtils.clamp(pitchLift, -0.35, 0.35), 0, 0);
  markerGroup.updateMatrixWorld(true);

  // 4. Left arm reaches across to support the foregrip (two-handed shooter stance!)
  if (bones.leftArm && bones.leftForeArm && bones.leftHand) {
    _pbTargetDir
      .set(0, 0, 0)
      .addScaledVector(_pbWorldFwd, 0.78)
      .addScaledVector(_pbWorldUp, -0.34 + pitchLift * 0.3)
      .addScaledVector(_pbWorldRight, 0.46)
      .normalize();
    alignBoneToWorldDir(bones.leftArm, bones.leftForeArm, _pbTargetDir);

    _pbForegripWorld.set(0, 0.04, 0.46);
    markerGroup.localToWorld(_pbForegripWorld);
    bones.leftForeArm.getWorldPosition(_pbBPos);
    _pbTargetDir.subVectors(_pbForegripWorld, _pbBPos);
    if (_pbTargetDir.lengthSq() > 1e-4) {
      _pbTargetDir.normalize();
      alignBoneToWorldDir(bones.leftForeArm, bones.leftHand, _pbTargetDir);
    }
  }
}

// ============================================================================
// HAMSTERENGLISH.ONLINE SHOOTER GLB CHARACTERS (red-shooter & green-shooter)
// ============================================================================
export type ShooterGlbKind = 'red' | 'green';

interface LoadedShooterTemplate {
  scene: THREE.Object3D;
  clips: THREE.AnimationClip[];
  scale: number;
  offsetY: number;
}

const shooterGlbLoader = new GLTFLoader();
const shooterTemplateCache = new Map<ShooterGlbKind, LoadedShooterTemplate>();
const shooterTemplatePromises = new Map<ShooterGlbKind, Promise<LoadedShooterTemplate>>();

const SHOOTER_GLB_URLS: Record<ShooterGlbKind, string> = {
  red: '/models/red-shooter.glb?v=26anims',
  green: '/models/green-shooter.glb?v=26anims'
};

function loadShooterTemplate(kind: ShooterGlbKind): Promise<LoadedShooterTemplate> {
  const cached = shooterTemplateCache.get(kind);
  if (cached) return Promise.resolve(cached);
  const pending = shooterTemplatePromises.get(kind);
  if (pending) return pending;

  const p = shooterGlbLoader.loadAsync(SHOOTER_GLB_URLS[kind]).then((gltf) => {
    const rawRoot = gltf.scene;
    rawRoot.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(rawRoot);
    const rawH = Math.max(0.01, box.max.y - box.min.y);
    const targetHeight = 2.48;
    const scale = targetHeight / rawH;
    const offsetY = -box.min.y * scale;
    const tpl: LoadedShooterTemplate = {
      scene: rawRoot,
      clips: gltf.animations || [],
      scale,
      offsetY
    };
    shooterTemplateCache.set(kind, tpl);
    return tpl;
  });
  shooterTemplatePromises.set(kind, p);
  return p;
}

export function preloadShooterGlbTemplates(): void {
  loadShooterTemplate('red').catch(() => {});
  loadShooterTemplate('green').catch(() => {});
}

function findShooterClip(clips: THREE.AnimationClip[], patterns: string[]): THREE.AnimationClip | null {
  for (const pat of patterns) {
    const lower = pat.toLowerCase();
    const hit = clips.find((c) => c.name.toLowerCase().includes(lower));
    if (hit) return hit;
  }
  return clips[0] || null;
}

function buildShooterNameplate(callsign: string, accentHex: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 300;
  canvas.height = 84;
  const ctx = canvas.getContext('2d')!;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(3.2, 0.9, 1);
  sprite.position.y = 3.2;

  const update = (hp: number, shield: number) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
    ctx.beginPath();
    ctx.roundRect(14, 6, 272, 72, 16);
    ctx.fill();
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(callsign.slice(0, 18), 150, 34);

    // Shield bar
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(36, 44, 228, 9);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(36, 44, 228 * Math.max(0, Math.min(1, shield / 100)), 9);
    // HP bar
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.fillRect(36, 58, 228, 11);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(36, 58, 228 * Math.max(0, Math.min(1, hp / 100)), 11);
    tex.needsUpdate = true;
  };
  update(100, 100);
  return { sprite, update, dispose: () => { tex.dispose(); mat.dispose(); } };
}

export function buildGlbShooterFighter3D(
  kind: ShooterGlbKind,
  callsign: string
): THREE.Group {
  const root = new THREE.Group();
  const isRed = kind === 'red';
  const colorHex = isRed ? 0xf43f5e : 0x10b981;
  const accentStr = isRed ? '#fb7185' : '#34d399';

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  // Brief loading silhouette until red-shooter.glb / green-shooter.glb finishes downloading/cloning
  const placeholder = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.42, 1.3, 6, 10),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.55 })
  );
  placeholder.position.y = 1.15;
  bodyGroup.add(placeholder);

  // Team ring at feet
  const teamRing = new THREE.Mesh(
    new THREE.RingGeometry(0.76, 1.0, 26),
    new THREE.MeshBasicMaterial({ color: colorHex, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
  );
  teamRing.rotation.x = -Math.PI / 2;
  teamRing.position.y = 0.04;
  root.add(teamRing);

  // Paintball marker gun initially on RIGHT side (-X facing +Z), snapped into RightHand bone once GLB loads
  const gun = createPaintballMarkerMesh(colorHex, isRed ? 0xfacc15 : 0x38bdf8);
  gun.markerGroup.position.set(-0.36, 1.18, 0.36);
  bodyGroup.add(gun.markerGroup);

  // Floating nameplate + HP/Shield bar
  const plate = buildShooterNameplate(callsign, accentStr);
  root.add(plate.sprite);

  let disposed = false;
  let mixer: THREE.AnimationMixer | null = null;
  let armBones: CachedArmBones | null = null;
  let activeState = 'idle';
  const actions: Record<string, THREE.AnimationAction> = {};

  const setAnimState = (next: 'idle' | 'run' | 'walk' | 'shoot' | 'jump' | 'hit' | 'defeat') => {
    if (!mixer || activeState === next) return;
    const prevAct = actions[activeState];
    const nextAct = actions[next] || actions.idle;
    if (!nextAct) return;
    nextAct.reset();
    nextAct.setEffectiveWeight(1);
    nextAct.play();
    if (prevAct && prevAct !== nextAct) {
      prevAct.crossFadeTo(nextAct, 0.14, false);
    }
    activeState = next;
  };

  const attachTemplate = (tpl: LoadedShooterTemplate) => {
    if (disposed) return;
    const clone = SkeletonUtils.clone(tpl.scene);
    clone.scale.setScalar(tpl.scale);
    clone.position.y = tpl.offsetY;
    clone.traverse((obj: any) => {
      if (obj.isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = false;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m: any) => {
          if (m && typeof m.envMapIntensity === 'number') m.envMapIntensity = 0.45;
        });
      }
    });
    placeholder.visible = false;
    bodyGroup.add(clone);

    mixer = new THREE.AnimationMixer(clone);
    const clips = tpl.clips;
    const runClip = findShooterClip(clips, ['run.001', 'run', 'walk.001', 'walk']);
    const walkClip = findShooterClip(clips, ['walk.001', 'walk', 'run.001']);
    const shootClip = findShooterClip(clips, ['shoot.001', 'fire.001', 'shoot']);
    const jumpClip = findShooterClip(clips, ['jump.001', 'jump']);
    const hitClip = findShooterClip(clips, ['hit_to_body_02', 'hit_to_body_01', 'hit_to_side']);
    const defeatClip = findShooterClip(clips, ['defeat_02', 'defeat_03', 'fall.001']);
    const idleClip = findShooterClip(clips, ['agree.001', 'greet_04', 'walk.001', 'run.001']);

    if (idleClip) actions.idle = mixer.clipAction(idleClip);
    if (walkClip) actions.walk = mixer.clipAction(walkClip);
    if (runClip) actions.run = mixer.clipAction(runClip);
    if (shootClip) actions.shoot = mixer.clipAction(shootClip);
    if (jumpClip) actions.jump = mixer.clipAction(jumpClip);
    if (hitClip) actions.hit = mixer.clipAction(hitClip);
    if (defeatClip) actions.defeat = mixer.clipAction(defeatClip);

    const startAct = actions.run || actions.idle;
    if (startAct) {
      startAct.play();
      activeState = actions.run ? 'run' : 'idle';
    }
    root.userData.glbMixer = mixer;
    root.userData.hasGlbModel = true;
    armBones = findMixamoArmBones(clone);
    root.userData.armBones = armBones;
  };

  loadShooterTemplate(kind).then(attachTemplate).catch(() => {});

  root.userData = {
    isGlbShooter: true,
    shooterKind: kind,
    bodyGroup,
    markerGroup: gun.markerGroup,
    markerBaseZ: 0.36,
    muzzleTip: gun.muzzleTip,
    muzzleFlash: gun.muzzleFlash,
    teamRing,
    plateSprite: plate.sprite,
    updateNameplate: plate.update,
    callsign,
    recoil: 0,
    setAnimState,
    updateAnimation: (dt: number, moving: boolean, airborne: boolean) => {
      if (mixer) {
        const rec = typeof root.userData.recoil === 'number' ? root.userData.recoil : 0;
        const desired = airborne ? 'jump' : rec > 0.2 ? 'shoot' : moving ? 'run' : 'idle';
        setAnimState(desired);
        mixer.update(Math.min(dt, 0.05));
      }
      const rec = typeof root.userData.recoil === 'number' ? root.userData.recoil : 0;
      if (rec > 0) {
        root.userData.recoil = Math.max(0, rec - dt * 7);
        gun.muzzleFlash.visible = root.userData.recoil > 0.55;
      } else {
        gun.muzzleFlash.visible = false;
      }
      poseCharacterHoldingPaintballGun(bodyGroup, gun.markerGroup, armBones, root.userData.recoil, 0);
    },
    dispose: () => {
      disposed = true;
      if (mixer) {
        mixer.stopAllAction();
        mixer = null;
      }
      plate.dispose();
    }
  };
  return root;
}

// ============================================================================
// CAMPUS EXTERIOR 3D LANDMARK: MEGA STADIUM ARENA (NEXT TO ERA TENNIS COURT)
// ============================================================================
export const CAMPUS_MEGA_STADIUM_CENTER = { x: 76, z: -69 };
export const CAMPUS_MEGA_STADIUM_ENTRANCE = { x: 76, z: -48.5 };

export interface CampusMegaStadiumHandle {
  group: THREE.Group;
  portalRing: THREE.Mesh;
  update: (elapsed: number, dt: number) => void;
  colliders: Array<{ minX: number; maxX: number; minZ: number; maxZ: number }>;
}

export function buildCampusMegaStadiumLandmark(): CampusMegaStadiumHandle {
  const group = new THREE.Group();
  group.position.set(CAMPUS_MEGA_STADIUM_CENTER.x, 0, CAMPUS_MEGA_STADIUM_CENTER.z);

  const arenaW = 36;
  const arenaD = 32;
  const ribBump = getInflatableBumpTexture();
  const glossy = (hex: number, rough = 0.2) =>
    new THREE.MeshPhysicalMaterial({
      color: hex,
      bumpMap: ribBump,
      bumpScale: 0.02,
      roughness: rough,
      metalness: 0.08,
      clearcoat: 0.85
    });

  // 1. Connecting paved walkway from North edge of Era Tennis Court (Z=-38.5) to Stadium South Gate (Z=-53)
  const walkwayMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.65 });
  const walkway = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.14, 15.5), walkwayMat);
  walkway.position.set(0, 0.07, 23.0);
  walkway.receiveShadow = true;
  group.add(walkway);

  // Colored trim strips along walkway
  [-4.2, 4.2].forEach((wx) => {
    const curb = new THREE.Mesh(
      new THREE.BoxGeometry(0.35, 0.2, 15.5),
      new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.3 })
    );
    curb.position.set(wx, 0.1, 23.0);
    group.add(curb);
  });

  // 2. Vibrant Stadium Turf Floor
  const turfTex = createArenaTurfTexture();
  const turf = new THREE.Mesh(
    new THREE.PlaneGeometry(arenaW, arenaD),
    new THREE.MeshStandardMaterial({ map: turfTex, roughness: 0.82 })
  );
  turf.rotation.x = -Math.PI / 2;
  turf.position.y = 0.06;
  turf.receiveShadow = true;
  group.add(turf);

  // Perimeter low stadium barrier walls (with wide 11-unit South Entrance opening!)
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.35 });

  // North, West, East perimeter walls
  const addBarrier = (x: number, z: number, w: number, d: number) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, 1.35, d), wallMat);
    b.position.set(x, 0.675, z);
    const c = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, 0.24, d + 0.12), capMat);
    c.position.set(x, 1.44, z);
    group.add(b, c);
  };
  addBarrier(0, -arenaD / 2, arenaW, 0.7); // North
  addBarrier(-arenaW / 2, 0, 0.7, arenaD); // West
  addBarrier(arenaW / 2, 0, 0.7, arenaD); // East
  // South wall left & right of wide entrance opening (gap from X=-5.5 to X=+5.5)
  addBarrier(-11.75, arenaD / 2, 12.5, 0.7);
  addBarrier(11.75, arenaD / 2, 12.5, 0.7);

  // 3. Multi-tier Colorful Grandstands (West, East, North) with animated cheering spectators!
  const tierColors = [0xec4899, 0x06b6d4, 0x9333ea, 0x2563eb, 0xfacc15];
  const specColors = [0xf43f5e, 0x38bdf8, 0xfacc15, 0x4ade80, 0xc084fc, 0xfb923c];
  const crowdRows: THREE.Group[] = [];
  const specGeo = new THREE.CapsuleGeometry(0.24, 0.36, 4, 8);

  const buildStand = (sx: number, sz: number, width: number, rotY: number) => {
    const stand = new THREE.Group();
    stand.position.set(sx, 0, sz);
    stand.rotation.y = rotY;
    for (let t = 0; t < 5; t++) {
      const h = 1.4 + t * 1.35;
      const zOff = -t * 1.45;
      const step = new THREE.Mesh(new THREE.BoxGeometry(width, h, 1.4), glossy(tierColors[t % tierColors.length], 0.28));
      step.position.set(0, h / 2, zOff);
      stand.add(step);

      if (t % 2 === 1) {
        const row = new THREE.Group();
        row.position.set(0, h + 0.35, zOff);
        row.userData.baseY = h + 0.35;
        row.userData.phase = t * 1.3 + sx * 0.1;
        for (let cx = -width * 0.42; cx <= width * 0.42; cx += 2.6) {
          const fan = new THREE.Mesh(
            specGeo,
            new THREE.MeshStandardMaterial({
              color: specColors[Math.abs(Math.round(cx + t * 5)) % specColors.length],
              roughness: 0.45
            })
          );
          fan.position.set(cx, 0, 0);
          row.add(fan);
        }
        stand.add(row);
        crowdRows.push(row);
      }
    }
    group.add(stand);
  };

  buildStand(-arenaW / 2 - 1.2, 0, 26, Math.PI / 2); // West bleachers
  buildStand(arenaW / 2 + 1.2, 0, 26, -Math.PI / 2); // East bleachers

  // Clean low entrance bollards flanking the open South Gateway (no floating roofs or blocking signage)
  [-5.8, 5.8].forEach((px, idx) => {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.65, 2.2, 14),
      glossy(idx === 0 ? 0xec4899 : 0x38bdf8, 0.22)
    );
    post.position.set(px, 1.1, arenaD / 2);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 10), glossy(0xfacc15, 0.2));
    orb.position.set(px, 2.4, arenaD / 2);
    group.add(post, orb);
  });

  // Glowing floor entry portal ring right inside the South Entrance
  const portalRing = new THREE.Mesh(
    new THREE.RingGeometry(2.6, 3.4, 32),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
  );
  portalRing.rotation.x = -Math.PI / 2;
  portalRing.position.set(0, 0.12, arenaD / 2 - 2.4);
  group.add(portalRing);

  // 6. Scaled Center Multi-Deck Fortress, Inflatable PRO X Bunkers & Bounce Trampolines (mirrors interior 1:1)
  const centerDeck = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.4, 8.2), glossy(0x2563eb, 0.22));
  centerDeck.position.set(0, 3.1, -1.5);
  group.add(centerDeck);

  // Matching upper purple tier & yellow front ramps seen inside Mega Stadium
  const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.36, 4.6), glossy(0x9333ea, 0.2));
  upperDeck.position.set(0, 5.6, -1.5);
  group.add(upperDeck);

  [-2.9, 2.9].forEach((rx) => {
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.26, 4.4), glossy(0xfacc15, 0.2));
    ramp.position.set(rx, 1.55, 4.3);
    ramp.rotation.x = Math.atan2(3.1, 3.8);
    group.add(ramp);
  });

  [
    [-5.0, -5.0, 0xec4899],
    [5.0, -5.0, 0x2563eb],
    [-5.0, 2.0, 0x9333ea],
    [5.0, 2.0, 0x06b6d4]
  ].forEach(([tx, tz, col]) => {
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.0, 7.6, 14), glossy(col, 0.18));
    tower.position.set(tx, 3.8, tz);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.14, 8, 16), glossy(0xfacc15, 0.16));
    ring.rotation.x = Math.PI / 2;
    ring.position.set(tx, 5.2, tz);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(1.02, 12, 10), glossy(0xfacc15, 0.16));
    cap.position.set(tx, 7.8, tz);
    group.add(tower, ring, cap);
  });

  // Matching mini color-block stacks & bounce trampolines visible from outside
  [
    [-10.5, -11.0, 0.3],
    [10.5, -11.0, -0.3]
  ].forEach(([sx, sz, rotY]) => {
    const sg = new THREE.Group();
    sg.position.set(sx, 0, sz);
    sg.rotation.y = rotY;
    [0xec4899, 0x38bdf8, 0xfacc15].forEach((col, i) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(2.2 - i * 0.2, 0.72, 1.2), glossy(col, 0.2));
      b.position.y = 0.36 + i * 0.7;
      sg.add(b);
    });
    group.add(sg);
  });

  [
    [-7.8, -8.5, 0xec4899],
    [7.8, -8.5, 0x2563eb]
  ].forEach(([tx, tz, col]) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.18, 8, 18), glossy(col, 0.18));
    rim.rotation.x = Math.PI / 2;
    rim.position.set(tx, 0.32, tz);
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.95, 0.12, 16),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 })
    );
    pad.position.set(tx, 0.28, tz);
    group.add(rim, pad);
  });

  // Inflatable PRO CAN & DORITO bunkers visible from the Tennis Court!
  const proCanMat1 = new THREE.MeshPhysicalMaterial({
    map: createInflatableBunkerTexture('#ec4899', '#2563eb', '#fef08a', 'PRO CAN'),
    bumpMap: ribBump,
    bumpScale: 0.03,
    clearcoat: 0.9,
    roughness: 0.2
  });
  const proCanMat2 = new THREE.MeshPhysicalMaterial({
    map: createInflatableBunkerTexture('#06b6d4', '#9333ea', '#bae6fd', 'PRO X'),
    bumpMap: ribBump,
    bumpScale: 0.03,
    clearcoat: 0.9,
    roughness: 0.2
  });
  const doritoMat = new THREE.MeshPhysicalMaterial({
    map: createInflatableBunkerTexture('#10b981', '#facc15', '#ffffff', 'DORITO'),
    bumpMap: ribBump,
    bumpScale: 0.03,
    clearcoat: 0.9,
    roughness: 0.2
  });

  [
    [-11.5, -7.5, proCanMat1],
    [11.5, -7.5, proCanMat2],
    [-11.5, 6.5, proCanMat2],
    [11.5, 6.5, proCanMat1]
  ].forEach(([bx, bz, mat]) => {
    const can = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.5, 3.0, 16), mat as THREE.Material);
    can.position.set(bx as number, 1.5, bz as number);
    group.add(can);
  });

  [
    [-7.5, 8.2],
    [7.5, 8.2]
  ].forEach(([dx, dz]) => {
    const dor = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.8, 3.1, 3), doritoMat);
    dor.position.set(dx, 1.55, dz);
    group.add(dor);
  });

  // Mini spinning sweeper inside the arena preview
  const sweeperPivot = new THREE.Group();
  sweeperPivot.position.set(0, 1.15, 6.5);
  const sweeperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 6.2, 8, 12), glossy(0xfacc15, 0.16));
  sweeperArm.rotation.z = Math.PI / 2;
  sweeperPivot.add(sweeperArm);
  group.add(sweeperPivot);

  // Two floating festive stadium balloons above the arena
  const balloons: Array<{ g: THREE.Group; baseY: number; phase: number }> = [];
  [
    { x: -16, y: 22, z: -12, c1: 0xec4899, c2: 0xfacc15 },
    { x: 16, y: 24, z: -10, c1: 0x2563eb, c2: 0x38bdf8 }
  ].forEach((b, idx) => {
    const bg = new THREE.Group();
    bg.position.set(b.x, b.y, b.z);
    const env = new THREE.Mesh(new THREE.SphereGeometry(2.4, 16, 14), glossy(b.c1, 0.22));
    env.scale.set(1, 1.24, 1);
    const band = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.3, 8, 20), glossy(b.c2, 0.2));
    band.rotation.x = Math.PI / 2;
    const basket = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.75, 0.95),
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.75 })
    );
    basket.position.y = -3.4;
    bg.add(env, band, basket);
    group.add(bg);
    balloons.push({ g: bg, baseY: b.y, phase: idx * 2.1 });
  });

  // Two showcase Hamster Fighters patrolling inside the exterior stadium!
  const redFighter = buildHamsterFighter3D(HAMSTER_SKINS[3], 'RED CAPTAIN', 'red');
  redFighter.scale.setScalar(0.88);
  redFighter.position.set(-7.5, 0, -1.5);
  const blueFighter = buildHamsterFighter3D(HAMSTER_SKINS[1], 'AI CHAMPION', 'blue');
  blueFighter.scale.setScalar(0.88);
  blueFighter.position.set(7.5, 0, -1.5);
  group.add(redFighter, blueFighter);

  const cx = CAMPUS_MEGA_STADIUM_CENTER.x;
  const cz = CAMPUS_MEGA_STADIUM_CENTER.z;
  const colliders = [
    // West grandstand collider
    { minX: cx - arenaW / 2 - 8.5, maxX: cx - arenaW / 2 + 0.6, minZ: cz - arenaD / 2, maxZ: cz + arenaD / 2 },
    // East grandstand collider
    { minX: cx + arenaW / 2 - 0.6, maxX: cx + arenaW / 2 + 8.5, minZ: cz - arenaD / 2, maxZ: cz + arenaD / 2 },
    // North scoreboard wall collider
    { minX: cx - arenaW / 2, maxX: cx + arenaW / 2, minZ: cz - arenaD / 2 - 2.5, maxZ: cz - arenaD / 2 + 0.6 },
    // South left & right walls (leaving wide entrance gap at X in [cx - 5.5, cx + 5.5]!)
    { minX: cx - arenaW / 2, maxX: cx - 5.6, minZ: cz + arenaD / 2 - 0.6, maxZ: cz + arenaD / 2 + 0.8 },
    { minX: cx + 5.6, maxX: cx + arenaW / 2, minZ: cz + arenaD / 2 - 0.6, maxZ: cz + arenaD / 2 + 0.8 }
  ];

  const update = (elapsed: number, dt: number) => {
    sweeperPivot.rotation.y += dt * 1.45;
    portalRing.scale.setScalar(1 + Math.sin(elapsed * 4.2) * 0.08);
    for (let i = 0; i < crowdRows.length; i++) {
      const r = crowdRows[i];
      r.position.y = (r.userData.baseY || 2) + Math.abs(Math.sin(elapsed * 4.2 + (r.userData.phase || 0))) * 0.22;
    }
    for (let i = 0; i < balloons.length; i++) {
      const b = balloons[i];
      b.g.position.y = b.baseY + Math.sin(elapsed * 1.2 + b.phase) * 1.4;
      b.g.rotation.y = Math.sin(elapsed * 0.5 + b.phase) * 0.35;
    }
    // Showcase bots strafe playfully inside the arena
    redFighter.position.z = -1.5 + Math.sin(elapsed * 1.5) * 4.2;
    redFighter.rotation.y = Math.PI / 2 + Math.sin(elapsed * 1.2) * 0.25;
    blueFighter.position.z = -1.5 - Math.sin(elapsed * 1.5) * 4.2;
    blueFighter.rotation.y = -Math.PI / 2 - Math.sin(elapsed * 1.2) * 0.25;
  };

  return { group, portalRing, update, colliders };
}
