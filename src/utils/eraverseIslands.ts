import * as THREE from 'three';

export type FishingZoneId = 'beach' | 'coral_cove' | 'emerald_atoll' | 'golden_reef';
export type IslandId = 'coral_cove' | 'emerald_atoll' | 'golden_reef';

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
  dockZ: number; // Where player spawns on the island jetty
  boatDockX: number;
  boatDockZ: number; // Where the ferry boat pulls up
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
  dockEndZ: 146,
  dockHalfWidth: 5.0,
  boothX: -23.6,
  boothZ: 131.5,
  playerSpawnX: -20,
  playerSpawnZ: 141.5,
  boatDockX: -20,
  boatDockZ: 150.2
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
    boatDockX: -76,
    boatDockZ: 190.5,
    dockMinX: -79.2,
    dockMaxX: -72.8,
    dockMinZ: 193.5,
    dockMaxZ: 202.0,
    obstacles: [
      { x: -84, z: 218, radius: 3.8 }, // Bamboo fishing hut
      { x: -67, z: 222, radius: 2.6 }  // Coral rock outcrop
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
    boatDockX: -4,
    boatDockZ: 210.5,
    dockMinX: -7.2,
    dockMaxX: -0.8,
    dockMinZ: 213.5,
    dockMaxZ: 222.0,
    obstacles: [
      { x: -4, z: 241, radius: 5.4 },   // Central emerald hill monolith
      { x: -15, z: 237, radius: 2.3 }   // Stone tiki shrine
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
    boatDockX: 76,
    boatDockZ: 191.5,
    dockMinX: 72.8,
    dockMaxX: 79.2,
    dockMinZ: 194.5,
    dockMaxZ: 203.0,
    obstacles: [
      { x: 76, z: 224, radius: 5.8 },   // Golden lighthouse spire
      { x: 87, z: 218, radius: 2.4 }    // Volcanic basalt arch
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

export interface PortAndIslandsRig {
  group: THREE.Group;
  ferryBoat: THREE.Group;
  boatWakeMesh: THREE.Mesh;
  lighthouseBeacon: THREE.Mesh;
  portBeacon: THREE.Mesh;
  floatingCrystals: Array<{ mesh: THREE.Object3D; baseY: number; phase: number }>;
  buoys: Array<{ mesh: THREE.Object3D; baseY: number; phase: number }>;
  portColliders: Array<{ minX: number; maxX: number; minZ: number; maxZ: number }>;
  update: (elapsed: number, dt: number, isBoatSailing: boolean) => void;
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
  ctx.font = '900 44px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 74);

  ctx.fillStyle = '#fef08a';
  ctx.font = '800 30px Inter, system-ui, sans-serif';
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
    const rTop = 0.30 - i * 0.04;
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

  // 3 coconuts under crown
  for (let c = 0; c < 3; c++) {
    const ang = (c / 3) * Math.PI * 2;
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.18, 7, 7), coconutMat);
    nut.position.set(Math.cos(ang) * 0.25, -0.15, Math.sin(ang) * 0.25);
    crown.add(nut);
  }

  // 6 arched fronds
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

function buildCompositeFerryBoat(maxAnisotropy: number): {
  boat: THREE.Group;
  wakeMesh: THREE.Mesh;
} {
  const boat = new THREE.Group();

  const hullWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.08 });
  const hullNavyMat = new THREE.MeshStandardMaterial({ color: 0x0f3b5c, roughness: 0.35, metalness: 0.12 });
  const stripeRedMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35, metalness: 0.1 });
  const deckWoodMat = new THREE.MeshStandardMaterial({ map: createWoodPlankTexture(maxAnisotropy), roughness: 0.72 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    emissive: 0x0369a1,
    emissiveIntensity: 0.25,
    roughness: 0.12,
    metalness: 0.45
  });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.25, metalness: 0.85 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 });

  // 1. Sculpted Hull (Extruded pointed boat shape rotated horizontally)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(-1.85, -3.4);
  hullShape.lineTo(1.85, -3.4);
  hullShape.lineTo(2.05, 1.4);
  hullShape.quadraticCurveTo(1.5, 3.6, 0, 4.7);
  hullShape.quadraticCurveTo(-1.5, 3.6, -2.05, 1.4);
  hullShape.closePath();

  const lowerHullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 1.05,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.14,
    bevelSegments: 2
  });
  lowerHullGeo.rotateX(Math.PI / 2);
  const lowerHull = new THREE.Mesh(lowerHullGeo, hullNavyMat);
  lowerHull.position.y = 0.75;
  boat.add(lowerHull);

  // Upper White Gunwale Rim
  const upperHullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 0.42,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.08,
    bevelSegments: 2
  });
  upperHullGeo.rotateX(Math.PI / 2);
  const upperHull = new THREE.Mesh(upperHullGeo, hullWhiteMat);
  upperHull.position.y = 1.15;
  boat.add(upperHull);

  // Red Nautical Trim Stripe
  const trimBand = new THREE.Mesh(new THREE.BoxGeometry(4.24, 0.16, 4.9), stripeRedMat);
  trimBand.position.set(0, 0.88, -0.9);
  boat.add(trimBand);

  // 2. Wooden Interior Deck Floor
  const deckFloor = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 6.2), deckWoodMat);
  deckFloor.position.set(0, 1.16, -0.3);
  boat.add(deckFloor);

  // 3. Captain's Wheelhouse Cabin (forward-mid)
  const cabinBase = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.55, 2.35), hullWhiteMat);
  cabinBase.position.set(0, 1.98, 0.85);
  boat.add(cabinBase);

  const cabinWindowBand = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.68, 2.42), glassMat);
  cabinWindowBand.position.set(0, 2.25, 0.85);
  boat.add(cabinWindowBand);

  const cabinRoof = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.18, 2.95), roofMat);
  cabinRoof.position.set(0, 2.82, 0.78);
  boat.add(cabinRoof);

  // Mast, Radar & Warm Navigation Beacon
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.65, 8), brassMat);
  mast.position.set(0, 3.65, 0.9);
  boat.add(mast);

  const crossBar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.1, 6), brassMat);
  crossBar.rotation.z = Math.PI / 2;
  crossBar.position.set(0, 4.15, 0.9);
  boat.add(crossBar);

  const navLight = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.1 })
  );
  navLight.position.set(0, 4.52, 0.9);
  boat.add(navLight);

  // 4. Passenger Benches (aft deck where player sits during ride)
  [-1.25, 1.25].forEach((bx) => {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.36, 2.3), deckWoodMat);
    bench.position.set(bx, 1.38, -1.7);
    boat.add(bench);
  });

  // 5. Aft Outboard Motor & Side Lifebuoys
  const motor = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.95, 0.55), hullNavyMat);
  motor.position.set(0, 0.95, -3.55);
  boat.add(motor);

  [-1.32, 1.32].forEach((sx) => {
    const buoy = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.09, 8, 16), stripeRedMat);
    buoy.rotation.y = Math.PI / 2;
    buoy.position.set(sx, 1.72, 0.85);
    boat.add(buoy);
  });

  // 6. Foam Wake Plane behind boat
  const wakeMesh = new THREE.Mesh(
    new THREE.RingGeometry(1.4, 3.2, 16),
    new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.48,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  wakeMesh.rotation.x = -Math.PI / 2;
  wakeMesh.position.set(0, 0.08, -4.3);
  boat.add(wakeMesh);

  return { boat, wakeMesh };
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
  const width = 5.4;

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

  // Welcome / Return Arch Sign
  const archZ = Math.max(zStart, zEnd) - 1.2;
  [-2.35, 2.35].forEach((ox) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 3.8, 8), pilingMat);
    pole.position.set(x + ox, 2.0, archZ);
    g.add(pole);
  });
  const signTex = makeCanvasSignTexture(signTitle, signSub, signBg, signBorder, maxAnisotropy);
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(5.1, 1.6, 0.22),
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
  // 1. MAINLAND ERA ISLAND PORT (X = -20, Z = 122 to 146)
  // =========================================================================
  const portGroup = new THREE.Group();
  const px = MAINLAND_PORT_SPEC.x;
  const dockLen = MAINLAND_PORT_SPEC.dockEndZ - MAINLAND_PORT_SPEC.dockStartZ;
  const dockMidZ = (MAINLAND_PORT_SPEC.dockStartZ + MAINLAND_PORT_SPEC.dockEndZ) * 0.5;
  const dockW = MAINLAND_PORT_SPEC.dockHalfWidth * 2;

  // Main Timber Port Deck
  const portDeck = new THREE.Mesh(new THREE.BoxGeometry(dockW, 0.36, dockLen), plankMat);
  portDeck.position.set(px, 0.22, dockMidZ);
  portDeck.receiveShadow = true;
  portGroup.add(portDeck);

  // Port Pilings, Bollards & Lanterns
  for (let pz = MAINLAND_PORT_SPEC.dockStartZ + 1.5; pz <= MAINLAND_PORT_SPEC.dockEndZ - 1; pz += 5.5) {
    [-dockW / 2 + 0.4, dockW / 2 - 0.4].forEach((ox) => {
      const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 3.2, 10), pilingMat);
      piling.position.set(px + ox, -1.0, pz);
      portGroup.add(piling);

      const bollard = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.95, 8), navyMat);
      bollard.position.set(px + ox, 0.82, pz);
      portGroup.add(bollard);

      if (pz > 134) {
        const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.5, 6), navyMat);
        lampPole.position.set(px + ox, 1.85, pz);
        portGroup.add(lampPole);
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), lanternMat);
        lamp.position.set(px + ox, 2.65, pz);
        portGroup.add(lamp);
      }
    });
  }

  // Harbor Entrance Arch & Sign ("ERA ISLAND PORT • BOAT TICKETS $20–$100")
  [-4.4, 4.4].forEach((ox) => {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 4.8, 10), whiteTrimMat);
    pillar.position.set(px + ox, 2.5, MAINLAND_PORT_SPEC.dockStartZ + 1.2);
    portGroup.add(pillar);
  });
  const portSignTex = makeCanvasSignTexture(
    '⚓ ISLAND PORT',
    'BOAT TICKETS: $20 • $50 • $100',
    '#0f172a',
    '#14b8a6',
    maxAnisotropy
  );
  const portArchSign = new THREE.Mesh(
    new THREE.BoxGeometry(8.6, 2.1, 0.3),
    new THREE.MeshStandardMaterial({ map: portSignTex, roughness: 0.35 })
  );
  portArchSign.position.set(px, 4.65, MAINLAND_PORT_SPEC.dockStartZ + 1.2);
  portGroup.add(portArchSign);

  // Harbor Ticket Office & Mini Lighthouse on West Edge of Port (X = -23.6, Z = 131.5)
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

  // Mini Harbor Lighthouse Tower beside Booth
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

  // Floating Navigation Buoys leading out from Port
  const buoyMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.4 });
  [
    { x: -34, z: 168 },
    { x: -12, z: 174 },
    { x: 18, z: 178 }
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
  // 2. COMPOSITE 3D FERRY BOAT (Moored at Port, animates to all 3 Islands)
  // =========================================================================
  const { boat: ferryBoat, wakeMesh: boatWakeMesh } = buildCompositeFerryBoat(maxAnisotropy);
  ferryBoat.position.set(MAINLAND_PORT_SPEC.boatDockX, 0.05, MAINLAND_PORT_SPEC.boatDockZ);
  group.add(ferryBoat);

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

    // Turquoise Shallow Reef Ring
    const shallowRing = new THREE.Mesh(
      new THREE.CylinderGeometry(26.5, 29, 0.35, 28),
      new THREE.MeshStandardMaterial({ color: 0x67e8f9, roughness: 0.45, transparent: true, opacity: 0.68 })
    );
    shallowRing.position.set(cx, -0.14, cz);
    isl.add(shallowRing);

    // Warm Coral Sand Island Base
    const sandDisk = new THREE.Mesh(
      new THREE.CylinderGeometry(20.6, 23.2, 1.35, 28),
      new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.88 })
    );
    sandDisk.position.set(cx, -0.58, cz);
    sandDisk.receiveShadow = true;
    isl.add(sandDisk);

    // Inner Grassy Tropical Mound
    const grassMound = new THREE.Mesh(
      new THREE.CylinderGeometry(11.5, 14.5, 0.65, 20),
      new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.85 })
    );
    grassMound.position.set(cx - 2, 0.18, cz + 2);
    isl.add(grassMound);

    // Rustic Bamboo Fishing Shack (composite)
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

    // Pastel Pink & Orange Coral Formations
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

    // Palm Trees
    [
      { x: -82, z: 207, h: 6.4, lean: 0.9 },
      { x: -68, z: 211, h: 5.8, lean: -0.8 },
      { x: -78, z: 227, h: 6.8, lean: 0.6 },
      { x: -64, z: 217, h: 5.4, lean: -1.1 }
    ].slice(0, lowPerfDevice ? 3 : 4).forEach((p) => {
      isl.add(buildCompositePalmTree(p.x, 0.1, p.z, p.h, p.lean, trunkMat, frondMat, coconutMat));
    });

    // Landing Jetty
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
        'FISH UP TO $10 • ⛵ PORT',
        '#0e7490',
        '#67e8f9',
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

    // Glowing Emerald Shallow Ring
    const shallowRing = new THREE.Mesh(
      new THREE.CylinderGeometry(29.0, 31.5, 0.35, 30),
      new THREE.MeshStandardMaterial({ color: 0x34d399, roughness: 0.42, transparent: true, opacity: 0.64 })
    );
    shallowRing.position.set(cx, -0.14, cz);
    isl.add(shallowRing);

    // Golden-White Sand Base
    const sandDisk = new THREE.Mesh(
      new THREE.CylinderGeometry(22.6, 25.4, 1.4, 30),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.88 })
    );
    sandDisk.position.set(cx, -0.6, cz);
    sandDisk.receiveShadow = true;
    isl.add(sandDisk);

    // Lush Emerald Terraced Lawn
    const lawn = new THREE.Mesh(
      new THREE.CylinderGeometry(16.0, 18.2, 0.45, 24),
      new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.82 })
    );
    lawn.position.set(cx, 0.14, cz + 1.5);
    isl.add(lawn);

    // Central Emerald Crystal Rock Sanctuary (composite 5-part monolith)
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

    // Orbiting Emerald Reef Shards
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

    // Tropical Palms
    [
      { x: cx - 14, z: cz - 10, h: 6.6, lean: -0.9 },
      { x: cx + 13, z: cz - 9, h: 6.2, lean: 0.8 },
      { x: cx + 15, z: cz + 1, h: 7.0, lean: 0.7 },
      { x: cx - 13, z: cz + 10, h: 6.0, lean: -0.7 }
    ].slice(0, lowPerfDevice ? 3 : 4).forEach((p) => {
      isl.add(buildCompositePalmTree(p.x, 0.1, p.z, p.h, p.lean, trunkMat, frondMat, coconutMat));
    });

    // Landing Jetty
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
        'RARE FISH UP TO $50 • ⛵ PORT',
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

    // Shimmering Gold-Amber Reef Halo
    const shallowRing = new THREE.Mesh(
      new THREE.CylinderGeometry(30.5, 33.0, 0.35, 32),
      new THREE.MeshStandardMaterial({ color: 0xfcd34d, roughness: 0.35, transparent: true, opacity: 0.52 })
    );
    shallowRing.position.set(cx, -0.14, cz);
    isl.add(shallowRing);

    // Golden Sand Sanctuary Base
    const sandDisk = new THREE.Mesh(
      new THREE.CylinderGeometry(23.6, 26.5, 1.45, 32),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.78, metalness: 0.08 })
    );
    sandDisk.position.set(cx, -0.62, cz);
    sandDisk.receiveShadow = true;
    isl.add(sandDisk);

    // Dark Volcanic Basalt & Brushed Gold Sanctuary Lighthouse Tower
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

    // Floating Golden Crown Relic Orb above Spire
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(1.15, 0), goldMat);
    orb.position.set(cx, 18.2, cz + 4);
    isl.add(orb);
    floatingCrystals.push({ mesh: orb, baseY: 18.2, phase: 1.4 });

    // Basalt Rock Outcrop & Royal Palms
    const basaltRock = new THREE.Mesh(new THREE.DodecahedronGeometry(2.4, 0), basaltMat);
    basaltRock.position.set(87, 1.4, 218);
    isl.add(basaltRock);

    [
      { x: cx - 14, z: cz - 9, h: 7.2, lean: -0.8 },
      { x: cx + 14, z: cz - 10, h: 6.8, lean: 0.9 },
      { x: cx - 15, z: cz + 11, h: 6.5, lean: -0.6 },
      { x: cx + 15, z: cz + 12, h: 7.4, lean: 0.7 }
    ].slice(0, lowPerfDevice ? 3 : 4).forEach((p) => {
      isl.add(buildCompositePalmTree(p.x, 0.1, p.z, p.h, p.lean, trunkMat, frondMat, coconutMat));
    });

    // Landing Jetty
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
        'RARE FISH UP TO $100 • ⛵ PORT',
        '#78350f',
        '#fbbf24',
        maxAnisotropy
      )
    );
    group.add(isl);
  }

  scene.add(group);

  return {
    group,
    ferryBoat,
    boatWakeMesh,
    lighthouseBeacon: lighthouseBeaconRef,
    portBeacon,
    floatingCrystals,
    buoys,
    portColliders,
    update: (elapsed: number, _dt: number, isBoatSailing: boolean) => {
      // Gently bob floating crystals and golden spire orb
      for (let i = 0; i < floatingCrystals.length; i++) {
        const fc = floatingCrystals[i];
        fc.mesh.position.y = fc.baseY + Math.sin(elapsed * 2.1 + fc.phase) * 0.28;
        fc.mesh.rotation.y = elapsed * 0.85 + fc.phase;
      }
      // Bob navigation buoys on the swells
      for (let i = 0; i < buoys.length; i++) {
        const b = buoys[i];
        b.mesh.position.y = b.baseY + Math.sin(elapsed * 2.4 + b.phase) * 0.12;
        b.mesh.rotation.z = Math.sin(elapsed * 1.9 + b.phase) * 0.14;
      }
      // Subtle lighthouse pulse
      const pulse = 1.2 + Math.sin(elapsed * 3.0) * 0.35;
      (lighthouseBeaconRef.material as THREE.MeshStandardMaterial).emissiveIntensity = pulse;
      (portBeacon.material as THREE.MeshStandardMaterial).emissiveIntensity = pulse;

      // Idle boat gentle rock when moored (sailing loop controls position & rock while moving)
      if (!isBoatSailing) {
        ferryBoat.position.y = 0.06 + Math.sin(elapsed * 2.0) * 0.09;
        ferryBoat.rotation.z = Math.sin(elapsed * 1.55) * 0.035;
        ferryBoat.rotation.x = Math.cos(elapsed * 1.3) * 0.02;
        boatWakeMesh.scale.setScalar(0.85 + Math.sin(elapsed * 2.2) * 0.08);
      } else {
        boatWakeMesh.scale.setScalar(1.15 + Math.sin(elapsed * 9.0) * 0.18);
      }
    }
  };
}
