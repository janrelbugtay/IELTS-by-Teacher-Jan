import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export type FootballStarId = 'messi' | 'ronaldo';
export type StarAnimState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'kick'
  | 'tackle'
  | 'guard'
  | 'celebrate'
  | 'stagger';

export interface FootballStarActor {
  id: FootballStarId;
  displayName: string;
  teamSide: 1 | -1; // 1 = Player's team (attacks East +X), -1 = Rival (attacks West -X)
  root: THREE.Group;
  ringMesh: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  x: number;
  z: number;
  rotY: number;
  vx: number;
  vz: number;
  speed: number;
  kickCooldown: number;
  tackleCooldown: number;
  staggerTimer: number;
  celebrateTimer: number;
  actionLockTimer: number;
  decisionTimer: number;
  passRequestTimer: number;
  jukeDir: number;
  jukeTimer: number;
  homeX: number;
  homeZ: number;
  loaded: boolean;
  setAnimState: (state: StarAnimState, forceRestart?: boolean) => void;
  updateMixer: (dt: number) => void;
  setPossessionHighlight: (hasBall: boolean, elapsed: number) => void;
  dispose: () => void;
}

export interface BallPowerTrailController {
  update: (
    dt: number,
    bx: number,
    by: number,
    bz: number,
    speed: number,
    spinY: number,
    lastTouchBy: 'none' | 'player' | 'messi' | 'ronaldo' | 'ai'
  ) => void;
  reset: () => void;
  dispose: () => void;
}

export interface CurveAimPreviewController {
  update: (
    visible: boolean,
    bx: number,
    bz: number,
    rotY: number,
    power: number,
    steer: number,
    pitchBounds: { minX: number; maxX: number; minZ: number; maxZ: number }
  ) => void;
  dispose: () => void;
}

function createStarNameplateSprite(
  badgeText: string,
  nameText: string,
  accentHex: string,
  bgHex: string
): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Outer pill container
    const padX = 18;
    const padY = 14;
    const w = canvas.width - padX * 2;
    const h = canvas.height - padY * 2;
    const r = h / 2;

    ctx.beginPath();
    ctx.moveTo(padX + r, padY);
    ctx.lineTo(padX + w - r, padY);
    ctx.quadraticCurveTo(padX + w, padY, padX + w, padY + r);
    ctx.quadraticCurveTo(padX + w, padY + h, padX + w - r, padY + h);
    ctx.lineTo(padX + r, padY + h);
    ctx.quadraticCurveTo(padX, padY + h, padX, padY + r);
    ctx.quadraticCurveTo(padX, padY, padX + r, padY);
    ctx.closePath();

    ctx.fillStyle = bgHex;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = accentHex;
    ctx.stroke();

    // Jersey number badge circle
    const badgeX = padX + 34;
    const badgeY = canvas.height / 2;
    ctx.beginPath();
    ctx.arc(badgeX, badgeY, 22, 0, Math.PI * 2);
    ctx.fillStyle = accentHex;
    ctx.fill();

    ctx.font = '900 22px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, badgeX, badgeY + 1);

    // Star name text
    ctx.font = '900 27px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(nameText, badgeX + 34, badgeY + 1);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.needsUpdate = true;

  const mat = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: true,
    depthWrite: false
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.85, 0.72, 1);
  sprite.position.set(0, 3.85, 0);
  return sprite;
}

function disposeObjectHierarchy(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    const sprite = obj as THREE.Sprite;
    if (sprite.isSprite && sprite.material) {
      sprite.material.map?.dispose();
      sprite.material.dispose();
      return;
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (let i = 0; i < mats.length; i++) {
        const m = mats[i] as THREE.MeshStandardMaterial;
        if (!m) continue;
        m.map?.dispose();
        m.normalMap?.dispose();
        m.roughnessMap?.dispose();
        m.metalnessMap?.dispose();
        m.aoMap?.dispose();
        m.emissiveMap?.dispose();
        m.dispose();
      }
    }
  });
}

function createStarActor(
  scene: THREE.Scene,
  loader: GLTFLoader,
  config: {
    id: FootballStarId;
    displayName: string;
    badgeText: string;
    glbUrl: string;
    teamSide: 1 | -1;
    accentHex: string;
    ringHex: number;
    bgHex: string;
    startX: number;
    startZ: number;
    initialRotY: number;
    targetHeight: number;
  }
): FootballStarActor {
  const root = new THREE.Group();
  root.position.set(config.startX, 0.08, config.startZ);
  root.rotation.y = config.initialRotY;
  scene.add(root);

  // Fast baked ground contact shadow disc (matches other EraVerse characters without expensive 65-bone shadow map pass!)
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.92, 12),
    new THREE.MeshBasicMaterial({
      color: 0x052e16,
      transparent: true,
      opacity: 0.32,
      depthWrite: false
    })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.025;
  root.add(shadowDisc);

  // Subtle turf highlight ring beneath the player's boots
  const ringGeo = new THREE.RingGeometry(0.76, 1.0, 24);
  const ringMat = new THREE.MeshBasicMaterial({
    color: config.ringHex,
    transparent: true,
    opacity: 0.45,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.rotation.x = -Math.PI / 2;
  ringMesh.position.y = 0.04;
  root.add(ringMesh);

  // Floating stadium nameplate
  const nameplate = createStarNameplateSprite(
    config.badgeText,
    config.displayName,
    config.accentHex,
    config.bgHex
  );
  root.add(nameplate);

  let mixer: THREE.AnimationMixer | null = null;
  const actions: Partial<Record<StarAnimState, THREE.AnimationAction>> = {};
  let activeState: StarAnimState = 'idle';
  let activeAction: THREE.AnimationAction | null = null;
  let loadedModelRoot: THREE.Object3D | null = null;
  let disposed = false;

  const pickClipByNames = (
    clips: THREE.AnimationClip[],
    candidates: string[]
  ): THREE.AnimationClip | undefined => {
    for (const candidate of candidates) {
      const lower = candidate.toLowerCase();
      const exact = clips.find((c) => c.name.trim().toLowerCase() === lower);
      if (exact) return exact;
    }
    for (const candidate of candidates) {
      const lower = candidate.toLowerCase();
      const partial = clips.find((c) => c.name.toLowerCase().includes(lower));
      if (partial) return partial;
    }
    return undefined;
  };

  const playState = (nextState: StarAnimState, forceRestart = false) => {
    if (!mixer) {
      activeState = nextState;
      return;
    }
    const nextAction = actions[nextState] || actions.idle;
    if (!nextAction) return;
    if (activeAction === nextAction && !forceRestart) {
      activeState = nextState;
      return;
    }

    const isOneShot = nextState === 'kick' || nextState === 'tackle' || nextState === 'stagger';
    nextAction.enabled = true;
    nextAction.reset();

    if (isOneShot) {
      nextAction.setLoop(THREE.LoopOnce, 1);
      nextAction.clampWhenFinished = true;
      nextAction.timeScale = nextState === 'kick' ? 1.45 : nextState === 'tackle' ? 1.35 : 1.15;
    } else {
      nextAction.setLoop(THREE.LoopRepeat, Infinity);
      nextAction.clampWhenFinished = false;
      nextAction.timeScale =
        nextState === 'run' ? 1.2 : nextState === 'walk' ? 1.05 : nextState === 'celebrate' ? 1.0 : 0.95;
    }

    const fadeDuration = isOneShot ? 0.08 : 0.18;
    if (activeAction && activeAction !== nextAction) {
      nextAction.play();
      activeAction.crossFadeTo(nextAction, fadeDuration, false);
    } else {
      nextAction.fadeIn(fadeDuration).play();
    }
    activeAction = nextAction;
    activeState = nextState;
  };

  const actor: FootballStarActor = {
    id: config.id,
    displayName: config.displayName,
    teamSide: config.teamSide,
    root,
    ringMesh,
    ringMat,
    x: config.startX,
    z: config.startZ,
    rotY: config.initialRotY,
    vx: 0,
    vz: 0,
    speed: 0,
    kickCooldown: 0,
    tackleCooldown: 0,
    staggerTimer: 0,
    celebrateTimer: 0,
    actionLockTimer: 0,
    decisionTimer: 0,
    passRequestTimer: 0,
    jukeDir: config.teamSide,
    jukeTimer: 0,
    homeX: config.startX,
    homeZ: config.startZ,
    loaded: false,
    setAnimState: playState,
    updateMixer: (dt: number) => {
      if (mixer) {
        mixer.update(Math.min(dt, 0.1));
      }
    },
    setPossessionHighlight: (hasBall: boolean, elapsed: number) => {
      if (hasBall) {
        const pulse = 1.08 + Math.sin(elapsed * 10) * 0.1;
        ringMesh.scale.set(pulse, pulse, 1);
        ringMat.opacity = 0.88;
      } else {
        ringMesh.scale.set(1, 1, 1);
        ringMat.opacity = 0.36;
      }
    },
    dispose: () => {
      disposed = true;
      if (mixer) {
        mixer.stopAllAction();
        mixer = null;
      }
      scene.remove(root);
      disposeObjectHierarchy(root);
      loadedModelRoot = null;
    }
  };

  loader.load(
    config.glbUrl,
    (gltf) => {
      if (disposed) {
        disposeObjectHierarchy(gltf.scene);
        return;
      }

      const model = gltf.scene || gltf.scenes[0];
      if (!model) return;

      // Normalize scale & ground flush at y = 0 inside root group
      model.updateMatrixWorld(true);
      const rawBox = new THREE.Box3().setFromObject(model);
      const rawSize = new THREE.Vector3();
      rawBox.getSize(rawSize);
      const safeY = Math.max(rawSize.y, 1e-4);
      const scale = config.targetHeight / safeY;
      model.scale.multiplyScalar(scale);

      model.updateMatrixWorld(true);
      const scaledBox = new THREE.Box3().setFromObject(model);
      const scaledCenter = new THREE.Vector3();
      scaledBox.getCenter(scaledCenter);
      model.position.x -= scaledCenter.x;
      model.position.y -= scaledBox.min.y;
      model.position.z -= scaledCenter.z;

      model.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh) return;
        // Disable real-time shadow casting/receiving on high-poly 65-bone SkinnedMeshes
        // (baked shadowDisc handles crisp ground shadows at ~0.001ms instead of re-skinning 62k tris per frame!)
        mesh.castShadow = false;
        mesh.receiveShadow = false;
        if ((mesh as THREE.SkinnedMesh).isSkinnedMesh) {
          mesh.frustumCulled = false;
        }
        // Convert heavy PBR StandardMaterial to ultra-fast MeshLambertMaterial preserving exact diffuse textures
        const replaceMat = (orig: THREE.Material): THREE.Material => {
          const std = orig as THREE.MeshStandardMaterial;
          if (!std) return orig;
          const map = std.map || null;
          if (map) {
            map.colorSpace = THREE.SRGBColorSpace;
            map.anisotropy = 2;
          }
          const fastMat = new THREE.MeshLambertMaterial({
            map,
            color: std.color ? std.color.clone() : new THREE.Color(0xffffff),
            transparent: std.transparent,
            opacity: std.opacity,
            alphaTest: std.alphaTest,
            side: std.side
          });
          // Dispose unused PBR maps & old material (keep `map` since fastMat owns it now)
          std.normalMap?.dispose();
          std.roughnessMap?.dispose();
          std.metalnessMap?.dispose();
          std.aoMap?.dispose();
          std.emissiveMap?.dispose();
          std.map = null;
          std.dispose();
          return fastMat;
        };
        if (Array.isArray(mesh.material)) {
          mesh.material = mesh.material.map(replaceMat);
        } else if (mesh.material) {
          mesh.material = replaceMat(mesh.material);
        }
      });

      loadedModelRoot = model;
      root.add(model);

      // Position nameplate right above the full-scale star's head
      nameplate.position.y = config.targetHeight + 0.56;

      const clips = gltf.animations || [];
      if (clips.length > 0) {
        mixer = new THREE.AnimationMixer(model);

        const idleClip = pickClipByNames(clips, ['Idle']) || clips[0];
        const walkClip = pickClipByNames(clips, ['Walk']) || idleClip;
        const runClip = pickClipByNames(clips, ['Run', 'Sprint']) || walkClip;
        const kickClip = pickClipByNames(clips, ['Kick', 'Attack']) || runClip;
        const tackleClip = pickClipByNames(clips, ['Attack', 'Kick', 'Jump']) || kickClip;
        const guardClip = pickClipByNames(clips, ['Guard', 'Idle']) || idleClip;
        const celebrateClip =
          config.id === 'ronaldo'
            ? pickClipByNames(clips, ['Victory', 'Jump', 'Dance']) || idleClip
            : pickClipByNames(clips, ['Dance', 'Victory']) || idleClip;
        const staggerClip = pickClipByNames(clips, ['Hurt', 'Frightened', 'Fall']) || idleClip;

        actions.idle = mixer.clipAction(idleClip);
        actions.walk = mixer.clipAction(walkClip);
        actions.run = mixer.clipAction(runClip);
        actions.kick = mixer.clipAction(kickClip);
        actions.tackle = mixer.clipAction(tackleClip);
        actions.guard = mixer.clipAction(guardClip);
        actions.celebrate = mixer.clipAction(celebrateClip);
        actions.stagger = mixer.clipAction(staggerClip);

        playState(activeState, true);
      }

      actor.loaded = true;
    },
    undefined,
    (err) => {
      console.warn(`[EraVerse Football] Failed to load ${config.displayName} GLB:`, err);
    }
  );

  // Keep reference to prevent unused warning
  void loadedModelRoot;
  return actor;
}

export function createFootballArenaStars(
  scene: THREE.Scene,
  pitchCenter: { x: number; z: number }
): {
  messi: FootballStarActor;
  ronaldo: FootballStarActor;
  dispose: () => void;
} {
  const loader = new GLTFLoader();

  // Messi GOAT: #10 Teammate attacking East (+X), scaled to match EraVerse campus character height (~3.25m)
  const messi = createStarActor(scene, loader, {
    id: 'messi',
    displayName: 'MESSI GOAT',
    badgeText: '10',
    glbUrl: '/models/messi-goat.glb?v=12anims',
    teamSide: 1,
    accentHex: '#38bdf8',
    ringHex: 0x38bdf8,
    bgHex: 'rgba(12, 24, 46, 0.90)',
    startX: pitchCenter.x - 4.6,
    startZ: pitchCenter.z + 3.4,
    initialRotY: Math.PI / 2,
    targetHeight: 3.24
  });

  // Ronaldo: #7 Rival striker attacking West (-X), scaled to match EraVerse campus character height (~3.38m)
  const ronaldo = createStarActor(scene, loader, {
    id: 'ronaldo',
    displayName: 'RONALDO',
    badgeText: '7',
    glbUrl: '/models/ronaldo.glb?v=12anims',
    teamSide: -1,
    accentHex: '#fbbf24',
    ringHex: 0xfbbf24,
    bgHex: 'rgba(28, 22, 12, 0.92)',
    startX: pitchCenter.x + 5.2,
    startZ: pitchCenter.z - 2.6,
    initialRotY: -Math.PI / 2,
    targetHeight: 3.38
  });

  return {
    messi,
    ronaldo,
    dispose: () => {
      messi.dispose();
      ronaldo.dispose();
    }
  };
}

export function createBallPowerTrail(scene: THREE.Scene): BallPowerTrailController {
  const COUNT = 10;
  const sharedGeo = new THREE.SphereGeometry(0.28, 6, 6);
  const nodes: Array<{
    mesh: THREE.Mesh;
    mat: THREE.MeshBasicMaterial;
    life: number;
    maxLife: number;
  }> = [];

  for (let i = 0; i < COUNT; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(sharedGeo, mat);
    mesh.visible = false;
    scene.add(mesh);
    nodes.push({ mesh, mat, life: 0, maxLife: 0.34 });
  }

  let emitTimer = 0;
  let cursor = 0;

  return {
    update: (dt, bx, by, bz, speed, spinY, lastTouchBy) => {
      // Emit glowing trail spheres on fast shots, passes, or curling strikes
      if (speed > 13.5 || Math.abs(spinY) > 1.8) {
        emitTimer -= dt;
        if (emitTimer <= 0) {
          emitTimer = speed > 22 ? 0.018 : 0.03;
          const node = nodes[cursor];
          cursor = (cursor + 1) % COUNT;
          node.mesh.visible = true;
          node.mesh.position.set(bx, by, bz);
          node.maxLife = speed > 22 ? 0.36 : 0.24;
          node.life = node.maxLife;
          if (speed > 25) {
            node.mat.color.setHex(0xf97316); // Rocket orange-gold
          } else if (lastTouchBy === 'messi') {
            node.mat.color.setHex(0x38bdf8); // Messi sky-blue
          } else if (lastTouchBy === 'ronaldo') {
            node.mat.color.setHex(0xfacc15); // Ronaldo gold
          } else {
            node.mat.color.setHex(0x34d399); // Player emerald
          }
        }
      }

      for (let i = 0; i < COUNT; i++) {
        const node = nodes[i];
        if (node.life <= 0) continue;
        node.life -= dt;
        if (node.life <= 0) {
          node.mesh.visible = false;
          continue;
        }
        const t = node.life / node.maxLife;
        node.mat.opacity = t * 0.58;
        const s = 0.35 + t * 0.95;
        node.mesh.scale.setScalar(s);
      }
    },
    reset: () => {
      for (let i = 0; i < COUNT; i++) {
        nodes[i].life = 0;
        nodes[i].mesh.visible = false;
      }
    },
    dispose: () => {
      for (let i = 0; i < COUNT; i++) {
        scene.remove(nodes[i].mesh);
        nodes[i].mat.dispose();
      }
      sharedGeo.dispose();
    }
  };
}

export function createCurveAimPreview(scene: THREE.Scene): CurveAimPreviewController {
  const DOT_COUNT = 7;
  const dotGeo = new THREE.CircleGeometry(0.18, 12);
  const dots: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial }> = [];

  for (let i = 0; i < DOT_COUNT; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(dotGeo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.visible = false;
    scene.add(mesh);
    dots.push({ mesh, mat });
  }

  return {
    update: (visible, bx, bz, rotY, power, steer, pitchBounds) => {
      if (!visible || power <= 0.05) {
        for (let i = 0; i < DOT_COUNT; i++) {
          dots[i].mesh.visible = false;
        }
        return;
      }

      const speed = 19.0 + power * 15.5;
      let vx = Math.sin(rotY) * speed;
      let vz = Math.cos(rotY) * speed;
      let spinY = steer * (2.8 + power * 5.2);
      let px = bx;
      let pz = bz;
      const stepDt = 0.075;

      // Sweet-spot timed finish highlight (76%-92%)
      const isSweetSpot = power >= 0.76 && power <= 0.92;
      const hexColor = isSweetSpot ? 0xfacc15 : power > 0.92 ? 0xf43f5e : power > 0.42 ? 0xf59e0b : 0x34d399;

      for (let i = 0; i < DOT_COUNT; i++) {
        if (Math.abs(spinY) > 0.05) {
          const ax = -vz * spinY * 0.16;
          const az = vx * spinY * 0.16;
          vx += ax * stepDt;
          vz += az * stepDt;
          spinY *= Math.pow(0.45, stepDt);
        }
        px += vx * stepDt;
        pz += vz * stepDt;
        vx *= Math.pow(0.84, stepDt);
        vz *= Math.pow(0.84, stepDt);

        const clampedX = THREE.MathUtils.clamp(px, pitchBounds.minX, pitchBounds.maxX);
        const clampedZ = THREE.MathUtils.clamp(pz, pitchBounds.minZ, pitchBounds.maxZ);
        const d = dots[i];
        d.mesh.visible = true;
        d.mesh.position.set(clampedX, 0.135, clampedZ);
        d.mat.color.setHex(hexColor);
        const fade = 1 - i / (DOT_COUNT + 1);
        d.mat.opacity = 0.82 * fade;
        const scale = (isSweetSpot ? 1.25 : 1.0) * (0.65 + fade * 0.55);
        d.mesh.scale.setScalar(scale);
      }
    },
    dispose: () => {
      for (let i = 0; i < DOT_COUNT; i++) {
        scene.remove(dots[i].mesh);
        dots[i].mat.dispose();
      }
      dotGeo.dispose();
    }
  };
}
