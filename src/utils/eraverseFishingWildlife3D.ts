import * as THREE from 'three';
import type { FishSpeciesSpec } from '../components/EraFishingClubModal';

// ============================================================================
// 1. EXACT SPECIES-MATCHED 3D CATCH MODELS (EVERY TRASH ITEM & EVERY FISH!)
//    + CLEAN FLOATING NAME & PRICE LABEL DIRECTLY UNDERNEATH THE CAUGHT MODEL
// ============================================================================

export interface CatchShowcaseRig {
  /** Root positioned in world space during swimming, thrashing, leaping, or trophy showcase */
  group: THREE.Group;
  /** The inner model holder (rotated/scaled without distorting the floating label) */
  modelAnchor: THREE.Group;
  /** Crisp 3D name & price text plate hovering directly underneath the caught model */
  labelSprite: THREE.Sprite;
  /** Switches the exact 3D mesh and label text to match the hooked/caught item */
  setSpecies: (spec: FishSpeciesSpec) => void;
  /** Shows or hides the name/price label underneath the model */
  setLabelVisible: (visible: boolean) => void;
  /** Drives organic tail wag / wing flap / fin flutter animation on the active fish */
  animateModel: (elapsed: number, speedMult?: number) => void;
  /** Cleans up textures */
  dispose: () => void;
}

interface BuiltModelHandle {
  group: THREE.Group;
  tailPivot?: THREE.Object3D;
  leftFin?: THREE.Object3D;
  rightFin?: THREE.Object3D;
  isRay?: boolean;
  isTrash?: boolean;
}

function addFishEyes(parent: THREE.Object3D, xOff: number, y: number, z: number, radius = 0.056) {
  const whiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  const eyeGeo = new THREE.SphereGeometry(radius, 10, 8);
  const pupilGeo = new THREE.SphereGeometry(radius * 0.56, 8, 8);
  [-xOff, xOff].forEach((ex) => {
    const eye = new THREE.Mesh(eyeGeo, whiteMat);
    eye.position.set(ex, y, z);
    parent.add(eye);
    const pupil = new THREE.Mesh(pupilGeo, pupilMat);
    pupil.position.set(ex * 1.12, y, z + radius * 0.62);
    parent.add(pupil);
  });
}

function buildPlasticBottle3D(): BuiltModelHandle {
  const g = new THREE.Group();
  const plasticMat = new THREE.MeshPhysicalMaterial({
    color: 0xbfefff,
    roughness: 0.14,
    metalness: 0.04,
    transparent: true,
    opacity: 0.78,
    transmission: 0.25,
    clearcoat: 0.8
  });
  const labelMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    roughness: 0.35,
    metalness: 0.05
  });
  const labelStripeMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    roughness: 0.4
  });
  const capMat = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    roughness: 0.35
  });
  const waterInsideMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.52,
    roughness: 0.2
  });

  // Main cylindrical bottle body
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.17, 0.56, 16), plasticMat);
  body.position.y = -0.05;
  g.add(body);

  // Molded bottle ribs
  [-0.22, -0.15, 0.12].forEach((ry) => {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.168, 0.011, 6, 18), plasticMat);
    rib.rotation.x = Math.PI / 2;
    rib.position.y = ry;
    g.add(rib);
  });

  // Sloshing residual ocean water inside bottom
  const water = new THREE.Mesh(new THREE.CylinderGeometry(0.148, 0.152, 0.18, 14), waterInsideMat);
  water.position.y = -0.22;
  g.add(water);

  // Rounded base
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.135, 0.06, 16), plasticMat);
  base.position.y = -0.35;
  g.add(base);

  // Blue beverage wrap label + light wave band
  const wrap = new THREE.Mesh(new THREE.CylinderGeometry(0.172, 0.172, 0.21, 16, 1, true), labelMat);
  wrap.position.y = -0.02;
  g.add(wrap);
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.174, 0.174, 0.055, 16, 1, true), labelStripeMat);
  stripe.position.y = -0.02;
  g.add(stripe);

  // Tapered bottle shoulder
  const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.165, 0.18, 16), plasticMat);
  shoulder.position.y = 0.31;
  g.add(shoulder);

  // Neck + collar ring
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.068, 0.08, 14), plasticMat);
  neck.position.y = 0.43;
  g.add(neck);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.012, 6, 14), capMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.425;
  g.add(collar);

  // Blue screw cap
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.075, 14), capMat);
  cap.position.y = 0.49;
  g.add(cap);

  // Slight tilt for lively showcase silhouette
  g.rotation.z = -0.26;
  return { group: g, isTrash: true };
}

function buildOldBoot3D(): BuiltModelHandle {
  const g = new THREE.Group();
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.88, metalness: 0.06 });
  const mudMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.95 });
  const soleMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.92 });
  const weedMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.6 });

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.165, 0.48, 12), leatherMat);
  shaft.position.set(0, 0.16, -0.07);
  shaft.rotation.x = -0.14;
  g.add(shaft);

  const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.025, 8, 14), mudMat);
  cuff.rotation.x = Math.PI / 2 - 0.14;
  cuff.position.set(0, 0.39, -0.10);
  g.add(cuff);

  const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.145, 0.30, 8, 12), leatherMat);
  foot.rotation.x = Math.PI / 2;
  foot.position.set(0, -0.07, 0.07);
  g.add(foot);

  const sole = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.075, 0.58), soleMat);
  sole.position.set(0, -0.20, 0.07);
  g.add(sole);

  const heel = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.20), soleMat);
  heel.position.set(0, -0.25, -0.11);
  g.add(heel);

  // Trailing kelp strand
  const weed = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.012, 0.42, 6), weedMat);
  weed.position.set(0.14, 0.02, 0.08);
  weed.rotation.z = -0.35;
  g.add(weed);

  return { group: g, isTrash: true };
}

function buildTinCan3D(): BuiltModelHandle {
  const g = new THREE.Group();
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.38, metalness: 0.72 });
  const rustMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.85, metalness: 0.25 });
  const labelMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 });
  const insideMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6, metalness: 0.5 });

  // Corrugated tin cylinder
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.185, 0.44, 16), metalMat);
  g.add(body);

  // Peeling vintage label
  const label = new THREE.Mesh(new THREE.CylinderGeometry(0.194, 0.192, 0.26, 16, 1, true), labelMat);
  g.add(label);

  // Rolled top and bottom rims
  [-0.22, 0.22].forEach((ry) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.016, 8, 18), metalMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = ry;
    g.add(rim);
  });

  // Dark hollow interior top
  const darkTop = new THREE.Mesh(new THREE.CircleGeometry(0.175, 14), insideMat);
  darkTop.rotation.x = -Math.PI / 2;
  darkTop.position.y = 0.222;
  g.add(darkTop);

  // Half-opened bent lid tilted up
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.012, 14), metalMat);
  lid.position.set(0, 0.33, -0.14);
  lid.rotation.x = -1.05;
  g.add(lid);

  // Rust spots
  const rust1 = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), rustMat);
  rust1.scale.set(1.2, 0.9, 0.35);
  rust1.position.set(0.16, -0.10, 0.09);
  g.add(rust1);
  const rust2 = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), rustMat);
  rust2.scale.set(1.1, 0.8, 0.35);
  rust2.position.set(-0.14, 0.14, -0.11);
  g.add(rust2);

  g.rotation.z = 0.22;
  return { group: g, isTrash: true };
}

function buildTangledSeaweed3D(): BuiltModelHandle {
  const g = new THREE.Group();
  const kelpDark = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.55, side: THREE.DoubleSide });
  const kelpBright = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.5, side: THREE.DoubleSide });
  const bulbMat = new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.45 });

  // 7 wavy curved kelp fronds radiating & tangling
  for (let i = 0; i < 7; i++) {
    const ang = (i / 7) * Math.PI * 2;
    const pts: THREE.Vector3[] = [];
    for (let s = 0; s <= 5; s++) {
      const u = s / 5;
      pts.push(
        new THREE.Vector3(
          Math.cos(ang + u * 1.4) * (0.06 + u * 0.26),
          -0.26 + u * 0.58 + Math.sin(u * Math.PI * 2 + i) * 0.06,
          Math.sin(ang + u * 1.4) * (0.06 + u * 0.26)
        )
      );
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 12, 0.036 - (i % 2) * 0.008, 6, false),
      i % 2 === 0 ? kelpDark : kelpBright
    );
    tube.scale.set(1.0, 1.0, 0.42);
    g.add(tube);

    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), bulbMat);
    bulb.position.copy(pts[3]);
    g.add(bulb);
  }

  return { group: g, isTrash: true };
}

function buildSpeciesFish3D(spec: FishSpeciesSpec): BuiltModelHandle {
  const id = spec.id;

  // Exact Trash Model Dispatch
  if (id === 'trash-bottle') return buildPlasticBottle3D();
  if (id === 'trash-boot') return buildOldBoot3D();
  if (id === 'trash-can') return buildTinCan3D();
  if (id === 'trash-seaweed' || spec.isTrash) return buildTangledSeaweed3D();

  const g = new THREE.Group();
  const baseColor = spec.hexColor;
  const bodyMat = new THREE.MeshStandardMaterial({
    color: baseColor,
    emissive: baseColor,
    emissiveIntensity: 0.16,
    roughness: 0.24,
    metalness: 0.10
  });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.34 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 });
  const goldFinMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.18,
    roughness: 0.28
  });

  // ---- SPECIAL ARCHETYPE 1: ABYSSAL RAY (wide flat diamond wings + whip tail) ----
  if (id === 'golden-ray') {
    const rayBody = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), bodyMat);
    rayBody.scale.set(1.55, 0.22, 1.15);
    g.add(rayBody);

    const leftWing = new THREE.Group();
    const rightWing = new THREE.Group();
    [-1, 1].forEach((side) => {
      const wingPivot = side < 0 ? leftWing : rightWing;
      wingPivot.position.set(side * 0.22, 0, 0.04);
      const wing = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.72, 4), bodyMat);
      wing.rotation.z = side * -Math.PI / 2;
      wing.scale.set(0.18, 1.0, 1.25);
      wing.position.x = side * 0.36;
      wingPivot.add(wing);
      // Glowing bioluminescent cyan spots
      const spot = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0x67e8f9 })
      );
      spot.scale.set(1.2, 0.25, 1.2);
      spot.position.set(side * 0.28, 0.06, -0.02);
      wingPivot.add(spot);
      g.add(wingPivot);
    });

    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0, -0.44);
    const whip = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.036, 0.86, 8), bodyMat);
    whip.rotation.x = Math.PI / 2;
    whip.position.z = -0.42;
    tailPivot.add(whip);
    g.add(tailPivot);

    addFishEyes(g, 0.16, 0.08, 0.28, 0.045);
    return { group: g, tailPivot, leftFin: leftWing, rightFin: rightWing, isRay: true };
  }

  // ---- SPECIAL ARCHETYPE 2: GOLDEN PUFFER (inflated spiky globe) ----
  if (id === 'emerald-puffer') {
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 14), bodyMat);
    globe.scale.set(1.02, 0.96, 1.08);
    g.add(globe);

    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), bellyMat);
    belly.position.set(0, -0.09, 0.03);
    g.add(belly);

    // Cute 3D puffer spines around the body
    const spineGeo = new THREE.ConeGeometry(0.032, 0.11, 5);
    const spineMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.4 });
    const spineDirs = [
      [0, 1, 0], [0.7, 0.7, 0], [-0.7, 0.7, 0], [0.85, 0.1, 0.3], [-0.85, 0.1, 0.3],
      [0.85, 0.1, -0.3], [-0.85, 0.1, -0.3], [0, 0.75, -0.65], [0.55, 0.55, -0.55],
      [-0.55, 0.55, -0.55], [0, 0.75, 0.65], [0.6, -0.5, 0], [-0.6, -0.5, 0]
    ];
    spineDirs.forEach(([dx, dy, dz]) => {
      const v = new THREE.Vector3(dx, dy, dz).normalize();
      const sp = new THREE.Mesh(spineGeo, spineMat);
      sp.position.copy(v).multiplyScalar(0.36);
      sp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v);
      g.add(sp);
    });

    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0, -0.36);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.26, 4), goldFinMat);
    tail.rotation.x = -Math.PI / 2;
    tail.scale.set(0.32, 1, 1);
    tail.position.z = -0.12;
    tailPivot.add(tail);
    g.add(tailPivot);

    const leftFin = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 4), goldFinMat);
    leftFin.position.set(-0.36, -0.02, 0.05);
    leftFin.rotation.z = 1.3;
    leftFin.scale.set(0.28, 1, 1);
    g.add(leftFin);
    const rightFin = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 4), goldFinMat);
    rightFin.position.set(0.36, -0.02, 0.05);
    rightFin.rotation.z = -1.3;
    rightFin.scale.set(0.28, 1, 1);
    g.add(rightFin);

    addFishEyes(g, 0.19, 0.11, 0.27, 0.068);
    return { group: g, tailPivot, leftFin, rightFin };
  }

  // ---- SPECIAL ARCHETYPE 3: CELESTIAL SUNFISH (tall disc + vertical clavus fins) ----
  if (id === 'golden-sunfish') {
    const disc = new THREE.Mesh(new THREE.SphereGeometry(0.40, 16, 14), bodyMat);
    disc.scale.set(0.38, 1.18, 0.96);
    g.add(disc);
    const topFin = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.56, 4), goldFinMat);
    topFin.position.set(0, 0.62, -0.08);
    topFin.rotation.x = -0.22;
    topFin.scale.set(0.28, 1, 1);
    g.add(topFin);
    const botFin = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.54, 4), goldFinMat);
    botFin.position.set(0, -0.60, -0.08);
    botFin.rotation.x = Math.PI + 0.22;
    botFin.scale.set(0.28, 1, 1);
    g.add(botFin);
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0, -0.34);
    const clavus = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.62, 8), goldFinMat);
    clavus.scale.set(0.5, 1, 1.6);
    tailPivot.add(clavus);
    g.add(tailPivot);
    addFishEyes(g, 0.13, 0.10, 0.24, 0.06);
    return { group: g, tailPivot };
  }

  // ---- STANDARD & SPECIALIZED TELEOST FISH ARCHETYPES ----
  const isBillfish = id === 'emerald-marlin' || id === 'golden-swordfish' || id === 'golden-sailfish';
  const isSleek = id === 'beach-minnow' || id === 'beach-sardine' || id === 'coral-sardine' || id === 'emerald-barracuda';
  const isTallReef = id === 'coral-butterfly' || id === 'coral-tang';
  const isClown = id === 'coral-clownfish';
  const isMahi = id === 'emerald-mahimahi';
  const isKoi = id === 'golden-dragon-koi';
  const isTuna = id === 'emerald-tuna' || id === 'golden-imperial-tuna';

  const bodyLen = isBillfish ? 0.92 : isSleek || isMahi || isKoi ? 0.84 : isTallReef ? 0.44 : 0.62;
  const bodyRad = isTallReef ? 0.30 : isSleek ? 0.16 : isTuna ? 0.27 : 0.23;
  const scaleX = isTallReef ? 0.46 : isSleek ? 0.68 : 0.76;
  const scaleZ = isTallReef ? 1.38 : isMahi ? 1.28 : 1.18;

  const finColor =
    id === 'coral-tang'
      ? 0xfacc15
      : id === 'coral-clownfish'
      ? 0xf97316
      : id === 'golden-sailfish'
      ? 0x38bdf8
      : isKoi
      ? 0xfef08a
      : isBillfish
      ? 0x93c5fd
      : 0xfef08a;

  const finMat = new THREE.MeshStandardMaterial({
    color: finColor,
    emissive: finColor,
    emissiveIntensity: 0.18,
    roughness: 0.28
  });

  // Main fish torso
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(bodyRad, bodyLen, 10, 14), bodyMat);
  torso.rotation.x = Math.PI / 2;
  torso.scale.set(scaleX, 1.0, scaleZ);
  g.add(torso);

  // Silver / cream belly
  const belly = new THREE.Mesh(new THREE.CapsuleGeometry(bodyRad * 0.84, bodyLen * 0.82, 8, 12), bellyMat);
  belly.rotation.x = Math.PI / 2;
  belly.position.set(0, -bodyRad * 0.28, 0.02);
  belly.scale.set(scaleX * 0.88, 0.9, scaleZ * 0.9);
  g.add(belly);

  // Species-defining markings
  if (isClown) {
    // 3 iconic white bands with charcoal trim
    [-0.20, 0.04, 0.26].forEach((bz, idx) => {
      const bandR = bodyRad * (idx === 1 ? 1.03 : 0.95);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(bandR, bandR, 0.085, 14), bellyMat);
      band.rotation.x = Math.PI / 2;
      band.scale.set(scaleX * 1.03, 1, scaleZ * 1.03);
      band.position.z = bz;
      g.add(band);
      const trim = new THREE.Mesh(new THREE.CylinderGeometry(bandR * 1.01, bandR * 1.01, 0.11, 14), darkMat);
      trim.rotation.x = Math.PI / 2;
      trim.scale.set(scaleX * 1.01, 1, scaleZ * 1.01);
      trim.position.z = bz;
      g.add(trim);
    });
  } else if (id === 'coral-tang') {
    // Black surgeonfish palette saddle
    const saddle = new THREE.Mesh(new THREE.CapsuleGeometry(bodyRad * 0.72, bodyLen * 0.62, 6, 10), darkMat);
    saddle.rotation.x = Math.PI / 2;
    saddle.position.set(0, 0.11, -0.02);
    saddle.scale.set(scaleX * 1.08, 1, 0.72);
    g.add(saddle);
  } else if (id === 'coral-butterfly') {
    // Vertical black eye-band + golden stripe
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(bodyRad * 2 * scaleX + 0.02, 0.54, 0.075), darkMat);
    stripe.position.set(0, 0.02, 0.20);
    g.add(stripe);
    const goldBand = new THREE.Mesh(new THREE.BoxGeometry(bodyRad * 2 * scaleX + 0.015, 0.56, 0.10), goldFinMat);
    goldBand.position.set(0, 0.0, -0.04);
    g.add(goldBand);
  } else if (id === 'golden-grouper' || id === 'emerald-barracuda') {
    // Tiger / chevron vertical flank bars
    [-0.18, 0.0, 0.18].forEach((bz) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(bodyRad * 2 * scaleX + 0.02, bodyRad * 1.6, 0.055), darkMat);
      bar.position.set(0, 0.04, bz);
      g.add(bar);
    });
  } else if (isMahi) {
    // Blunt vertical forehead crest + long golden dorsal ridge
    const brow = new THREE.Mesh(new THREE.BoxGeometry(bodyRad * 1.2, 0.36, 0.22), bodyMat);
    brow.position.set(0, 0.08, 0.42);
    g.add(brow);
    const crest = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.20, 0.88), goldFinMat);
    crest.position.set(0, 0.28, -0.02);
    g.add(crest);
  } else if (isKoi) {
    // Imperial crimson & white koi patches + golden dragon whiskers
    const redMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.25 });
    const patch1 = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), redMat);
    patch1.scale.set(0.9, 0.85, 1.3);
    patch1.position.set(0, 0.12, 0.22);
    g.add(patch1);
    const patch2 = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), redMat);
    patch2.scale.set(0.85, 0.8, 1.2);
    patch2.position.set(0, 0.10, -0.18);
    g.add(patch2);
    [-1, 1].forEach((side) => {
      const whisker = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.014, 0.30, 6), goldFinMat);
      whisker.position.set(side * 0.14, -0.06, 0.56);
      whisker.rotation.set(0.6, 0, side * 0.75);
      g.add(whisker);
    });
  }

  // Long Sword / Marlin / Sailfish Spear Bill
  if (isBillfish) {
    const bill = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.68, 8), darkMat);
    bill.rotation.x = Math.PI / 2;
    bill.position.set(0, 0.03, bodyLen * 0.5 + 0.46);
    g.add(bill);
  }

  // Dorsal Fin (dramatic high sail for Sailfish/Marlin)
  const dorsal = new THREE.Mesh(
    new THREE.ConeGeometry(id === 'golden-sailfish' ? 0.36 : 0.17, id === 'golden-sailfish' ? 0.68 : 0.36, 4),
    finMat
  );
  dorsal.position.set(0, bodyRad * 1.15 + (id === 'golden-sailfish' ? 0.18 : 0.02), -0.04);
  dorsal.rotation.x = -0.35;
  dorsal.scale.set(0.26, 1.0, id === 'golden-sailfish' ? 1.9 : 1.2);
  g.add(dorsal);

  // Pectoral Fins
  const leftFin = new THREE.Mesh(new THREE.ConeGeometry(0.13, isKoi ? 0.44 : 0.30, 4), finMat);
  leftFin.position.set(-bodyRad * scaleX - 0.04, -0.03, 0.12);
  leftFin.rotation.set(-0.28, 0, 1.15);
  leftFin.scale.set(0.28, 1, 1);
  g.add(leftFin);

  const rightFin = new THREE.Mesh(new THREE.ConeGeometry(0.13, isKoi ? 0.44 : 0.30, 4), finMat);
  rightFin.position.set(bodyRad * scaleX + 0.04, -0.03, 0.12);
  rightFin.rotation.set(-0.28, 0, -1.15);
  rightFin.scale.set(0.28, 1, 1);
  g.add(rightFin);

  // Animated Tail Pivot (forked crescent for tuna/billfish, flowing fan for koi/reef)
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0, -(bodyLen * 0.5 + bodyRad * 0.65));
  if (isBillfish || isTuna || isMahi) {
    [-1, 1].forEach((dir) => {
      const lobe = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.46, 4), finMat);
      lobe.position.set(0, dir * 0.15, -0.18);
      lobe.rotation.x = dir > 0 ? -0.95 : Math.PI + 0.95;
      lobe.scale.set(0.32, 1, 1);
      tailPivot.add(lobe);
    });
  } else {
    const tail = new THREE.Mesh(new THREE.ConeGeometry(isKoi ? 0.44 : 0.32, isKoi ? 0.54 : 0.40, 4), finMat);
    tail.rotation.x = -Math.PI / 2;
    tail.scale.set(0.32, 1.0, 1.15);
    tail.position.z = -0.18;
    tailPivot.add(tail);
  }
  g.add(tailPivot);

  addFishEyes(g, bodyRad * scaleX * 0.88, bodyRad * 0.32, bodyLen * 0.46, isSleek ? 0.044 : 0.056);
  return { group: g, tailPivot, leftFin, rightFin };
}

function drawCatchUnderLabel(canvas: HTMLCanvasElement, spec: FishSpeciesSpec) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const isTrash = Boolean(spec.isTrash || spec.price <= 0);
  const priceText = isTrash ? '$0' : `$${spec.price}`;

  // Pure clean floating typography with crisp legibility outline & soft shadow — NO heavy black box, NO card!
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Name (line 1)
  ctx.font = '900 54px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 11;
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.strokeText(spec.name, w / 2, 54);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(spec.name, w / 2, 54);

  // Price (line 2) right underneath the name
  ctx.font = '900 50px "Plus Jakarta Sans", system-ui, -apple-system, sans-serif';
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.90)';
  ctx.strokeText(priceText, w / 2, 118);
  ctx.fillStyle = isTrash ? '#FDE68A' : '#4ADE80';
  ctx.fillText(priceText, w / 2, 118);
}

export function createCatchShowcaseRig(): CatchShowcaseRig {
  const group = new THREE.Group();
  const modelAnchor = new THREE.Group();
  group.add(modelAnchor);

  const labelCanvas = document.createElement('canvas');
  labelCanvas.width = 768;
  labelCanvas.height = 172;
  const labelTex = new THREE.CanvasTexture(labelCanvas);
  labelTex.colorSpace = THREE.SRGBColorSpace;
  const labelMat = new THREE.SpriteMaterial({
    map: labelTex,
    transparent: true,
    depthTest: false,
    depthWrite: false
  });
  const labelSprite = new THREE.Sprite(labelMat);
  labelSprite.scale.set(2.9, 0.65, 1);
  labelSprite.position.set(0, -0.82, 0);
  labelSprite.renderOrder = 60;
  labelSprite.visible = false;
  group.add(labelSprite);

  const modelCache = new Map<string, BuiltModelHandle>();
  let activeHandle: BuiltModelHandle | null = null;
  let activeId = '';

  const setSpecies = (spec: FishSpeciesSpec) => {
    if (activeId !== spec.id) {
      modelAnchor.clear();
      let handle = modelCache.get(spec.id);
      if (!handle) {
        handle = buildSpeciesFish3D(spec);
        modelCache.set(spec.id, handle);
      }
      modelAnchor.add(handle.group);
      activeHandle = handle;
      activeId = spec.id;
    }
    drawCatchUnderLabel(labelCanvas, spec);
    labelTex.needsUpdate = true;
  };

  return {
    group,
    modelAnchor,
    labelSprite,
    setSpecies,
    setLabelVisible: (visible: boolean) => {
      labelSprite.visible = visible;
    },
    animateModel: (elapsed: number, speedMult = 1.0) => {
      if (!activeHandle || activeHandle.isTrash) return;
      const w = elapsed * 18 * speedMult;
      if (activeHandle.tailPivot) {
        if (activeHandle.isRay) {
          activeHandle.tailPivot.rotation.x = Math.sin(w * 0.45) * 0.22;
        } else {
          activeHandle.tailPivot.rotation.y = Math.sin(w) * 0.44;
        }
      }
      if (activeHandle.leftFin && activeHandle.rightFin) {
        if (activeHandle.isRay) {
          const flap = Math.sin(w * 0.45) * 0.34;
          activeHandle.leftFin.rotation.z = flap;
          activeHandle.rightFin.rotation.z = -flap;
        } else {
          const flutter = Math.sin(w * 0.85) * 0.22;
          activeHandle.leftFin.rotation.y = flutter;
          activeHandle.rightFin.rotation.y = -flutter;
        }
      }
    },
    dispose: () => {
      labelTex.dispose();
      labelMat.dispose();
    }
  };
}

// ============================================================================
// 2. LIVING OCEAN WILDLIFE SYSTEM
//    - Improved sinuous schooling & leaping fish
//    - 3D Sharks (patrolling dorsal fin slicing the water — UNCATCHABLE)
//    - 3D Dolphins (playful pods performing parabolic breaches — UNCATCHABLE)
//    - 3D Whales (majestic deep-ocean giants with blowhole mist — UNCATCHABLE)
// ============================================================================

export interface OceanWildlifeSystem {
  group: THREE.Group;
  update: (elapsed: number, dt: number, active: boolean) => void;
}

interface SchoolFishActor {
  root: THREE.Group;
  tailPivot: THREE.Object3D;
  centerX: number;
  centerZ: number;
  radiusX: number;
  radiusZ: number;
  speed: number;
  phase: number;
  baseDepth: number;
  leapInterval: number;
  leapOffset: number;
}

interface SharkActor {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  tailPivot: THREE.Object3D;
  wakeRing: THREE.Mesh;
  centerX: number;
  centerZ: number;
  radiusX: number;
  radiusZ: number;
  speed: number;
  phase: number;
  clockwise: number;
}

interface DolphinActor {
  root: THREE.Group;
  tailPivot: THREE.Object3D;
  splashRing: THREE.Mesh;
  centerX: number;
  centerZ: number;
  radiusX: number;
  radiusZ: number;
  speed: number;
  phase: number;
  breachPeriod: number;
  breachPhase: number;
  lateralOffset: number;
}

interface WhaleActor {
  root: THREE.Group;
  tailPivot: THREE.Object3D;
  leftFlipper: THREE.Object3D;
  rightFlipper: THREE.Object3D;
  spoutParticles: THREE.Mesh[];
  centerX: number;
  centerZ: number;
  radiusX: number;
  radiusZ: number;
  speed: number;
  phase: number;
}

function createAmbientSharkMesh(): { root: THREE.Group; bodyGroup: THREE.Group; tailPivot: THREE.Object3D; wakeRing: THREE.Mesh } {
  const root = new THREE.Group();
  root.userData = { isAmbientWildlife: true, catchable: false, speciesType: 'shark' };

  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const sharkSkinMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.42, metalness: 0.12 });
  const sharkBellyMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.48 });
  const gillMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });

  // Streamlined shark torso (+Z forward)
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 2.35, 10, 14), sharkSkinMat);
  torso.rotation.x = Math.PI / 2;
  torso.scale.set(0.86, 1.0, 0.96);
  bodyGroup.add(torso);

  // Tapered predatory snout
  const snout = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.15, 12), sharkSkinMat);
  snout.rotation.x = Math.PI / 2;
  snout.scale.set(0.86, 1.0, 0.78);
  snout.position.set(0, -0.02, 1.65);
  bodyGroup.add(snout);

  // Pale underside
  const belly = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 2.05, 8, 12), sharkBellyMat);
  belly.rotation.x = Math.PI / 2;
  belly.position.set(0, -0.14, 0.08);
  belly.scale.set(0.82, 0.9, 0.82);
  bodyGroup.add(belly);

  // Iconic tall curved triangular dorsal fin slicing above the ocean surface
  const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.36, 1.08, 4), sharkSkinMat);
  dorsal.position.set(0, 0.76, 0.08);
  dorsal.rotation.x = -0.34;
  dorsal.scale.set(0.22, 1.0, 1.15);
  bodyGroup.add(dorsal);

  // Secondary rear dorsal fin
  const rearDorsal = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 4), sharkSkinMat);
  rearDorsal.position.set(0, 0.36, -1.05);
  rearDorsal.rotation.x = -0.35;
  rearDorsal.scale.set(0.24, 1.0, 1.0);
  bodyGroup.add(rearDorsal);

  // Swept-back pectoral fins
  [-1, 1].forEach((side) => {
    const pect = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.18, 4), sharkSkinMat);
    pect.position.set(side * 0.66, -0.18, 0.42);
    pect.rotation.set(-0.32, side * -0.25, side * -1.28);
    pect.scale.set(0.22, 1.0, 1.0);
    bodyGroup.add(pect);

    // 3 dark gill slits per side
    for (let gIdx = 0; gIdx < 3; gIdx++) {
      const gill = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.22, 0.03), gillMat);
      gill.position.set(side * 0.40, -0.02, 0.92 - gIdx * 0.11);
      bodyGroup.add(gill);
    }

    // Dark shark eyes
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), gillMat);
    eye.position.set(side * 0.30, 0.04, 1.48);
    bodyGroup.add(eye);
  });

  // Animated caudal tail pivot (asymmetric crescent shark tail)
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0, -1.38);
  const peduncle = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.95, 10), sharkSkinMat);
  peduncle.rotation.x = -Math.PI / 2;
  peduncle.position.z = -0.36;
  tailPivot.add(peduncle);

  const upperLobe = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.08, 4), sharkSkinMat);
  upperLobe.position.set(0, 0.36, -0.92);
  upperLobe.rotation.x = -0.85;
  upperLobe.scale.set(0.25, 1, 1);
  tailPivot.add(upperLobe);

  const lowerLobe = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.68, 4), sharkSkinMat);
  lowerLobe.position.set(0, -0.22, -0.84);
  lowerLobe.rotation.x = Math.PI + 0.85;
  lowerLobe.scale.set(0.25, 1, 1);
  tailPivot.add(lowerLobe);
  bodyGroup.add(tailPivot);

  // Surface dorsal wake ring
  const wakeRing = new THREE.Mesh(
    new THREE.RingGeometry(0.38, 0.62, 20),
    new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
  );
  wakeRing.rotation.x = -Math.PI / 2;
  wakeRing.position.set(0, 0.36, 0.05);
  root.add(wakeRing);

  return { root, bodyGroup, tailPivot, wakeRing };
}

function createAmbientDolphinMesh(): { root: THREE.Group; tailPivot: THREE.Object3D; splashRing: THREE.Mesh } {
  const root = new THREE.Group();
  root.userData = { isAmbientWildlife: true, catchable: false, speciesType: 'dolphin' };

  const skinMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.25, metalness: 0.14 });
  const topTintMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.28, metalness: 0.12 });
  const bellyMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 1.55, 10, 14), skinMat);
  body.rotation.x = Math.PI / 2;
  body.scale.set(0.92, 1.0, 1.0);
  root.add(body);

  // Blue-grey dorsal sheen
  const backSheen = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 1.35, 8, 12), topTintMat);
  backSheen.rotation.x = Math.PI / 2;
  backSheen.position.set(0, 0.08, 0.02);
  root.add(backSheen);

  // Soft white belly
  const belly = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 1.32, 8, 10), bellyMat);
  belly.rotation.x = Math.PI / 2;
  belly.position.set(0, -0.10, 0.06);
  root.add(belly);

  // Rounded forehead melon + playful bottlenose rostrum
  const melon = new THREE.Mesh(new THREE.SphereGeometry(0.27, 12, 10), skinMat);
  melon.position.set(0, 0.04, 0.86);
  root.add(melon);

  const rostrum = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.34, 6, 10), skinMat);
  rostrum.rotation.x = Math.PI / 2;
  rostrum.position.set(0, -0.05, 1.22);
  root.add(rostrum);

  // Curved dolphin dorsal fin
  const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.56, 4), skinMat);
  dorsal.position.set(0, 0.44, -0.04);
  dorsal.rotation.x = -0.52;
  dorsal.scale.set(0.26, 1.0, 1.1);
  root.add(dorsal);

  // Flippers & eyes
  [-1, 1].forEach((side) => {
    const flipper = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.62, 4), skinMat);
    flipper.position.set(side * 0.36, -0.12, 0.32);
    flipper.rotation.set(-0.35, 0, side * -1.25);
    flipper.scale.set(0.24, 1, 1);
    root.add(flipper);

    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), eyeMat);
    eye.position.set(side * 0.24, 0.03, 0.92);
    root.add(eye);
  });

  // Horizontal dolphin flukes (undulate UP & DOWN unlike fish!)
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0, -0.92);
  const tailStem = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.72, 10), skinMat);
  tailStem.rotation.x = -Math.PI / 2;
  tailStem.position.z = -0.30;
  tailPivot.add(tailStem);

  [-1, 1].forEach((side) => {
    const fluke = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.56, 4), skinMat);
    fluke.position.set(side * 0.26, 0, -0.68);
    fluke.rotation.set(-Math.PI / 2, 0, side * -1.15);
    fluke.scale.set(0.25, 1, 1);
    tailPivot.add(fluke);
  });
  root.add(tailPivot);

  // Expanding splash ring on water surface during breach
  const splashRing = new THREE.Mesh(
    new THREE.RingGeometry(0.55, 0.95, 24),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, side: THREE.DoubleSide })
  );
  splashRing.rotation.x = -Math.PI / 2;
  splashRing.visible = false;

  return { root, tailPivot, splashRing };
}

function createAmbientWhaleMesh(): {
  root: THREE.Group;
  tailPivot: THREE.Object3D;
  leftFlipper: THREE.Object3D;
  rightFlipper: THREE.Object3D;
  spoutParticles: THREE.Mesh[];
} {
  const root = new THREE.Group();
  root.userData = { isAmbientWildlife: true, catchable: false, speciesType: 'whale' };

  const whaleTopMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.45, metalness: 0.08 });
  const whaleBellyMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.55 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x020617 });

  // Massive whale body (scaled majestically ~9.5 units long)
  const mainBody = new THREE.Mesh(new THREE.CapsuleGeometry(1.45, 4.8, 12, 18), whaleTopMat);
  mainBody.rotation.x = Math.PI / 2;
  mainBody.scale.set(1.08, 1.0, 0.88);
  root.add(mainBody);

  // Broad rounded head dome
  const head = new THREE.Mesh(new THREE.SphereGeometry(1.42, 14, 12), whaleTopMat);
  head.scale.set(1.06, 0.86, 1.35);
  head.position.set(0, -0.06, 2.55);
  root.add(head);

  // Pale pleated underbelly
  const belly = new THREE.Mesh(new THREE.CapsuleGeometry(1.24, 4.4, 10, 14), whaleBellyMat);
  belly.rotation.x = Math.PI / 2;
  belly.position.set(0, -0.44, 0.65);
  belly.scale.set(1.02, 1.0, 0.72);
  root.add(belly);

  // Small humped dorsal ridge
  const hump = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.72, 6), whaleTopMat);
  hump.position.set(0, 1.28, -1.15);
  hump.rotation.x = -0.55;
  hump.scale.set(0.35, 1, 1.4);
  root.add(hump);

  // Wide sweeping humpback pectoral flippers
  const leftFlipper = new THREE.Group();
  leftFlipper.position.set(-1.35, -0.35, 1.2);
  const lfMesh = new THREE.Mesh(new THREE.ConeGeometry(0.48, 2.85, 6), whaleTopMat);
  lfMesh.rotation.set(-0.22, 0.25, 1.32);
  lfMesh.scale.set(0.24, 1, 1);
  lfMesh.position.set(-1.25, -0.15, -0.35);
  leftFlipper.add(lfMesh);
  root.add(leftFlipper);

  const rightFlipper = new THREE.Group();
  rightFlipper.position.set(1.35, -0.35, 1.2);
  const rfMesh = new THREE.Mesh(new THREE.ConeGeometry(0.48, 2.85, 6), whaleTopMat);
  rfMesh.rotation.set(-0.22, -0.25, -1.32);
  rfMesh.scale.set(0.24, 1, 1);
  rfMesh.position.set(1.25, -0.15, -0.35);
  rightFlipper.add(rfMesh);
  root.add(rightFlipper);

  [-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), eyeMat);
    eye.position.set(side * 1.38, -0.12, 2.75);
    root.add(eye);
  });

  // Broad horizontal whale tail flukes
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0, -2.85);
  const tailStock = new THREE.Mesh(new THREE.ConeGeometry(0.95, 2.75, 12), whaleTopMat);
  tailStock.rotation.x = -Math.PI / 2;
  tailStock.position.z = -1.15;
  tailPivot.add(tailStock);

  [-1, 1].forEach((side) => {
    const fluke = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.35, 5), whaleTopMat);
    fluke.position.set(side * 1.12, 0.05, -2.55);
    fluke.rotation.set(-Math.PI / 2, 0, side * -1.18);
    fluke.scale.set(0.24, 1, 1.1);
    tailPivot.add(fluke);
  });
  root.add(tailPivot);

  // Blowhole mist spout droplets (rise & disperse in V-shaped plume)
  const spoutMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.72 });
  const spoutGeo = new THREE.SphereGeometry(0.24, 8, 8);
  const spoutParticles: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i++) {
    const p = new THREE.Mesh(spoutGeo, spoutMat);
    p.position.set(0, 1.25, 2.1);
    p.visible = false;
    root.add(p);
    spoutParticles.push(p);
  }

  return { root, tailPivot, leftFlipper, rightFlipper, spoutParticles };
}

function createAmbientSchoolFishMesh(colorHex: number, finHex: number): { root: THREE.Group; tailPivot: THREE.Object3D } {
  const root = new THREE.Group();
  root.userData = { isAmbientWildlife: true, catchable: false };

  const bodyMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.16,
    roughness: 0.25
  });
  const finMat = new THREE.MeshStandardMaterial({ color: finHex, roughness: 0.3 });

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.42, 6, 10), bodyMat);
  body.rotation.x = Math.PI / 2;
  body.scale.set(0.65, 1.0, 1.15);
  root.add(body);

  const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.22, 4), finMat);
  dorsal.position.set(0, 0.16, -0.02);
  dorsal.rotation.x = -0.3;
  dorsal.scale.set(0.25, 1, 1);
  root.add(dorsal);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0, -0.32);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.26, 4), finMat);
  tail.rotation.x = -Math.PI / 2;
  tail.scale.set(0.28, 1, 1);
  tail.position.z = -0.10;
  tailPivot.add(tail);
  root.add(tailPivot);

  return { root, tailPivot };
}

export function createOceanWildlifeSystem(): OceanWildlifeSystem {
  const group = new THREE.Group();
  group.name = 'EraVerseOceanWildlife';

  const schoolFish: SchoolFishActor[] = [];
  const sharks: SharkActor[] = [];
  const dolphins: DolphinActor[] = [];
  const whales: WhaleActor[] = [];

  // 1. Vibrant Schooling & Leaping Fish around South Beach, East Lagoon, and the 3 Fishing Islands
  const schoolConfigs = [
    { cx: 14, cz: 146, rx: 14, rz: 6.5, count: 6, color: 0xf97316, fin: 0xfef08a },    // South Beach pier tropical school
    { cx: -46, cz: 150, rx: 12, rz: 6.5, count: 5, color: 0x38bdf8, fin: 0xe0f2fe },   // West South Lagoon silver school
    { cx: 64, cz: 152, rx: 13, rz: 7.0, count: 5, color: 0xfacc15, fin: 0xf59e0b },    // East South Beach golden school
    { cx: 156, cz: 26, rx: 8.5, rz: 22, count: 6, color: 0x22d3ee, fin: 0xfef08a },    // East Fishing Lagoon turquoise school
    { cx: -76, cz: 192, rx: 16, rz: 9.0, count: 5, color: 0xf43f5e, fin: 0xfde047 },   // Coral Cove reef school
    { cx: 48, cz: 205, rx: 18, rz: 10, count: 5, color: 0x10b981, fin: 0xa7f3d0 }      // Emerald Atoll school
  ];

  schoolConfigs.forEach((sc, sIdx) => {
    for (let i = 0; i < sc.count; i++) {
      const built = createAmbientSchoolFishMesh(sc.color, sc.fin);
      const scale = 0.72 + ((i + sIdx) % 4) * 0.14;
      built.root.scale.setScalar(scale);
      group.add(built.root);
      schoolFish.push({
        root: built.root,
        tailPivot: built.tailPivot,
        centerX: sc.cx + ((i % 3) - 1) * 1.9,
        centerZ: sc.cz + ((i % 2) * 2 - 1) * 1.4,
        radiusX: sc.rx * (0.78 + (i % 3) * 0.12),
        radiusZ: sc.rz * (0.78 + (i % 2) * 0.16),
        speed: 0.42 + (i % 4) * 0.07,
        phase: (i / sc.count) * Math.PI * 2 + sIdx * 1.1,
        baseDepth: -0.26 - (i % 3) * 0.08,
        leapInterval: 5.5 + ((i * 3 + sIdx) % 5) * 1.4,
        leapOffset: (i * 1.9 + sIdx * 2.3) % 7
      });
    }
  });

  // 2. 4 Patrolling 3D Sharks (strictly ambient & uncatchable!)
  const sharkPaths = [
    { cx: 28, cz: 176, rx: 32, rz: 14, speed: 0.24, phase: 0.4, cw: 1, scale: 1.05 },
    { cx: -52, cz: 184, rx: 28, rz: 15, speed: 0.22, phase: 2.3, cw: -1, scale: 1.15 },
    { cx: 182, cz: 14, rx: 18, rz: 42, speed: 0.21, phase: 1.1, cw: 1, scale: 1.08 },
    { cx: 88, cz: 224, rx: 34, rz: 18, speed: 0.20, phase: 4.0, cw: -1, scale: 1.22 }
  ];
  sharkPaths.forEach((sp) => {
    const built = createAmbientSharkMesh();
    built.root.scale.setScalar(sp.scale);
    group.add(built.root);
    sharks.push({
      root: built.root,
      bodyGroup: built.bodyGroup,
      tailPivot: built.tailPivot,
      wakeRing: built.wakeRing,
      centerX: sp.cx,
      centerZ: sp.cz,
      radiusX: sp.rx,
      radiusZ: sp.rz,
      speed: sp.speed,
      phase: sp.phase,
      clockwise: sp.cw
    });
  });

  // 3. 3 Playful Breaching 3D Dolphin Pods (6 Dolphins total — strictly ambient & uncatchable!)
  const dolphinPods = [
    { cx: -6, cz: 164, rx: 24, rz: 11, speed: 0.36, basePhase: 0.0 },
    { cx: 168, cz: 58, rx: 14, rz: 30, speed: 0.34, basePhase: 2.1 },
    { cx: -32, cz: 214, rx: 28, rz: 14, speed: 0.35, basePhase: 4.2 }
  ];
  dolphinPods.forEach((pod, podIdx) => {
    for (let m = 0; m < 2; m++) {
      const built = createAmbientDolphinMesh();
      built.root.scale.setScalar(m === 0 ? 1.08 : 0.94);
      group.add(built.root);
      group.add(built.splashRing);
      dolphins.push({
        root: built.root,
        tailPivot: built.tailPivot,
        splashRing: built.splashRing,
        centerX: pod.cx,
        centerZ: pod.cz,
        radiusX: pod.rx,
        radiusZ: pod.rz,
        speed: pod.speed,
        phase: pod.basePhase + m * 0.22,
        breachPeriod: 4.6 + podIdx * 0.55,
        breachPhase: m * 0.45 + podIdx * 1.4,
        lateralOffset: m === 0 ? -1.4 : 1.4
      });
    }
  });

  // 4. 2 Majestic Offshore 3D Whales with Blowhole Spouts (strictly ambient & uncatchable!)
  const whalePaths = [
    { cx: 18, cz: 238, rx: 68, rz: 22, speed: 0.085, phase: 0.5, scale: 1.25 },
    { cx: 214, cz: 30, rx: 20, rz: 66, speed: 0.078, phase: 3.6, scale: 1.18 }
  ];
  whalePaths.forEach((wp) => {
    const built = createAmbientWhaleMesh();
    built.root.scale.setScalar(wp.scale);
    group.add(built.root);
    whales.push({
      root: built.root,
      tailPivot: built.tailPivot,
      leftFlipper: built.leftFlipper,
      rightFlipper: built.rightFlipper,
      spoutParticles: built.spoutParticles,
      centerX: wp.cx,
      centerZ: wp.cz,
      radiusX: wp.rx,
      radiusZ: wp.rz,
      speed: wp.speed,
      phase: wp.phase
    });
  });

  const update = (elapsed: number, _dt: number, active: boolean) => {
    group.visible = active;
    if (!active) return;

    // 1. Update Schooling & Leaping Fish
    for (let i = 0; i < schoolFish.length; i++) {
      const f = schoolFish[i];
      const ang = elapsed * f.speed + f.phase;
      const x = f.centerX + Math.cos(ang) * f.radiusX;
      const z = f.centerZ + Math.sin(ang) * f.radiusZ;
      const dx = -Math.sin(ang) * f.radiusX * f.speed;
      const dz = Math.cos(ang) * f.radiusZ * f.speed;
      const heading = Math.atan2(dx, dz);

      // Periodic joyful surface leap
      const cycleT = (elapsed + f.leapOffset) % f.leapInterval;
      let y = f.baseDepth + Math.sin(elapsed * 2.4 + f.phase) * 0.07;
      let pitch = 0;
      if (cycleT < 0.85) {
        const u = cycleT / 0.85;
        y = f.baseDepth + Math.sin(u * Math.PI) * 1.35;
        pitch = -Math.cos(u * Math.PI) * 0.72;
      }

      f.root.position.set(x, y, z);
      f.root.rotation.set(pitch, heading + Math.sin(elapsed * 9 + f.phase) * 0.06, 0);
      f.tailPivot.rotation.y = Math.sin(elapsed * 15 + f.phase) * 0.48;
    }

    // 2. Update Patrolling 3D Sharks (dorsal fin slices above ocean surface!)
    for (let i = 0; i < sharks.length; i++) {
      const s = sharks[i];
      const ang = elapsed * s.speed * s.clockwise + s.phase;
      const x = s.centerX + Math.cos(ang) * s.radiusX;
      const z = s.centerZ + Math.sin(ang) * s.radiusZ;
      const dx = -Math.sin(ang) * s.radiusX * s.speed * s.clockwise;
      const dz = Math.cos(ang) * s.radiusZ * s.speed * s.clockwise;
      const heading = Math.atan2(dx, dz);

      const swimUndulate = Math.sin(elapsed * 4.4 + s.phase);
      // Cruise right beneath water surface (y = -0.34) so tall dorsal fin cleanly pierces the surface
      s.root.position.set(x, -0.34 + Math.sin(elapsed * 1.4 + s.phase) * 0.06, z);
      s.root.rotation.set(0, heading, 0);
      s.bodyGroup.rotation.y = swimUndulate * 0.085;
      s.tailPivot.rotation.y = -Math.sin(elapsed * 4.4 + s.phase - 0.6) * 0.42;

      const wakePulse = 0.85 + ((elapsed * 0.9 + i * 0.3) % 1.0) * 1.15;
      s.wakeRing.scale.set(wakePulse, wakePulse, 1);
      (s.wakeRing.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.48 * (1 - ((elapsed * 0.9 + i * 0.3) % 1.0)));
    }

    // 3. Update Breaching 3D Dolphins
    for (let i = 0; i < dolphins.length; i++) {
      const d = dolphins[i];
      const ang = elapsed * d.speed + d.phase;
      const rx = d.radiusX + d.lateralOffset;
      const rz = d.radiusZ + d.lateralOffset * 0.6;
      const x = d.centerX + Math.cos(ang) * rx;
      const z = d.centerZ + Math.sin(ang) * rz;
      const dx = -Math.sin(ang) * rx * d.speed;
      const dz = Math.cos(ang) * rz * d.speed;
      const heading = Math.atan2(dx, dz);

      // Graceful parabolic breach arc out of the ocean!
      const cycleT = (elapsed + d.breachPhase) % d.breachPeriod;
      const breachDur = 1.45;
      let y = -0.38 + Math.sin(elapsed * 3.0 + d.phase) * 0.12;
      let pitch = Math.cos(elapsed * 3.0 + d.phase) * 0.12;

      if (cycleT < breachDur) {
        const u = cycleT / breachDur;
        y = -0.45 + Math.sin(u * Math.PI) * 2.55;
        pitch = -Math.cos(u * Math.PI) * 0.78;
        // Show splash rings on launch (u < 0.25) and splashdown (u > 0.78)
        if (u < 0.28 || u > 0.76) {
          const splashU = u < 0.28 ? u / 0.28 : (u - 0.76) / 0.24;
          d.splashRing.visible = true;
          d.splashRing.position.set(x, 0.03, z);
          const sc = 0.7 + splashU * 2.2;
          d.splashRing.scale.set(sc, sc, 1);
          (d.splashRing.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.75 * (1 - splashU));
        } else {
          d.splashRing.visible = false;
        }
      } else {
        d.splashRing.visible = false;
      }

      d.root.position.set(x, y, z);
      d.root.rotation.set(pitch, heading, Math.sin(elapsed * 2.2 + d.phase) * 0.08);
      d.tailPivot.rotation.x = Math.sin(elapsed * 8.5 + d.phase) * 0.34;
    }

    // 4. Update Majestic 3D Whales + Periodic Blowhole Mist Spout
    for (let i = 0; i < whales.length; i++) {
      const w = whales[i];
      const ang = elapsed * w.speed + w.phase;
      const x = w.centerX + Math.cos(ang) * w.radiusX;
      const z = w.centerZ + Math.sin(ang) * w.radiusZ;
      const dx = -Math.sin(ang) * w.radiusX * w.speed;
      const dz = Math.cos(ang) * w.radiusZ * w.speed;
      const heading = Math.atan2(dx, dz);

      // Slow majestic rise to breathe and gentle dive
      const divePhase = elapsed * 0.45 + w.phase;
      const surfaceWave = Math.sin(divePhase);
      const y = -0.82 + surfaceWave * 0.78;
      const pitch = -Math.cos(divePhase) * 0.14;

      w.root.position.set(x, y, z);
      w.root.rotation.set(pitch, heading, Math.sin(elapsed * 0.7 + w.phase) * 0.04);
      w.tailPivot.rotation.x = Math.sin(elapsed * 2.1 + w.phase) * 0.28;
      w.leftFlipper.rotation.z = Math.sin(elapsed * 1.4 + w.phase) * 0.14;
      w.rightFlipper.rotation.z = -Math.sin(elapsed * 1.4 + w.phase) * 0.14;

      // Animated water-mist spout whenever whale surfaces near peak (surfaceWave > 0.38)
      const spoutCycle = (elapsed * 0.55 + i * 1.7) % 3.2;
      const isSpouting = surfaceWave > 0.32 && spoutCycle < 1.35;
      for (let pIdx = 0; pIdx < w.spoutParticles.length; pIdx++) {
        const p = w.spoutParticles[pIdx];
        if (!isSpouting) {
          p.visible = false;
        } else {
          const u = ((spoutCycle / 1.35) + pIdx * 0.11) % 1.0;
          const side = pIdx % 2 === 0 ? -1 : 1;
          const spread = u * u * 1.25;
          p.visible = true;
          p.position.set(side * spread * 0.72, 1.3 + u * 4.4 - u * u * 0.9, 2.15 + Math.sin(pIdx) * spread * 0.35);
          const sc = 0.55 + u * 1.45;
          p.scale.setScalar(sc);
        }
      }
    }
  };

  return { group, update };
}
