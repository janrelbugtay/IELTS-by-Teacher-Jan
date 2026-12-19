import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// ============================================================================
// 1. STATIC SUB-MESH MERGING BY MATERIAL (DRAW-CALL REDUCTION)
// ============================================================================

const _invRootMat = new THREE.Matrix4();
const _relMat = new THREE.Matrix4();

function normalizeGeometryForMerge(src: THREE.BufferGeometry): THREE.BufferGeometry | null {
  if (!src || !src.attributes.position) return null;
  const g = src.index ? src.toNonIndexed() : src.clone();

  if (!g.attributes.normal) {
    g.computeVertexNormals();
  }
  const vertCount = g.attributes.position.count;
  if (!g.attributes.uv) {
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(vertCount * 2), 2));
  }

  // Strip mismatched optional attributes (like color/uv2/tangent) so mergeGeometries succeeds cleanly
  for (const attrName of Object.keys(g.attributes)) {
    if (attrName !== 'position' && attrName !== 'normal' && attrName !== 'uv') {
      g.deleteAttribute(attrName);
    }
  }
  g.morphAttributes = {};
  return g;
}

/**
 * Merges static child meshes inside `root` that share the exact same single Material
 * and shadow flags into one BufferGeometry per material bucket.
 * Ideal for composite procedural props (palm trunks, palm frond crowns, trees, huts)
 * while preserving the parent Group's transform, animation, and camera occlusion.
 */
export function mergeStaticGroupMeshesByMaterial(
  root: THREE.Object3D,
  options?: {
    skipPredicate?: (mesh: THREE.Mesh) => boolean;
    disposeSourceGeometries?: boolean;
  }
): THREE.BufferGeometry[] {
  const createdGeos: THREE.BufferGeometry[] = [];
  if (!root) return createdGeos;

  root.updateMatrixWorld(true);
  _invRootMat.copy(root.matrixWorld).invert();

  interface Bucket {
    material: THREE.Material;
    castShadow: boolean;
    receiveShadow: boolean;
    meshes: THREE.Mesh[];
  }

  const buckets = new Map<string, Bucket>();

  root.traverse((obj) => {
    if (obj === root) return;
    if (!(obj as THREE.Mesh).isMesh) return;
    const mesh = obj as THREE.Mesh;
    if (!mesh.visible || !mesh.geometry || !mesh.material) return;
    if (Array.isArray(mesh.material)) return;
    if ((mesh as THREE.InstancedMesh).isInstancedMesh) return;
    if ((mesh as THREE.SkinnedMesh).isSkinnedMesh) return;
    if (options?.skipPredicate && options.skipPredicate(mesh)) return;

    const key = `${mesh.material.uuid}|${mesh.castShadow ? 1 : 0}|${mesh.receiveShadow ? 1 : 0}`;
    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = {
        material: mesh.material,
        castShadow: mesh.castShadow,
        receiveShadow: mesh.receiveShadow,
        meshes: []
      };
      buckets.set(key, bucket);
    }
    bucket.meshes.push(mesh);
  });

  const disposeSource = options?.disposeSourceGeometries ?? true;

  buckets.forEach((bucket) => {
    // Only worth merging when 2+ meshes share this material & shadow state
    if (bucket.meshes.length < 2) return;

    const prepared: THREE.BufferGeometry[] = [];
    for (let i = 0; i < bucket.meshes.length; i++) {
      const m = bucket.meshes[i];
      const norm = normalizeGeometryForMerge(m.geometry);
      if (!norm) continue;
      _relMat.multiplyMatrices(_invRootMat, m.matrixWorld);
      norm.applyMatrix4(_relMat);
      prepared.push(norm);
    }

    if (prepared.length < 2) {
      for (let i = 0; i < prepared.length; i++) prepared[i].dispose();
      return;
    }

    const merged = mergeGeometries(prepared, false);
    for (let i = 0; i < prepared.length; i++) prepared[i].dispose();
    if (!merged) return;

    merged.computeBoundingBox();
    merged.computeBoundingSphere();

    const mergedMesh = new THREE.Mesh(merged, bucket.material);
    mergedMesh.castShadow = bucket.castShadow;
    mergedMesh.receiveShadow = bucket.receiveShadow;
    root.add(mergedMesh);
    createdGeos.push(merged);

    // Remove superseded individual meshes and free their tiny BufferGeometries
    for (let i = 0; i < bucket.meshes.length; i++) {
      const old = bucket.meshes[i];
      old.parent?.remove(old);
      if (disposeSource) {
        old.geometry.dispose();
      }
    }
  });

  return createdGeos;
}

// ============================================================================
// 2. DISTRICT WORLD ZONE STREAMER (FOG-HIDDEN VISIBILITY GATING)
// ============================================================================

export interface WorldZoneSpec {
  id: string;
  roots: THREE.Object3D[];
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  /** Optional extra wake padding (meters) for very tall landmarks like mountains */
  extraPad?: number;
}

interface ManagedZone extends WorldZoneSpec {
  active: boolean;
}

function distSqToAabb2D(
  px: number,
  pz: number,
  minX: number,
  maxX: number,
  minZ: number,
  maxZ: number
): number {
  const dx = px < minX ? minX - px : px > maxX ? px - maxX : 0;
  const dz = pz < minZ ? minZ - pz : pz > maxZ ? pz - maxZ : 0;
  return dx * dx + dz * dz;
}

export class WorldZoneStreamer {
  private zones: ManagedZone[] = [];
  private lastInteriorState: boolean | null = null;

  public registerZone(spec: WorldZoneSpec): void {
    this.zones.push({
      ...spec,
      active: true
    });
  }

  public isZoneActive(id: string): boolean {
    for (let i = 0; i < this.zones.length; i++) {
      if (this.zones[i].id === id) return this.zones[i].active;
    }
    return true;
  }

  /**
   * Updates outer district visibility smoothly beyond the active camera fog horizon.
   * When inside a building interior, sleeps all outdoor districts immediately.
   */
  public update(params: {
    playerX: number;
    playerZ: number;
    cameraFar: number;
    isInterior: boolean;
    forceWakeIds?: Set<string> | null;
    frameCount: number;
  }): void {
    const { playerX, playerZ, cameraFar, isInterior, forceWakeIds, frameCount } = params;

    // Run immediately on indoor/outdoor transitions, otherwise every 6 frames
    const modeChanged = this.lastInteriorState !== isInterior;
    if (!modeChanged && frameCount % 6 !== 0) return;
    this.lastInteriorState = isInterior;

    if (isInterior) {
      for (let i = 0; i < this.zones.length; i++) {
        const z = this.zones[i];
        if (z.active) {
          z.active = false;
          for (let r = 0; r < z.roots.length; r++) {
            z.roots[r].visible = false;
          }
        }
      }
      return;
    }

    // Generous wake margin beyond fog/far plane so districts never pop visibly
    const baseWakeDist = Math.max(92, Math.min(260, cameraFar * 0.88 + 18));
    const hysteresisPad = 24;

    for (let i = 0; i < this.zones.length; i++) {
      const z = this.zones[i];
      const pad = z.extraPad ?? 0;
      let shouldBeActive: boolean;

      if (forceWakeIds && forceWakeIds.has(z.id)) {
        shouldBeActive = true;
      } else {
        const dSq = distSqToAabb2D(playerX, playerZ, z.minX, z.maxX, z.minZ, z.maxZ);
        const threshold = z.active
          ? baseWakeDist + pad + hysteresisPad
          : baseWakeDist + pad;
        shouldBeActive = dSq <= threshold * threshold;
      }

      if (shouldBeActive !== z.active) {
        z.active = shouldBeActive;
        for (let r = 0; r < z.roots.length; r++) {
          z.roots[r].visible = shouldBeActive;
        }
      }
    }
  }
}

// ============================================================================
// 3. ARTICULATED LOW-POLY CHIBI AVATAR PROXY (FOR DISTANT / LAZY GLB LOADING)
// ============================================================================

export interface LightweightAvatarProxyRig {
  root: THREE.Group;
  hipsGroup: THREE.Group;
  bodyGroup: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  headGroup: THREE.Group;
  defaultHipsY: number;
}

interface SharedProxyGeos {
  torso: THREE.CylinderGeometry;
  skirt: THREE.CylinderGeometry;
  neck: THREE.CylinderGeometry;
  leg: THREE.CapsuleGeometry;
  shoe: THREE.BoxGeometry;
  sleeve: THREE.CylinderGeometry;
  forearm: THREE.CapsuleGeometry;
  head: THREE.SphereGeometry;
  hairCrown: THREE.SphereGeometry;
  hairBangs: THREE.SphereGeometry;
  hairBackGirl: THREE.CapsuleGeometry;
  eye: THREE.SphereGeometry;
  eyeShine: THREE.SphereGeometry;
}

let sharedProxyGeos: SharedProxyGeos | null = null;
const proxyMatCache = new Map<string, THREE.MeshStandardMaterial>();

function getSharedProxyMat(hex: string, roughness = 0.72, metalness = 0.04): THREE.MeshStandardMaterial {
  const key = `${(hex || '#3b82f6').toLowerCase()}|${roughness}|${metalness}`;
  let mat = proxyMatCache.get(key);
  if (!mat) {
    mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(hex || '#3b82f6'),
      roughness,
      metalness
    });
    proxyMatCache.set(key, mat);
  }
  return mat;
}

function ensureSharedProxyGeos(): SharedProxyGeos {
  if (!sharedProxyGeos) {
    sharedProxyGeos = {
      torso: new THREE.CylinderGeometry(0.27, 0.23, 0.84, 10),
      skirt: new THREE.CylinderGeometry(0.24, 0.37, 0.36, 10),
      neck: new THREE.CylinderGeometry(0.082, 0.098, 0.16, 8),
      leg: new THREE.CapsuleGeometry(0.102, 0.68, 3, 8),
      shoe: new THREE.BoxGeometry(0.21, 0.15, 0.33),
      sleeve: new THREE.CylinderGeometry(0.092, 0.08, 0.34, 8),
      forearm: new THREE.CapsuleGeometry(0.068, 0.34, 3, 7),
      head: new THREE.SphereGeometry(0.41, 12, 10),
      hairCrown: new THREE.SphereGeometry(0.44, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62),
      hairBangs: new THREE.SphereGeometry(0.21, 8, 6),
      hairBackGirl: new THREE.CapsuleGeometry(0.31, 0.42, 4, 10),
      eye: new THREE.SphereGeometry(0.056, 8, 6),
      eyeShine: new THREE.SphereGeometry(0.019, 6, 5)
    };
  }
  return sharedProxyGeos;
}

/**
 * Articulated low-poly chibi humanoid proxy used for distant NPCs & peers
 * before their full 65-bone GLB SkinnedMesh is lazily activated nearby.
 * Matches EraVerse Mia/Mike/Annie proportions (~3.15m tall) with separated walking legs,
 * swinging arms, shoes, face, and hair while sharing all geometry & materials globally.
 */
export function createLightweightAvatarProxy(opts: {
  shirtColor?: string;
  pantsColor?: string;
  skinColor?: string;
  hairColor?: string;
  shoeColor?: string;
  gender?: string;
  scale?: number;
}): LightweightAvatarProxyRig {
  const geos = ensureSharedProxyGeos();
  const isGirl = /girl|female|woman|f\b/i.test(opts.gender || '');

  const shirtMat = getSharedProxyMat(opts.shirtColor || '#2563eb', 0.66, 0.04);
  const pantsMat = getSharedProxyMat(opts.pantsColor || '#1e293b', 0.82, 0.02);
  const skinMat = getSharedProxyMat(opts.skinColor || '#f5c29b', 0.58, 0.02);
  const hairMat = getSharedProxyMat(opts.hairColor || '#2b1f18', 0.74, 0.06);
  const shoeMat = getSharedProxyMat(opts.shoeColor || '#f8fafc', 0.45, 0.08);
  const eyeMat = getSharedProxyMat('#111827', 0.14, 0.12);
  const shineMat = getSharedProxyMat('#ffffff', 0.1, 0.0);

  const root = new THREE.Group();
  const sc = opts.scale ?? 1.0;
  const defaultHipsY = 1.08;

  const hipsGroup = new THREE.Group();
  hipsGroup.position.y = defaultHipsY;
  root.add(hipsGroup);

  // Separated Left & Right Legs (pivoted at hip for natural walk stride)
  const buildLeg = (side: -1 | 1): THREE.Group => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.155, 0, 0);

    const legMesh = new THREE.Mesh(geos.leg, isGirl ? skinMat : pantsMat);
    legMesh.position.y = -0.5;
    legPivot.add(legMesh);

    const shoeMesh = new THREE.Mesh(geos.shoe, shoeMat);
    shoeMesh.position.set(0, -1.0, 0.06);
    legPivot.add(shoeMesh);

    return legPivot;
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);
  hipsGroup.add(leftLeg, rightLeg);

  // Upper Body Group (torso, optional skirt, neck, arms, head)
  const bodyGroup = new THREE.Group();
  hipsGroup.add(bodyGroup);

  const torsoMesh = new THREE.Mesh(geos.torso, shirtMat);
  torsoMesh.position.y = 0.44;
  torsoMesh.scale.set(1.06, 1.0, 0.74);
  bodyGroup.add(torsoMesh);

  if (isGirl) {
    const skirtMesh = new THREE.Mesh(geos.skirt, pantsMat);
    skirtMesh.position.y = 0.02;
    skirtMesh.scale.set(1.04, 1.0, 0.86);
    bodyGroup.add(skirtMesh);
  }

  const neckMesh = new THREE.Mesh(geos.neck, skinMat);
  neckMesh.position.y = 0.91;
  bodyGroup.add(neckMesh);

  // Separated Left & Right Arms (pivoted at shoulders for natural walk swing & emotes)
  const buildArm = (side: -1 | 1): THREE.Group => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.35, 0.79, 0);
    armPivot.rotation.z = side * -0.1;

    const sleeveMesh = new THREE.Mesh(geos.sleeve, shirtMat);
    sleeveMesh.position.y = -0.16;
    armPivot.add(sleeveMesh);

    const forearmMesh = new THREE.Mesh(geos.forearm, skinMat);
    forearmMesh.position.y = -0.49;
    armPivot.add(forearmMesh);

    return armPivot;
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);
  bodyGroup.add(leftArm, rightArm);

  // Stylized Chibi Head (+Z forward) with Hair & Expressive Eyes
  const headGroup = new THREE.Group();
  headGroup.position.y = 0.96;
  bodyGroup.add(headGroup);

  const headMesh = new THREE.Mesh(geos.head, skinMat);
  headMesh.position.y = 0.42;
  headMesh.scale.set(1.02, 0.96, 0.96);
  headGroup.add(headMesh);

  const hairCrown = new THREE.Mesh(geos.hairCrown, hairMat);
  hairCrown.position.set(0, 0.46, -0.02);
  hairCrown.rotation.x = -0.16;
  hairCrown.scale.set(1.04, 1.02, 1.04);
  headGroup.add(hairCrown);

  const hairBangs = new THREE.Mesh(geos.hairBangs, hairMat);
  hairBangs.position.set(0, 0.67, 0.28);
  hairBangs.scale.set(1.65, 0.68, 0.72);
  headGroup.add(hairBangs);

  if (isGirl) {
    const backHair = new THREE.Mesh(geos.hairBackGirl, hairMat);
    backHair.position.set(0, 0.26, -0.22);
    backHair.scale.set(1.22, 1.04, 0.68);
    headGroup.add(backHair);
  }

  for (const side of [-1, 1] as const) {
    const eye = new THREE.Mesh(geos.eye, eyeMat);
    eye.position.set(side * 0.145, 0.40, 0.365);
    eye.scale.set(0.95, 1.15, 0.65);
    headGroup.add(eye);

    const shine = new THREE.Mesh(geos.eyeShine, shineMat);
    shine.position.set(side * 0.132, 0.425, 0.405);
    headGroup.add(shine);
  }

  root.scale.setScalar(sc);

  return {
    root,
    hipsGroup,
    bodyGroup,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    headGroup,
    defaultHipsY
  };
}

/**
 * Returns the maximum number of active full-GLB skinned avatars allowed simultaneously
 * for the current adaptive performance tier (0 = Ultra-Fast .. 4 = Ultra).
 */
export function getGlbSlotBudgetForTier(tierIndex: number): {
  maxActiveGlb: number;
  wakeRadius: number;
  sleepRadius: number;
  maxMountsPerPass: number;
} {
  if (tierIndex <= 0) {
    return { maxActiveGlb: 12, wakeRadius: 34, sleepRadius: 46, maxMountsPerPass: 2 };
  }
  if (tierIndex === 1) {
    return { maxActiveGlb: 18, wakeRadius: 44, sleepRadius: 58, maxMountsPerPass: 3 };
  }
  if (tierIndex === 2) {
    return { maxActiveGlb: 26, wakeRadius: 56, sleepRadius: 72, maxMountsPerPass: 4 };
  }
  if (tierIndex === 3) {
    return { maxActiveGlb: 34, wakeRadius: 70, sleepRadius: 88, maxMountsPerPass: 5 };
  }
  return { maxActiveGlb: 44, wakeRadius: 90, sleepRadius: 112, maxMountsPerPass: 6 };
}
