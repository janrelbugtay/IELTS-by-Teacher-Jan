import * as THREE from 'three';

export interface ColliderBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface BikeShareRackSpec {
  id: string;
  label: string;
  x: number;
  z: number;
  rotY: number;
  bikeColor: string;
}

export const NORTH_BIKE_SHARE_RACKS: BikeShareRackSpec[] = [
  {
    id: 'rack_bike_hub',
    label: 'Era Town West Dock',
    x: -138,
    z: -84.6,
    rotY: 0,
    bikeColor: '#10b981'
  },
  {
    id: 'rack_west_park',
    label: 'West Pocket Park Dock',
    x: -102,
    z: -62.4,
    rotY: Math.PI,
    bikeColor: '#0ea5e9'
  },
  {
    id: 'rack_cafe_park',
    label: 'Town Square Park Dock',
    x: -24,
    z: -62.4,
    rotY: Math.PI,
    bikeColor: '#f59e0b'
  },
  {
    id: 'rack_stadium_park',
    label: 'East Shopping Dock',
    x: 28,
    z: -62.4,
    rotY: Math.PI,
    bikeColor: '#ec4899'
  }
];

export interface NorthAvenueHandle {
  group: THREE.Group;
  racks: BikeShareRackSpec[];
  update: (
    dt: number,
    elapsed: number,
    playerX: number,
    playerZ: number,
    playerY: number,
    maxActiveDist?: number
  ) => void;
  dispose: () => void;
}

interface TrafficCarActor {
  group: THREE.Group;
  wheels: THREE.Object3D[];
  brakeLightsMat: THREE.MeshStandardMaterial;
  mode: 'loop' | 'blvd';
  waypoints: Array<{ x: number; z: number }>;
  segLengths: number[];
  totalLength: number;
  dist: number;
  maxSpeed: number;
  currentSpeed: number;
  // For straight boulevard cars
  dirX: number;
  laneZ: number;
  minX: number;
  maxX: number;
  curX: number;
}

// ============================================================================
// PROCEDURAL TEXTURES (ZERO EXTERNAL ASSETS, SRGB + ANISOTROPY)
// ============================================================================
function createBikeLaneTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;

  // Vivid emerald bike lane surface
  ctx.fillStyle = '#10b981';
  ctx.fillRect(0, 0, 512, 128);

  // Subtle asphalt grain
  for (let i = 0; i < 650; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(6,78,59,0.08)';
    ctx.fillRect((i * 73) % 512, (i * 41) % 128, 3, 2);
  }

  // Crisp white top and bottom border stripes
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 4, 512, 7);
  ctx.fillRect(0, 117, 512, 7);

  // Subtle center dashed separator for two-way cycling
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let x = 18; x < 512; x += 64) {
    ctx.fillRect(x, 62, 28, 4);
  }

  // Painted white bicycle stencil icon
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const drawBikeIcon = (cx: number, cy: number, flip = 1) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(flip, 1);
    // Wheels
    ctx.beginPath();
    ctx.arc(-18, 8, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(18, 8, 10, 0, Math.PI * 2);
    ctx.stroke();
    // Frame
    ctx.beginPath();
    ctx.moveTo(-18, 8);
    ctx.lineTo(-4, -8);
    ctx.lineTo(14, -8);
    ctx.lineTo(18, 8);
    ctx.moveTo(-4, -8);
    ctx.lineTo(-1, 8);
    ctx.lineTo(-18, 8);
    ctx.moveTo(11, -14);
    ctx.lineTo(17, -14);
    ctx.lineTo(14, -8);
    ctx.stroke();
    ctx.restore();
  };

  drawBikeIcon(140, 35, 1);
  drawBikeIcon(380, 92, -1);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(14, 1);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createRoadAsphaltTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 0, 512, 256);

  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(15,23,42,0.09)';
    ctx.fillRect((i * 89) % 512, (i * 53) % 256, 3, 3);
  }

  // Crisp white shoulder lines
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 12, 512, 7);
  ctx.fillRect(0, 237, 512, 7);

  // Dashed yellow double-lane divider
  ctx.fillStyle = '#facc15';
  for (let x = 20; x < 512; x += 96) {
    ctx.fillRect(x, 124, 52, 8);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createBikeDockSignTexture(label: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 160;
  const ctx = c.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 160);
  grad.addColorStop(0, '#065f46');
  grad.addColorStop(1, '#10b981');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 160);

  ctx.strokeStyle = '#a7f3d0';
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 144);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 44px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BIKE SHARE • FREE RIDE', 256, 56);

  ctx.fillStyle = '#fef08a';
  ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`${label.toUpperCase()}  •  PRESS [E]`, 256, 114);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// COMPOSITE 10-PART STYLIZED 3D CAR BUILDER (SEDAN / SUV / COMPACT / SHUTTLE)
// ============================================================================
type CarVariant = 'sedan' | 'suv' | 'compact' | 'shuttle';

export function createStylizedCarMesh(
  bodyColorHex: number,
  variant: CarVariant = 'sedan'
): { group: THREE.Group; wheels: THREE.Object3D[]; brakeLightsMat: THREE.MeshStandardMaterial } {
  const group = new THREE.Group();
  const wheels: THREE.Object3D[] = [];

  const isShuttle = variant === 'shuttle';
  const isSuv = variant === 'suv';
  const isCompact = variant === 'compact';

  const bodyLen = isShuttle ? 4.8 : isSuv ? 4.25 : isCompact ? 3.45 : 4.05;
  const bodyW = isShuttle ? 2.02 : isSuv ? 1.92 : 1.78;
  const lowerH = isShuttle ? 0.85 : isSuv ? 0.72 : 0.62;
  const cabinH = isShuttle ? 1.05 : isSuv ? 0.72 : 0.6;
  const cabinLen = isShuttle ? 3.9 : isSuv ? 2.55 : isCompact ? 1.9 : 2.15;
  const cabinOffsetZ = isShuttle ? -0.1 : isSuv ? -0.22 : -0.18;

  const paintMat = new THREE.MeshStandardMaterial({
    color: bodyColorHex,
    roughness: 0.24,
    metalness: 0.34
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.68,
    metalness: 0.18
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.16,
    metalness: 0.88
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0c4a6e,
    emissiveIntensity: 0.25,
    roughness: 0.08,
    metalness: 0.72
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.88,
    metalness: 0.05
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfef08a,
    emissiveIntensity: 0.85,
    roughness: 0.15
  });
  const brakeLightsMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 0.45,
    roughness: 0.2
  });

  // 1. Dark under-chassis & bumpers (grounded above wheel axle)
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(bodyW + 0.04, 0.22, bodyLen + 0.14), trimMat);
  chassis.position.set(0, 0.38, 0);
  chassis.castShadow = true;
  group.add(chassis);

  // 2. Sculpted main lower body
  const mainBody = new THREE.Mesh(new THREE.BoxGeometry(bodyW, lowerH, bodyLen), paintMat);
  mainBody.position.set(0, 0.46 + lowerH / 2, 0);
  mainBody.castShadow = true;
  mainBody.receiveShadow = true;
  group.add(mainBody);

  // 3. Upper cabin roof structure
  const cabinMat = isShuttle
    ? new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.15 })
    : paintMat;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(bodyW - 0.2, cabinH, cabinLen), cabinMat);
  cabin.position.set(0, 0.46 + lowerH + cabinH / 2 - 0.04, cabinOffsetZ);
  cabin.castShadow = true;
  group.add(cabin);

  // 4. Recessed wrap-around windshield & side windows
  const frontRearGlass = new THREE.Mesh(
    new THREE.BoxGeometry(bodyW - 0.34, cabinH * 0.72, cabinLen + 0.04),
    glassMat
  );
  frontRearGlass.position.set(0, 0.46 + lowerH + cabinH * 0.48, cabinOffsetZ);
  group.add(frontRearGlass);

  const sideGlass = new THREE.Mesh(
    new THREE.BoxGeometry(bodyW - 0.16, cabinH * 0.68, cabinLen - 0.28),
    glassMat
  );
  sideGlass.position.set(0, 0.46 + lowerH + cabinH * 0.48, cabinOffsetZ);
  group.add(sideGlass);

  // 5. Front grille & metallic chrome accent
  const grille = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.48, 0.24, 0.08), trimMat);
  grille.position.set(0, 0.62, bodyLen / 2 + 0.02);
  const grilleBar = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.44, 0.05, 0.1), chromeMat);
  grilleBar.position.set(0, 0.64, bodyLen / 2 + 0.03);
  group.add(grille, grilleBar);

  // 6. Headlights (+Z front) & Taillights (-Z rear)
  [-bodyW * 0.34, bodyW * 0.34].forEach((lx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.08), headlightMat);
    hl.position.set(lx, 0.72, bodyLen / 2 + 0.02);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.08), brakeLightsMat);
    tl.position.set(lx, 0.74, -bodyLen / 2 - 0.02);
    group.add(hl, tl);
  });

  // 7. Side wing mirrors
  [-bodyW / 2 - 0.09, bodyW / 2 + 0.09].forEach((mx) => {
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.14), paintMat);
    mirror.position.set(mx, 0.46 + lowerH + 0.06, cabinOffsetZ + cabinLen * 0.35);
    group.add(mirror);
  });

  // 8. Optional SUV roof rails or Shuttle roof accent bar
  if (isSuv || isShuttle) {
    const roofY = 0.46 + lowerH + cabinH - 0.01;
    [-bodyW * 0.34, bodyW * 0.34].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.09, cabinLen * 0.76), chromeMat);
      rail.position.set(rx, roofY + 0.04, cabinOffsetZ);
      group.add(rail);
    });
    if (isShuttle) {
      const signBox = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 0.22, 0.24),
        new THREE.MeshStandardMaterial({
          color: 0xfacc15,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.45,
          roughness: 0.25
        })
      );
      signBox.position.set(0, roofY + 0.11, cabinOffsetZ + cabinLen * 0.32);
      group.add(signBox);
    }
  }

  // 9. Four multi-part spinning wheels (rubber tire + metallic alloy rim + lug center)
  const wheelR = isShuttle || isSuv ? 0.38 : 0.34;
  const wheelZ = bodyLen * 0.32;
  const wheelX = bodyW / 2 - 0.02;
  const tireGeo = new THREE.CylinderGeometry(wheelR, wheelR, 0.26, 16);
  tireGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(wheelR * 0.58, wheelR * 0.58, 0.28, 12);
  rimGeo.rotateZ(Math.PI / 2);
  const spokeGeo = new THREE.BoxGeometry(0.3, wheelR * 1.05, 0.07);

  [
    [-wheelX, wheelZ],
    [wheelX, wheelZ],
    [-wheelX, -wheelZ],
    [wheelX, -wheelZ]
  ].forEach(([wx, wz]) => {
    const wPivot = new THREE.Group();
    wPivot.position.set(wx, wheelR, wz);
    const tire = new THREE.Mesh(tireGeo, tireMat);
    tire.castShadow = true;
    const rim = new THREE.Mesh(rimGeo, chromeMat);
    const spoke = new THREE.Mesh(spokeGeo, trimMat);
    wPivot.add(tire, rim, spoke);
    group.add(wPivot);
    wheels.push(wPivot);
  });

  // 10. Grounded contact shadow ellipse
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(bodyW + 0.55, bodyLen + 0.55),
    new THREE.MeshBasicMaterial({
      color: 0x0f172a,
      transparent: true,
      opacity: 0.28,
      depthWrite: false
    })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.02;
  group.add(shadowPlane);

  return { group, wheels, brakeLightsMat };
}

// ============================================================================
// COMPOSITE 10-PART STYLIZED 3D BICYCLE BUILDER (FOR RACKS & BIKE HUB)
// ============================================================================
export function createParkedBicycleMesh(frameColorHex: number): THREE.Group {
  const bike = new THREE.Group();

  const frameMat = new THREE.MeshStandardMaterial({
    color: frameColorHex,
    roughness: 0.26,
    metalness: 0.52
  });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.88 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.85 });
  const saddleMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72 });
  const basketMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.65 });

  // Wheels (local Z is forward/back, wheels sit at y = 0.36)
  const wheelR = 0.34;
  const tireGeo = new THREE.TorusGeometry(wheelR, 0.045, 8, 18);
  tireGeo.rotateY(Math.PI / 2);
  const rimGeo = new THREE.TorusGeometry(wheelR - 0.04, 0.018, 6, 16);
  rimGeo.rotateY(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.14, 10);
  hubGeo.rotateZ(Math.PI / 2);

  [-0.54, 0.54].forEach((wz) => {
    const wGrp = new THREE.Group();
    wGrp.position.set(0, wheelR + 0.04, wz);
    wGrp.add(new THREE.Mesh(tireGeo, tireMat), new THREE.Mesh(rimGeo, metalMat), new THREE.Mesh(hubGeo, metalMat));
    bike.add(wGrp);
  });

  // Tubular diamond frame
  const addTube = (p1: [number, number, number], p2: [number, number, number], radius = 0.026, mat = frameMat) => {
    const v1 = new THREE.Vector3(...p1);
    const v2 = new THREE.Vector3(...p2);
    const dir = v2.clone().sub(v1);
    const len = dir.length();
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 8), mat);
    mesh.position.copy(v1).add(v2).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    mesh.castShadow = true;
    bike.add(mesh);
  };

  // Rear axle (0, 0.38, -0.54), Crank (0, 0.36, -0.05), Seat cluster (0, 0.82, -0.2), Head tube top (0, 0.86, 0.36), Front axle (0, 0.38, 0.54)
  addTube([0, 0.38, -0.54], [0, 0.36, -0.05], 0.022); // chainstay
  addTube([0, 0.38, -0.54], [0, 0.82, -0.2], 0.022); // seatstay
  addTube([0, 0.36, -0.05], [0, 0.94, -0.23], 0.026); // seat tube
  addTube([0, 0.36, -0.05], [0, 0.84, 0.36], 0.028); // down tube
  addTube([0, 0.82, -0.2], [0, 0.86, 0.36], 0.025); // top tube
  addTube([0, 0.38, 0.54], [0, 0.98, 0.33], 0.024, metalMat); // fork + stem

  // Handlebars + Grips
  const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.58, 8), metalMat);
  handlebar.rotation.z = Math.PI / 2;
  handlebar.position.set(0, 0.99, 0.33);
  bike.add(handlebar);

  [-0.25, 0.25].forEach((gx) => {
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.12, 8), saddleMat);
    grip.rotation.z = Math.PI / 2;
    grip.position.set(gx, 0.99, 0.33);
    bike.add(grip);
  });

  // Saddle
  const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 0.28), saddleMat);
  saddle.position.set(0, 0.97, -0.24);
  bike.add(saddle);

  // Cute front campus basket
  const basket = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.22), basketMat);
  basket.position.set(0, 0.82, 0.5);
  bike.add(basket);

  return bike;
}

// ============================================================================
// BUILD NORTH CAMPUS AVENUE, BIKE LANE, CROSSWALKS, PARKS, TRAFFIC & RACKS
// ============================================================================
export function buildNorthCampusAvenueDistrict(
  scene: THREE.Scene,
  colliders: ColliderBox[],
  maxAnisotropy: number,
  createStylizedTree: (tx: number, tz: number, scale?: number, isPine?: boolean) => void
): NorthAvenueHandle {
  const group = new THREE.Group();
  group.name = 'NorthCampusAvenueDistrict';

  const disposableTextures: THREE.Texture[] = [];

  const roadTex = createRoadAsphaltTexture(maxAnisotropy);
  roadTex.repeat.set(16, 1);
  disposableTextures.push(roadTex);

  const vertRoadTex = createRoadAsphaltTexture(maxAnisotropy);
  vertRoadTex.repeat.set(3.2, 1);
  disposableTextures.push(vertRoadTex);

  const bikeLaneTex = createBikeLaneTexture(maxAnisotropy);
  disposableTextures.push(bikeLaneTex);

  const asphaltMat = new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.78, metalness: 0.05 });
  const vertAsphaltMat = new THREE.MeshStandardMaterial({ map: vertRoadTex, roughness: 0.78, metalness: 0.05 });
  const plainAsphaltMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.78, metalness: 0.05 });
  const bikeLaneMat = new THREE.MeshStandardMaterial({ map: bikeLaneTex, roughness: 0.62, metalness: 0.05 });
  const sidewalkMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.66, metalness: 0.04 });
  const curbMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.55, metalness: 0.08 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
  const parkPaverMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.72 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.76 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.65 });
  const lampGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfef9c3,
    emissive: 0xfef08a,
    emissiveIntensity: 0.9,
    roughness: 0.15
  });

  // --------------------------------------------------------------------------
  // 1. TWO-LANE ERA TOWN MAIN STREET (Z = -76) & NORTH SHOPPING BOULEVARD (Z = -112)
  // --------------------------------------------------------------------------
  const aveLen = 194; // -150 to +44
  const aveCenterX = -53;
  const aveZ = -76;

  const mainRoad = new THREE.Mesh(new THREE.BoxGeometry(aveLen, 0.16, 10.2), asphaltMat);
  mainRoad.position.set(aveCenterX, 0.08, aveZ);
  mainRoad.receiveShadow = true;
  group.add(mainRoad);

  // North Shopping Boulevard (Z = -112, X = -150 to +96)
  const northBlvdLen = 246;
  const northBlvdRoad = new THREE.Mesh(new THREE.BoxGeometry(northBlvdLen, 0.16, 10.4), asphaltMat);
  northBlvdRoad.position.set(-27, 0.08, -112);
  northBlvdRoad.receiveShadow = true;
  group.add(northBlvdRoad);

  // West & East Connector Roads joining Main Street (Z=-76) to North Shopping Boulevard (Z=-112)
  [-146, 44].forEach((connX) => {
    const connLen = 36; // Z = -76 to -112
    const connRoad = new THREE.Mesh(new THREE.BoxGeometry(connLen, 0.155, 10.2), vertAsphaltMat);
    connRoad.rotation.y = Math.PI / 2;
    connRoad.position.set(connX, 0.078, -94);
    connRoad.receiveShadow = true;
    group.add(connRoad);

    // Clean intersection apron squares at Z=-76 and Z=-112
    [-76, -112].forEach((iz) => {
      const apron = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.168, 10.6), plainAsphaltMat);
      apron.position.set(connX, 0.084, iz);
      apron.receiveShadow = true;
      group.add(apron);
    });
  });

  // --------------------------------------------------------------------------
  // 2. PROTECTED EMERALD-GREEN BIKE LANE (Z = -69.2, X = -146 to +44)
  // --------------------------------------------------------------------------
  const bikeLaneLen = 192;
  const bikeLane = new THREE.Mesh(new THREE.BoxGeometry(bikeLaneLen, 0.17, 2.9), bikeLaneMat);
  bikeLane.position.set(-51, 0.085, -69.2);
  bikeLane.receiveShadow = true;
  group.add(bikeLane);

  // Reflective white & emerald bike-lane separator bollards (leaving gaps at crosswalks)
  const crosswalkXs = [-122, -74, -26, 20];
  const bollardGeo = new THREE.CylinderGeometry(0.08, 0.09, 0.72, 8);
  const bollardBandGeo = new THREE.CylinderGeometry(0.086, 0.086, 0.14, 8);
  const bollardWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });
  const bollardGreenMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x10b981,
    emissiveIntensity: 0.35,
    roughness: 0.3
  });

  for (let bx = -138; bx <= 36; bx += 7.5) {
    const nearCrosswalk = crosswalkXs.some((cx) => Math.abs(bx - cx) < 4.5);
    if (nearCrosswalk) continue;
    const post = new THREE.Mesh(bollardGeo, bollardWhiteMat);
    post.position.set(bx, 0.44, -70.75);
    const band = new THREE.Mesh(bollardBandGeo, bollardGreenMat);
    band.position.set(bx, 0.65, -70.75);
    group.add(post, band);
  }

  // --------------------------------------------------------------------------
  // 3. CONNECTED TOWN SIDEWALKS, PROMENADES & CURBS (FOR BOTH SHOPPING ROWS)
  // --------------------------------------------------------------------------
  const southWalk = new THREE.Mesh(new THREE.BoxGeometry(196, 0.2, 3.4), sidewalkMat);
  southWalk.position.set(-51, 0.1, -66.0);
  southWalk.receiveShadow = true;
  group.add(southWalk);

  const northWalk = new THREE.Mesh(new THREE.BoxGeometry(184, 0.2, 3.8), sidewalkMat);
  northWalk.position.set(-51, 0.1, -83.1);
  northWalk.receiveShadow = true;
  group.add(northWalk);

  // North Shopping Boulevard South & North Sidewalks (Z = -104.8 and Z = -119.3)
  const blvdSouthWalk = new THREE.Mesh(new THREE.BoxGeometry(244, 0.2, 3.6), sidewalkMat);
  blvdSouthWalk.position.set(-27, 0.1, -104.8);
  blvdSouthWalk.receiveShadow = true;
  group.add(blvdSouthWalk);

  const blvdNorthWalk = new THREE.Mesh(new THREE.BoxGeometry(244, 0.2, 4.0), sidewalkMat);
  blvdNorthWalk.position.set(-27, 0.1, -119.3);
  blvdNorthWalk.receiveShadow = true;
  group.add(blvdNorthWalk);

  // Connecting Pedestrian Walkways between Main Street (Z=-83.1) and North Shopping Blvd (Z=-104.8)
  [-136, -98, -50, -2, 36].forEach((connWalkX) => {
    const pedLink = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.17, 22), sidewalkMat);
    pedLink.position.set(connWalkX, 0.085, -94.0);
    pedLink.receiveShadow = true;
    group.add(pedLink);
  });

  const southCurb = new THREE.Mesh(new THREE.BoxGeometry(196, 0.24, 0.28), curbMat);
  southCurb.position.set(-51, 0.12, -67.65);
  const northCurb = new THREE.Mesh(new THREE.BoxGeometry(184, 0.24, 0.28), curbMat);
  northCurb.position.set(-51, 0.12, -81.25);
  const blvdSouthCurb = new THREE.Mesh(new THREE.BoxGeometry(244, 0.24, 0.28), curbMat);
  blvdSouthCurb.position.set(-27, 0.12, -106.65);
  const blvdNorthCurb = new THREE.Mesh(new THREE.BoxGeometry(244, 0.24, 0.28), curbMat);
  blvdNorthCurb.position.set(-27, 0.12, -117.35);
  group.add(southCurb, northCurb, blvdSouthCurb, blvdNorthCurb);

  // Paved walkway extending East from South Sidewalk across East Connector to Mega Stadium West promenade
  const stadiumBridgeWalk = new THREE.Mesh(new THREE.BoxGeometry(18, 0.16, 4.2), sidewalkMat);
  stadiumBridgeWalk.position.set(47, 0.08, -66.0);
  stadiumBridgeWalk.receiveShadow = true;
  group.add(stadiumBridgeWalk);

  // --------------------------------------------------------------------------
  // 4. ZEBRA CROSSWALKS + PEDESTRIAN BEACON POSTS & TOWN STREET SIGNS
  // --------------------------------------------------------------------------
  const stripeGeo = new THREE.BoxGeometry(0.75, 0.04, 3.6);
  const beaconPoleGeo = new THREE.CylinderGeometry(0.07, 0.09, 3.0, 8);
  const beaconSignMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.3,
    roughness: 0.35
  });

  // Main Street Crosswalks (Z = -76)
  crosswalkXs.forEach((cx) => {
    for (let s = -2.2; s <= 2.2; s += 1.1) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.04, 0.62), stripeMat);
      st.position.set(cx, 0.175, -76 + s * 1.65);
      st.receiveShadow = true;
      group.add(st);
    }
    const bikeDash = new THREE.Mesh(stripeGeo, stripeMat);
    bikeDash.position.set(cx, 0.18, -69.2);
    bikeDash.rotation.y = Math.PI / 2;
    group.add(bikeDash);

    [-65.4, -82.0].forEach((sz) => {
      const pole = new THREE.Mesh(beaconPoleGeo, ironMat);
      pole.position.set(cx + 2.4, 1.5, sz);
      const diamond = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.68, 0.08), beaconSignMat);
      diamond.position.set(cx + 2.4, 2.75, sz);
      diamond.rotation.z = Math.PI / 4;
      group.add(pole, diamond);
    });
  });

  // North Shopping Boulevard Crosswalks (Z = -112)
  const blvdCrosswalkXs = [-122, -74, -26, 22, 68];
  blvdCrosswalkXs.forEach((cx) => {
    for (let s = -2.2; s <= 2.2; s += 1.1) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.04, 0.62), stripeMat);
      st.position.set(cx, 0.175, -112 + s * 1.65);
      st.receiveShadow = true;
      group.add(st);
    }
    [-105.6, -118.2].forEach((sz) => {
      const pole = new THREE.Mesh(beaconPoleGeo, ironMat);
      pole.position.set(cx + 2.4, 1.5, sz);
      const diamond = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.64, 0.08), beaconSignMat);
      diamond.position.set(cx + 2.4, 2.75, sz);
      diamond.rotation.z = Math.PI / 4;
      group.add(pole, diamond);
    });
  });

  // --------------------------------------------------------------------------
  // 5. ERA TOWN PUBLIC SPACES: CENTRAL TOWN SQUARE FOUNTAIN, POND, NOTICE BOARDS,
  //    BUS STOP SHELTER, SMALL PARK & PLAYGROUND, BENCHES, TREES & FLOWER BEDS
  // --------------------------------------------------------------------------
  const addBench = (bx: number, bz: number, rotY: number) => {
    const bench = new THREE.Group();
    bench.position.set(bx, 0, bz);
    bench.rotation.y = rotY;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 0.64), woodMat);
    seat.position.y = 0.56;
    seat.castShadow = true;
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.52, 0.1), woodMat);
    back.position.set(0, 0.88, -0.28);
    back.rotation.x = -0.15;
    back.castShadow = true;
    [-0.95, 0.95].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.56, 0.56), ironMat);
      leg.position.set(lx, 0.28, 0);
      bench.add(leg);
    });
    bench.add(seat, back);
    group.add(bench);
    colliders.push({ minX: bx - 1.2, maxX: bx + 1.2, minZ: bz - 0.5, maxZ: bz + 0.5 });
  };

  const addFlowerPlanter = (px: number, pz: number, flowerColor: number) => {
    const pGrp = new THREE.Group();
    pGrp.position.set(px, 0, pz);
    const box = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.56, 1.15), curbMat);
    box.position.y = 0.28;
    box.castShadow = true;
    const soil = new THREE.Mesh(
      new THREE.BoxGeometry(1.85, 0.1, 0.92),
      new THREE.MeshStandardMaterial({ color: 0x573b22, roughness: 0.95 })
    );
    soil.position.y = 0.54;
    const bushMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.68 });
    const bloomMat = new THREE.MeshStandardMaterial({ color: flowerColor, roughness: 0.45 });
    for (let i = -0.65; i <= 0.66; i += 0.44) {
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), bushMat);
      bush.position.set(i, 0.78, (i * 0.2) % 0.14);
      const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), bloomMat);
      bloom.position.set(i + 0.08, 1.02, 0.06);
      pGrp.add(bush, bloom);
    }
    pGrp.add(box, soil);
    group.add(pGrp);
    colliders.push({ minX: px - 1.05, maxX: px + 1.05, minZ: pz - 0.6, maxZ: pz + 0.6 });
  };

  const addUmbrellaPatioTable = (tx: number, tz: number, umbrellaColor: number) => {
    const tGrp = new THREE.Group();
    tGrp.position.set(tx, 0, tz);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.75, 10), ironMat);
    pole.position.y = 1.38;
    const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.09, 18), parkPaverMat);
    tableTop.position.y = 0.84;
    tableTop.castShadow = true;
    const canopy = new THREE.Mesh(
      new THREE.ConeGeometry(1.85, 0.68, 10),
      new THREE.MeshStandardMaterial({ color: umbrellaColor, roughness: 0.45 })
    );
    canopy.position.y = 2.72;
    canopy.castShadow = true;
    tGrp.add(pole, tableTop, canopy);

    for (let cIdx = 0; cIdx < 3; cIdx++) {
      const ang = (cIdx / 3) * Math.PI * 2 + 0.4;
      const cx = Math.cos(ang) * 1.25;
      const cz = Math.sin(ang) * 1.25;
      const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.48, 10), woodMat);
      ch.position.set(cx, 0.24, cz);
      tGrp.add(ch);
    }
    group.add(tGrp);
    colliders.push({ minX: tx - 1.1, maxX: tx + 1.1, minZ: tz - 1.1, maxZ: tz + 1.1 });
  };

  const addStreetLamp = (lx: number, lz: number, armDirZ: number) => {
    const lamp = new THREE.Group();
    lamp.position.set(lx, 0, lz);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.7, 10), ironMat);
    base.position.y = 0.35;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 4.9, 10), ironMat);
    shaft.position.y = 2.85;
    shaft.castShadow = true;
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 1.15), ironMat);
    arm.position.set(0, 5.2, armDirZ * 0.5);
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), lampGlowMat);
    globe.position.set(0, 5.05, armDirZ * 0.98);
    lamp.add(base, shaft, arm, globe);
    group.add(lamp);
  };

  // Public Notice Board helper
  const addPublicNoticeBoard = (nx: number, nz: number, rotY: number, titleText: string) => {
    const nb = new THREE.Group();
    nb.position.set(nx, 0, nz);
    nb.rotation.y = rotY;
    [-0.95, 0.95].forEach((px) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.4, 0.16), woodMat);
      post.position.set(px, 1.2, 0);
      nb.add(post);
    });
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.35, 0.16), woodMat);
    frame.position.y = 1.65;
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(2.45, 0.18, 0.55),
      new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.45 })
    );
    roof.position.y = 2.38;

    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 320;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(0, 0, 512, 320);
    ctx.fillStyle = '#14532d';
    ctx.fillRect(0, 0, 512, 64);
    ctx.fillStyle = '#fef08a';
    ctx.font = '900 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(titleText, 256, 42);
    const cards = [
      { x: 24, y: 84, col: '#dcfce7', txt: '🛒 Supermarket & Bakery' },
      { x: 266, y: 84, col: '#fce7f3', txt: '🧸 Toy, Gift & Pet Shop' },
      { x: 24, y: 196, col: '#dbeafe', txt: '📖 Bookshop, Café & Bank' },
      { x: 266, y: 196, col: '#fef08a', txt: '🎬 Cinema, Post & Pharmacy' }
    ];
    cards.forEach((cd) => {
      ctx.fillStyle = cd.col;
      ctx.fillRect(cd.x, cd.y, 220, 92);
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 3;
      ctx.strokeRect(cd.x, cd.y, 220, 92);
      ctx.fillStyle = '#0f172a';
      ctx.font = '800 17px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(cd.txt, cd.x + 110, cd.y + 52);
    });
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    disposableTextures.push(tex);
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(1.95, 1.12),
      new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
    );
    face.position.set(0, 1.65, 0.09);
    nb.add(frame, roof, face);
    group.add(nb);
    colliders.push({ minX: nx - 1.15, maxX: nx + 1.15, minZ: nz - 0.35, maxZ: nz + 0.35 });
  };

  // Three Town Square & Pocket Park Plazas along the South side of Main Street
  const pocketParks = [
    { x: -104, z: -53, r: 8.2, accent: 0x0ea5e9 }, // West Town Playground & Park
    { x: -24, z: -55, r: 8.6, accent: 0xf59e0b },  // Central Town Square & Fountain Plaza
    { x: 24, z: -55, r: 7.8, accent: 0x10b981 }    // East Garden Pond & Patio Park
  ];

  pocketParks.forEach((pk, idx) => {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(pk.r, pk.r + 0.25, 0.14, 28), parkPaverMat);
    pad.position.set(pk.x, 0.07, pk.z);
    pad.receiveShadow = true;
    group.add(pad);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(pk.r - 0.45, pk.r - 0.1, 32),
      new THREE.MeshBasicMaterial({ color: pk.accent, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(pk.x, 0.155, pk.z);
    group.add(ring);

    const linkLen = Math.max(2, Math.abs(-65.0 - pk.z) - pk.r + 2.2);
    const linkWalk = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.13, linkLen), sidewalkMat);
    linkWalk.position.set(pk.x, 0.065, pk.z - pk.r + 1.0 - linkLen / 2);
    linkWalk.receiveShadow = true;
    group.add(linkWalk);

    if (idx === 0) {
      // A. SMALL PARK & PLAYGROUND (Slide, Swing Set, Seesaw, Benches & Flowers)
      const slideGrp = new THREE.Group();
      slideGrp.position.set(pk.x - 2.6, 0.14, pk.z - 0.8);
      const tower = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 1.8, 1.5),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 })
      );
      tower.position.y = 0.9;
      const roofCone = new THREE.Mesh(
        new THREE.ConeGeometry(1.35, 0.95, 4),
        new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 })
      );
      roofCone.position.y = 2.25;
      roofCone.rotation.y = Math.PI / 4;
      const chute = new THREE.Mesh(
        new THREE.BoxGeometry(0.85, 0.12, 2.5),
        new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.25 })
      );
      chute.position.set(0, 0.85, 1.65);
      chute.rotation.x = 0.52;
      slideGrp.add(tower, roofCone, chute);
      group.add(slideGrp);
      colliders.push({ minX: pk.x - 3.6, maxX: pk.x - 1.6, minZ: pk.z - 1.8, maxZ: pk.z + 1.8 });

      // Colorful Seesaw
      const seesaw = new THREE.Group();
      seesaw.position.set(pk.x + 2.6, 0.14, pk.z - 0.5);
      const pivot = new THREE.Mesh(
        new THREE.ConeGeometry(0.45, 0.65, 4),
        new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.4 })
      );
      pivot.position.y = 0.32;
      const plank = new THREE.Mesh(
        new THREE.BoxGeometry(3.2, 0.12, 0.46),
        new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.35 })
      );
      plank.position.y = 0.66;
      plank.rotation.z = 0.16;
      seesaw.add(pivot, plank);
      group.add(seesaw);
      colliders.push({ minX: pk.x + 1.1, maxX: pk.x + 4.1, minZ: pk.z - 1.0, maxZ: pk.z + 0.2 });

      addBench(pk.x - 4.2, pk.z + 3.8, 2.6);
      addBench(pk.x + 4.2, pk.z + 3.8, -2.6);
      addFlowerPlanter(pk.x, pk.z + 5.6, 0xf43f5e);
    } else if (idx === 1) {
      // B. CENTRAL TOWN SQUARE DECORATIVE 3D FOUNTAIN & CAFE TABLES
      const ftn = new THREE.Group();
      ftn.position.set(pk.x, 0.14, pk.z);
      const basin = new THREE.Mesh(
        new THREE.CylinderGeometry(2.6, 2.85, 0.58, 24),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 })
      );
      basin.position.y = 0.29;
      const water = new THREE.Mesh(
        new THREE.CylinderGeometry(2.35, 2.35, 0.48, 24),
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 0.3,
          roughness: 0.15
        })
      );
      water.position.y = 0.36;
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.38, 0.52, 1.85, 16),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })
      );
      col.position.y = 1.05;
      const upperBowl = new THREE.Mesh(
        new THREE.CylinderGeometry(1.25, 0.65, 0.35, 20),
        new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.35 })
      );
      upperBowl.position.y = 1.85;
      const finial = new THREE.Mesh(
        new THREE.SphereGeometry(0.38, 16, 14),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.2, metalness: 0.8 })
      );
      finial.position.y = 2.35;
      ftn.add(basin, water, col, upperBowl, finial);
      group.add(ftn);
      colliders.push({ minX: pk.x - 2.6, maxX: pk.x + 2.6, minZ: pk.z - 2.6, maxZ: pk.z + 2.6 });

      addUmbrellaPatioTable(pk.x - 4.8, pk.z + 1.8, 0xf59e0b);
      addUmbrellaPatioTable(pk.x + 4.8, pk.z + 1.8, 0x10b981);
      addBench(pk.x - 4.6, pk.z - 3.8, 0.4);
      addBench(pk.x + 4.6, pk.z - 3.8, -0.4);
      addPublicNoticeBoard(pk.x + 5.8, pk.z - 5.2, -0.35, 'ERA TOWN DIRECTORY');
    } else {
      // C. EAST GARDEN SMALL POND WITH LILY PADS, STEPPING STONES & BENCHES
      const pond = new THREE.Group();
      pond.position.set(pk.x, 0.14, pk.z + 0.4);
      const rim = new THREE.Mesh(
        new THREE.CylinderGeometry(3.2, 3.45, 0.32, 24),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.65 })
      );
      rim.position.y = 0.16;
      const pondWater = new THREE.Mesh(
        new THREE.CylinderGeometry(2.95, 2.95, 0.28, 24),
        new THREE.MeshStandardMaterial({
          color: 0x06b6d4,
          emissive: 0x0891b2,
          emissiveIntensity: 0.25,
          roughness: 0.12
        })
      );
      pondWater.position.y = 0.18;
      pond.add(rim, pondWater);

      // Cute green lily pads & pink lotus blossoms on the pond
      [
        [-1.1, 0.6],
        [0.9, -0.7],
        [0.2, 1.1]
      ].forEach(([lx, lz]) => {
        const padMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.45, 0.45, 0.04, 14),
          new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.5 })
        );
        padMesh.position.set(lx, 0.33, lz);
        const lotus = new THREE.Mesh(
          new THREE.SphereGeometry(0.14, 10, 8),
          new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.4 })
        );
        lotus.position.set(lx, 0.4, lz);
        pond.add(padMesh, lotus);
      });
      group.add(pond);
      colliders.push({ minX: pk.x - 3.1, maxX: pk.x + 3.1, minZ: pk.z - 2.7, maxZ: pk.z + 3.5 });

      addBench(pk.x - 4.4, pk.z - 3.6, 0.45);
      addBench(pk.x + 4.4, pk.z - 3.6, -0.45);
      addFlowerPlanter(pk.x, pk.z - 5.2, 0x38bdf8);
      addPublicNoticeBoard(pk.x - 5.4, pk.z + 4.6, 2.7, 'ERA TOWN EVENTS');
    }
  });

  // D. ERA TOWN BUS STOP SHELTER (Along Main Street South Sidewalk at X = -58, Z = -64.6)
  const busStop = new THREE.Group();
  busStop.position.set(-58, 0, -64.4);
  const shelterPad = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.18, 2.4), parkPaverMat);
  shelterPad.position.y = 0.09;
  const shelterBack = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 2.5, 0.12),
    new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.42,
      roughness: 0.1
    })
  );
  shelterBack.position.set(0, 1.4, 0.95);
  const shelterRoof = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.22, 2.5),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 })
  );
  shelterRoof.position.set(0, 2.72, 0.1);
  [-2.45, 2.45].forEach((px) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.6, 10), ironMat);
    post.position.set(px, 1.35, 0.95);
    busStop.add(post);
  });
  const busBench = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 0.55), woodMat);
  busBench.position.set(0, 0.56, 0.55);
  const busSignPole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.1, 10), ironMat);
  busSignPole.position.set(3.2, 1.55, -0.4);
  const busSignHead = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.72, 0.12),
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3 })
  );
  busSignHead.position.set(3.2, 2.95, -0.4);
  busStop.add(shelterPad, shelterBack, shelterRoof, busBench, busSignPole, busSignHead);
  group.add(busStop);
  colliders.push({ minX: -60.8, maxX: -55.2, minZ: -65.2, maxZ: -63.2 });

  // Outdoor Café Patio right outside Era Café (x = -38, z = -94)
  addUmbrellaPatioTable(-49.5, -86.5, 0xf59e0b);
  addUmbrellaPatioTable(-26.5, -86.5, 0xf97316);
  addFlowerPlanter(-49.5, -83.8, 0xf59e0b);
  addFlowerPlanter(-26.5, -83.8, 0xec4899);

  // Streetlamps lining both Main Street and North Shopping Boulevard
  [-136, -102, -74, -50, -24, 0, 26].forEach((lx) => {
    addStreetLamp(lx, -64.8, -1);
    addStreetLamp(lx, -84.2, 1);
  });
  [-136, -98, -50, -2, 42, 82].forEach((lx) => {
    addStreetLamp(lx, -103.8, -1);
    addStreetLamp(lx, -120.4, 1);
  });

  // Shade trees framing the connected town avenues (all clear of roads and shop doors!)
  const avenueTrees: Array<[number, number, number]> = [
    [-132, -56, 1.15],
    [-80, -56, 1.15],
    [-50, -58, 1.1],
    [-138, -94, 1.15],
    [-98, -94, 1.15],
    [-50, -94, 1.15],
    [-2, -94, 1.15],
    [-138, -129, 1.2],
    [-98, -129, 1.2],
    [-50, -129, 1.2],
    [-2, -129, 1.2],
    [46, -129, 1.2]
  ];
  avenueTrees.forEach(([tx, tz, sc]) => createStylizedTree(tx, tz, sc));

  // --------------------------------------------------------------------------
  // 6. CURBSIDE PARKING BAYS + STYLIZED PARKED CARS (CLEAR OF ALL SHOP DOORS)
  // --------------------------------------------------------------------------
  const parkingBaySpecs: Array<{
    x: number;
    z: number;
    rotY: number;
    color: number;
    variant: CarVariant;
  }> = [
    // Bay 1 (Between Supermarket X=-116 and Toy Shop X=-78)
    { x: -97, z: -85.8, rotY: Math.PI / 2, color: 0x38bdf8, variant: 'compact' },
    // Bay 2 (Between Gift Shop X=-56 and Café X=-38)
    { x: -47, z: -85.8, rotY: Math.PI / 2, color: 0x10b981, variant: 'suv' },
    // Bay 3 (Between Bakery X=-10 and Bookshop X=+20)
    { x: 5, z: -85.8, rotY: Math.PI / 2, color: 0xf97316, variant: 'sedan' },
    // Bay 4 (East of Bookshop near East Connector / Stadium)
    { x: 35.5, z: -93.5, rotY: Math.PI / 2, color: 0x2563eb, variant: 'shuttle' },
    // Bay 5 & 6 along North Shopping Boulevard between buildings
    { x: -98, z: -122.2, rotY: Math.PI / 2, color: 0xec4899, variant: 'compact' },
    { x: -50, z: -122.2, rotY: Math.PI / 2, color: 0xfacc15, variant: 'sedan' },
    { x: -2, z: -122.2, rotY: Math.PI / 2, color: 0x6366f1, variant: 'suv' },
    { x: 46, z: -122.2, rotY: Math.PI / 2, color: 0xf43f5e, variant: 'compact' }
  ];

  // Painted parking bay aprons
  [
    { x: -97, z: -85.8, w: 6.4, d: 3.6 },
    { x: -47, z: -85.8, w: 6.4, d: 3.6 },
    { x: 5, z: -85.8, w: 6.4, d: 3.6 },
    { x: 35.5, z: -93.5, w: 6.2, d: 7.0 },
    { x: -98, z: -122.2, w: 6.4, d: 3.6 },
    { x: -50, z: -122.2, w: 6.4, d: 3.6 },
    { x: -2, z: -122.2, w: 6.4, d: 3.6 },
    { x: 46, z: -122.2, w: 6.4, d: 3.6 }
  ].forEach((bay) => {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(bay.w, 0.14, bay.d), plainAsphaltMat);
    pad.position.set(bay.x, 0.07, bay.z);
    pad.receiveShadow = true;
    group.add(pad);
    const border = new THREE.Mesh(new THREE.BoxGeometry(bay.w - 0.4, 0.155, 0.12), stripeMat);
    border.position.set(bay.x, 0.078, bay.z - bay.d / 2 + 0.25);
    group.add(border);
  });

  parkingBaySpecs.forEach((p) => {
    const { group: carGroup } = createStylizedCarMesh(p.color, p.variant);
    carGroup.position.set(p.x, 0.14, p.z);
    carGroup.rotation.y = p.rotY;
    group.add(carGroup);
    const halfX = Math.abs(Math.sin(p.rotY)) > 0.5 ? 2.2 : 1.05;
    const halfZ = Math.abs(Math.sin(p.rotY)) > 0.5 ? 1.05 : 2.2;
    colliders.push({
      minX: p.x - halfX,
      maxX: p.x + halfX,
      minZ: p.z - halfZ,
      maxZ: p.z + halfZ
    });
  });

  // --------------------------------------------------------------------------
  // 7. FOUR INTERACTIVE CAMPUS BIKE-SHARE DOCKING RACKS (WITH COMPOSITE BIKES)
  // --------------------------------------------------------------------------
  const dockBikeColors = [0x10b981, 0x0ea5e9, 0xf59e0b, 0xec4899];

  NORTH_BIKE_SHARE_RACKS.forEach((rack, rIdx) => {
    const rGroup = new THREE.Group();
    rGroup.position.set(rack.x, 0, rack.z);
    rGroup.rotation.y = rack.rotY;

    // Green dock pad
    const dockPad = new THREE.Mesh(
      new THREE.BoxGeometry(6.2, 0.18, 2.5),
      new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.6 })
    );
    dockPad.position.y = 0.09;
    dockPad.receiveShadow = true;
    rGroup.add(dockPad);

    const dockTrim = new THREE.Mesh(
      new THREE.BoxGeometry(6.0, 0.19, 2.3),
      new THREE.MeshStandardMaterial({ color: 0xd1fae5, roughness: 0.5 })
    );
    dockTrim.position.y = 0.095;
    rGroup.add(dockTrim);

    // Metal docking hoops + 3 colorful bicycles per rack
    [-2.0, 0, 2.0].forEach((bx, bIdx) => {
      const hoop = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.04, 8, 16, Math.PI),
        ironMat
      );
      hoop.position.set(bx, 0.22, -0.78);
      rGroup.add(hoop);

      const bikeColor = dockBikeColors[(rIdx + bIdx) % dockBikeColors.length];
      const bikeMesh = createParkedBicycleMesh(bikeColor);
      bikeMesh.position.set(bx, 0.18, 0.08);
      bikeMesh.rotation.y = Math.PI;
      rGroup.add(bikeMesh);
    });

    // Overhead Bike Share Sign Kiosk on the right end
    const kioskPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.8, 10), ironMat);
    kioskPole.position.set(2.85, 1.4, -0.85);
    rGroup.add(kioskPole);

    const signTex = createBikeDockSignTexture(rack.label);
    disposableTextures.push(signTex);
    const signBoard = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 0.88, 0.12),
      [
        ironMat,
        ironMat,
        ironMat,
        ironMat,
        new THREE.MeshBasicMaterial({ map: signTex }),
        new THREE.MeshBasicMaterial({ map: signTex })
      ]
    );
    signBoard.position.set(1.55, 2.65, -0.85);
    rGroup.add(signBoard);

    group.add(rGroup);
    colliders.push({
      minX: rack.x - 3.0,
      maxX: rack.x + 3.0,
      minZ: rack.z - 1.15,
      maxZ: rack.z + 1.15
    });
  });

  // --------------------------------------------------------------------------
  // 8. ANIMATED MOVING TRAFFIC CARS (LOOP CIRCUIT + NORTH BLVD THROUGH-TRAFFIC)
  // --------------------------------------------------------------------------
  const trafficCars: TrafficCarActor[] = [];

  const buildLoopMetrics = (pts: Array<{ x: number; z: number }>) => {
    const segLengths: number[] = [];
    let totalLength = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      const len = Math.hypot(b.x - a.x, b.z - a.z);
      segLengths.push(len);
      totalLength += len;
    }
    return { segLengths, totalLength };
  };

  // Counter-clockwise inner loop: Eastbound on North Campus Ave (Z=-73.5) -> North on East Conn (X=+46.5) -> Westbound on North Blvd (Z=-114.5) -> South on West Conn (X=-148.5)
  const ccwWaypoints = [
    { x: -148.5, z: -73.5 },
    { x: 46.5, z: -73.5 },
    { x: 46.5, z: -114.5 },
    { x: -148.5, z: -114.5 }
  ];
  const ccwMetrics = buildLoopMetrics(ccwWaypoints);

  // Clockwise outer loop: Westbound on North Campus Ave (Z=-78.5) -> North on West Conn (X=-143.5) -> Eastbound on North Blvd (Z=-109.5) -> South on East Conn (X=+41.5)
  const cwWaypoints = [
    { x: 41.5, z: -78.5 },
    { x: -143.5, z: -78.5 },
    { x: -143.5, z: -109.5 },
    { x: 41.5, z: -109.5 }
  ];
  const cwMetrics = buildLoopMetrics(cwWaypoints);

  const loopCarSpecs: Array<{
    cw: boolean;
    frac: number;
    speed: number;
    color: number;
    variant: CarVariant;
  }> = [
    { cw: false, frac: 0.08, speed: 10.5, color: 0xef4444, variant: 'sedan' },
    { cw: false, frac: 0.42, speed: 9.8, color: 0xfacc15, variant: 'compact' },
    { cw: false, frac: 0.75, speed: 9.2, color: 0x2563eb, variant: 'shuttle' },
    { cw: true, frac: 0.14, speed: 10.2, color: 0x10b981, variant: 'suv' },
    { cw: true, frac: 0.50, speed: 11.0, color: 0xec4899, variant: 'compact' },
    { cw: true, frac: 0.84, speed: 9.6, color: 0x8b5cf6, variant: 'sedan' }
  ];

  loopCarSpecs.forEach((spec) => {
    const { group: carGroup, wheels, brakeLightsMat } = createStylizedCarMesh(spec.color, spec.variant);
    carGroup.userData.noCameraFade = true;
    group.add(carGroup);
    const wps = spec.cw ? cwWaypoints : ccwWaypoints;
    const metrics = spec.cw ? cwMetrics : ccwMetrics;
    trafficCars.push({
      group: carGroup,
      wheels,
      brakeLightsMat,
      mode: 'loop',
      waypoints: wps,
      segLengths: metrics.segLengths,
      totalLength: metrics.totalLength,
      dist: spec.frac * metrics.totalLength,
      maxSpeed: spec.speed,
      currentSpeed: spec.speed,
      dirX: 1,
      laneZ: -76,
      minX: -150,
      maxX: 115,
      curX: 0
    });
  });

  // Extra through-traffic cars along the full North Metropolitan Boulevard (Z = -112)
  const blvdCarSpecs: Array<{ x: number; dirX: number; speed: number; color: number; variant: CarVariant }> = [
    { x: -110, dirX: 1, speed: 13.5, color: 0x0ea5e9, variant: 'sedan' },
    { x: 65, dirX: 1, speed: 12.8, color: 0xf97316, variant: 'suv' },
    { x: 92, dirX: -1, speed: 13.2, color: 0xf43f5e, variant: 'compact' },
    { x: -30, dirX: -1, speed: 12.2, color: 0x14b8a6, variant: 'shuttle' }
  ];

  blvdCarSpecs.forEach((spec) => {
    const { group: carGroup, wheels, brakeLightsMat } = createStylizedCarMesh(spec.color, spec.variant);
    carGroup.userData.noCameraFade = true;
    const laneZ = spec.dirX > 0 ? -109.5 : -114.5;
    carGroup.position.set(spec.x, 0.16, laneZ);
    carGroup.rotation.y = spec.dirX > 0 ? Math.PI / 2 : -Math.PI / 2;
    group.add(carGroup);
    trafficCars.push({
      group: carGroup,
      wheels,
      brakeLightsMat,
      mode: 'blvd',
      waypoints: [],
      segLengths: [],
      totalLength: 1,
      dist: 0,
      maxSpeed: spec.speed,
      currentSpeed: spec.speed,
      dirX: spec.dirX,
      laneZ,
      minX: -148,
      maxX: 112,
      curX: spec.x
    });
  });

  scene.add(group);

  // Zero-GC sample helper for loop waypoint position + heading
  const sampleLoopPose = (
    car: TrafficCarActor,
    outPose: { x: number; z: number; fx: number; fz: number }
  ) => {
    let rem = ((car.dist % car.totalLength) + car.totalLength) % car.totalLength;
    const n = car.waypoints.length;
    for (let i = 0; i < n; i++) {
      const segLen = car.segLengths[i];
      if (rem <= segLen || i === n - 1) {
        const a = car.waypoints[i];
        const b = car.waypoints[(i + 1) % n];
        const t = segLen > 0.001 ? rem / segLen : 0;
        outPose.x = a.x + (b.x - a.x) * t;
        outPose.z = a.z + (b.z - a.z) * t;
        outPose.fx = (b.x - a.x) / (segLen || 1);
        outPose.fz = (b.z - a.z) / (segLen || 1);
        return;
      }
      rem -= segLen;
    }
  };

  const _pose = { x: 0, z: 0, fx: 1, fz: 0 };

  const update = (
    dt: number,
    _elapsed: number,
    playerX: number,
    playerZ: number,
    playerY: number,
    maxActiveDist = 260
  ) => {
    const safeDt = Math.min(dt, 0.08);
    const playerOnGround = playerY < 6;
    const freezeDistSq = maxActiveDist * maxActiveDist;
    const hideDistSq = (maxActiveDist * 1.15) * (maxActiveDist * 1.15);

    for (let i = 0; i < trafficCars.length; i++) {
      const car = trafficCars[i];
      const curPosX = car.group.position.x;
      const curPosZ = car.group.position.z;
      const pdx = curPosX - playerX;
      const pdz = curPosZ - playerZ;
      const playerDistSq = pdx * pdx + pdz * pdz;

      // Freeze distant cars & hide far-off vehicles on mobile tiers to save draw calls & CPU
      if (playerDistSq > freezeDistSq) {
        car.group.visible = playerDistSq <= hideDistSq;
        continue;
      }
      car.group.visible = true;

      let cx: number;
      let cz: number;
      let fx: number;
      let fz: number;

      if (car.mode === 'loop') {
        sampleLoopPose(car, _pose);
        cx = _pose.x;
        cz = _pose.z;
        fx = _pose.fx;
        fz = _pose.fz;
      } else {
        cx = car.curX;
        cz = car.laneZ;
        fx = car.dirX;
        fz = 0;
      }

      // Pedestrian yielding: smoothly brake when player steps into lane ahead of vehicle
      let shouldYield = false;
      if (playerOnGround && playerDistSq < 196) {
        const dx = playerX - cx;
        const dz = playerZ - cz;
        const forwardDist = dx * fx + dz * fz;
        const lateralDist = Math.abs(-dx * fz + dz * fx);
        if (forwardDist > 0.5 && forwardDist < 10.5 && lateralDist < 3.0) {
          shouldYield = true;
        }
      }

      // Vehicle-to-vehicle spacing check to avoid overlapping cars
      if (!shouldYield) {
        for (let j = 0; j < trafficCars.length; j++) {
          if (i === j) continue;
          const other = trafficCars[j];
          if (!other.group.visible) continue;
          const odx = other.group.position.x - cx;
          const odz = other.group.position.z - cz;
          const fwd = odx * fx + odz * fz;
          const lat = Math.abs(-odx * fz + odz * fx);
          if (fwd > 0.5 && fwd < 8.5 && lat < 2.3) {
            shouldYield = true;
            break;
          }
        }
      }

      const targetSpeed = shouldYield ? 0 : car.maxSpeed;
      car.currentSpeed = THREE.MathUtils.damp(car.currentSpeed, targetSpeed, shouldYield ? 9.5 : 4.2, safeDt);
      car.brakeLightsMat.emissiveIntensity = shouldYield ? 1.45 : 0.42;

      const step = car.currentSpeed * safeDt;
      if (car.mode === 'loop') {
        car.dist = (car.dist + step) % car.totalLength;
        sampleLoopPose(car, _pose);
        car.group.position.set(_pose.x, 0.16, _pose.z);
        const targetYaw = Math.atan2(_pose.fx, _pose.fz);
        let diff = targetYaw - car.group.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        car.group.rotation.y += diff * Math.min(1, safeDt * 10);
      } else {
        car.curX += car.dirX * step;
        if (car.dirX > 0 && car.curX > car.maxX) car.curX = car.minX;
        if (car.dirX < 0 && car.curX < car.minX) car.curX = car.maxX;
        car.group.position.set(car.curX, 0.16, car.laneZ);
        car.group.rotation.y = car.dirX > 0 ? Math.PI / 2 : -Math.PI / 2;
      }

      // Spin all 4 wheels proportionally to travel distance
      const wheelSpin = step / 0.36;
      for (let w = 0; w < car.wheels.length; w++) {
        car.wheels[w].rotation.x += wheelSpin;
      }
    }
  };

  const dispose = () => {
    disposableTextures.forEach((t) => t.dispose());
  };

  return {
    group,
    racks: NORTH_BIKE_SHARE_RACKS,
    update,
    dispose
  };
}

// ============================================================================
// FURNISHED 3D INTERIORS FOR THE 3 NEW ACCESSIBLE NORTH VENUES
// ============================================================================
export function buildNorthVenueInteriorProps(
  buildingId: string,
  interiorGroup: THREE.Group,
  addInteriorCollider: (minX: number, maxX: number, minZ: number, maxZ: number) => void
) {
  const oakMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.58 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.62 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.45 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.85 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.38,
    roughness: 0.08,
    metalness: 0.25
  });
  const warmGlowMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });

  if (buildingId === 'north_cafe') {
    // Back Espresso Bar Counter + Chrome Coffee Machine + Pastry Glass Case
    const counter = new THREE.Mesh(new THREE.BoxGeometry(10.5, 1.15, 1.8), darkWoodMat);
    counter.position.set(0, 0.575, -8.8);
    counter.castShadow = true;
    const counterTop = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.14, 2.0), creamMat);
    counterTop.position.set(0, 1.2, -8.8);
    interiorGroup.add(counter, counterTop);
    addInteriorCollider(-5.5, 5.5, -10.0, -7.6);

    // Chrome Espresso Machine
    const espressoBody = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.85, 0.72), chromeMat);
    espressoBody.position.set(-2.4, 1.68, -8.9);
    const espressoTrim = new THREE.Mesh(
      new THREE.BoxGeometry(1.44, 0.14, 0.76),
      new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3 })
    );
    espressoTrim.position.set(-2.4, 2.12, -8.9);
    interiorGroup.add(espressoBody, espressoTrim);

    // Pastry Display Case with colorful pastries
    const pastryCase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.88, 0.95), glassMat);
    pastryCase.position.set(2.3, 1.7, -8.7);
    interiorGroup.add(pastryCase);
    const pastryColors = [0xf59e0b, 0xec4899, 0x92400e, 0xfacc15];
    [-0.85, -0.28, 0.28, 0.85].forEach((px, idx) => {
      const pastry = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 10, 8),
        new THREE.MeshStandardMaterial({ color: pastryColors[idx], roughness: 0.5 })
      );
      pastry.scale.y = 0.68;
      pastry.position.set(2.3 + px, 1.42, -8.7);
      interiorGroup.add(pastry);
    });

    // Hanging Pendant Lamps over Bar
    [-3.4, 0, 3.4].forEach((lx) => {
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 4.2, 6), darkWoodMat);
      cord.position.set(lx, 8.6, -8.6);
      const shade = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.42, 14), oakMat);
      shade.position.set(lx, 6.45, -8.6);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), warmGlowMat);
      bulb.position.set(lx, 6.22, -8.6);
      interiorGroup.add(cord, shade, bulb);
    });

    // 4 Cozy Round Café Study Tables with Chairs & Coffee Cups
    const tableSpots = [
      [-8.5, -2.5],
      [8.5, -2.5],
      [-8.5, 4.2],
      [8.5, 4.2]
    ];
    tableSpots.forEach(([tx, tz]) => {
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.32, 0.9, 12), darkWoodMat);
      ped.position.set(tx, 0.45, tz);
      const top = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.1, 20), oakMat);
      top.position.set(tx, 0.92, tz);
      top.castShadow = true;
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.16, 10), creamMat);
      cup.position.set(tx + 0.3, 1.05, tz - 0.2);
      interiorGroup.add(ped, top, cup);

      [-1.55, 1.55].forEach((cx) => {
        const seat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.1, 0.62), creamMat);
        seat.position.set(tx + cx, 0.56, tz);
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.56, 8), darkWoodMat);
        leg.position.set(tx + cx, 0.28, tz);
        interiorGroup.add(seat, leg);
      });
      addInteriorCollider(tx - 1.35, tx + 1.35, tz - 1.35, tz + 1.35);
    });
  } else if (buildingId === 'north_bike_hub') {
    // 4 Illuminated Showroom Pedestals Displaying Composite 3D Bicycles
    const showcaseSpecs = [
      { x: -7.8, z: -4.2, color: 0x10b981, rotY: 0.5 },
      { x: 7.8, z: -4.2, color: 0x0ea5e9, rotY: -0.5 },
      { x: -7.8, z: 3.4, color: 0xf59e0b, rotY: 0.9 },
      { x: 7.8, z: 3.4, color: 0xec4899, rotY: -0.9 }
    ];

    showcaseSpecs.forEach((sc) => {
      const podium = new THREE.Mesh(
        new THREE.CylinderGeometry(1.85, 2.05, 0.34, 24),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.4 })
      );
      podium.position.set(sc.x, 0.17, sc.z);
      podium.receiveShadow = true;

      const glowRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.86, 0.055, 8, 28),
        new THREE.MeshBasicMaterial({ color: sc.color })
      );
      glowRing.rotation.x = Math.PI / 2;
      glowRing.position.set(sc.x, 0.34, sc.z);

      const bike = createParkedBicycleMesh(sc.color);
      bike.position.set(sc.x, 0.35, sc.z);
      bike.rotation.y = sc.rotY;
      bike.scale.setScalar(1.22);

      interiorGroup.add(podium, glowRing, bike);
      addInteriorCollider(sc.x - 1.9, sc.x + 1.9, sc.z - 1.9, sc.z + 1.9);
    });

    // Central Service & Bike-Share Reception Desk
    const serviceDesk = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 1.05, 1.45),
      new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.45 })
    );
    serviceDesk.position.set(0, 0.525, -8.4);
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(5.85, 0.12, 1.65), chromeMat);
    deskTop.position.set(0, 1.08, -8.4);
    interiorGroup.add(serviceDesk, deskTop);
    addInteriorCollider(-3.0, 3.0, -9.4, -7.4);
  }
}
