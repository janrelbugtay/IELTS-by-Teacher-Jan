import * as THREE from 'three';
import {
  DormFurnitureType,
  DormThemeId,
  PetSpeciesId,
  PlacedDormItem
} from './eraverseQuestsAndLife';

export type SkyPresetMode = 'morning' | 'noon' | 'golden' | 'twilight' | 'auto';

export interface SkyPerfOptions {
  fogDensity?: number;
  showPetals?: boolean;
  showSeabirds?: boolean;
  skyUpdateMod?: number;
}

export interface DynamicSkyController {
  setPreset: (mode: SkyPresetMode) => void;
  getPreset: () => SkyPresetMode;
  setPerformanceOptions: (opts: SkyPerfOptions) => void;
  update: (dt: number, elapsed: number, playerX: number, playerZ: number, isIndoor: boolean) => void;
  dispose: () => void;
}

interface SkyPalette {
  zenith: string;
  mid: string;
  horizon: string;
  groundTint: string;
  fogHex: number;
  fogDensity: number;
  sunColor: number;
  sunIntensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  rimColor: number;
  rimIntensity: number;
  sunAzimuth: number;
  sunElevation: number;
  exposure: number;
  starsOpacity: number;
}

const SKY_PALETTES: Record<Exclude<SkyPresetMode, 'auto'>, SkyPalette> = {
  morning: {
    zenith: '#0284c7',
    mid: '#38bdf8',
    horizon: '#fef3c7',
    groundTint: '#bae6fd',
    fogHex: 0xcbeafe,
    fogDensity: 0.0021,
    sunColor: 0xfff5d6,
    sunIntensity: 1.38,
    hemiSky: 0xe0f2fe,
    hemiGround: 0x4ade80,
    hemiIntensity: 0.88,
    rimColor: 0x93c5fd,
    rimIntensity: 0.45,
    sunAzimuth: 0.72,
    sunElevation: 0.56,
    exposure: 1.02,
    starsOpacity: 0
  },
  noon: {
    zenith: '#0369a1',
    mid: '#38bdf8',
    horizon: '#e0f2fe',
    groundTint: '#bae6fd',
    fogHex: 0xa5dff9,
    fogDensity: 0.0019,
    sunColor: 0xfffbeb,
    sunIntensity: 1.52,
    hemiSky: 0xf0f9ff,
    hemiGround: 0x22c55e,
    hemiIntensity: 0.94,
    rimColor: 0x7dd3fc,
    rimIntensity: 0.52,
    sunAzimuth: 0.42,
    sunElevation: 0.95,
    exposure: 1.0,
    starsOpacity: 0
  },
  golden: {
    zenith: '#1d4ed8',
    mid: '#fb923c',
    horizon: '#fde68a',
    groundTint: '#fdba74',
    fogHex: 0xfed7aa,
    fogDensity: 0.0025,
    sunColor: 0xffcf87,
    sunIntensity: 1.34,
    hemiSky: 0xffedd5,
    hemiGround: 0x854d0e,
    hemiIntensity: 0.76,
    rimColor: 0xfda4af,
    rimIntensity: 0.55,
    sunAzimuth: -0.95,
    sunElevation: 0.3,
    exposure: 0.98,
    starsOpacity: 0.15
  },
  twilight: {
    zenith: '#020617',
    mid: '#0f172a',
    horizon: '#1e3a8a',
    groundTint: '#0f172a',
    fogHex: 0x172554,
    fogDensity: 0.0031,
    sunColor: 0x93c5fd,
    sunIntensity: 0.72,
    hemiSky: 0x3b82f6,
    hemiGround: 0x1e293b,
    hemiIntensity: 0.52,
    rimColor: 0x60a5fa,
    rimIntensity: 0.48,
    sunAzimuth: -0.45,
    sunElevation: 0.65,
    exposure: 0.92,
    starsOpacity: 0.92
  }
};

function paintSkyCanvas(canvas: HTMLCanvasElement, palette: SkyPalette) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
  g.addColorStop(0.0, palette.zenith);
  g.addColorStop(0.38, palette.mid);
  g.addColorStop(0.66, palette.horizon);
  g.addColorStop(1.0, palette.groundTint);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

/**
 * Dynamic stylized sky dome, drifting soft clouds, starfield,
 * soaring coastal seabirds, plaza blossom petals, and player-centered soft shadow frustum.
 */
export function createDynamicSkyAndAtmosphere(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  sunLight: THREE.DirectionalLight,
  hemiLight: THREE.HemisphereLight,
  rimLight: THREE.DirectionalLight,
  isSoftwareGl: boolean,
  options?: {
    enableShadows?: boolean;
    shadowMapSize?: number;
    fogDensityOverride?: number;
    isMobile?: boolean;
  }
): DynamicSkyController {
  const isLightDevice = isSoftwareGl || Boolean(options?.isMobile);
  const wantShadows = options?.enableShadows !== undefined ? options.enableShadows : !isSoftwareGl;
  const shadowSize = options?.shadowMapSize ?? (isLightDevice ? 512 : 1024);

  // Respect GPU-tiered mobile shadow policy (never force shadows on budget/throttled phones)
  renderer.shadowMap.enabled = !isSoftwareGl && wantShadows;
  sunLight.castShadow = !isSoftwareGl && wantShadows;
  if (!isSoftwareGl) {
    renderer.shadowMap.type = THREE.PCFShadowMap;
    sunLight.shadow.mapSize.set(shadowSize, shadowSize);
    sunLight.shadow.bias = -0.0004;
    sunLight.shadow.normalBias = 0.03;
    const tightBound = isLightDevice ? 82 : 105;
    sunLight.shadow.camera.left = -tightBound;
    sunLight.shadow.camera.right = tightBound;
    sunLight.shadow.camera.top = tightBound;
    sunLight.shadow.camera.bottom = -tightBound;
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = isLightDevice ? 210 : 260;
    sunLight.shadow.camera.updateProjectionMatrix();
    if (renderer.shadowMap.enabled) {
      renderer.shadowMap.needsUpdate = true;
    }
  }
  scene.add(sunLight.target);

  // Procedural dynamic sky dome (replaces static sky cleanly)
  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 16;
  skyCanvas.height = 256;
  paintSkyCanvas(skyCanvas, SKY_PALETTES.noon);
  const skyTex = new THREE.CanvasTexture(skyCanvas);
  skyTex.colorSpace = THREE.SRGBColorSpace;

  const skyMat = new THREE.MeshBasicMaterial({
    map: skyTex,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(475, 24, 16), skyMat);
  scene.add(skyDome);

  // Sun Orb + Soft Outer Halo
  const sunGroup = new THREE.Group();
  const sunCoreMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb, fog: false });
  const sunCore = new THREE.Mesh(new THREE.SphereGeometry(14, 16, 16), sunCoreMat);
  const sunHaloMat = new THREE.MeshBasicMaterial({
    color: 0xfef3c7,
    transparent: true,
    opacity: 0.28,
    fog: false,
    depthWrite: false
  });
  const sunHalo = new THREE.Mesh(new THREE.SphereGeometry(24, 16, 16), sunHaloMat);
  sunGroup.add(sunCore, sunHalo);
  scene.add(sunGroup);

  // Twilight Starfield (Points)
  const starCount = isLightDevice ? 80 : 220;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.42;
    const r = 430;
    starPos[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
    starPos[i * 3 + 1] = Math.cos(phi) * r + 25;
    starPos[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xf8fafc,
    size: 2.2,
    transparent: true,
    opacity: 0,
    fog: false,
    depthWrite: false
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // Stylized Fluffy Cloud Clusters (drifting gently across sky)
  const cloudsGroup = new THREE.Group();
  const cloudMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.86,
    fog: false
  });
  const puffGeo = new THREE.SphereGeometry(1, isLightDevice ? 6 : 8, isLightDevice ? 5 : 6);
  const cloudEntries: Array<{ group: THREE.Group; speed: number; baseY: number }> = [];
  const cloudCount = isLightDevice ? 5 : 8;
  for (let i = 0; i < cloudCount; i++) {
    const cg = new THREE.Group();
    const puffs = isLightDevice ? 2 : 3;
    for (let p = 0; p < puffs; p++) {
      const m = new THREE.Mesh(puffGeo, cloudMat);
      const sx = 8 + ((i * 7 + p * 5) % 8);
      const sy = 3.2 + ((i + p) % 3);
      const sz = 6 + ((i * 3 + p * 4) % 5);
      m.scale.set(sx, sy, sz);
      m.position.set((p - 1) * 8.5, p % 2 === 0 ? 0.6 : -0.4, (p % 2 - 0.5) * 3.5);
      cg.add(m);
    }
    const angle = (i / cloudCount) * Math.PI * 2;
    const dist = 120 + (i % 4) * 55;
    const baseY = 138 + (i % 5) * 16;
    cg.position.set(Math.cos(angle) * dist, baseY, Math.sin(angle) * dist);
    cloudsGroup.add(cg);
    cloudEntries.push({ group: cg, speed: 1.6 + (i % 4) * 0.65, baseY });
  }
  scene.add(cloudsGroup);

  // Drifting Campus Blossom Petals around Central Plaza (InstancedMesh, zero GC)
  const petalCount = isLightDevice ? 10 : 18;
  const petalGeo = new THREE.PlaneGeometry(0.24, 0.16);
  const petalMat = new THREE.MeshBasicMaterial({
    color: 0xfce7f3,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.82
  });
  const petals = new THREE.InstancedMesh(petalGeo, petalMat, petalCount);
  petals.frustumCulled = false;
  const petalSeeds = Array.from({ length: petalCount }, (_, i) => ({
    x: (Math.sin(i * 12.7) * 0.5) * 52,
    y: 1.5 + (i % 10) * 0.9,
    z: (Math.cos(i * 9.3) * 0.5) * 52,
    phase: i * 1.13,
    speed: 0.45 + (i % 5) * 0.14
  }));
  scene.add(petals);

  // Soaring Coastal Seabirds circling above East Beach Fishing Lagoon
  const birdGroup = new THREE.Group();
  const birdMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const wingGeo = new THREE.BoxGeometry(0.95, 0.06, 0.24);
  const birds: Array<{
    root: THREE.Group;
    leftWing: THREE.Mesh;
    rightWing: THREE.Mesh;
    radius: number;
    angleOffset: number;
    height: number;
    speed: number;
  }> = [];
  const birdCount = isLightDevice ? 2 : 4;
  for (let i = 0; i < birdCount; i++) {
    const bRoot = new THREE.Group();
    const lw = new THREE.Mesh(wingGeo, birdMat);
    lw.position.set(-0.46, 0, 0);
    const rw = new THREE.Mesh(wingGeo, birdMat);
    rw.position.set(0.46, 0, 0);
    bRoot.add(lw, rw);
    birdGroup.add(bRoot);
    birds.push({
      root: bRoot,
      leftWing: lw,
      rightWing: rw,
      radius: 22 + i * 6.5,
      angleOffset: (i / birdCount) * Math.PI * 2,
      height: 19 + (i % 3) * 4.5,
      speed: 0.26 + (i % 3) * 0.06
    });
  }
  scene.add(birdGroup);

  const dummyObj = new THREE.Object3D();
  const sunDir = new THREE.Vector3(65, 110, 65);
  let activePreset: SkyPresetMode = 'noon';
  let autoCyclePhase = 0.25; // Start at bright campus noon

  let currentPalette: SkyPalette = SKY_PALETTES.noon;
  let fogDensityOverride: number | null = options?.fogDensityOverride ?? null;
  let allowPetals = !isLightDevice;
  let allowSeabirds = !isSoftwareGl;
  let skyUpdateMod = isLightDevice ? 3 : 1;

  const applyPalette = (p: SkyPalette) => {
    currentPalette = p;
    paintSkyCanvas(skyCanvas, p);
    skyTex.needsUpdate = true;

    scene.background = new THREE.Color(p.fogHex);
    const activeFogDensity = fogDensityOverride !== null ? Math.max(p.fogDensity, fogDensityOverride) : p.fogDensity;
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.setHex(p.fogHex);
      scene.fog.density = activeFogDensity;
    } else {
      scene.fog = new THREE.FogExp2(p.fogHex, activeFogDensity);
    }

    sunLight.color.setHex(p.sunColor);
    sunLight.intensity = p.sunIntensity;
    hemiLight.color.setHex(p.hemiSky);
    hemiLight.groundColor.setHex(p.hemiGround);
    hemiLight.intensity = p.hemiIntensity;
    rimLight.color.setHex(p.rimColor);
    rimLight.intensity = p.rimIntensity;
    renderer.toneMappingExposure = p.exposure;

    const r = 130;
    const cosEl = Math.cos(p.sunElevation);
    sunDir.set(
      Math.cos(p.sunAzimuth) * cosEl * r,
      Math.max(24, Math.sin(p.sunElevation) * r),
      Math.sin(p.sunAzimuth) * cosEl * r
    );
    sunLight.target.position.set(0, 0, 0);
    sunLight.position.copy(sunDir);
    sunGroup.position.copy(sunDir).normalize().multiplyScalar(395);
    sunCoreMat.color.setHex(p.sunColor);
    sunHaloMat.color.setHex(p.sunColor);
    starMat.opacity = p.starsOpacity;
    cloudMat.color.setHex(p.starsOpacity > 0.5 ? 0x334155 : p.sunElevation < 0.4 ? 0xfed7aa : 0xffffff);
  };

  applyPalette(SKY_PALETTES.noon);

  const setPreset = (mode: SkyPresetMode) => {
    activePreset = mode;
    if (mode !== 'auto') {
      applyPalette(SKY_PALETTES[mode]);
    }
  };

  const setPerformanceOptions = (opts: SkyPerfOptions) => {
    if (opts.fogDensity !== undefined) {
      fogDensityOverride = opts.fogDensity;
      const activeFogDensity = Math.max(currentPalette.fogDensity, opts.fogDensity);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.density = activeFogDensity;
      } else {
        scene.fog = new THREE.FogExp2(currentPalette.fogHex, activeFogDensity);
      }
    }
    if (opts.showPetals !== undefined) {
      allowPetals = opts.showPetals;
      if (!allowPetals) petals.visible = false;
    }
    if (opts.showSeabirds !== undefined) {
      allowSeabirds = opts.showSeabirds;
      if (!allowSeabirds) birdGroup.visible = false;
    }
    if (opts.skyUpdateMod !== undefined) {
      skyUpdateMod = Math.max(1, opts.skyUpdateMod);
    }
  };

  let skyFrameTick = 0;

  const update = (dt: number, elapsed: number, playerX: number, playerZ: number, isIndoor: boolean) => {
    skyFrameTick++;
    if (activePreset === 'auto') {
      // Gentle 4-minute full campus day cycle biased towards sunlit daytime
      autoCyclePhase = (autoCyclePhase + dt / 240) % 1;
      const bucket =
        autoCyclePhase < 0.25
          ? 'morning'
          : autoCyclePhase < 0.65
          ? 'noon'
          : autoCyclePhase < 0.85
          ? 'golden'
          : 'twilight';
      if (Math.floor(elapsed * 0.5) !== Math.floor((elapsed - dt) * 0.5)) {
        applyPalette(SKY_PALETTES[bucket]);
      }
    }

    const targetSunInt = isIndoor ? 0.72 : currentPalette.sunIntensity;
    if (sunLight.intensity !== targetSunInt) {
      sunLight.intensity = targetSunInt;
      hemiLight.intensity = isIndoor ? 0.62 : currentPalette.hemiIntensity;
      rimLight.intensity = isIndoor ? 0.32 : currentPalette.rimIntensity;
      renderer.toneMappingExposure = isIndoor ? 0.96 : currentPalette.exposure;
    }

    // Drift stylized clouds (throttled cleanly on mobile tiers)
    if (!isIndoor && (skyUpdateMod <= 1 || skyFrameTick % skyUpdateMod === 0)) {
      const cloudStep = dt * skyUpdateMod;
      for (let i = 0; i < cloudEntries.length; i++) {
        const c = cloudEntries[i];
        c.group.position.x += c.speed * cloudStep;
        if (c.group.position.x > 290) c.group.position.x = -290;
      }
    }

    // Blossom petals in Central Plaza (disabled on lower mobile tiers & frozen when away from plaza)
    const nearPlaza = allowPetals && !isIndoor && playerX * playerX + playerZ * playerZ < 50 * 50;
    petals.visible = nearPlaza;
    if (nearPlaza && skyFrameTick % Math.max(2, skyUpdateMod) === 0) {
      for (let i = 0; i < petalCount; i++) {
        const s = petalSeeds[i];
        const y = ((s.y - elapsed * s.speed) % 11 + 11) % 11 + 0.6;
        const x = s.x + Math.sin(elapsed * 0.9 + s.phase) * 2.2;
        const z = s.z + Math.cos(elapsed * 0.75 + s.phase) * 2.2;
        dummyObj.position.set(x, y, z);
        dummyObj.rotation.set(elapsed * 1.3 + s.phase, elapsed * 0.9 + s.phase, elapsed * 0.7);
        dummyObj.updateMatrix();
        petals.setMatrixAt(i, dummyObj.matrix);
      }
      petals.instanceMatrix.needsUpdate = true;
    }

    // Soaring coastal gulls over East Beach Lagoon (X ~ 115, Z ~ 18)
    const nearEastBeach = allowSeabirds && !isIndoor && playerX > 42;
    birdGroup.visible = nearEastBeach;
    if (nearEastBeach && (skyUpdateMod <= 1 || skyFrameTick % skyUpdateMod === 0)) {
      for (let i = 0; i < birds.length; i++) {
        const b = birds[i];
        const a = b.angleOffset + elapsed * b.speed;
        b.root.position.set(
          115 + Math.cos(a) * b.radius,
          b.height + Math.sin(elapsed * 1.4 + i) * 1.2,
          18 + Math.sin(a) * b.radius
        );
        b.root.rotation.y = -a;
        const flap = Math.sin(elapsed * 5.2 + i * 1.7) * 0.42;
        b.leftWing.rotation.z = flap;
        b.rightWing.rotation.z = -flap;
      }
    }
  };

  const dispose = () => {
    skyTex.dispose();
    skyMat.dispose();
    skyDome.geometry.dispose();
    starGeo.dispose();
    starMat.dispose();
    petalGeo.dispose();
    petalMat.dispose();
    puffGeo.dispose();
    cloudMat.dispose();
    wingGeo.dispose();
    birdMat.dispose();
    scene.remove(skyDome, sunGroup, stars, cloudsGroup, petals, birdGroup);
  };

  return {
    setPreset,
    getPreset: () => activePreset,
    setPerformanceOptions,
    update,
    dispose
  };
}

// ============================================================================
// GOLDEN 3D DAILY QUEST BEACON (HOVERS OVER ACTIVE QUEST BUILDING)
// ============================================================================
export interface QuestBeaconController {
  setTarget: (x: number, z: number, visible: boolean) => void;
  update: (elapsed: number, isIndoor: boolean) => void;
  dispose: () => void;
}

export function createQuestBeacon3D(scene: THREE.Scene): QuestBeaconController {
  const group = new THREE.Group();
  group.visible = false;

  const beamGeo = new THREE.CylinderGeometry(1.1, 2.2, 34, 18, 1, true);
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xfbbf24,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const beam = new THREE.Mesh(beamGeo, beamMat);
  beam.position.y = 17;

  const ringGeo = new THREE.TorusGeometry(2.3, 0.16, 10, 32);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.45;

  const diamondGeo = new THREE.OctahedronGeometry(1.25, 0);
  const diamondMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.55,
    roughness: 0.25,
    metalness: 0.4
  });
  const diamond = new THREE.Mesh(diamondGeo, diamondMat);
  diamond.position.y = 15.5;

  group.add(beam, ring, diamond);
  scene.add(group);

  let hasTarget = false;

  return {
    setTarget: (x: number, z: number, visible: boolean) => {
      hasTarget = visible;
      group.position.set(x, 0, z);
      group.visible = visible;
    },
    update: (elapsed: number, isIndoor: boolean) => {
      group.visible = hasTarget && !isIndoor;
      if (!group.visible) return;
      diamond.rotation.y = elapsed * 2.1;
      diamond.position.y = 15.2 + Math.sin(elapsed * 2.8) * 1.15;
      const s = 1 + Math.sin(elapsed * 3.0) * 0.12;
      ring.scale.set(s, s, 1);
      beamMat.opacity = 0.16 + Math.sin(elapsed * 2.4) * 0.06;
    },
    dispose: () => {
      beamGeo.dispose();
      beamMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      diamondGeo.dispose();
      diamondMat.dispose();
      scene.remove(group);
    }
  };
}

// ============================================================================
// ADOPTABLE 3D COMPANION PETS (MULTI-PART PROCEDURAL MODELS + SPRING PHYSICS)
// ============================================================================
export interface CompanionPetRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  tail: THREE.Object3D;
  legs: THREE.Object3D[];
  wings: THREE.Object3D[];
  species: PetSpeciesId;
  flying: boolean;
  trotPhase: number;
}

function createPetNametagSprite(label: string): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.font = '700 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(2, 6, 23, 0.9)';
  ctx.shadowBlur = 8;
  ctx.fillStyle = '#fef9c3';
  ctx.fillText(label.slice(0, 18), 128, 32);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(1.6, 0.4, 1);
  return sp;
}

export function buildCompanionPet3D(
  species: PetSpeciesId,
  customName?: string
): CompanionPetRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const legs: THREE.Object3D[] = [];
  const wings: THREE.Object3D[] = [];
  let tail: THREE.Object3D = new THREE.Group();
  const flying = species === 'owl' || species === 'dragon';

  // Grounded soft contact shadow
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 16),
    new THREE.MeshBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.28, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  root.add(shadow);

  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 });
  const noseMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35 });

  if (species === 'corgi' || species === 'shiba' || species === 'cat') {
    const primaryHex =
      species === 'corgi' ? 0xf59e0b : species === 'shiba' ? 0xea580c : 0xf8fafc;
    const secondaryHex =
      species === 'corgi' ? 0xfffbeb : species === 'shiba' ? 0xfef3c7 : 0xf97316;
    const collarHex =
      species === 'corgi' ? 0x2563eb : species === 'shiba' ? 0xdc2626 : 0xec4899;

    const coatMat = new THREE.MeshStandardMaterial({ color: primaryHex, roughness: 0.78 });
    const creamMat = new THREE.MeshStandardMaterial({ color: secondaryHex, roughness: 0.8 });
    const collarMat = new THREE.MeshStandardMaterial({ color: collarHex, roughness: 0.45 });

    const bodyLen = species === 'corgi' ? 0.86 : 0.74;
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.34, bodyLen), coatMat);
    body.position.set(0, 0.42, 0);
    body.castShadow = true;
    bodyGroup.add(body);

    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.24), creamMat);
    chest.position.set(0, 0.37, bodyLen * 0.42);
    bodyGroup.add(chest);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.04, 8, 16), collarMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 0.56, bodyLen * 0.36);
    bodyGroup.add(collar);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.36), coatMat);
    head.position.set(0, 0.72, bodyLen * 0.44);
    head.castShadow = true;
    bodyGroup.add(head);

    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.16), creamMat);
    snout.position.set(0, 0.65, bodyLen * 0.44 + 0.22);
    bodyGroup.add(snout);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.038, 8, 8), noseMat);
    nose.position.set(0, 0.69, bodyLen * 0.44 + 0.3);
    bodyGroup.add(nose);

    [-0.09, 0.09].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), eyeMat);
      eye.position.set(ex, 0.76, bodyLen * 0.44 + 0.18);
      bodyGroup.add(eye);
    });

    // Pointed Ears
    const earGeo = new THREE.ConeGeometry(0.08, 0.19, 4);
    [-0.12, 0.12].forEach((ex) => {
      const ear = new THREE.Mesh(earGeo, species === 'cat' ? creamMat : coatMat);
      ear.position.set(ex, 0.96, bodyLen * 0.4);
      ear.rotation.z = ex < 0 ? 0.22 : -0.22;
      bodyGroup.add(ear);
    });

    // 4 Articulated Legs
    const legGeo = new THREE.BoxGeometry(0.11, 0.28, 0.11);
    const legOffsets: Array<[number, number]> = [
      [-0.14, bodyLen * 0.32],
      [0.14, bodyLen * 0.32],
      [-0.14, -bodyLen * 0.32],
      [0.14, -bodyLen * 0.32]
    ];
    legOffsets.forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeo, creamMat);
      leg.position.set(lx, 0.16, lz);
      leg.castShadow = true;
      bodyGroup.add(leg);
      legs.push(leg);
    });

    // Tail
    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.5, -bodyLen * 0.46);
    const tailMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, species === 'corgi' ? 0.16 : 0.36, 0.09),
      species === 'cat' ? creamMat : coatMat
    );
    tailMesh.position.set(0, species === 'corgi' ? 0.06 : 0.16, -0.06);
    tailMesh.rotation.x = -0.45;
    tailPivot.add(tailMesh);
    bodyGroup.add(tailPivot);
    tail = tailPivot;
  } else if (species === 'owl') {
    const featherMat = new THREE.MeshStandardMaterial({ color: 0x6366f1, roughness: 0.72 });
    const bellyMat = new THREE.MeshStandardMaterial({ color: 0xe0e7ff, roughness: 0.8 });
    const beakMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 });
    const capMat = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.4 });

    const torso = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), featherMat);
    torso.scale.set(1, 1.22, 0.95);
    torso.position.y = 1.45;
    torso.castShadow = true;
    bodyGroup.add(torso);

    const belly = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 10), bellyMat);
    belly.position.set(0, 1.4, 0.14);
    bodyGroup.add(belly);

    [-0.09, 0.09].forEach((ex) => {
      const ring = new THREE.Mesh(
        new THREE.SphereGeometry(0.065, 10, 10),
        new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.3 })
      );
      ring.position.set(ex, 1.62, 0.21);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), eyeMat);
      pupil.position.set(ex, 1.62, 0.26);
      bodyGroup.add(ring, pupil);
    });

    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.12, 4), beakMat);
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 1.54, 0.29);
    bodyGroup.add(beak);

    // Mini Graduation Cap!
    const capTop = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.42), capMat);
    capTop.position.set(0, 1.84, 0);
    capTop.rotation.y = Math.PI / 4;
    const tassel = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.18, 0.04), beakMat);
    tassel.position.set(0.18, 1.76, 0.12);
    bodyGroup.add(capTop, tassel);

    const wingGeo = new THREE.BoxGeometry(0.36, 0.06, 0.24);
    [-1, 1].forEach((side) => {
      const wPivot = new THREE.Group();
      wPivot.position.set(side * 0.25, 1.52, 0);
      const wMesh = new THREE.Mesh(wingGeo, featherMat);
      wMesh.position.set(side * 0.17, 0, 0);
      wPivot.add(wMesh);
      bodyGroup.add(wPivot);
      wings.push(wPivot);
    });
  } else {
    // Pocket Emerald Dragon
    const scaleMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.45, metalness: 0.15 });
    const bellyMat = new THREE.MeshStandardMaterial({ color: 0xa7f3d0, roughness: 0.65 });
    const hornMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.3, metalness: 0.35 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.3, 0.62), scaleMat);
    torso.position.set(0, 1.35, 0);
    torso.castShadow = true;
    bodyGroup.add(torso);

    const belly = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.52), bellyMat);
    belly.position.set(0, 1.22, 0.02);
    bodyGroup.add(belly);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.24, 0.34), scaleMat);
    head.position.set(0, 1.55, 0.36);
    bodyGroup.add(head);

    [-0.09, 0.09].forEach((hx) => {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.16, 6), hornMat);
      horn.position.set(hx, 1.73, 0.28);
      horn.rotation.x = -0.35;
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), eyeMat);
      eye.position.set(hx, 1.58, 0.52);
      bodyGroup.add(horn, eye);
    });

    const wingGeo = new THREE.BoxGeometry(0.46, 0.04, 0.32);
    [-1, 1].forEach((side) => {
      const wPivot = new THREE.Group();
      wPivot.position.set(side * 0.18, 1.48, -0.02);
      const wMesh = new THREE.Mesh(wingGeo, hornMat);
      wMesh.position.set(side * 0.22, 0, 0);
      wPivot.add(wMesh);
      bodyGroup.add(wPivot);
      wings.push(wPivot);
    });

    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 1.32, -0.32);
    const tailMesh = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.48, 6), scaleMat);
    tailMesh.rotation.x = -Math.PI / 2;
    tailMesh.position.z = -0.22;
    tailPivot.add(tailMesh);
    bodyGroup.add(tailPivot);
    tail = tailPivot;
  }

  if (customName && customName.trim().length > 0) {
    const tag = createPetNametagSprite(customName.trim());
    tag.position.set(0, flying ? 2.25 : 1.35, 0);
    bodyGroup.add(tag);
  }

  return {
    root,
    bodyGroup,
    tail,
    legs,
    wings,
    species,
    flying,
    trotPhase: 0
  };
}

export function updateCompanionPet(
  pet: CompanionPetRig,
  ownerPos: THREE.Vector3,
  ownerRotY: number,
  ownerMoving: boolean,
  ownerSitting: boolean,
  dt: number,
  elapsed: number
) {
  // Desired spot slightly behind and to the right of the owner
  const offsetDist = 1.45;
  const sideAngle = ownerRotY + Math.PI * 0.72;
  const targetX = ownerPos.x + Math.sin(sideAngle) * offsetDist;
  const targetZ = ownerPos.z + Math.cos(sideAngle) * offsetDist;
  const targetY = ownerPos.y;

  const dx = targetX - pet.root.position.x;
  const dz = targetZ - pet.root.position.z;
  const dist = Math.hypot(dx, dz);

  // Snap if player teleported across campus
  if (dist > 28) {
    pet.root.position.set(targetX, targetY, targetZ);
  } else if (dist > 0.16) {
    const followSpeed = Math.min(14, 4.5 + dist * 2.1);
    pet.root.position.x = THREE.MathUtils.damp(pet.root.position.x, targetX, followSpeed * 0.55, dt);
    pet.root.position.z = THREE.MathUtils.damp(pet.root.position.z, targetZ, followSpeed * 0.55, dt);
  }
  pet.root.position.y = THREE.MathUtils.damp(pet.root.position.y, targetY, 10, dt);

  const targetYaw = dist > 0.35 ? Math.atan2(dx, dz) : ownerRotY;
  let dyaw = targetYaw - pet.root.rotation.y;
  while (dyaw > Math.PI) dyaw -= Math.PI * 2;
  while (dyaw < -Math.PI) dyaw += Math.PI * 2;
  pet.root.rotation.y += dyaw * Math.min(1, dt * 8);

  const isTrotting = dist > 0.26 || ownerMoving;
  if (pet.flying) {
    pet.bodyGroup.position.y = Math.sin(elapsed * 3.4) * 0.14;
    const flap = Math.sin(elapsed * (isTrotting ? 11.5 : 6.5)) * 0.52;
    if (pet.wings[0]) pet.wings[0].rotation.z = flap;
    if (pet.wings[1]) pet.wings[1].rotation.z = -flap;
    pet.tail.rotation.y = Math.sin(elapsed * 4.2) * 0.25;
  } else {
    if (isTrotting) {
      pet.trotPhase += dt * 13.5;
      pet.bodyGroup.position.y = Math.abs(Math.sin(pet.trotPhase)) * 0.08;
      pet.legs.forEach((leg, idx) => {
        const sign = idx === 0 || idx === 3 ? 1 : -1;
        leg.rotation.x = Math.sin(pet.trotPhase) * 0.55 * sign;
      });
    } else {
      pet.bodyGroup.position.y = THREE.MathUtils.damp(
        pet.bodyGroup.position.y,
        ownerSitting ? -0.07 : 0,
        8,
        dt
      );
      pet.legs.forEach((leg) => {
        leg.rotation.x = THREE.MathUtils.damp(leg.rotation.x, 0, 10, dt);
      });
    }
    pet.tail.rotation.z = Math.sin(elapsed * (isTrotting ? 10 : 5)) * 0.35;
  }
}

// ============================================================================
// PERSONAL STUDENT STUDY DORM ("MY STUDY ROOM") 3D FURNITURE BUILDER
// ============================================================================
export const DORM_THEME_PALETTES: Record<
  DormThemeId,
  { wall: number; floor: number; accent: number; label: string }
> = {
  sunlit_oak: { wall: 0xfefce8, floor: 0xd9a066, accent: 0x0ea5e9, label: 'Sunlit Oak' },
  sky_atelier: { wall: 0xf0f9ff, floor: 0xcbd5e1, accent: 0x3b82f6, label: 'Sky Atelier' },
  warm_library: { wall: 0xfef3c7, floor: 0x92400e, accent: 0xf59e0b, label: 'Warm Library' }
};

export function buildDormFurnitureMesh(type: DormFurnitureType): THREE.Group {
  const g = new THREE.Group();
  const oakMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.62 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.65 });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.65 });

  if (type === 'study_desk') {
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.14, 1.15), oakMat);
    top.position.y = 0.88;
    top.castShadow = true;
    top.receiveShadow = true;
    g.add(top);
    [[-1.0, -0.46], [1.0, -0.46], [-1.0, 0.46], [1.0, 0.46]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.88, 0.1), metalMat);
      leg.position.set(lx, 0.44, lz);
      g.add(leg);
    });
    // Laptop on desk
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.04, 0.42), metalMat);
    base.position.set(-0.2, 0.97, 0);
    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.4, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.35 })
    );
    screen.position.set(-0.2, 1.16, -0.2);
    screen.rotation.x = -0.18;
    // Open notebook
    const book = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.05, 0.32),
      new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.9 })
    );
    book.position.set(0.58, 0.97, 0.12);
    g.add(base, screen, book);
  } else if (type === 'bookshelf') {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.9, 2.5, 0.62), darkWoodMat);
    frame.position.y = 1.25;
    frame.castShadow = true;
    g.add(frame);
    const bookColors = [0x2563eb, 0xdc2626, 0x10b981, 0xf59e0b, 0x7c3aed];
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 5; col++) {
        const b = new THREE.Mesh(
          new THREE.BoxGeometry(0.24, 0.42 + ((row + col) % 2) * 0.08, 0.42),
          new THREE.MeshStandardMaterial({ color: bookColors[(row * 3 + col) % bookColors.length], roughness: 0.7 })
        );
        b.position.set(-0.66 + col * 0.32, 0.56 + row * 0.72, 0.14);
        g.add(b);
      }
    }
  } else if (type === 'woven_rug') {
    const outer = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.04, 2.4),
      new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.95 })
    );
    outer.position.y = 0.025;
    outer.receiveShadow = true;
    const inner = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.05, 1.8),
      new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.95 })
    );
    inner.position.y = 0.03;
    inner.receiveShadow = true;
    g.add(outer, inner);
  } else if (type === 'floor_lamp') {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.08, 16), metalMat);
    base.position.y = 0.04;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.0, 10), metalMat);
    pole.position.y = 1.04;
    const shade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.42, 0.46, 16),
      new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.55,
        roughness: 0.5
      })
    );
    shade.position.y = 2.05;
    g.add(base, pole, shade);
  } else if (type === 'monstera_plant') {
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.26, 0.56, 14),
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.85 })
    );
    pot.position.y = 0.28;
    g.add(pot);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.65 });
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), leafMat);
      leaf.scale.set(1.1, 0.22, 1.45);
      leaf.position.set(Math.cos(angle) * 0.34, 0.82 + (i % 2) * 0.22, Math.sin(angle) * 0.34);
      leaf.rotation.set(0.35, -angle, 0.25);
      g.add(leaf);
    }
  } else if (type === 'beanbag') {
    const bag = new THREE.Mesh(
      new THREE.SphereGeometry(0.75, 16, 12),
      new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.9 })
    );
    bag.scale.set(1.15, 0.68, 1.15);
    bag.position.y = 0.42;
    bag.castShadow = true;
    g.add(bag);
  } else if (type === 'guitar_stand') {
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.38, 0.14, 16),
      new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.45 })
    );
    body.rotation.x = Math.PI / 2;
    body.position.set(0, 0.55, 0);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.85, 0.06), darkWoodMat);
    neck.position.set(0, 1.25, 0);
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 0.06, 12), metalMat);
    stand.position.y = 0.03;
    g.add(body, neck, stand);
  } else {
    // Gold IELTS / Cambridge Band Trophy Shelf
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.05, 0.62), darkWoodMat);
    plinth.position.y = 0.52;
    g.add(plinth);
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.22,
      metalness: 0.78
    });
    [-0.48, 0, 0.48].forEach((tx, idx) => {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.07, 0.34 + idx * 0.06, 12), goldMat);
      cup.position.set(tx, 1.25 + idx * 0.03, 0);
      g.add(cup);
    });
  }

  return g;
}

export function populateStudentDormItems(
  container: THREE.Group,
  items: PlacedDormItem[],
  originX: number,
  originZ: number
) {
  while (container.children.length > 0) {
    container.remove(container.children[0]);
  }
  const cellSize = 2.4;
  items.forEach((item) => {
    const mesh = buildDormFurnitureMesh(item.type);
    mesh.position.set(originX + item.gridX * cellSize, 0, originZ + item.gridZ * cellSize);
    mesh.rotation.y = (item.rotSteps % 4) * (Math.PI / 2);
    container.add(mesh);
  });
}
