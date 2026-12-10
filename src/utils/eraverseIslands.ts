import * as THREE from 'three';

export type FishingZoneId = 'beach' | 'coral_cove' | 'emerald_atoll' | 'golden_reef';
export type IslandId = 'coral_cove' | 'emerald_atoll' | 'golden_reef';
export type BoatKey =
  | 'port_coral_cove'
  | 'port_emerald_atoll'
  | 'port_golden_reef'
  | 'island_coral_cove'
  | 'island_emerald_atoll'
  | 'island_golden_reef';

export interface IslandBoatColorTheme {
  label: string;
  hullHex: number;
  stripeHex: number;
  roofHex: number;
  accentHex: number;
  signBg: string;
  signBorder: string;
  swatchClass: string;
  boatColorName: string;
}

export const ISLAND_BOAT_THEMES: Record<IslandId, IslandBoatColorTheme> = {
  coral_cove: {
    label: 'Coral Ferry',
    hullHex: 0x0891b2,
    stripeHex: 0xfb7185,
    roofHex: 0xf43f5e,
    accentHex: 0x67e8f9,
    signBg: '#0e7490',
    signBorder: '#fb7185',
    swatchClass: 'bg-cyan-500 border-rose-300',
    boatColorName: 'Coral & Turquoise'
  },
  emerald_atoll: {
    label: 'Emerald Cruiser',
    hullHex: 0x065f46,
    stripeHex: 0x34d399,
    roofHex: 0x10b981,
    accentHex: 0xa7f3d0,
    signBg: '#065f46',
    signBorder: '#34d399',
    swatchClass: 'bg-emerald-500 border-emerald-200',
    boatColorName: 'Emerald & Mint'
  },
  golden_reef: {
    label: 'Royal Gold Yacht',
    hullHex: 0x1e1b4b,
    stripeHex: 0xf59e0b,
    roofHex: 0xd97706,
    accentHex: 0xfde047,
    signBg: '#78350f',
    signBorder: '#fbbf24',
    swatchClass: 'bg-amber-400 border-indigo-900',
    boatColorName: 'Royal Navy & Gold'
  }
};

export interface IslandSpec {
  id: IslandId;
  name: string;
  tierLabel: string;
  ticketPrice: number;
  maxFishPrice: number;
  rareTag?: string;
  emoji: string;
  accentHex: string;
  badgeClass: string;
  centerX: number;
  centerZ: number;
  walkRadius: number;
  dockX: number;
  dockZ: number;
  /** Port slip X position on the Mainland 3-Slip Marina */
  portSlipX: number;
  portSlipBoatZ: number;
  /** Arrival berth on west side of the island jetty (for incoming Port boat) */
  arrivalBoatX: number;
  arrivalBoatZ: number;
  /** Permanent home berth on east side of the island jetty (for Island's own Return boat) */
  islandBoatX: number;
  islandBoatZ: number;
  dockMinX: number;
  dockMaxX: number;
  dockMinZ: number;
  dockMaxZ: number;
  obstacles: Array<{ x: number; z: number; radius: number }>;
}

export const MAINLAND_PORT_SPEC = {
  name: 'Era Island Port',
  x: -20,
  dockStartZ: 122,
  dockEndZ: 147,
  dockHalfWidth: 5.0,
  /** Wide 4-berth marina apron at south end of Port (3 Island Departure Slips + 1 West Return Berth) */
  marinaMinX: -38.0,
  marinaMaxX: -7.5,
  marinaStartZ: 139.5,
  marinaEndZ: 147.0,
  /** Boarding gate Z line right past the Port Attendant booth */
  gateZ: 138.8,
  boothX: -23.6,
  boothZ: 131.5,
  attendantX: -21.0,
  attendantZ: 131.8,
  /** Where player stands when returning to mainland port (in front of attendant) */
  playerSpawnX: -20,
  playerSpawnZ: 136.0,
  /** Dedicated West Return Berth coordinates for returning Island boats (collision-free from the 3 departure slips) */
  returnDropoffBoatX: -35.2,
  returnDropoffBoatZ: 151.4
} as const;

export interface BoatPassengerSeatOffset {
  x: number;
  y: number;
  z: number;
  row: number;
  side: 'port' | 'starboard';
}

/**
 * Local-space seat offsets for 6 passengers aboard the Multi-Passenger Ferry Cruiser
 * (3 rows of twin Port & Starboard seats facing forward +Z with a central walking aisle).
 */
export const BOAT_PASSENGER_SEAT_OFFSETS: ReadonlyArray<BoatPassengerSeatOffset> = [
  { x: -0.84, y: 1.38, z: -0.58, row: 0, side: 'port' },
  { x: 0.84, y: 1.38, z: -0.58, row: 0, side: 'starboard' },
  { x: -0.84, y: 1.38, z: -1.56, row: 1, side: 'port' },
  { x: 0.84, y: 1.38, z: -1.56, row: 1, side: 'starboard' },
  { x: -0.84, y: 1.38, z: -2.54, row: 2, side: 'port' },
  { x: 0.84, y: 1.38, z: -2.54, row: 2, side: 'starboard' }
];

/**
 * Evaluates a smooth C2-continuous quadratic Bezier boat trajectory with quintic ease-in-out,
 * continuous tangent heading, turn-induced roll banking, and speed-proportional bow pitch.
 */
export function evaluateSmoothBoatTrajectory(
  startX: number,
  startZ: number,
  startHeading: number,
  endX: number,
  endZ: number,
  endHeading: number,
  rawT: number,
  elapsed: number,
  phaseOff = 0
): {
  x: number;
  y: number;
  z: number;
  heading: number;
  pitch: number;
  roll: number;
  speedFactor: number;
} {
  const t = THREE.MathUtils.clamp(rawT, 0, 1);
  // Quintic C2 smoothstep: 0 velocity & 0 acceleration at both dock departure and arrival
  const u = t * t * t * (t * (t * 6 - 15) + 10);
  // Instantaneous normalized speed bell curve (0 at ends, 1.0 at mid-cruise)
  const speedFactor = Math.sin(t * Math.PI);

  const dx = endX - startX;
  const dz = endZ - startZ;
  const dist = Math.hypot(dx, dz);

  // Control point pulls straight out into open water along the channel before arcing into the target berth
  const midX = (startX + endX) * 0.5;
  const midZ = (startZ + endZ) * 0.5;
  const perpOffset = THREE.MathUtils.clamp(dx * 0.18, -10, 10);
  const ctrlX = midX + Math.sin(startHeading) * Math.min(12, dist * 0.22);
  const ctrlZ = midZ + (dz >= 0 ? -1 : 1) * Math.min(8, Math.abs(dx) * 0.14) + perpOffset * 0.15;

  const oneMinusU = 1 - u;
  const x = oneMinusU * oneMinusU * startX + 2 * oneMinusU * u * ctrlX + u * u * endX;
  const z = oneMinusU * oneMinusU * startZ + 2 * oneMinusU * u * ctrlZ + u * u * endZ;

  // Analytical Bezier tangent vector for smooth continuous heading
  const tx = 2 * oneMinusU * (ctrlX - startX) + 2 * u * (endX - ctrlX);
  const tz = 2 * oneMinusU * (ctrlZ - startZ) + 2 * u * (endZ - ctrlZ);
  const tangentHeading = Math.hypot(tx, tz) > 0.001 ? Math.atan2(tx, tz) : endHeading;

  // Shortest-angle blend helper
  const blendAngle = (a: number, b: number, alpha: number) => {
    let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return a + diff * alpha;
  };

  // Smoothly align from departure dock heading -> cruise tangent -> final berth heading
  let heading = tangentHeading;
  if (u < 0.16) {
    heading = blendAngle(startHeading, tangentHeading, u / 0.16);
  } else if (u > 0.82) {
    heading = blendAngle(tangentHeading, endHeading, (u - 0.82) / 0.18);
  }

  // Turn rate for subtle realistic hull banking into the curve
  let turnDelta = ((endHeading - tangentHeading + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (turnDelta < -Math.PI) turnDelta += Math.PI * 2;
  const bankAngle = THREE.MathUtils.clamp(- (tx * (endZ - startZ) - tz * (endX - startX)) * 0.00028, -0.065, 0.065) * speedFactor + turnDelta * 0.015 * speedFactor;

  const y = 0.06 + speedFactor * 0.06 + Math.sin(elapsed * 4.2 + phaseOff) * (0.05 + speedFactor * 0.045);
  const pitch = -0.055 * speedFactor + Math.cos(elapsed * 3.6 + phaseOff) * 0.022;
  const roll = bankAngle + Math.sin(elapsed * 2.9 + phaseOff) * 0.032;

  return { x, y, z, heading, pitch, roll, speedFactor };
}

export const PORT_FISH_MARKET_SPEC = {
  name: 'Port Fish Market',
  x: -9.2,
  z: 125.6,
  vendorX: -9.2,
  vendorZ: 125.3,
  interactX: -9.2,
  interactZ: 122.0
} as const;

export const FISHING_ISLANDS: IslandSpec[] = [
  {
    id: 'coral_cove',
    name: 'Coral Cove',
    tierLabel: 'Starter Island',
    ticketPrice: 20,
    maxFishPrice: 10,
    emoji: '🏝️',
    accentHex: '#06B6D4',
    badgeClass: 'bg-cyan-50 text-cyan-800 border-cyan-300',
    centerX: -76,
    centerZ: 216,
    walkRadius: 19.2,
    dockX: -76,
    dockZ: 196.2,
    portSlipX: -28.0,
    portSlipBoatZ: 151.4,
    arrivalBoatX: -79.4,
    arrivalBoatZ: 190.4,
    islandBoatX: -72.2,
    islandBoatZ: 190.4,
    dockMinX: -79.4,
    dockMaxX: -72.6,
    dockMinZ: 193.5,
    dockMaxZ: 202.0,
    obstacles: [
      { x: -84, z: 218, radius: 3.8 },
      { x: -67, z: 222, radius: 2.6 }
    ]
  },
  {
    id: 'emerald_atoll',
    name: 'Emerald Atoll',
    tierLabel: 'Deep Reef',
    ticketPrice: 50,
    maxFishPrice: 50,
    rareTag: 'Rare $50',
    emoji: '🌴',
    accentHex: '#10B981',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-300',
    centerX: -4,
    centerZ: 238,
    walkRadius: 21.2,
    dockX: -4,
    dockZ: 216.2,
    portSlipX: -20.0,
    portSlipBoatZ: 151.4,
    arrivalBoatX: -7.4,
    arrivalBoatZ: 210.4,
    islandBoatX: -0.2,
    islandBoatZ: 210.4,
    dockMinX: -7.4,
    dockMaxX: -0.6,
    dockMinZ: 213.5,
    dockMaxZ: 222.0,
    obstacles: [
      { x: -4, z: 241, radius: 5.4 },
      { x: -15, z: 237, radius: 2.3 }
    ]
  },
  {
    id: 'golden_reef',
    name: 'Golden Reef',
    tierLabel: 'Royal Sanctuary',
    ticketPrice: 100,
    maxFishPrice: 100,
    rareTag: 'Rare $100',
    emoji: '👑',
    accentHex: '#F59E0B',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-300',
    centerX: 76,
    centerZ: 220,
    walkRadius: 22.0,
    dockX: 76,
    dockZ: 197.2,
    portSlipX: -12.0,
    portSlipBoatZ: 151.4,
    arrivalBoatX: 72.6,
    arrivalBoatZ: 191.4,
    islandBoatX: 79.8,
    islandBoatZ: 191.4,
    dockMinX: 72.6,
    dockMaxX: 79.4,
    dockMinZ: 194.5,
    dockMaxZ: 203.0,
    obstacles: [
      { x: 76, z: 224, radius: 5.8 },
      { x: 87, z: 218, radius: 2.4 }
    ]
  }
];

export function getIslandSpec(id: FishingZoneId | null | undefined): IslandSpec | null {
  if (!id || id === 'beach') return null;
  return FISHING_ISLANDS.find((item) => item.id === id) || null;
}

export function getZoneDisplayName(zone: FishingZoneId): string {
  if (zone === 'beach') return 'Normal Beach';
  return getIslandSpec(zone)?.name || 'Normal Beach';
}

export interface ManagedBoatEntity {
  key: BoatKey;
  islandId: IslandId;
  role: 'port' | 'island';
  group: THREE.Group;
  wakeMesh: THREE.Mesh;
  steeringWheel: THREE.Group;
  driverHead: THREE.Group;
  coPassengerHeads: THREE.Group[];
  homeX: number;
  homeZ: number;
  homeRotY: number;
  /** Autonomous sailing state (used when a boat drops off the player and returns home by itself) */
  autoPhase: 'moored' | 'pause_before_return' | 'returning';
  autoTimer: number;
  autoDuration: number;
  autoStartX: number;
  autoStartZ: number;
  autoStartRotY: number;
}

export interface PortAndIslandsRig {
  group: THREE.Group;
  boats: Record<BoatKey, ManagedBoatEntity>;
  gateBarPivot: THREE.Group;
  gateStatusLight: THREE.Mesh;
  lighthouseBeacon: THREE.Mesh;
  portBeacon: THREE.Mesh;
  floatingCrystals: Array<{ mesh: THREE.Object3D; baseY: number; phase: number }>;
  buoys: Array<{ mesh: THREE.Object3D; baseY: number; phase: number }>;
  portColliders: Array<{ minX: number; maxX: number; minZ: number; maxZ: number }>;
  startBoatAutoReturn: (boatKey: BoatKey) => void;
  resetAllBoatsHome: () => void;
  update: (
    elapsed: number,
    dt: number,
    activePlayerBoatKey: BoatKey | null,
    isGateOpen: boolean
  ) => void;
}

function fitTextOnCanvas(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxFontPx: number,
  minFontPx: number,
  weight: number,
  maxWidthPx: number
): number {
  let fontPx = maxFontPx;
  while (fontPx > minFontPx) {
    ctx.font = `${weight} ${fontPx}px "Plus Jakarta Sans", Inter, system-ui, sans-serif`;
    if (ctx.measureText(text).width <= maxWidthPx) {
      break;
    }
    fontPx -= 2;
  }
  return fontPx;
}

function makeCanvasSignTexture(
  title: string,
  subtitle: string,
  bgHex: string,
  borderHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  const W = 1024;
  const H = 320;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  // 1. Deep outer backdrop
  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, W, H);

  // 2. Rich vertical gradient face inside rounded bezel
  const baseColor = new THREE.Color(bgHex);
  const topColor = baseColor.clone().offsetHSL(0, 0.04, 0.08);
  const botColor = baseColor.clone().offsetHSL(0, 0.02, -0.1);
  const faceGrad = ctx.createLinearGradient(0, 14, 0, H - 14);
  faceGrad.addColorStop(0, `#${topColor.getHexString()}`);
  faceGrad.addColorStop(0.55, bgHex);
  faceGrad.addColorStop(1, `#${botColor.getHexString()}`);

  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.roundRect(14, 14, W - 28, H - 28, 28);
  ctx.fill();

  // Subtle top glass sheen highlight
  const sheenGrad = ctx.createLinearGradient(0, 16, 0, H * 0.48);
  sheenGrad.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
  sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
  ctx.fillStyle = sheenGrad;
  ctx.beginPath();
  ctx.roundRect(20, 18, W - 40, H * 0.42, 22);
  ctx.fill();

  // 3. Crisp outer colored border + inner metallic gold/white pinstripe
  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.roundRect(16, 16, W - 32, H - 32, 26);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(30, 30, W - 60, H - 60, 18);
  ctx.stroke();

  // 4. Decorative corner brass rivets
  const rivetOffsets = [
    [46, 46],
    [W - 46, 46],
    [46, H - 46],
    [W - 46, H - 46]
  ];
  rivetOffsets.forEach(([rx, ry]) => {
    ctx.beginPath();
    ctx.arc(rx, ry, 8, 0, Math.PI * 2);
    ctx.fillStyle = borderHex;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.65)';
    ctx.stroke();
  });

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // 5. Auto-fitted main title with crisp drop shadow (never clips!)
  const maxTitleWidth = W - 130;
  fitTextOnCanvas(ctx, title, 82, 42, 900, maxTitleWidth);
  ctx.save();
  ctx.shadowColor = 'rgba(2, 6, 23, 0.85)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(title, W / 2, 114);
  ctx.restore();

  // 6. Auto-fitted subtitle inside a high-contrast rounded pill badge
  if (subtitle && subtitle.trim().length > 0) {
    const maxSubWidth = W - 160;
    const subFontPx = fitTextOnCanvas(ctx, subtitle, 44, 24, 800, maxSubWidth);
    const measuredSubW = ctx.measureText(subtitle).width;
    const pillW = Math.min(W - 96, measuredSubW + 64);
    const pillH = Math.max(58, subFontPx + 24);
    const pillX = (W - pillW) / 2;
    const pillY = 222 - pillH / 2;

    ctx.fillStyle = 'rgba(2, 6, 23, 0.62)';
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, pillH / 2);
    ctx.fill();

    ctx.strokeStyle = borderHex;
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.fillText(subtitle, W / 2, 223);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function buildFramed3DBanner(
  width: number,
  height: number,
  depth: number,
  signTex: THREE.CanvasTexture,
  borderHex: string,
  frameMat: THREE.Material
): THREE.Group {
  const bannerGroup = new THREE.Group();

  // Solid 3D core backing slab so texture never stretches across side edges
  const coreMesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), frameMat);
  coreMesh.castShadow = true;
  bannerGroup.add(coreMesh);

  // Colored 3D perimeter trim rails (Top, Bottom, Left, Right)
  const trimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(borderHex),
    roughness: 0.32,
    metalness: 0.35
  });
  const barThickness = Math.min(0.11, height * 0.075);
  const barDepth = depth + 0.05;

  const topRail = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.08, barThickness, barDepth),
    trimMat
  );
  topRail.position.y = height / 2;
  bannerGroup.add(topRail);

  const botRail = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.08, barThickness, barDepth),
    trimMat
  );
  botRail.position.y = -height / 2;
  bannerGroup.add(botRail);

  const leftRail = new THREE.Mesh(
    new THREE.BoxGeometry(barThickness, height + 0.06, barDepth),
    trimMat
  );
  leftRail.position.x = -width / 2;
  bannerGroup.add(leftRail);

  const rightRail = new THREE.Mesh(
    new THREE.BoxGeometry(barThickness, height + 0.06, barDepth),
    trimMat
  );
  rightRail.position.x = width / 2;
  bannerGroup.add(rightRail);

  // Unlit high-contrast display planes on Front (+Z) and Back (-Z) so sun glare never washes out the banner text
  const faceMat = new THREE.MeshBasicMaterial({ map: signTex });
  const faceGeo = new THREE.PlaneGeometry(width - barThickness * 0.8, height - barThickness * 0.8);

  const frontFace = new THREE.Mesh(faceGeo, faceMat);
  frontFace.position.z = depth / 2 + 0.006;
  bannerGroup.add(frontFace);

  const backFace = new THREE.Mesh(faceGeo, faceMat);
  backFace.rotation.y = Math.PI;
  backFace.position.z = -(depth / 2 + 0.006);
  bannerGroup.add(backFace);

  return bannerGroup;
}

function createWoodPlankTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#854d0e';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 24) {
    ctx.fillStyle = y % 48 === 0 ? '#a16207' : '#78350f';
    ctx.fillRect(0, y, 256, 21);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(0, y + 21, 256, 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 6);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function buildCompositePalmTree(
  x: number,
  y: number,
  z: number,
  height: number,
  leanAngle: number,
  trunkMat: THREE.Material,
  frondMat: THREE.Material,
  coconutMat: THREE.Material
): THREE.Group {
  const tree = new THREE.Group();
  tree.position.set(x, y, z);

  const segments = 5;
  const segH = height / segments;
  let curX = 0;
  let curY = 0;
  for (let i = 0; i < segments; i++) {
    const rBot = 0.34 - i * 0.04;
    const rTop = 0.3 - i * 0.04;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, segH + 0.08, 7), trunkMat);
    const bend = (i + 0.5) * 0.14 * leanAngle;
    curX += Math.sin(bend) * segH * 0.65;
    seg.position.set(curX, curY + segH * 0.5, 0);
    seg.rotation.z = -bend;
    tree.add(seg);
    curY += segH * Math.cos(bend * 0.5);
  }

  const crown = new THREE.Group();
  crown.position.set(curX, curY, 0);
  tree.add(crown);

  for (let c = 0; c < 3; c++) {
    const ang = (c / 3) * Math.PI * 2;
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.18, 7, 7), coconutMat);
    nut.position.set(Math.cos(ang) * 0.25, -0.15, Math.sin(ang) * 0.25);
    crown.add(nut);
  }

  for (let f = 0; f < 6; f++) {
    const ang = (f / 6) * Math.PI * 2;
    const frondPivot = new THREE.Group();
    frondPivot.rotation.y = ang;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 2.7), frondMat);
    blade.position.set(0, 0.18, 1.35);
    blade.rotation.x = 0.34;
    frondPivot.add(blade);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.07, 1.35), frondMat);
    tip.position.set(0, -0.36, 3.05);
    tip.rotation.x = 0.85;
    frondPivot.add(tip);
    crown.add(frondPivot);
  }

  return tree;
}

function makeBoatNameplateTexture(
  title: string,
  badgeText: string,
  bgHex: string,
  borderHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.beginPath();
  ctx.roundRect(6, 6, 500, 116, 22);
  ctx.fill();

  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 8;
  ctx.stroke();

  const label = `${title} • ${badgeText}`;
  fitTextOnCanvas(ctx, label, 38, 22, 900, 460);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 256, 66);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Builds a detailed 6-Passenger 3D Cabin Cruiser Ferry Boat with custom Island Nameplates,
 * extended sun canopy roof, 3 rows of twin Port & Starboard cushioned passenger seats,
 * seated 3D fellow student co-passengers, stainless-steel bow & side rails, waving top-mast pennant flag,
 * twin outboard motors, and a 3D Boat Captain at the helm.
 */
function buildCompositeFerryBoat(
  theme: IslandBoatColorTheme,
  islandName: string,
  ticketPrice: number,
  deckWoodMat: THREE.Material,
  _skinHex: number,
  maxAnisotropy: number
): {
  boat: THREE.Group;
  wakeMesh: THREE.Mesh;
  steeringWheel: THREE.Group;
  driverHead: THREE.Group;
  flagPivot: THREE.Group;
  coPassengerHeads: THREE.Group[];
} {
  const boat = new THREE.Group();
  const coPassengerHeads: THREE.Group[] = [];

  const hullColorMat = new THREE.MeshStandardMaterial({
    color: theme.hullHex,
    roughness: 0.28,
    metalness: 0.18
  });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.08 });
  const stripeMat = new THREE.MeshStandardMaterial({
    color: theme.stripeHex,
    roughness: 0.28,
    metalness: 0.24
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: theme.accentHex,
    emissive: theme.hullHex,
    emissiveIntensity: 0.22,
    roughness: 0.1,
    metalness: 0.45,
    transparent: true,
    opacity: 0.62
  });
  const chromeRailMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.18,
    metalness: 0.85
  });
  const darkFenderMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.55,
    metalness: 0.15
  });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.22, metalness: 0.88 });
  const woodWheelMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.65 });

  // 1. Sculpted Multi-Passenger Hull (Extended aft deck to z = -3.85 + pointed V-bow)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-1.84, -3.85);
  hullShape.lineTo(1.84, -3.85);
  hullShape.lineTo(1.98, 1.35);
  hullShape.quadraticCurveTo(1.46, 3.38, 0, 4.6);
  hullShape.quadraticCurveTo(-1.46, 3.38, -1.98, 1.35);
  hullShape.closePath();

  const lowerHullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 0.98,
    bevelEnabled: true,
    bevelThickness: 0.15,
    bevelSize: 0.13,
    bevelSegments: 2
  });
  lowerHullGeo.rotateX(Math.PI / 2);
  const lowerHull = new THREE.Mesh(lowerHullGeo, hullColorMat);
  lowerHull.position.y = 0.72;
  boat.add(lowerHull);

  // Upper White Gunwale Rim
  const upperHullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 0.38,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.08,
    bevelSegments: 2
  });
  upperHullGeo.rotateX(Math.PI / 2);
  const upperHull = new THREE.Mesh(upperHullGeo, whiteMat);
  upperHull.position.y = 1.1;
  boat.add(upperHull);

  // Signature Island Color Stripe & Dark Rub-Rail Fender along Hull Sides
  const sideStripe = new THREE.Mesh(new THREE.BoxGeometry(4.06, 0.22, 5.25), stripeMat);
  sideStripe.position.set(0, 0.84, -1.05);
  boat.add(sideStripe);

  const rubRail = new THREE.Mesh(new THREE.BoxGeometry(4.12, 0.09, 5.35), darkFenderMat);
  rubRail.position.set(0, 1.02, -1.05);
  boat.add(rubRail);

  // Forward Bow Cleat & Anchor Roller
  const bowRoller = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.55), brassMat);
  bowRoller.position.set(0, 1.18, 4.22);
  boat.add(bowRoller);

  // 2. Wooden Interior Deck Floor & Raised Foredeck
  const deckFloor = new THREE.Mesh(new THREE.BoxGeometry(3.38, 0.14, 6.55), deckWoodMat);
  deckFloor.position.set(0, 1.08, -0.52);
  boat.add(deckFloor);

  // Non-slip central aisle runner strip between the 6 passenger seats
  const aisleRunner = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.03, 3.15),
    new THREE.MeshStandardMaterial({ color: theme.hullHex, roughness: 0.7 })
  );
  aisleRunner.position.set(0, 1.16, -1.55);
  boat.add(aisleRunner);

  const foreDeck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 1.52, 1.85, 3), whiteMat);
  foreDeck.rotation.x = Math.PI / 2;
  foreDeck.scale.set(1.0, 1.0, 0.22);
  foreDeck.position.set(0, 1.15, 3.28);
  boat.add(foreDeck);

  // 3. Stainless Steel Bow Pulpit Railings & Extended Side Safety Rails
  [-1.62, 1.62].forEach((rx) => {
    // Side rail posts along 3-row passenger deck
    [-3.35, -2.25, -1.15, -0.15].forEach((rz) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.62, 6), chromeRailMat);
      post.position.set(rx, 1.42, rz);
      boat.add(post);
    });
    const sideTopBar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 3.35, 6), chromeRailMat);
    sideTopBar.rotation.x = Math.PI / 2;
    sideTopBar.position.set(rx, 1.72, -1.75);
    boat.add(sideTopBar);

    // Bow pulpit stanchions & angled forward rails
    const bowPost1 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.58, 6), chromeRailMat);
    bowPost1.position.set(rx * 0.78, 1.44, 2.45);
    boat.add(bowPost1);

    const bowPost2 = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.58, 6), chromeRailMat);
    bowPost2.position.set(rx * 0.36, 1.46, 3.68);
    boat.add(bowPost2);

    const bowRail = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.44, 6), chromeRailMat);
    bowRail.position.set(rx * 0.57, 1.72, 3.06);
    bowRail.rotation.x = Math.PI / 2;
    bowRail.rotation.z = rx > 0 ? 0.46 : -0.46;
    boat.add(bowRail);
  });

  // 4. Open-Top Speed Cruiser Helm Console & Low Sport Windshield (No overhead roof so tall 3D characters never clip!)
  const helmConsole = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.88, 0.84), whiteMat);
  helmConsole.position.set(0, 1.52, 1.74);
  boat.add(helmConsole);

  // Glowing navigation sonar screen & brass throttle on console top
  const sonarScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.24, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.9 })
  );
  sonarScreen.position.set(0.45, 2.04, 1.51);
  sonarScreen.rotation.x = -0.35;
  boat.add(sonarScreen);

  const throttleLever = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.24, 6), brassMat);
  throttleLever.position.set(-0.48, 2.06, 1.48);
  throttleLever.rotation.x = 0.4;
  boat.add(throttleLever);

  // Sleek low raked sport windshield at front of helm console
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.46, 0.08), glassMat);
  windshield.position.set(0, 2.14, 1.98);
  windshield.rotation.x = -0.38;
  boat.add(windshield);

  [-1.16, 1.16].forEach((wx) => {
    const lowPanel = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.78, 1.55), whiteMat);
    lowPanel.position.set(wx, 1.50, 1.18);
    boat.add(lowPanel);
  });

  // Port & Starboard Destination Nameplates mounted cleanly along the outer hull gunwale sides
  const nameplateTex = makeBoatNameplateTexture(
    islandName.toUpperCase(),
    `$${ticketPrice} • 6 SEATS`,
    theme.signBg,
    theme.signBorder,
    maxAnisotropy
  );
  const nameplateMat = new THREE.MeshBasicMaterial({ map: nameplateTex });
  [-1.96, 1.96].forEach((nx) => {
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(2.65, 0.36), nameplateMat);
    plate.position.set(nx, 1.14, -0.65);
    plate.rotation.y = nx > 0 ? Math.PI / 2 : -Math.PI / 2;
    boat.add(plate);
  });

  // Compact Forward Bow Pennant Mast & Navigation Light (mounted at the bow tip out of riders' way)
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 0.95, 8), brassMat);
  mast.position.set(0, 1.65, 3.92);
  boat.add(mast);

  const navLight = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.2 })
  );
  navLight.position.set(0, 2.16, 3.92);
  boat.add(navLight);

  const flagPivot = new THREE.Group();
  flagPivot.position.set(0, 1.96, 3.90);
  const flagMesh = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.28, 0.64), stripeMat);
  flagMesh.position.set(0, 0, -0.34);
  flagPivot.add(flagMesh);
  boat.add(flagPivot);

  // 5. Spoked Wooden Ship Steering Wheel mounted at Helm
  const steeringWheel = new THREE.Group();
  steeringWheel.position.set(0, 1.88, 1.28);
  steeringWheel.rotation.x = 0.25;
  const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 7, 16), woodWheelMat);
  const wheelHub = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.12, 8), brassMat);
  wheelHub.rotation.x = Math.PI / 2;
  steeringWheel.add(wheelRim, wheelHub);
  for (let s = 0; s < 6; s++) {
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.72, 6), woodWheelMat);
    spoke.rotation.z = (s / 6) * Math.PI;
    steeringWheel.add(spoke);
  }
  boat.add(steeringWheel);

  // Empty placeholder group for driverHead (no preloaded dummy captain blocking the deck)
  const driverHead = new THREE.Group();

  // 7. Six Cushioned Forward-Facing Passenger Seats (3 Rows of Twin Port & Starboard Seats)
  BOAT_PASSENGER_SEAT_OFFSETS.forEach((seat) => {
    const seatGroup = new THREE.Group();
    seatGroup.position.set(seat.x, 1.14, seat.z);

    // Teak wooden base pedestal
    const seatPedestal = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.24, 0.52), deckWoodMat);
    seatPedestal.position.set(0, 0.12, 0);
    seatGroup.add(seatPedestal);

    // Plush white marine cushion
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.11, 0.56), whiteMat);
    cushion.position.set(0, 0.28, 0.02);
    seatGroup.add(cushion);

    // Padded forward-facing backrest (at rear -Z edge of seat so passengers face the bow +Z)
    const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.42, 0.12), stripeMat);
    backrest.position.set(0, 0.52, -0.22);
    backrest.rotation.x = -0.1;
    seatGroup.add(backrest);

    const headrestTrim = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.1, 0.13), hullColorMat);
    headrestTrim.position.set(0, 0.72, -0.24);
    seatGroup.add(headrestTrim);

    // Chrome outer & aisle armrests
    [-0.42, 0.42].forEach((ax) => {
      const armrest = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.48), chromeRailMat);
      armrest.position.set(ax, 0.44, 0.02);
      seatGroup.add(armrest);
    });

    boat.add(seatGroup);
  });

  // All 6 cushioned seats remain open and empty by default (no preloaded dummy characters) so players and other characters can ride!

  // 9. Twin Outboard Motors & Colored Lifebuoys at extended stern (z = -3.94)
  [-0.62, 0.62].forEach((mx) => {
    const motorCowling = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.72, 0.52), hullColorMat);
    motorCowling.position.set(mx, 0.96, -3.94);
    boat.add(motorCowling);

    const motorStripe = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.12, 0.54), stripeMat);
    motorStripe.position.set(mx, 1.04, -3.94);
    boat.add(motorStripe);

    const motorShaft = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.65, 0.24), darkFenderMat);
    motorShaft.position.set(mx, 0.38, -3.96);
    boat.add(motorShaft);
  });

  [-1.64, 1.64].forEach((sx) => {
    const buoy = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.085, 8, 14), stripeMat);
    buoy.rotation.y = Math.PI / 2;
    buoy.position.set(sx, 1.6, -0.85);
    boat.add(buoy);
  });

  // 10. Foam Wake behind boat
  const wakeMesh = new THREE.Mesh(
    new THREE.RingGeometry(1.4, 3.3, 18),
    new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.48,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  wakeMesh.rotation.x = -Math.PI / 2;
  wakeMesh.position.set(0, 0.08, -4.65);
  boat.add(wakeMesh);

  return { boat, wakeMesh, steeringWheel, driverHead, flagPivot, coPassengerHeads };
}

/**
 * Builds a scenic wooden coastal fishing lookout deck extending into the island's shallow lagoon,
 * complete with wooden railings, angled fishing rod holders, tackle box, and glowing lanterns.
 */
function buildIslandFishingLookoutPier(
  x: number,
  z: number,
  rotY: number,
  plankMat: THREE.Material,
  pilingMat: THREE.Material,
  accentMat: THREE.Material,
  lanternMat: THREE.Material
): THREE.Group {
  const pier = new THREE.Group();
  pier.position.set(x, 0, z);
  pier.rotation.y = rotY;

  const deck = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.24, 6.2), plankMat);
  deck.position.set(0, 0.28, 0);
  deck.receiveShadow = true;
  pier.add(deck);

  [
    [-1.85, -2.6],
    [1.85, -2.6],
    [-1.85, 0],
    [1.85, 0],
    [-1.85, 2.6],
    [1.85, 2.6]
  ].forEach(([px, pz]) => {
    const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 2.4, 8), pilingMat);
    piling.position.set(px, -0.55, pz);
    pier.add(piling);

    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 1.05, 8), accentMat);
    post.position.set(px, 0.9, pz);
    pier.add(post);

    if (pz > 2.0) {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), lanternMat);
      lamp.position.set(px, 1.52, pz);
      pier.add(lamp);
    }
  });

  // Side & Front Wooden Railings
  [-1.85, 1.85].forEach((rx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 5.3), pilingMat);
    rail.position.set(rx, 1.25, 0);
    pier.add(rail);
  });

  // 2 Angled Fishing Rods mounted at the water end (+Z) of the lookout pier
  [-0.95, 0.95].forEach((rodX) => {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.045, 2.35, 6), pilingMat);
    rod.position.set(rodX, 1.48, 3.25);
    rod.rotation.x = 0.72;
    pier.add(rod);
  });

  // Wooden angler bench & tackle crate
  const bench = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.35, 0.55), plankMat);
  bench.position.set(0, 0.56, 0.8);
  pier.add(bench);

  return pier;
}

interface IslandReefFishEntity {
  group: THREE.Group;
  tail: THREE.Mesh;
  centerX: number;
  centerZ: number;
  radius: number;
  speed: number;
  baseAngle: number;
  baseY: number;
}

function create3DIslandReefFish(
  centerX: number,
  centerZ: number,
  radius: number,
  speed: number,
  baseAngle: number,
  bodyHex: number,
  finHex: number
): IslandReefFishEntity {
  const fishGroup = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: bodyHex,
    emissive: bodyHex,
    emissiveIntensity: 0.25,
    roughness: 0.25,
    metalness: 0.15
  });
  const finMat = new THREE.MeshStandardMaterial({
    color: finHex,
    emissive: finHex,
    emissiveIntensity: 0.2,
    roughness: 0.3
  });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), bodyMat);
  body.scale.set(0.55, 0.82, 1.65);
  fishGroup.add(body);

  const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.28, 4), finMat);
  dorsal.position.set(0, 0.22, -0.05);
  dorsal.rotation.x = -0.35;
  fishGroup.add(dorsal);

  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.38, 3), finMat);
  tail.rotation.x = Math.PI / 2;
  tail.scale.set(0.45, 1.0, 1.15);
  tail.position.set(0, 0, -0.52);
  fishGroup.add(tail);

  return {
    group: fishGroup,
    tail,
    centerX,
    centerZ,
    radius,
    speed,
    baseAngle,
    baseY: -0.05
  };
}

function buildIslandJetty(
  x: number,
  zStart: number,
  zEnd: number,
  plankMat: THREE.Material,
  pilingMat: THREE.Material,
  postMat: THREE.Material,
  lanternMat: THREE.Material,
  signTitle: string,
  signSub: string,
  signBg: string,
  signBorder: string,
  maxAnisotropy: number
): THREE.Group {
  const g = new THREE.Group();
  const len = Math.abs(zEnd - zStart);
  const midZ = (zStart + zEnd) * 0.5;
  const width = 5.8;

  const deck = new THREE.Mesh(new THREE.BoxGeometry(width, 0.28, len), plankMat);
  deck.position.set(x, 0.24, midZ);
  deck.receiveShadow = true;
  g.add(deck);

  const steps = Math.max(2, Math.round(len / 4));
  for (let i = 0; i <= steps; i++) {
    const pz = zStart + ((zEnd - zStart) * i) / steps;
    [-width / 2 + 0.3, width / 2 - 0.3].forEach((ox) => {
      const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 2.8, 8), pilingMat);
      piling.position.set(x + ox, -0.8, pz);
      g.add(piling);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 1.15, 8), postMat);
      post.position.set(x + ox, 0.92, pz);
      g.add(post);
      if (i === 0 || i === steps) {
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), lanternMat);
        lamp.position.set(x + ox, 1.62, pz);
        g.add(lamp);
      }
    });
  }

  const archZ = Math.max(zStart, zEnd) - 1.2;
  [-2.65, 2.65].forEach((ox) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 5.4, 8), pilingMat);
    pole.position.set(x + ox, 2.8, archZ);
    g.add(pole);
    const finialLamp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), lanternMat);
    finialLamp.position.set(x + ox, 5.62, archZ);
    g.add(finialLamp);
  });
  const signTex = makeCanvasSignTexture(signTitle, signSub, signBg, signBorder, maxAnisotropy);
  const signBoard = buildFramed3DBanner(5.6, 1.55, 0.24, signTex, signBorder, pilingMat);
  // Elevated overhead at y = 5.15 (bottom clearance 4.37m) so the island jetty sign never hits players' heads
  signBoard.position.set(x, 5.15, archZ);
  g.add(signBoard);

  return g;
}

export function buildPortAndIslands3D(
  scene: THREE.Scene,
  maxAnisotropy: number,
  lowPerfDevice: boolean
): PortAndIslandsRig {
  const group = new THREE.Group();
  const floatingCrystals: Array<{ mesh: THREE.Object3D; baseY: number; phase: number }> = [];
  const buoys: Array<{ mesh: THREE.Object3D; baseY: number; phase: number }> = [];
  const portColliders: Array<{ minX: number; maxX: number; minZ: number; maxZ: number }> = [];

  const plankTex = createWoodPlankTexture(maxAnisotropy);
  const plankMat = new THREE.MeshStandardMaterial({ map: plankTex, roughness: 0.72 });
  const pilingMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.85 });
  const whiteTrimMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
  const navyMat = new THREE.MeshStandardMaterial({ color: 0x0f3b5c, roughness: 0.4, metalness: 0.12 });
  const roofTealMat = new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.38, metalness: 0.1 });
  const lanternMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.0
  });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.88 });
  const frondMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.65 });
  const coconutMat = new THREE.MeshStandardMaterial({ color: 0x57260b, roughness: 0.8 });

  // =========================================================================
  // 1. MAINLAND ERA ISLAND PORT + 3-SLIP MARINA APRON + BOARDING GATE
  // =========================================================================
  const portGroup = new THREE.Group();
  const px = MAINLAND_PORT_SPEC.x;
  const entryLen = MAINLAND_PORT_SPEC.marinaStartZ - MAINLAND_PORT_SPEC.dockStartZ;
  const entryMidZ = (MAINLAND_PORT_SPEC.dockStartZ + MAINLAND_PORT_SPEC.marinaStartZ) * 0.5;
  const entryW = MAINLAND_PORT_SPEC.dockHalfWidth * 2;

  // Port Approach Walkway Deck (X = -25 to -15, Z = 122 to 139.5)
  const portDeck = new THREE.Mesh(new THREE.BoxGeometry(entryW, 0.36, entryLen), plankMat);
  portDeck.position.set(px, 0.22, entryMidZ);
  portDeck.receiveShadow = true;
  portGroup.add(portDeck);

  // Wide 4-Berth Marina Boarding Apron (X = -38.0 to -7.5, Z = 139.5 to 147)
  const marinaW = MAINLAND_PORT_SPEC.marinaMaxX - MAINLAND_PORT_SPEC.marinaMinX;
  const marinaMidX = (MAINLAND_PORT_SPEC.marinaMinX + MAINLAND_PORT_SPEC.marinaMaxX) * 0.5;
  const marinaLen = MAINLAND_PORT_SPEC.marinaEndZ - MAINLAND_PORT_SPEC.marinaStartZ;
  const marinaMidZ = (MAINLAND_PORT_SPEC.marinaStartZ + MAINLAND_PORT_SPEC.marinaEndZ) * 0.5;
  const marinaDeck = new THREE.Mesh(new THREE.BoxGeometry(marinaW, 0.36, marinaLen), plankMat);
  marinaDeck.position.set(marinaMidX, 0.22, marinaMidZ);
  marinaDeck.receiveShadow = true;
  portGroup.add(marinaDeck);

  // Dedicated West Return Berth Deck Strip & Arrival Banner at X = -35.2
  const returnStrip = new THREE.Mesh(
    new THREE.BoxGeometry(4.6, 0.08, 0.9),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35 })
  );
  returnStrip.position.set(MAINLAND_PORT_SPEC.returnDropoffBoatX, 0.42, 146.3);
  portGroup.add(returnStrip);

  const returnSignTex = makeCanvasSignTexture(
    '⚓ RETURN BERTH',
    'ISLAND ARRIVAL • DROP-OFF DOCK',
    '#0f172a',
    '#38bdf8',
    maxAnisotropy
  );
  const returnSign = buildFramed3DBanner(3.6, 1.15, 0.18, returnSignTex, '#38bdf8', navyMat);
  // Elevated high overhead (y = 4.95, bottom edge > 4.35m) at the outer pier edge (z = 146.85) so players never collide with or clip into the signboard
  returnSign.position.set(MAINLAND_PORT_SPEC.returnDropoffBoatX, 4.95, 146.85);
  portGroup.add(returnSign);
  [-1.65, 1.65].forEach((rox) => {
    const rp = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.6, 8), whiteTrimMat);
    rp.position.set(MAINLAND_PORT_SPEC.returnDropoffBoatX + rox, 2.55, 146.85);
    portGroup.add(rp);
  });

  // Pilings along approach walkway & wide marina edge
  for (let pz = MAINLAND_PORT_SPEC.dockStartZ + 1.5; pz <= MAINLAND_PORT_SPEC.marinaStartZ; pz += 5.5) {
    [-entryW / 2 + 0.4, entryW / 2 - 0.4].forEach((ox) => {
      const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 3.2, 8), pilingMat);
      piling.position.set(px + ox, -1.0, pz);
      portGroup.add(piling);
    });
  }
  [-37.5, -31.8, -24.0, -16.0, -8.0].forEach((mx) => {
    [140.2, 146.5].forEach((mz) => {
      const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 3.2, 8), pilingMat);
      piling.position.set(mx, -1.0, mz);
      portGroup.add(piling);
      const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 0.9, 8), navyMat);
      bollard.position.set(mx, 0.8, mz);
      portGroup.add(bollard);
      if (mz > 145) {
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), lanternMat);
        lamp.position.set(mx, 1.42, mz);
        portGroup.add(lamp);
      }
    });
  });

  // 3 Color-Coded Boat Slip Signs & Deck Strips along Z = 146.85 (Elevated into tall overhead dock archways so signboards never hit players!)
  FISHING_ISLANDS.forEach((isl) => {
    const theme = ISLAND_BOAT_THEMES[isl.id];
    const slipStrip = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.08, 0.9),
      new THREE.MeshStandardMaterial({ color: theme.stripeHex, roughness: 0.35 })
    );
    slipStrip.position.set(isl.portSlipX, 0.42, 146.3);
    portGroup.add(slipStrip);

    const slipSignTex = makeCanvasSignTexture(
      `${isl.emoji} ${isl.name.toUpperCase()}`,
      `TICKET $${isl.ticketPrice} • FISH UP TO $${isl.maxFishPrice}`,
      theme.signBg,
      theme.signBorder,
      maxAnisotropy
    );
    const slipSign = buildFramed3DBanner(
      4.15,
      1.22,
      0.18,
      slipSignTex,
      theme.signBorder,
      navyMat
    );
    slipSign.position.set(isl.portSlipX, 4.95, 146.85);
    portGroup.add(slipSign);

    [-1.9, 1.9].forEach((sox) => {
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.6, 8), whiteTrimMat);
      sp.position.set(isl.portSlipX + sox, 2.55, 146.85);
      portGroup.add(sp);
    });
  });

  // Animated Boarding Access Gate Barrier at Z = 138.8 (Pay Port Attendant to Lift Gate!)
  const gatePostLeft = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.35, 0.45), navyMat);
  gatePostLeft.position.set(px - 4.3, 1.05, MAINLAND_PORT_SPEC.gateZ);
  const gatePostRight = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.35, 0.45), navyMat);
  gatePostRight.position.set(px + 4.3, 1.05, MAINLAND_PORT_SPEC.gateZ);
  portGroup.add(gatePostLeft, gatePostRight);

  const gateStatusLight = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xf43f5e, emissiveIntensity: 1.3 })
  );
  gateStatusLight.position.set(px - 4.3, 1.88, MAINLAND_PORT_SPEC.gateZ);
  portGroup.add(gateStatusLight);

  const gateBarPivot = new THREE.Group();
  gateBarPivot.position.set(px - 4.1, 1.22, MAINLAND_PORT_SPEC.gateZ);
  const gateBarMatRed = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.35 });
  for (let seg = 0; seg < 8; seg++) {
    const segMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.04, 0.14, 0.12),
      seg % 2 === 0 ? gateBarMatRed : whiteTrimMat
    );
    segMesh.position.set(0.54 + seg * 1.04, 0, 0);
    gateBarPivot.add(segMesh);
  }
  portGroup.add(gateBarPivot);

  // Harbor Entrance Arch & Framed 3D Banner
  const portArchZ = MAINLAND_PORT_SPEC.dockStartZ + 1.1;
  [-4.45, 4.45].forEach((ox) => {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 5.4, 10), whiteTrimMat);
    pillar.position.set(px + ox, 2.8, portArchZ);
    portGroup.add(pillar);

    const baseCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.55, 10), navyMat);
    baseCollar.position.set(px + ox, 0.55, portArchZ);
    portGroup.add(baseCollar);

    const topCap = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), lanternMat);
    topCap.position.set(px + ox, 5.65, portArchZ);
    portGroup.add(topCap);
  });
  const portSignTex = makeCanvasSignTexture(
    '⚓ ISLAND PORT',
    'PAY ATTENDANT • BOATS $20 • $50 • $100',
    '#0f172a',
    '#14b8a6',
    maxAnisotropy
  );
  const portArchSign = buildFramed3DBanner(
    9.2,
    2.25,
    0.32,
    portSignTex,
    '#14b8a6',
    navyMat
  );
  portArchSign.position.set(px, 5.2, portArchZ);
  portGroup.add(portArchSign);

  // Harbor Ticket Office & Mini Lighthouse on West Edge of Port
  const boothGroup = new THREE.Group();
  boothGroup.position.set(MAINLAND_PORT_SPEC.boothX, 0.38, MAINLAND_PORT_SPEC.boothZ);

  const boothBody = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.7, 3.6), whiteTrimMat);
  boothBody.position.y = 1.35;
  boothGroup.add(boothBody);

  const boothTrim = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.72, 3.7), navyMat);
  boothTrim.position.y = 0.4;
  boothGroup.add(boothTrim);

  const boothWindow = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 1.05, 1.85),
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.15, metalness: 0.4 })
  );
  boothWindow.position.set(1.42, 1.55, 0);
  boothGroup.add(boothWindow);

  const boothAwning = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.14, 2.4), roofTealMat);
  boothAwning.position.set(1.85, 2.25, 0);
  boothAwning.rotation.z = -0.32;
  boothGroup.add(boothAwning);

  const boothRoof = new THREE.Mesh(new THREE.ConeGeometry(2.55, 1.45, 4), roofTealMat);
  boothRoof.rotation.y = Math.PI / 4;
  boothRoof.position.y = 3.4;
  boothGroup.add(boothRoof);

  const portTower = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.92, 6.2, 12), whiteTrimMat);
  portTower.position.set(-0.3, 3.1, -2.5);
  boothGroup.add(portTower);

  const portStripe = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.82, 1.2, 12), roofTealMat);
  portStripe.position.set(-0.3, 3.6, -2.5);
  boothGroup.add(portStripe);

  const portBeacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, 0.75, 10),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.4 })
  );
  portBeacon.position.set(-0.3, 6.5, -2.5);
  boothGroup.add(portBeacon);

  const portDome = new THREE.Mesh(new THREE.ConeGeometry(0.72, 0.85, 10), navyMat);
  portDome.position.set(-0.3, 7.25, -2.5);
  boothGroup.add(portDome);

  portGroup.add(boothGroup);
  portColliders.push({
    minX: MAINLAND_PORT_SPEC.boothX - 1.9,
    maxX: MAINLAND_PORT_SPEC.boothX + 1.9,
    minZ: MAINLAND_PORT_SPEC.boothZ - 3.6,
    maxZ: MAINLAND_PORT_SPEC.boothZ + 2.1
  });

  // ============================================================================
  // 3D PORT FISH MARKET STALL (Right beside the Mainland Island Port entrance!)
  // Players bring caught Beach & Island fish here to exchange them for Era Dollars
  // ============================================================================
  const marketGroup = new THREE.Group();
  marketGroup.position.set(PORT_FISH_MARKET_SPEC.x, 0, PORT_FISH_MARKET_SPEC.z);

  // Raised timber boardwalk platform
  const mktFloor = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.24, 5.4), plankMat);
  mktFloor.position.set(0, 0.12, 0);
  mktFloor.receiveShadow = true;
  marketGroup.add(mktFloor);

  // 4 corner timber support posts
  const mktPostGeo = new THREE.CylinderGeometry(0.14, 0.16, 3.6, 8);
  [
    [-3.2, -1.9],
    [3.2, -1.9],
    [-3.2, 1.9],
    [3.2, 1.9]
  ].forEach(([mx, mz]) => {
    const post = new THREE.Mesh(mktPostGeo, whiteTrimMat);
    post.position.set(mx, 1.95, mz);
    marketGroup.add(post);
  });

  // Coastal Teal & White Striped Awning Roof
  const stripeColors = [0x0d9488, 0xf8fafc];
  const stripeCount = 9;
  const stripeW = 7.4 / stripeCount;
  for (let si = 0; si < stripeCount; si++) {
    const sMat = new THREE.MeshStandardMaterial({
      color: stripeColors[si % 2],
      roughness: 0.65
    });
    const strip = new THREE.Mesh(new THREE.BoxGeometry(stripeW + 0.01, 0.14, 4.7), sMat);
    strip.position.set(-3.7 + stripeW * (si + 0.5), 3.75, 0);
    strip.rotation.x = -0.14;
    marketGroup.add(strip);
  }

  // Overhead Fish Market Signboard (facing North toward beach & port walkway)
  const marketSignTex = makeCanvasSignTexture(
    '🐟 FISH MARKET',
    'SELL FISH FOR ERA DOLLARS ($)',
    '#064e3b',
    '#34d399',
    maxAnisotropy
  );
  const marketSign = buildFramed3DBanner(
    6.5,
    1.62,
    0.26,
    marketSignTex,
    '#34d399',
    navyMat
  );
  marketSign.position.set(0, 4.68, -1.95);
  marketGroup.add(marketSign);

  // Vertical support struts connecting the overhead Fish Market banner to the canopy posts
  [-2.6, 2.6].forEach((sx) => {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.9, 8), navyMat);
    strut.position.set(sx, 3.9, -1.95);
    marketGroup.add(strut);
  });

  // Market Counter & Marble Top (facing North -Z so player walks right up in front)
  const counterBase = new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.05, 1.15), navyMat);
  counterBase.position.set(0, 0.74, -1.35);
  marketGroup.add(counterBase);

  const counterTop = new THREE.Mesh(
    new THREE.BoxGeometry(6.1, 0.12, 1.35),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.25 })
  );
  counterTop.position.set(0, 1.32, -1.35);
  marketGroup.add(counterTop);

  // 3 Wooden Ice Crates filled with colorful 3D display fish on the front counter
  const iceMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.18, metalness: 0.15 });
  const crateMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 });
  const displayFishColors = [0x06b6d4, 0xf97316, 0xfbbf24];
  [-1.7, 0.0, 1.7].forEach((cx, ci) => {
    const crate = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.28, 0.84), crateMat);
    crate.position.set(cx, 1.5, -1.42);
    crate.rotation.x = -0.18;
    marketGroup.add(crate);

    const iceBed = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.12, 0.7), iceMat);
    iceBed.position.set(cx, 1.6, -1.42);
    iceBed.rotation.x = -0.18;
    marketGroup.add(iceBed);

    const fMat = new THREE.MeshStandardMaterial({
      color: displayFishColors[ci % displayFishColors.length],
      roughness: 0.35,
      metalness: 0.2
    });
    for (let fi = -1; fi <= 1; fi++) {
      const fishBody = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), fMat);
      fishBody.scale.set(0.65, 0.55, 1.7);
      fishBody.position.set(cx + fi * 0.3, 1.69, -1.44);
      fishBody.rotation.y = fi * 0.22;
      marketGroup.add(fishBody);
    }
  });

  // Brass Cash Register & Hanging Scale on East Counter End
  const registerBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.42, 0.48),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.45 })
  );
  registerBox.position.set(2.55, 1.58, -1.32);
  marketGroup.add(registerBox);

  const registerScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.16, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x10b981, emissiveIntensity: 0.9 })
  );
  registerScreen.position.set(2.55, 1.85, -1.46);
  marketGroup.add(registerScreen);

  // Hanging brass weighing pan
  const scaleRod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 1.25, 6),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.75, roughness: 0.25 })
  );
  scaleRod.position.set(-2.55, 3.05, -1.35);
  marketGroup.add(scaleRod);

  const scalePan = new THREE.Mesh(
    new THREE.CylinderGeometry(0.34, 0.22, 0.12, 10),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.7, roughness: 0.28 })
  );
  scalePan.position.set(-2.55, 2.38, -1.35);
  marketGroup.add(scalePan);

  // Elevated Back Price Board (mounted high under the rear canopy beam at y = 3.12 so the vendor's head never blocks the text!)
  const priceSignTex = makeCanvasSignTexture(
    '💰 FRESH CATCH RATES',
    'BEACH $1 • ISLANDS $3–$100',
    '#0f172a',
    '#fbbf24',
    maxAnisotropy
  );
  const priceBoard = buildFramed3DBanner(
    4.6,
    1.28,
    0.16,
    priceSignTex,
    '#fbbf24',
    navyMat
  );
  priceBoard.position.set(0, 3.12, 1.55);
  marketGroup.add(priceBoard);

  portGroup.add(marketGroup);
  portColliders.push({
    minX: PORT_FISH_MARKET_SPEC.x - 3.3,
    maxX: PORT_FISH_MARKET_SPEC.x + 3.3,
    minZ: PORT_FISH_MARKET_SPEC.z - 2.1,
    maxZ: PORT_FISH_MARKET_SPEC.z + 2.2
  });

  // Floating Navigation Buoys
  const buoyMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.4 });
  [
    { x: -38, z: 168 },
    { x: -16, z: 176 },
    { x: 16, z: 178 }
  ].forEach((bPos, idx) => {
    const bGroup = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.8, 0.65, 10), buoyMat);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.14, 8, 14), whiteTrimMat);
    ring.rotation.x = Math.PI / 2;
    const topLight = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), lanternMat);
    topLight.position.y = 0.75;
    bGroup.add(base, ring, topLight);
    bGroup.position.set(bPos.x, 0.15, bPos.z);
    portGroup.add(bGroup);
    buoys.push({ mesh: bGroup, baseY: 0.15, phase: idx * 1.9 });
  });

  group.add(portGroup);

  // =========================================================================
  // 2. SIX COLOR-CODED COMPOSITE FERRY BOATS (3 AT PORT + 1 AT EACH ISLAND)
  //    Every boat has its own 3D Boat Driver, destination nameplate, flag & auto-return state!
  // =========================================================================
  const boats = {} as Record<BoatKey, ManagedBoatEntity>;
  const boatFlags: THREE.Group[] = [];
  const driverSkins = [0xfcd34d, 0xd97706, 0xfdba74];

  FISHING_ISLANDS.forEach((isl, idx) => {
    const theme = ISLAND_BOAT_THEMES[isl.id];

    // A. Mainland Port Boat for this island (moored at its colored slip facing South +Z)
    const portKey = `port_${isl.id}` as BoatKey;
    const builtPort = buildCompositeFerryBoat(
      theme,
      isl.name,
      isl.ticketPrice,
      plankMat,
      driverSkins[idx % driverSkins.length],
      maxAnisotropy
    );
    builtPort.boat.position.set(isl.portSlipX, 0.05, isl.portSlipBoatZ);
    builtPort.boat.rotation.y = 0;
    group.add(builtPort.boat);
    boatFlags.push(builtPort.flagPivot);
    boats[portKey] = {
      key: portKey,
      islandId: isl.id,
      role: 'port',
      group: builtPort.boat,
      wakeMesh: builtPort.wakeMesh,
      steeringWheel: builtPort.steeringWheel,
      driverHead: builtPort.driverHead,
      coPassengerHeads: builtPort.coPassengerHeads,
      homeX: isl.portSlipX,
      homeZ: isl.portSlipBoatZ,
      homeRotY: 0,
      autoPhase: 'moored',
      autoTimer: 0,
      autoDuration: 4.8,
      autoStartX: isl.portSlipX,
      autoStartZ: isl.portSlipBoatZ,
      autoStartRotY: 0
    };

    // B. Island Return Boat permanently stationed at this island's jetty (facing North toward Mainland Port)
    const islandKey = `island_${isl.id}` as BoatKey;
    const builtIsland = buildCompositeFerryBoat(
      theme,
      isl.name,
      isl.ticketPrice,
      plankMat,
      driverSkins[(idx + 1) % driverSkins.length],
      maxAnisotropy
    );
    builtIsland.boat.position.set(isl.islandBoatX, 0.05, isl.islandBoatZ);
    builtIsland.boat.rotation.y = Math.PI;
    group.add(builtIsland.boat);
    boatFlags.push(builtIsland.flagPivot);
    boats[islandKey] = {
      key: islandKey,
      islandId: isl.id,
      role: 'island',
      group: builtIsland.boat,
      wakeMesh: builtIsland.wakeMesh,
      steeringWheel: builtIsland.steeringWheel,
      driverHead: builtIsland.driverHead,
      coPassengerHeads: builtIsland.coPassengerHeads,
      homeX: isl.islandBoatX,
      homeZ: isl.islandBoatZ,
      homeRotY: Math.PI,
      autoPhase: 'moored',
      autoTimer: 0,
      autoDuration: 4.8,
      autoStartX: isl.islandBoatX,
      autoStartZ: isl.islandBoatZ,
      autoStartRotY: Math.PI
    };
  });

  // =========================================================================
  // 3. THREE DISTINCT 3D FISHING ISLANDS WITH FISHING PIERS, REEFS & SWIMMING FISH
  // =========================================================================
  let lighthouseBeaconRef: THREE.Mesh = portBeacon;
  const islandReefFishes: IslandReefFishEntity[] = [];

  // --- ISLAND 1: CORAL COVE ($20 Ticket · Fish up to $10) ---
  const coralSpec = FISHING_ISLANDS[0];
  {
    const isl = new THREE.Group();
    const cx = coralSpec.centerX;
    const cz = coralSpec.centerZ;

    // Outer turquoise reef ring + inner shallow lagoon
    const outerReefRing = new THREE.Mesh(
      new THREE.CylinderGeometry(28.5, 31.0, 0.28, 32),
      new THREE.MeshStandardMaterial({ color: 0x22d3ee, roughness: 0.38, transparent: true, opacity: 0.45 })
    );
    outerReefRing.position.set(cx, -0.18, cz);
    isl.add(outerReefRing);

    const shallowRing = new THREE.Mesh(
      new THREE.CylinderGeometry(25.2, 27.6, 0.35, 32),
      new THREE.MeshStandardMaterial({ color: 0x67e8f9, roughness: 0.42, transparent: true, opacity: 0.68 })
    );
    shallowRing.position.set(cx, -0.13, cz);
    isl.add(shallowRing);

    const sandDisk = new THREE.Mesh(
      new THREE.CylinderGeometry(20.6, 23.2, 1.35, 30),
      new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.86 })
    );
    sandDisk.position.set(cx, -0.58, cz);
    sandDisk.receiveShadow = true;
    isl.add(sandDisk);

    const grassMound = new THREE.Mesh(
      new THREE.CylinderGeometry(11.8, 14.8, 0.68, 24),
      new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.84 })
    );
    grassMound.position.set(cx - 2, 0.18, cz + 2);
    isl.add(grassMound);

    // Upgraded Tiki Fishing Pavilion with thatch overhang, counter, and glowing lanterns
    const hut = new THREE.Group();
    hut.position.set(-83.5, 0.15, 218.5);
    const hutFloor = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.38, 4.8), plankMat);
    hutFloor.position.y = 0.19;
    hut.add(hutFloor);
    [
      [-2.4, -2.0],
      [2.4, -2.0],
      [-2.4, 2.0],
      [2.4, 2.0]
    ].forEach(([hx, hz]) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 3.0, 8), trunkMat);
      p.position.set(hx, 1.65, hz);
      hut.add(p);
    });
    const tikiCounter = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 0.95, 0.75),
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.78 })
    );
    tikiCounter.position.set(0, 0.78, -1.35);
    hut.add(tikiCounter);
    const hutRoofLower = new THREE.Mesh(
      new THREE.ConeGeometry(4.6, 1.5, 6),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.88 })
    );
    hutRoofLower.position.y = 3.55;
    hut.add(hutRoofLower);
    const hutRoofUpper = new THREE.Mesh(
      new THREE.ConeGeometry(3.1, 1.4, 6),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.85 })
    );
    hutRoofUpper.position.y = 4.45;
    hut.add(hutRoofUpper);
    const hutLantern = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), lanternMat);
    hutLantern.position.set(0, 2.85, -1.6);
    hut.add(hutLantern);
    isl.add(hut);

    // Sculpted Coral Reef Archway & Branching Coral Formations
    const coralPinkMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.52 });
    const coralOrangeMat = new THREE.MeshStandardMaterial({ color: 0xfb923c, roughness: 0.55 });
    const coralPurpleMat = new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.52 });
    const pearlMat = new THREE.MeshStandardMaterial({
      color: 0xfef9c3,
      emissive: 0xfde047,
      emissiveIntensity: 0.45,
      roughness: 0.18,
      metalness: 0.3
    });

    // Coral Archway landmark near the cove center
    const coralArch = new THREE.Group();
    coralArch.position.set(cx + 3.5, 0.2, cz + 6.5);
    const archTorus = new THREE.Mesh(
      new THREE.TorusGeometry(3.4, 0.65, 10, 22, Math.PI),
      coralPinkMat
    );
    archTorus.position.y = 0.2;
    coralArch.add(archTorus);
    // Giant open pearl clam nestled beneath the coral arch
    const clamLower = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.7, 0.35, 12), coralPurpleMat);
    clamLower.position.set(0, 0.25, 0);
    coralArch.add(clamLower);
    const clamUpper = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.7, 0.32, 12), coralPurpleMat);
    clamUpper.position.set(0, 0.72, -0.45);
    clamUpper.rotation.x = -0.75;
    coralArch.add(clamUpper);
    const giantPearl = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 14), pearlMat);
    giantPearl.position.set(0, 0.58, 0.05);
    coralArch.add(giantPearl);
    isl.add(coralArch);

    // Branching coral clusters around the shoreline & shallow lagoon
    [
      { x: -67, z: 223, s: 1.45, m: coralPinkMat },
      { x: -64, z: 219.5, s: 1.15, m: coralOrangeMat },
      { x: -89, z: 208, s: 1.35, m: coralPurpleMat },
      { x: -72, z: 231, s: 1.25, m: coralPinkMat },
      { x: -92, z: 221, s: 1.2, m: coralOrangeMat },
      { x: -57, z: 209, s: 1.1, m: coralPurpleMat }
    ].forEach((c) => {
      const cluster = new THREE.Group();
      cluster.position.set(c.x, 0, c.z);
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(c.s, 0), c.m);
      rock.position.y = c.s * 0.55;
      cluster.add(rock);
      // Branching coral horns
      for (let b = 0; b < 3; b++) {
        const branch = new THREE.Mesh(
          new THREE.CylinderGeometry(0.14 * c.s, 0.26 * c.s, 1.35 * c.s, 7),
          b % 2 === 0 ? coralPinkMat : coralOrangeMat
        );
        const angle = (b * Math.PI * 2) / 3;
        branch.position.set(Math.cos(angle) * 0.45 * c.s, c.s * 1.05, Math.sin(angle) * 0.45 * c.s);
        branch.rotation.z = Math.cos(angle) * 0.42;
        branch.rotation.x = Math.sin(angle) * 0.42;
        cluster.add(branch);
      }
      isl.add(cluster);
    });

    // Coastal Wooden Fishing Lookout Pier extending out into the eastern reef waters
    isl.add(
      buildIslandFishingLookoutPier(
        cx + 15.5,
        cz - 1.5,
        Math.PI / 2,
        plankMat,
        pilingMat,
        whiteTrimMat,
        lanternMat
      )
    );

    [
      { x: -82, z: 207, h: 6.6, lean: 0.9 },
      { x: -68, z: 210, h: 6.0, lean: -0.8 },
      { x: -78, z: 228, h: 7.0, lean: 0.6 },
      { x: -65, z: 225, h: 5.8, lean: -1.0 },
      { x: -88, z: 215, h: 6.2, lean: 0.75 }
    ]
      .slice(0, lowPerfDevice ? 3 : 5)
      .forEach((p) => {
        isl.add(buildCompositePalmTree(p.x, 0.1, p.z, p.h, p.lean, trunkMat, frondMat, coconutMat));
      });

    // Animated school of 3D Coral Reef Fish swimming in the shallow turquoise lagoon
    const coralFishColors = [
      { body: 0xf43f5e, fin: 0xfde047 },
      { body: 0xf97316, fin: 0xffffff },
      { body: 0x06b6d4, fin: 0xfde047 },
      { body: 0xa855f7, fin: 0xf472b6 }
    ];
    const coralFishCount = lowPerfDevice ? 5 : 8;
    for (let f = 0; f < coralFishCount; f++) {
      const palette = coralFishColors[f % coralFishColors.length];
      const fishEntity = create3DIslandReefFish(
        cx,
        cz,
        21.8 + (f % 3) * 1.9,
        (f % 2 === 0 ? 1 : -1) * (0.28 + (f % 3) * 0.06),
        (f * Math.PI * 2) / coralFishCount,
        palette.body,
        palette.fin
      );
      fishEntity.group.scale.setScalar(0.95 + (f % 3) * 0.18);
      group.add(fishEntity.group);
      islandReefFishes.push(fishEntity);
    }

    isl.add(
      buildIslandJetty(
        coralSpec.dockX,
        193.5,
        201.5,
        plankMat,
        pilingMat,
        whiteTrimMat,
        lanternMat,
        '🏝️ CORAL COVE',
        'FISH UP TO $10 • ⛵ RETURN BOAT',
        '#0e7490',
        '#fb7185',
        maxAnisotropy
      )
    );
    group.add(isl);
  }

  // --- ISLAND 2: EMERALD ATOLL ($50 Ticket · Fish up to $50 Rare) ---
  const emeraldSpec = FISHING_ISLANDS[1];
  {
    const isl = new THREE.Group();
    const cx = emeraldSpec.centerX;
    const cz = emeraldSpec.centerZ;

    const outerJadeRing = new THREE.Mesh(
      new THREE.CylinderGeometry(31.2, 33.8, 0.28, 34),
      new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.36, transparent: true, opacity: 0.42 })
    );
    outerJadeRing.position.set(cx, -0.18, cz);
    isl.add(outerJadeRing);

    const shallowRing = new THREE.Mesh(
      new THREE.CylinderGeometry(27.8, 30.2, 0.35, 34),
      new THREE.MeshStandardMaterial({ color: 0x34d399, roughness: 0.4, transparent: true, opacity: 0.65 })
    );
    shallowRing.position.set(cx, -0.13, cz);
    isl.add(shallowRing);

    const sandDisk = new THREE.Mesh(
      new THREE.CylinderGeometry(22.6, 25.4, 1.4, 32),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.86 })
    );
    sandDisk.position.set(cx, -0.6, cz);
    sandDisk.receiveShadow = true;
    isl.add(sandDisk);

    const lawn = new THREE.Mesh(
      new THREE.CylinderGeometry(16.2, 18.4, 0.48, 28),
      new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.8 })
    );
    lawn.position.set(cx, 0.14, cz + 1.5);
    isl.add(lawn);

    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.82 });
    const jadeTrimMat = new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.35, metalness: 0.3 });
    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x059669,
      emissiveIntensity: 0.88,
      roughness: 0.16,
      metalness: 0.28
    });

    // Terraced Emerald Sanctuary & Spire
    const terraceRing = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 8.2, 0.7, 12), stoneMat);
    terraceRing.position.set(cx, 0.48, cz + 3);
    isl.add(terraceRing);

    const jadePool = new THREE.Mesh(
      new THREE.CylinderGeometry(6.3, 6.3, 0.76, 12),
      new THREE.MeshStandardMaterial({ color: 0x6ee7b7, emissive: 0x059669, emissiveIntensity: 0.35, roughness: 0.2 })
    );
    jadePool.position.set(cx, 0.49, cz + 3);
    isl.add(jadePool);

    const cliffBase = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 5.4, 3.6, 9), stoneMat);
    cliffBase.position.set(cx, 1.9, cz + 3);
    isl.add(cliffBase);

    const cliffTop = new THREE.Mesh(new THREE.ConeGeometry(4.4, 4.2, 9), stoneMat);
    cliffTop.position.set(cx, 5.7, cz + 3);
    isl.add(cliffTop);

    const mainCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(2.05, 0), crystalMat);
    mainCrystal.scale.set(0.88, 1.8, 0.88);
    mainCrystal.position.set(cx, 9.4, cz + 3);
    isl.add(mainCrystal);
    floatingCrystals.push({ mesh: mainCrystal, baseY: 9.4, phase: 0.5 });

    // Twin Emerald Crystal Archway Pillars framing the sanctuary approach
    [-6.2, 6.2].forEach((px, idx) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.82, 4.4, 8), stoneMat);
      col.position.set(cx + px, 2.2, cz - 3.5);
      isl.add(col);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.45, 1.7), jadeTrimMat);
      cap.position.set(cx + px, 4.45, cz - 3.5);
      isl.add(cap);
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 0), crystalMat);
      gem.scale.set(0.75, 1.35, 0.75);
      gem.position.set(cx + px, 5.5, cz - 3.5);
      isl.add(gem);
      floatingCrystals.push({ mesh: gem, baseY: 5.5, phase: 1.2 + idx * 1.5 });
    });

    [
      { x: cx - 15, z: cz - 1, s: 1.15 },
      { x: cx + 14, z: cz + 8, s: 1.3 },
      { x: cx - 9, z: cz + 16, s: 1.05 },
      { x: cx + 11, z: cz - 11, s: 1.1 }
    ].forEach((sh, idx) => {
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.65, 1.35, 8), stoneMat);
      ped.position.set(sh.x, 0.68, sh.z);
      isl.add(ped);
      const shard = new THREE.Mesh(new THREE.OctahedronGeometry(sh.s, 0), crystalMat);
      shard.scale.set(0.72, 1.55, 0.72);
      shard.position.set(sh.x, 2.75, sh.z);
      isl.add(shard);
      floatingCrystals.push({ mesh: shard, baseY: 2.75, phase: idx * 2.1 });
    });

    // Coastal Wooden Fishing Lookout Pier on the western emerald lagoon
    isl.add(
      buildIslandFishingLookoutPier(
        cx - 17.8,
        cz + 1.0,
        -Math.PI / 2,
        plankMat,
        pilingMat,
        jadeTrimMat,
        lanternMat
      )
    );

    [
      { x: cx - 14, z: cz - 10, h: 6.8, lean: -0.9 },
      { x: cx + 13, z: cz - 9, h: 6.4, lean: 0.8 },
      { x: cx + 16, z: cz + 1, h: 7.2, lean: 0.7 },
      { x: cx - 13, z: cz + 11, h: 6.2, lean: -0.7 },
      { x: cx + 6, z: cz + 16, h: 6.6, lean: 0.65 }
    ]
      .slice(0, lowPerfDevice ? 3 : 5)
      .forEach((p) => {
        isl.add(buildCompositePalmTree(p.x, 0.1, p.z, p.h, p.lean, trunkMat, frondMat, coconutMat));
      });

    // Animated school of 3D Emerald & Jade Reef Fish
    const emeraldFishColors = [
      { body: 0x10b981, fin: 0xa7f3d0 },
      { body: 0x06b6d4, fin: 0x67e8f9 },
      { body: 0xfacc15, fin: 0x34d399 },
      { body: 0x2dd4bf, fin: 0xfef08a }
    ];
    const emeraldFishCount = lowPerfDevice ? 6 : 9;
    for (let f = 0; f < emeraldFishCount; f++) {
      const palette = emeraldFishColors[f % emeraldFishColors.length];
      const fishEntity = create3DIslandReefFish(
        cx,
        cz,
        24.2 + (f % 3) * 2.0,
        (f % 2 === 0 ? -1 : 1) * (0.26 + (f % 3) * 0.055),
        (f * Math.PI * 2) / emeraldFishCount,
        palette.body,
        palette.fin
      );
      fishEntity.group.scale.setScalar(1.05 + (f % 3) * 0.2);
      group.add(fishEntity.group);
      islandReefFishes.push(fishEntity);
    }

    isl.add(
      buildIslandJetty(
        emeraldSpec.dockX,
        213.5,
        221.5,
        plankMat,
        pilingMat,
        whiteTrimMat,
        lanternMat,
        '🌴 EMERALD ATOLL',
        'RARE FISH UP TO $50 • ⛵ RETURN BOAT',
        '#065f46',
        '#34d399',
        maxAnisotropy
      )
    );
    group.add(isl);
  }

  // --- ISLAND 3: GOLDEN REEF ($100 Ticket · Fish up to $100 Rare) ---
  const goldenSpec = FISHING_ISLANDS[2];
  {
    const isl = new THREE.Group();
    const cx = goldenSpec.centerX;
    const cz = goldenSpec.centerZ;

    const outerGoldRing = new THREE.Mesh(
      new THREE.CylinderGeometry(32.5, 35.2, 0.28, 36),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.34, transparent: true, opacity: 0.4 })
    );
    outerGoldRing.position.set(cx, -0.18, cz);
    isl.add(outerGoldRing);

    const shallowRing = new THREE.Mesh(
      new THREE.CylinderGeometry(29.2, 31.8, 0.35, 36),
      new THREE.MeshStandardMaterial({ color: 0xfcd34d, roughness: 0.35, transparent: true, opacity: 0.56 })
    );
    shallowRing.position.set(cx, -0.13, cz);
    isl.add(shallowRing);

    const sandDisk = new THREE.Mesh(
      new THREE.CylinderGeometry(23.6, 26.5, 1.45, 34),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.76, metalness: 0.08 })
    );
    sandDisk.position.set(cx, -0.62, cz);
    sandDisk.receiveShadow = true;
    isl.add(sandDisk);

    const basaltMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.82 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.22, metalness: 0.85 });
    const ivoryMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.35 });

    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 7.2, 1.6, 14), basaltMat);
    plinth.position.set(cx, 0.8, cz + 4);
    isl.add(plinth);

    const goldRing = new THREE.Mesh(new THREE.TorusGeometry(6.1, 0.28, 10, 28), goldMat);
    goldRing.rotation.x = Math.PI / 2;
    goldRing.position.set(cx, 1.62, cz + 4);
    isl.add(goldRing);

    // Royal Gold & Basalt Colonnade (6 columns with glowing gold orbs encircling the lighthouse plaza)
    for (let c = 0; c < 6; c++) {
      const angle = (c * Math.PI * 2) / 6 + Math.PI / 6;
      const colX = cx + Math.cos(angle) * 9.6;
      const colZ = cz + 4 + Math.sin(angle) * 9.6;
      const colBase = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.9, 0.7, 8), basaltMat);
      colBase.position.set(colX, 0.35, colZ);
      isl.add(colBase);
      const colShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.54, 3.6, 10), ivoryMat);
      colShaft.position.set(colX, 2.4, colZ);
      isl.add(colShaft);
      const colBand = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.35, 10), goldMat);
      colBand.position.set(colX, 4.25, colZ);
      isl.add(colBand);
      const colOrb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 12), lanternMat);
      colOrb.position.set(colX, 4.78, colZ);
      isl.add(colOrb);
    }

    const towerShaft = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 3.2, 10.5, 14), ivoryMat);
    towerShaft.position.set(cx, 6.8, cz + 4);
    isl.add(towerShaft);

    const goldBand1 = new THREE.Mesh(new THREE.CylinderGeometry(2.75, 2.95, 1.2, 14), goldMat);
    goldBand1.position.set(cx, 5.2, cz + 4);
    isl.add(goldBand1);

    const goldBand2 = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.45, 1.1, 14), goldMat);
    goldBand2.position.set(cx, 9.5, cz + 4);
    isl.add(goldBand2);

    const gallery = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.5, 0.55, 14), basaltMat);
    gallery.position.set(cx, 12.2, cz + 4);
    isl.add(gallery);

    const beacon = new THREE.Mesh(
      new THREE.CylinderGeometry(1.45, 1.45, 1.9, 12),
      new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.6,
        roughness: 0.15
      })
    );
    beacon.position.set(cx, 13.4, cz + 4);
    isl.add(beacon);
    lighthouseBeaconRef = beacon;

    const crownRoof = new THREE.Mesh(new THREE.ConeGeometry(2.6, 2.8, 12), goldMat);
    crownRoof.position.set(cx, 15.65, cz + 4);
    isl.add(crownRoof);

    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(1.15, 0), goldMat);
    orb.position.set(cx, 18.2, cz + 4);
    isl.add(orb);
    floatingCrystals.push({ mesh: orb, baseY: 18.2, phase: 1.4 });

    const basaltRock = new THREE.Mesh(new THREE.DodecahedronGeometry(2.4, 0), basaltMat);
    basaltRock.position.set(88.5, 1.4, 224);
    isl.add(basaltRock);

    // Coastal Wooden & Gold-Trimmed Fishing Lookout Pier on the eastern reef
    isl.add(
      buildIslandFishingLookoutPier(
        cx + 18.5,
        cz - 1.5,
        Math.PI / 2,
        plankMat,
        pilingMat,
        goldMat,
        lanternMat
      )
    );

    [
      { x: cx - 14, z: cz - 9, h: 7.4, lean: -0.8 },
      { x: cx + 14, z: cz - 10, h: 7.0, lean: 0.9 },
      { x: cx - 15, z: cz + 11, h: 6.7, lean: -0.6 },
      { x: cx + 15, z: cz + 12, h: 7.6, lean: 0.7 },
      { x: cx - 17, z: cz + 1, h: 6.9, lean: -0.85 }
    ]
      .slice(0, lowPerfDevice ? 3 : 5)
      .forEach((p) => {
        isl.add(buildCompositePalmTree(p.x, 0.1, p.z, p.h, p.lean, trunkMat, frondMat, coconutMat));
      });

    // Animated school of 3D Golden, Crimson & Royal Reef Fish
    const goldenFishColors = [
      { body: 0xf59e0b, fin: 0xfef08a },
      { body: 0xef4444, fin: 0xfbbf24 },
      { body: 0x3b82f6, fin: 0xfde047 },
      { body: 0xfbbf24, fin: 0xffffff }
    ];
    const goldenFishCount = lowPerfDevice ? 6 : 10;
    for (let f = 0; f < goldenFishCount; f++) {
      const palette = goldenFishColors[f % goldenFishColors.length];
      const fishEntity = create3DIslandReefFish(
        cx,
        cz,
        25.4 + (f % 3) * 2.1,
        (f % 2 === 0 ? 1 : -1) * (0.29 + (f % 3) * 0.06),
        (f * Math.PI * 2) / goldenFishCount,
        palette.body,
        palette.fin
      );
      fishEntity.group.scale.setScalar(1.12 + (f % 3) * 0.22);
      group.add(fishEntity.group);
      islandReefFishes.push(fishEntity);
    }

    isl.add(
      buildIslandJetty(
        goldenSpec.dockX,
        194.5,
        202.5,
        plankMat,
        pilingMat,
        goldMat,
        lanternMat,
        '👑 GOLDEN REEF',
        'RARE FISH UP TO $100 • ⛵ RETURN BOAT',
        '#78350f',
        '#fbbf24',
        maxAnisotropy
      )
    );
    group.add(isl);
  }

  scene.add(group);

  const boatList = Object.values(boats);

  const startBoatAutoReturn = (boatKey: BoatKey) => {
    const b = boats[boatKey];
    if (!b) return;
    b.autoStartX = b.group.position.x;
    b.autoStartZ = b.group.position.z;
    b.autoStartRotY = b.group.rotation.y;
    b.autoTimer = 0;
    b.autoPhase = 'pause_before_return';
  };

  const resetAllBoatsHome = () => {
    for (let i = 0; i < boatList.length; i++) {
      const b = boatList[i];
      b.autoPhase = 'moored';
      b.autoTimer = 0;
      b.group.position.set(b.homeX, 0.05, b.homeZ);
      b.group.rotation.set(0, b.homeRotY, 0);
    }
  };

  return {
    group,
    boats,
    gateBarPivot,
    gateStatusLight,
    lighthouseBeacon: lighthouseBeaconRef,
    portBeacon,
    floatingCrystals,
    buoys,
    portColliders,
    startBoatAutoReturn,
    resetAllBoatsHome,
    update: (elapsed: number, dt: number, activePlayerBoatKey: BoatKey | null, isGateOpen: boolean) => {
      // Smoothly lift/lower the Port Boarding Gate arm & update gate status light
      const targetGateRot = isGateOpen ? 1.32 : 0;
      gateBarPivot.rotation.z = THREE.MathUtils.damp(gateBarPivot.rotation.z, targetGateRot, 7, dt);
      const gateMat = gateStatusLight.material as THREE.MeshStandardMaterial;
      const desiredColor = isGateOpen ? 0x10b981 : 0xf43f5e;
      if (gateMat.color.getHex() !== desiredColor) {
        gateMat.color.setHex(desiredColor);
        gateMat.emissive.setHex(desiredColor);
      }

      // Gently bob floating crystals and golden spire orb
      for (let i = 0; i < floatingCrystals.length; i++) {
        const fc = floatingCrystals[i];
        fc.mesh.position.y = fc.baseY + Math.sin(elapsed * 2.1 + fc.phase) * 0.28;
        fc.mesh.rotation.y = elapsed * 0.85 + fc.phase;
      }

      // Bob navigation buoys
      for (let i = 0; i < buoys.length; i++) {
        const b = buoys[i];
        b.mesh.position.y = b.baseY + Math.sin(elapsed * 2.4 + b.phase) * 0.12;
        b.mesh.rotation.z = Math.sin(elapsed * 1.9 + b.phase) * 0.14;
      }

      // Animate 3D tropical reef fish schools swimming around all 3 islands
      for (let i = 0; i < islandReefFishes.length; i++) {
        const rf = islandReefFishes[i];
        const angle = elapsed * rf.speed + rf.baseAngle;
        const fx = rf.centerX + Math.cos(angle) * rf.radius;
        const fz = rf.centerZ + Math.sin(angle) * rf.radius;
        const fy = rf.baseY + Math.sin(elapsed * 3.2 + rf.baseAngle) * 0.06;
        rf.group.position.set(fx, fy, fz);
        // Tangent heading along circular orbit (+Z forward local axis)
        const dir = rf.speed >= 0 ? 1 : -1;
        const tx = -Math.sin(angle) * dir;
        const tz = Math.cos(angle) * dir;
        rf.group.rotation.y = Math.atan2(tx, tz);
        rf.tail.rotation.y = Math.sin(elapsed * 10.5 + rf.baseAngle * 3.0) * 0.42;
      }

      // Wave boat top-mast pennant flags in the ocean breeze
      for (let i = 0; i < boatFlags.length; i++) {
        boatFlags[i].rotation.y = Math.sin(elapsed * 5.5 + i * 1.3) * 0.28;
      }

      // Lighthouse beacon pulse
      const pulse = 1.2 + Math.sin(elapsed * 3.0) * 0.35;
      (lighthouseBeaconRef.material as THREE.MeshStandardMaterial).emissiveIntensity = pulse;
      (portBeacon.material as THREE.MeshStandardMaterial).emissiveIntensity = pulse;

      // Update all 6 boats (active steering, co-passenger head turns, smooth Bezier return trips, and moored bobbing)
      for (let i = 0; i < boatList.length; i++) {
        const b = boatList[i];
        const phaseOff = i * 1.15;

        // Animate seated 3D fellow student co-passengers looking out at the islands & water
        for (let p = 0; p < b.coPassengerHeads.length; p++) {
          const ph = b.coPassengerHeads[p];
          ph.rotation.y = Math.sin(elapsed * 1.45 + phaseOff + p * 1.9) * 0.36;
          ph.rotation.x = Math.cos(elapsed * 1.1 + p * 1.3) * 0.08;
        }

        if (b.key === activePlayerBoatKey) {
          // Player is currently aboard this boat — driver actively steers!
          b.steeringWheel.rotation.z = Math.sin(elapsed * 4.0) * 0.55;
          b.driverHead.rotation.y = Math.sin(elapsed * 1.8) * 0.22;
          b.wakeMesh.scale.setScalar(1.25 + Math.sin(elapsed * 9.0) * 0.2);
          continue;
        }

        if (b.autoPhase === 'pause_before_return') {
          b.autoTimer += dt;
          b.group.position.y = 0.06 + Math.sin(elapsed * 2.2 + phaseOff) * 0.07;
          b.driverHead.rotation.y = Math.sin(elapsed * 2.4) * 0.35;
          if (b.autoTimer >= 0.75) {
            b.autoTimer = 0;
            b.autoPhase = 'returning';
          }
        } else if (b.autoPhase === 'returning') {
          // Boat automatically sails back to its home berth along a smooth quadratic Bezier curve
          b.autoTimer += dt;
          const t = Math.min(1, b.autoTimer / b.autoDuration);
          const traj = evaluateSmoothBoatTrajectory(
            b.autoStartX,
            b.autoStartZ,
            b.autoStartRotY,
            b.homeX,
            b.homeZ,
            b.homeRotY,
            t,
            elapsed,
            phaseOff
          );

          b.group.position.set(traj.x, traj.y, traj.z);
          b.group.rotation.set(traj.pitch, traj.heading, traj.roll);
          b.steeringWheel.rotation.z = Math.sin(elapsed * 3.8 + phaseOff) * 0.45 * traj.speedFactor;
          b.driverHead.rotation.y = Math.sin(elapsed * 1.7 + phaseOff) * 0.2;
          b.wakeMesh.scale.setScalar(0.88 + traj.speedFactor * 0.42 + Math.sin(elapsed * 8.5) * 0.14);

          if (t >= 1) {
            b.autoPhase = 'moored';
            b.autoTimer = 0;
            b.group.position.set(b.homeX, 0.06, b.homeZ);
            b.group.rotation.set(0, b.homeRotY, 0);
          }
        } else {
          // Moored at its home berth (either Port slip or Island jetty)
          b.group.position.x = THREE.MathUtils.damp(b.group.position.x, b.homeX, 6, dt);
          b.group.position.z = THREE.MathUtils.damp(b.group.position.z, b.homeZ, 6, dt);
          b.group.position.y = 0.06 + Math.sin(elapsed * 2.0 + phaseOff) * 0.07;
          b.group.rotation.y = THREE.MathUtils.damp(b.group.rotation.y, b.homeRotY, 6, dt);
          b.group.rotation.z = Math.sin(elapsed * 1.55 + phaseOff) * 0.028;
          b.group.rotation.x = Math.cos(elapsed * 1.3 + phaseOff) * 0.016;
          b.steeringWheel.rotation.z = Math.sin(elapsed * 1.2 + phaseOff) * 0.14;
          b.driverHead.rotation.y = Math.sin(elapsed * 1.1 + phaseOff) * 0.26;
          b.wakeMesh.scale.setScalar(0.84 + Math.sin(elapsed * 2.2 + phaseOff) * 0.08);
        }
      }
    }
  };
}
