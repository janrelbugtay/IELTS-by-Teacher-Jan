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
  /** Wide 3-slip marina apron at south end of Port */
  marinaMinX: -32.5,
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
  /** Drop-off dock coordinates for returning Island boats */
  returnDropoffBoatX: -20,
  returnDropoffBoatZ: 151.6
} as const;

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
  homeX: number;
  homeZ: number;
  homeRotY: number;
  /** Autonomous sailing state (used when a boat drops off the player and returns home by itself) */
  autoPhase: 'moored' | 'pause_before_return' | 'returning';
  autoTimer: number;
  autoDuration: number;
  autoStartX: number;
  autoStartZ: number;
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

function makeCanvasSignTexture(
  title: string,
  subtitle: string,
  bgHex: string,
  borderHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 492, 172);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 42px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 72);

  ctx.fillStyle = '#fef08a';
  ctx.font = '800 28px Inter, system-ui, sans-serif';
  ctx.fillText(subtitle, 256, 134);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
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

/**
 * Builds a composite 3D color-coded ferry boat with a 3D Boat Driver at the helm
 * gripping a spoked wooden ship steering wheel.
 */
function buildCompositeFerryBoat(
  theme: IslandBoatColorTheme,
  deckWoodMat: THREE.Material,
  skinHex: number
): {
  boat: THREE.Group;
  wakeMesh: THREE.Mesh;
  steeringWheel: THREE.Group;
  driverHead: THREE.Group;
} {
  const boat = new THREE.Group();

  const hullColorMat = new THREE.MeshStandardMaterial({
    color: theme.hullHex,
    roughness: 0.32,
    metalness: 0.14
  });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.06 });
  const stripeMat = new THREE.MeshStandardMaterial({
    color: theme.stripeHex,
    roughness: 0.3,
    metalness: 0.22
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: theme.roofHex,
    roughness: 0.35,
    metalness: 0.18
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: theme.accentHex,
    emissive: theme.hullHex,
    emissiveIntensity: 0.2,
    roughness: 0.12,
    metalness: 0.4,
    transparent: true,
    opacity: 0.58
  });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.24, metalness: 0.85 });
  const woodWheelMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.65 });

  // 1. Sculpted Hull (Extruded pointed bow)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-1.68, -3.15);
  hullShape.lineTo(1.68, -3.15);
  hullShape.lineTo(1.86, 1.25);
  hullShape.quadraticCurveTo(1.36, 3.25, 0, 4.35);
  hullShape.quadraticCurveTo(-1.36, 3.25, -1.86, 1.25);
  hullShape.closePath();

  const lowerHullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 0.96,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.12,
    bevelSegments: 2
  });
  lowerHullGeo.rotateX(Math.PI / 2);
  const lowerHull = new THREE.Mesh(lowerHullGeo, hullColorMat);
  lowerHull.position.y = 0.72;
  boat.add(lowerHull);

  // Upper White Gunwale Rim
  const upperHullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 0.36,
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.07,
    bevelSegments: 2
  });
  upperHullGeo.rotateX(Math.PI / 2);
  const upperHull = new THREE.Mesh(upperHullGeo, whiteMat);
  upperHull.position.y = 1.08;
  boat.add(upperHull);

  // Signature Island Color Stripe along sides
  const sideStripe = new THREE.Mesh(new THREE.BoxGeometry(3.86, 0.2, 4.45), stripeMat);
  sideStripe.position.set(0, 0.84, -0.8);
  boat.add(sideStripe);

  // 2. Wooden Interior Deck Floor
  const deckFloor = new THREE.Mesh(new THREE.BoxGeometry(3.12, 0.14, 5.75), deckWoodMat);
  deckFloor.position.set(0, 1.08, -0.25);
  boat.add(deckFloor);

  // 3. Open-Back Captain's Wheelhouse (so the 3D Boat Driver is clearly visible!)
  // Forward console & windshield frame
  const helmConsole = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.92, 0.82), whiteMat);
  helmConsole.position.set(0, 1.56, 1.68);
  boat.add(helmConsole);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.82, 0.1), glassMat);
  windshield.position.set(0, 2.34, 1.98);
  windshield.rotation.x = -0.18;
  boat.add(windshield);

  // 4 Canopy Pillars supporting the colored Sun Roof
  [
    [-1.08, 1.92],
    [1.08, 1.92],
    [-1.08, 0.12],
    [1.08, 0.12]
  ].forEach(([cx, cz]) => {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.72, 7), whiteMat);
    pillar.position.set(cx, 1.96, cz);
    boat.add(pillar);
  });

  // Color-coded Roof Canopy + Trim
  const cabinRoof = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.18, 2.45), roofMat);
  cabinRoof.position.set(0, 2.86, 0.98);
  boat.add(cabinRoof);

  const roofRim = new THREE.Mesh(new THREE.BoxGeometry(2.64, 0.07, 2.52), stripeMat);
  roofRim.position.set(0, 2.74, 0.98);
  boat.add(roofRim);

  // Mast & Warm Navigation Beacon
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.35, 8), brassMat);
  mast.position.set(0, 3.56, 1.15);
  boat.add(mast);

  const navLight = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 8, 8),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.1 })
  );
  navLight.position.set(0, 4.28, 1.15);
  boat.add(navLight);

  // 4. Spoked Wooden Ship Steering Wheel mounted at Helm
  const steeringWheel = new THREE.Group();
  steeringWheel.position.set(0, 1.92, 1.24);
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

  // 5. Composite 3D BOAT DRIVER standing behind the Steering Wheel (facing forward +Z)
  const driver = new THREE.Group();
  driver.position.set(0, 1.12, 0.68);

  const uniformMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });
  const shirtWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
  const skinMat = new THREE.MeshStandardMaterial({ color: skinHex, roughness: 0.6 });
  const darkVisorMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, metalness: 0.3 });

  // Legs & Trousers
  [-0.14, 0.14].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.62, 8), uniformMat);
    leg.position.set(lx, 0.31, 0);
    driver.add(leg);
  });
  // Captain Torso Jacket + Colored Neckerchief + Gold Epaulettes
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.26), shirtWhiteMat);
  torso.position.set(0, 0.88, 0);
  driver.add(torso);

  const vest = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.42, 0.28), hullColorMat);
  vest.position.set(0, 0.84, 0);
  driver.add(vest);

  [-0.25, 0.25].forEach((ex) => {
    const ep = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.16), brassMat);
    ep.position.set(ex, 1.16, 0);
    driver.add(ep);
  });

  // Left & Right Arms reaching forward onto the Steering Wheel
  [-0.27, 0.27].forEach((ax) => {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.06, 0.58, 7), shirtWhiteMat);
    arm.position.set(ax * 0.92, 0.94, 0.26);
    arm.rotation.x = Math.PI / 2 - 0.18;
    arm.rotation.z = ax > 0 ? 0.16 : -0.16;
    driver.add(arm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.07, 7, 7), skinMat);
    hand.position.set(ax * 0.78, 0.86, 0.52);
    driver.add(hand);
  });

  // Driver Head + Sunglasses + White Peaked Captain's Hat
  const driverHead = new THREE.Group();
  driverHead.position.set(0, 1.32, 0);
  const headSphere = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), skinMat);
  driverHead.add(headSphere);

  const shades = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.075, 0.08), darkVisorMat);
  shades.position.set(0, 0.02, 0.18);
  driverHead.add(shades);

  // Peaked Captain's Hat
  const hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.08, 12), uniformMat);
  hatBand.position.set(0, 0.15, 0);
  const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.21, 0.13, 12), whiteMat);
  hatCrown.position.set(0, 0.24, -0.02);
  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.04, 10, 1, false, -0.9, 1.8), darkVisorMat);
  hatBrim.position.set(0, 0.13, 0.14);
  const hatBadge = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), brassMat);
  hatBadge.position.set(0, 0.2, 0.21);
  driverHead.add(hatBand, hatCrown, hatBrim, hatBadge);

  driver.add(driverHead);
  boat.add(driver);

  // 6. Passenger Benches (aft deck where player sits during ride)
  [-1.15, 1.15].forEach((bx) => {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.34, 2.05), deckWoodMat);
    bench.position.set(bx, 1.28, -1.55);
    boat.add(bench);
  });

  // 7. Outboard Motor & Colored Lifebuoys
  const motor = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.88, 0.5), hullColorMat);
  motor.position.set(0, 0.88, -3.28);
  boat.add(motor);

  [-1.16, 1.16].forEach((sx) => {
    const buoy = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.08, 8, 14), stripeMat);
    buoy.rotation.y = Math.PI / 2;
    buoy.position.set(sx, 1.56, -0.45);
    boat.add(buoy);
  });

  // 8. Foam Wake behind boat
  const wakeMesh = new THREE.Mesh(
    new THREE.RingGeometry(1.25, 2.9, 16),
    new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  wakeMesh.rotation.x = -Math.PI / 2;
  wakeMesh.position.set(0, 0.08, -4.0);
  boat.add(wakeMesh);

  return { boat, wakeMesh, steeringWheel, driverHead };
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
  [-2.5, 2.5].forEach((ox) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 3.8, 8), pilingMat);
    pole.position.set(x + ox, 2.0, archZ);
    g.add(pole);
  });
  const signTex = makeCanvasSignTexture(signTitle, signSub, signBg, signBorder, maxAnisotropy);
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(5.3, 1.6, 0.22),
    new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4 })
  );
  signBoard.position.set(x, 3.6, archZ);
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

  // Wide 3-Slip Marina Boarding Apron (X = -32.5 to -7.5, Z = 139.5 to 147)
  const marinaW = MAINLAND_PORT_SPEC.marinaMaxX - MAINLAND_PORT_SPEC.marinaMinX;
  const marinaLen = MAINLAND_PORT_SPEC.marinaEndZ - MAINLAND_PORT_SPEC.marinaStartZ;
  const marinaMidZ = (MAINLAND_PORT_SPEC.marinaStartZ + MAINLAND_PORT_SPEC.marinaEndZ) * 0.5;
  const marinaDeck = new THREE.Mesh(new THREE.BoxGeometry(marinaW, 0.36, marinaLen), plankMat);
  marinaDeck.position.set(px, 0.22, marinaMidZ);
  marinaDeck.receiveShadow = true;
  portGroup.add(marinaDeck);

  // Pilings along approach walkway & wide marina edge
  for (let pz = MAINLAND_PORT_SPEC.dockStartZ + 1.5; pz <= MAINLAND_PORT_SPEC.marinaStartZ; pz += 5.5) {
    [-entryW / 2 + 0.4, entryW / 2 - 0.4].forEach((ox) => {
      const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 3.2, 8), pilingMat);
      piling.position.set(px + ox, -1.0, pz);
      portGroup.add(piling);
    });
  }
  [-32.0, -24.0, -16.0, -8.0].forEach((mx) => {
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

  // 3 Color-Coded Boat Slip Signs & Deck Strips along Z = 146.2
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
      `BOAT TICKET: $${isl.ticketPrice}`,
      theme.signBg,
      theme.signBorder,
      maxAnisotropy
    );
    const slipSign = new THREE.Mesh(
      new THREE.BoxGeometry(3.6, 1.15, 0.16),
      new THREE.MeshStandardMaterial({ map: slipSignTex, roughness: 0.38 })
    );
    slipSign.position.set(isl.portSlipX, 2.35, 145.8);
    portGroup.add(slipSign);

    [-1.4, 1.4].forEach((sox) => {
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.1, 6), whiteTrimMat);
      sp.position.set(isl.portSlipX + sox, 1.25, 145.8);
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

  // Harbor Entrance Arch & Sign
  [-4.4, 4.4].forEach((ox) => {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 4.8, 10), whiteTrimMat);
    pillar.position.set(px + ox, 2.5, MAINLAND_PORT_SPEC.dockStartZ + 1.2);
    portGroup.add(pillar);
  });
  const portSignTex = makeCanvasSignTexture(
    '⚓ ISLAND PORT',
    'PAY ATTENDANT • BOATS $20 • $50 • $100',
    '#0f172a',
    '#14b8a6',
    maxAnisotropy
  );
  const portArchSign = new THREE.Mesh(
    new THREE.BoxGeometry(8.8, 2.1, 0.3),
    new THREE.MeshStandardMaterial({ map: portSignTex, roughness: 0.35 })
  );
  portArchSign.position.set(px, 4.65, MAINLAND_PORT_SPEC.dockStartZ + 1.2);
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
  const marketSign = new THREE.Mesh(
    new THREE.BoxGeometry(6.2, 1.35, 0.22),
    new THREE.MeshStandardMaterial({ map: marketSignTex, roughness: 0.35 })
  );
  marketSign.position.set(0, 4.45, -1.9);
  marketGroup.add(marketSign);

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

  // Back display shelves & price board
  const priceSignTex = makeCanvasSignTexture(
    'FRESH CATCH RATES',
    'BEACH $1 • ISLANDS $3–$100',
    '#0f172a',
    '#fbbf24',
    maxAnisotropy
  );
  const priceBoard = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 1.05, 0.14),
    new THREE.MeshStandardMaterial({ map: priceSignTex, roughness: 0.4 })
  );
  priceBoard.position.set(0, 2.35, 1.85);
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
  //    Every boat has its own 3D Boat Driver & auto-return state!
  // =========================================================================
  const boats = {} as Record<BoatKey, ManagedBoatEntity>;
  const driverSkins = [0xfcd34d, 0xd97706, 0xfdba74];

  FISHING_ISLANDS.forEach((isl, idx) => {
    const theme = ISLAND_BOAT_THEMES[isl.id];

    // A. Mainland Port Boat for this island (moored at its colored slip facing South +Z)
    const portKey = `port_${isl.id}` as BoatKey;
    const builtPort = buildCompositeFerryBoat(theme, plankMat, driverSkins[idx % driverSkins.length]);
    builtPort.boat.position.set(isl.portSlipX, 0.05, isl.portSlipBoatZ);
    builtPort.boat.rotation.y = 0;
    group.add(builtPort.boat);
    boats[portKey] = {
      key: portKey,
      islandId: isl.id,
      role: 'port',
      group: builtPort.boat,
      wakeMesh: builtPort.wakeMesh,
      steeringWheel: builtPort.steeringWheel,
      driverHead: builtPort.driverHead,
      homeX: isl.portSlipX,
      homeZ: isl.portSlipBoatZ,
      homeRotY: 0,
      autoPhase: 'moored',
      autoTimer: 0,
      autoDuration: 3.6,
      autoStartX: isl.portSlipX,
      autoStartZ: isl.portSlipBoatZ
    };

    // B. Island Return Boat permanently stationed at this island's jetty (facing North toward Mainland Port)
    const islandKey = `island_${isl.id}` as BoatKey;
    const builtIsland = buildCompositeFerryBoat(theme, plankMat, driverSkins[(idx + 1) % driverSkins.length]);
    builtIsland.boat.position.set(isl.islandBoatX, 0.05, isl.islandBoatZ);
    builtIsland.boat.rotation.y = Math.PI;
    group.add(builtIsland.boat);
    boats[islandKey] = {
      key: islandKey,
      islandId: isl.id,
      role: 'island',
      group: builtIsland.boat,
      wakeMesh: builtIsland.wakeMesh,
      steeringWheel: builtIsland.steeringWheel,
      driverHead: builtIsland.driverHead,
      homeX: isl.islandBoatX,
      homeZ: isl.islandBoatZ,
      homeRotY: Math.PI,
      autoPhase: 'moored',
      autoTimer: 0,
      autoDuration: 3.6,
      autoStartX: isl.islandBoatX,
      autoStartZ: isl.islandBoatZ
    };
  });

  // =========================================================================
  // 3. THREE DISTINCT 3D FISHING ISLANDS
  // =========================================================================
  let lighthouseBeaconRef: THREE.Mesh = portBeacon;

  // --- ISLAND 1: CORAL COVE ($20 Ticket · Fish up to $10) ---
  const coralSpec = FISHING_ISLANDS[0];
  {
    const isl = new THREE.Group();
    const cx = coralSpec.centerX;
    const cz = coralSpec.centerZ;

    const shallowRing = new THREE.Mesh(
      new THREE.CylinderGeometry(26.5, 29, 0.35, 28),
      new THREE.MeshStandardMaterial({ color: 0x67e8f9, roughness: 0.45, transparent: true, opacity: 0.68 })
    );
    shallowRing.position.set(cx, -0.14, cz);
    isl.add(shallowRing);

    const sandDisk = new THREE.Mesh(
      new THREE.CylinderGeometry(20.6, 23.2, 1.35, 28),
      new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.88 })
    );
    sandDisk.position.set(cx, -0.58, cz);
    sandDisk.receiveShadow = true;
    isl.add(sandDisk);

    const grassMound = new THREE.Mesh(
      new THREE.CylinderGeometry(11.5, 14.5, 0.65, 20),
      new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.85 })
    );
    grassMound.position.set(cx - 2, 0.18, cz + 2);
    isl.add(grassMound);

    const hut = new THREE.Group();
    hut.position.set(-84, 0.15, 218);
    const hutFloor = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.35, 4.4), plankMat);
    hutFloor.position.y = 0.18;
    hut.add(hutFloor);
    [
      [-2.2, -1.8],
      [2.2, -1.8],
      [-2.2, 1.8],
      [2.2, 1.8]
    ].forEach(([hx, hz]) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 2.8, 7), trunkMat);
      p.position.set(hx, 1.55, hz);
      hut.add(p);
    });
    const hutRoof = new THREE.Mesh(
      new THREE.ConeGeometry(4.2, 2.1, 4),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.9 })
    );
    hutRoof.rotation.y = Math.PI / 4;
    hutRoof.position.y = 3.7;
    hut.add(hutRoof);
    isl.add(hut);

    const coralPinkMat = new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.6 });
    const coralOrangeMat = new THREE.MeshStandardMaterial({ color: 0xfb923c, roughness: 0.65 });
    [
      { x: -67, z: 222, s: 1.5, m: coralPinkMat },
      { x: -65, z: 220.5, s: 1.0, m: coralOrangeMat },
      { x: -89, z: 208, s: 1.25, m: coralOrangeMat },
      { x: -72, z: 230, s: 1.1, m: coralPinkMat }
    ].forEach((c) => {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(c.s, 0), c.m);
      rock.position.set(c.x, c.s * 0.65, c.z);
      isl.add(rock);
    });

    [
      { x: -82, z: 207, h: 6.4, lean: 0.9 },
      { x: -68, z: 211, h: 5.8, lean: -0.8 },
      { x: -78, z: 227, h: 6.8, lean: 0.6 },
      { x: -64, z: 217, h: 5.4, lean: -1.1 }
    ]
      .slice(0, lowPerfDevice ? 3 : 4)
      .forEach((p) => {
        isl.add(buildCompositePalmTree(p.x, 0.1, p.z, p.h, p.lean, trunkMat, frondMat, coconutMat));
      });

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

    const shallowRing = new THREE.Mesh(
      new THREE.CylinderGeometry(29.0, 31.5, 0.35, 30),
      new THREE.MeshStandardMaterial({ color: 0x34d399, roughness: 0.42, transparent: true, opacity: 0.64 })
    );
    shallowRing.position.set(cx, -0.14, cz);
    isl.add(shallowRing);

    const sandDisk = new THREE.Mesh(
      new THREE.CylinderGeometry(22.6, 25.4, 1.4, 30),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.88 })
    );
    sandDisk.position.set(cx, -0.6, cz);
    sandDisk.receiveShadow = true;
    isl.add(sandDisk);

    const lawn = new THREE.Mesh(
      new THREE.CylinderGeometry(16.0, 18.2, 0.45, 24),
      new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.82 })
    );
    lawn.position.set(cx, 0.14, cz + 1.5);
    isl.add(lawn);

    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.85,
      roughness: 0.18,
      metalness: 0.25
    });
    const cliffBase = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 5.4, 3.6, 9), stoneMat);
    cliffBase.position.set(cx, 1.8, cz + 3);
    isl.add(cliffBase);

    const cliffTop = new THREE.Mesh(new THREE.ConeGeometry(4.4, 4.2, 9), stoneMat);
    cliffTop.position.set(cx, 5.6, cz + 3);
    isl.add(cliffTop);

    const mainCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(1.9, 0), crystalMat);
    mainCrystal.scale.set(0.85, 1.75, 0.85);
    mainCrystal.position.set(cx, 9.2, cz + 3);
    isl.add(mainCrystal);
    floatingCrystals.push({ mesh: mainCrystal, baseY: 9.2, phase: 0.5 });

    [
      { x: cx - 15, z: cz - 1, s: 1.1 },
      { x: cx + 14, z: cz + 8, s: 1.25 },
      { x: cx - 9, z: cz + 16, s: 1.0 }
    ].forEach((sh, idx) => {
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.6, 1.3, 7), stoneMat);
      ped.position.set(sh.x, 0.65, sh.z);
      isl.add(ped);
      const shard = new THREE.Mesh(new THREE.OctahedronGeometry(sh.s, 0), crystalMat);
      shard.scale.set(0.7, 1.5, 0.7);
      shard.position.set(sh.x, 2.7, sh.z);
      isl.add(shard);
      floatingCrystals.push({ mesh: shard, baseY: 2.7, phase: idx * 2.1 });
    });

    [
      { x: cx - 14, z: cz - 10, h: 6.6, lean: -0.9 },
      { x: cx + 13, z: cz - 9, h: 6.2, lean: 0.8 },
      { x: cx + 15, z: cz + 1, h: 7.0, lean: 0.7 },
      { x: cx - 13, z: cz + 10, h: 6.0, lean: -0.7 }
    ]
      .slice(0, lowPerfDevice ? 3 : 4)
      .forEach((p) => {
        isl.add(buildCompositePalmTree(p.x, 0.1, p.z, p.h, p.lean, trunkMat, frondMat, coconutMat));
      });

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

    const shallowRing = new THREE.Mesh(
      new THREE.CylinderGeometry(30.5, 33.0, 0.35, 32),
      new THREE.MeshStandardMaterial({ color: 0xfcd34d, roughness: 0.35, transparent: true, opacity: 0.52 })
    );
    shallowRing.position.set(cx, -0.14, cz);
    isl.add(shallowRing);

    const sandDisk = new THREE.Mesh(
      new THREE.CylinderGeometry(23.6, 26.5, 1.45, 32),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.78, metalness: 0.08 })
    );
    sandDisk.position.set(cx, -0.62, cz);
    sandDisk.receiveShadow = true;
    isl.add(sandDisk);

    const basaltMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.82 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.22, metalness: 0.85 });
    const ivoryMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.35 });

    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.4, 1.6, 12), basaltMat);
    plinth.position.set(cx, 0.8, cz + 4);
    isl.add(plinth);

    const goldRing = new THREE.Mesh(new THREE.TorusGeometry(5.5, 0.25, 10, 24), goldMat);
    goldRing.rotation.x = Math.PI / 2;
    goldRing.position.set(cx, 1.62, cz + 4);
    isl.add(goldRing);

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
    basaltRock.position.set(87, 1.4, 218);
    isl.add(basaltRock);

    [
      { x: cx - 14, z: cz - 9, h: 7.2, lean: -0.8 },
      { x: cx + 14, z: cz - 10, h: 6.8, lean: 0.9 },
      { x: cx - 15, z: cz + 11, h: 6.5, lean: -0.6 },
      { x: cx + 15, z: cz + 12, h: 7.4, lean: 0.7 }
    ]
      .slice(0, lowPerfDevice ? 3 : 4)
      .forEach((p) => {
        isl.add(buildCompositePalmTree(p.x, 0.1, p.z, p.h, p.lean, trunkMat, frondMat, coconutMat));
      });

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

      // Lighthouse beacon pulse
      const pulse = 1.2 + Math.sin(elapsed * 3.0) * 0.35;
      (lighthouseBeaconRef.material as THREE.MeshStandardMaterial).emissiveIntensity = pulse;
      (portBeacon.material as THREE.MeshStandardMaterial).emissiveIntensity = pulse;

      // Update all 6 boats (active steering, autonomous return trips, and moored bobbing)
      for (let i = 0; i < boatList.length; i++) {
        const b = boatList[i];
        const phaseOff = i * 1.15;

        if (b.key === activePlayerBoatKey) {
          // Player is currently aboard this boat — driver actively steers!
          b.steeringWheel.rotation.z = Math.sin(elapsed * 4.0) * 0.55;
          b.driverHead.rotation.y = Math.sin(elapsed * 1.8) * 0.22;
          b.wakeMesh.scale.setScalar(1.2 + Math.sin(elapsed * 9.0) * 0.18);
          continue;
        }

        if (b.autoPhase === 'pause_before_return') {
          b.autoTimer += dt;
          b.group.position.y = 0.06 + Math.sin(elapsed * 2.2 + phaseOff) * 0.08;
          b.driverHead.rotation.y = Math.sin(elapsed * 2.4) * 0.35;
          if (b.autoTimer >= 0.65) {
            b.autoTimer = 0;
            b.autoPhase = 'returning';
          }
        } else if (b.autoPhase === 'returning') {
          // Boat automatically sails back to its home berth driven by its 3D Boat Driver!
          b.autoTimer += dt;
          const t = Math.min(1, b.autoTimer / b.autoDuration);
          const ease = t * t * (3 - 2 * t);
          const curX = THREE.MathUtils.lerp(b.autoStartX, b.homeX, ease);
          const curZ = THREE.MathUtils.lerp(b.autoStartZ, b.homeZ, ease);
          const dx = b.homeX - b.autoStartX;
          const dz = b.homeZ - b.autoStartZ;
          const heading = Math.atan2(dx, dz);

          b.group.position.set(curX, 0.1 + Math.sin(elapsed * 5.0 + phaseOff) * 0.11, curZ);
          b.group.rotation.y = heading;
          b.group.rotation.z = Math.sin(elapsed * 3.6 + phaseOff) * 0.05;
          b.group.rotation.x = -0.04 + Math.cos(elapsed * 4.0) * 0.03;
          b.steeringWheel.rotation.z = Math.sin(elapsed * 4.2 + phaseOff) * 0.5;
          b.driverHead.rotation.y = Math.sin(elapsed * 1.7 + phaseOff) * 0.2;
          b.wakeMesh.scale.setScalar(1.18 + Math.sin(elapsed * 8.5) * 0.16);

          if (t >= 1) {
            b.autoPhase = 'moored';
            b.autoTimer = 0;
            b.group.position.set(b.homeX, 0.05, b.homeZ);
            b.group.rotation.set(0, b.homeRotY, 0);
          }
        } else {
          // Moored at its home berth (either Port slip or Island jetty)
          b.group.position.x = b.homeX;
          b.group.position.z = b.homeZ;
          b.group.position.y = 0.06 + Math.sin(elapsed * 2.0 + phaseOff) * 0.08;
          b.group.rotation.y = THREE.MathUtils.damp(b.group.rotation.y, b.homeRotY, 5, dt);
          b.group.rotation.z = Math.sin(elapsed * 1.55 + phaseOff) * 0.032;
          b.group.rotation.x = Math.cos(elapsed * 1.3 + phaseOff) * 0.018;
          b.steeringWheel.rotation.z = Math.sin(elapsed * 1.2 + phaseOff) * 0.15;
          b.driverHead.rotation.y = Math.sin(elapsed * 1.1 + phaseOff) * 0.28;
          b.wakeMesh.scale.setScalar(0.84 + Math.sin(elapsed * 2.2 + phaseOff) * 0.08);
        }
      }
    }
  };
}
