import * as THREE from 'three';

export interface FadePropOptions {
  x?: number;
  z?: number;
  radius?: number;
  minY?: number;
  maxY?: number;
  targetOpacity?: number;
}

export interface SolidWallOptions {
  x: number;
  z: number;
  radius: number;
  buildingId?: string;
  closeFadeMaterials?: THREE.Material[];
}

interface MeshMaterialBinding {
  mesh: THREE.Mesh;
  origMaterial: THREE.Material | THREE.Material[];
  origRenderOrder: number;
  origOpacities: number[];
  fadeMaterial: THREE.Material | THREE.Material[] | null;
  isSwapped: boolean;
}

interface FadeObstacleEntry {
  id: number;
  root: THREE.Object3D;
  x: number;
  z: number;
  radius: number;
  minY: number;
  maxY: number;
  targetOpacity: number;
  meshes: THREE.Mesh[];
  bindings: MeshMaterialBinding[];
  currentOpacity: number;
  lastHitTime: number;
  isFading: boolean;
  isInterior: boolean;
}

interface SolidWallEntry {
  id: number;
  x: number;
  z: number;
  radius: number;
  buildingId: string | null;
  meshes: THREE.Mesh[];
  closeFadeMaterials: THREE.Material[];
  currentWallOpacity: number;
  lastCloseTime: number;
}

export interface CameraOcclusionUpdateParams {
  dt: number;
  elapsed: number;
  frameCount: number;
  raycastInterval: number;
  playerX: number;
  playerY: number;
  playerZ: number;
  pivotY: number;
  desiredCamPos: THREE.Vector3;
  isInterior: boolean;
  enabled: boolean;
  outSafeCamPos: THREE.Vector3;
}

// Pre-allocated scratch helpers (zero per-frame GC)
const _tmpBox = new THREE.Box3();
const _tmpSize = new THREE.Vector3();
const _tmpCenter = new THREE.Vector3();
const _rayOrigin = new THREE.Vector3();
const _rayDir = new THREE.Vector3();
const _rightVec = new THREE.Vector3();
const _upVec = new THREE.Vector3(0, 1, 0);
const _camToPivot = new THREE.Vector3();

/**
 * Fast squared distance from 2D point (px, pz) to 2D line segment (ax, az)-(bx, bz).
 */
function distSqPointToSegment2D(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number
): number {
  const abx = bx - ax;
  const abz = bz - az;
  const apx = px - ax;
  const apz = pz - az;
  const abLenSq = abx * abx + abz * abz;
  if (abLenSq < 1e-6) {
    return apx * apx + apz * apz;
  }
  let t = (apx * abx + apz * abz) / abLenSq;
  if (t < 0) t = 0;
  else if (t > 1) t = 1;
  const cx = ax + abx * t;
  const cz = az + abz * t;
  const dx = px - cx;
  const dz = pz - cz;
  return dx * dx + dz * dz;
}

/**
 * Checks if a mesh is a flat ground shadow / decal plane or already invisible helper
 * that should NOT be faded by the occlusion system.
 */
function isSkippedGroundOrShadowMesh(mesh: THREE.Mesh): boolean {
  if (!mesh.visible || !mesh.material) return true;
  if (mesh.userData?.noCameraFade || mesh.userData?.isContactShadow) return true;
  if ((mesh as THREE.InstancedMesh).isInstancedMesh) return true;

  const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
  if (!mat) return true;
  // Skip subtle already-transparent shadow/glow overlays with depthWrite disabled
  if (mat.transparent && mat.depthWrite === false && mat.opacity <= 0.52) {
    return true;
  }

  _tmpBox.setFromObject(mesh);
  if (_tmpBox.isEmpty()) return true;
  _tmpBox.getSize(_tmpSize);
  // Flat ground plane / rug / shadow circle near ground
  if (_tmpSize.y < 0.09 && _tmpBox.max.y < 0.35) {
    return true;
  }
  return false;
}

function getMaterialOpacity(mat: THREE.Material): number {
  return typeof mat.opacity === 'number' ? mat.opacity : 1.0;
}

function createFadeMaterialClone(orig: THREE.Material): THREE.Material {
  const clone = orig.clone();
  clone.transparent = true;
  clone.depthWrite = false;
  clone.opacity = getMaterialOpacity(orig);
  clone.needsUpdate = true;
  return clone;
}

function disposeMaterialOrArray(mat: THREE.Material | THREE.Material[] | null): void {
  if (!mat) return;
  if (Array.isArray(mat)) {
    for (let i = 0; i < mat.length; i++) {
      mat[i].dispose();
    }
  } else {
    mat.dispose();
  }
}

export class EraVerseCameraOcclusionSystem {
  private nextId = 1;
  private outdoorFadeEntries: FadeObstacleEntry[] = [];
  private interiorFadeEntries: FadeObstacleEntry[] = [];
  private fadeEntryById = new Map<number, FadeObstacleEntry>();
  private activeFadingIds = new Set<number>();

  private solidWallEntries: SolidWallEntry[] = [];
  private activeWallFadeEntries = new Set<SolidWallEntry>();

  private raycaster = new THREE.Raycaster();
  private cachedWallSafeDist: number | null = null;
  private cachedWallEntry: SolidWallEntry | null = null;
  private smoothedArmDist: number | null = null;

  // Scratch arrays reused across frames (zero GC)
  private shortlistFadeMeshes: THREE.Mesh[] = [];
  private shortlistWallMeshes: THREE.Mesh[] = [];
  private shortlistWallByMesh = new Map<THREE.Object3D, SolidWallEntry>();
  private hitEntryIdsThisTick = new Set<number>();
  private activeInteriorRoot: THREE.Object3D | null = null;

  public readonly defaultTargetOpacity = 0.2;
  private readonly releaseHysteresisSec = 0.14;

  /**
   * Register a logical prop group (palm tree, stylized tree, umbrella, bench,
   * monument, light pole, interior desk/shelf, etc.) so all of its parts fade
   * together cohesively to soft-ghost opacity when covering the player.
   */
  public registerFadeProp(
    root: THREE.Object3D,
    options?: FadePropOptions,
    isInterior = false
  ): number | null {
    if (!root || root.userData?.__eraverseFadeRegistered) return null;

    root.updateMatrixWorld(true);
    const meshes: THREE.Mesh[] = [];
    const bindings: MeshMaterialBinding[] = [];

    root.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;
      const mesh = obj as THREE.Mesh;
      if (mesh.userData?.__eraverseFadeEntryId !== undefined) return;
      if (isSkippedGroundOrShadowMesh(mesh)) return;

      const origMaterial = mesh.material;
      const origOpacities = Array.isArray(origMaterial)
        ? origMaterial.map(getMaterialOpacity)
        : [getMaterialOpacity(origMaterial)];

      meshes.push(mesh);
      bindings.push({
        mesh,
        origMaterial,
        origRenderOrder: mesh.renderOrder,
        origOpacities,
        fadeMaterial: null,
        isSwapped: false
      });
    });

    if (meshes.length === 0) return null;

    _tmpBox.setFromObject(root);
    if (_tmpBox.isEmpty()) return null;
    _tmpBox.getCenter(_tmpCenter);
    _tmpBox.getSize(_tmpSize);

    const computedRadius = Math.max(
      0.85,
      Math.hypot(_tmpSize.x * 0.5, _tmpSize.z * 0.5)
    );

    const id = this.nextId++;
    const entry: FadeObstacleEntry = {
      id,
      root,
      x: options?.x ?? _tmpCenter.x,
      z: options?.z ?? _tmpCenter.z,
      radius: options?.radius ?? computedRadius,
      minY: options?.minY ?? _tmpBox.min.y,
      maxY: options?.maxY ?? _tmpBox.max.y,
      targetOpacity: options?.targetOpacity ?? this.defaultTargetOpacity,
      meshes,
      bindings,
      currentOpacity: 1.0,
      lastHitTime: -10,
      isFading: false,
      isInterior
    };

    root.userData.__eraverseFadeRegistered = id;
    for (let i = 0; i < meshes.length; i++) {
      meshes[i].userData.__eraverseFadeEntryId = id;
    }

    if (isInterior) {
      this.interiorFadeEntries.push(entry);
    } else {
      this.outdoorFadeEntries.push(entry);
    }
    this.fadeEntryById.set(id, entry);
    return id;
  }

  /**
   * Register a solid structural wall cluster (campus building shell, stadium exterior,
   * North Avenue building, port warehouse, rock cliff) for smooth spring-arm camera pull-in.
   */
  public registerSolidWall(
    meshes: THREE.Mesh[],
    options: SolidWallOptions
  ): number | null {
    const validMeshes: THREE.Mesh[] = [];
    for (let i = 0; i < meshes.length; i++) {
      const m = meshes[i];
      if (!m || !m.isMesh || m.userData?.__eraverseWallRegistered) continue;
      m.userData.__eraverseWallRegistered = true;
      validMeshes.push(m);
    }
    if (validMeshes.length === 0) return null;

    const id = this.nextId++;
    this.solidWallEntries.push({
      id,
      x: options.x,
      z: options.z,
      radius: Math.max(2.0, options.radius),
      buildingId: options.buildingId ?? null,
      meshes: validMeshes,
      closeFadeMaterials: options.closeFadeMaterials ?? [],
      currentWallOpacity: 1.0,
      lastCloseTime: -10
    });
    return id;
  }

  /**
   * Automatically scans a district or scene subtree and registers logical child props
   * as either soft-ghost fadeables or solid spring-arm walls based on footprint size.
   * Skips terrain, water, flat curbs, sky domes, InstancedMeshes, and already-registered props.
   */
  public registerDistrictSubtree(
    root: THREE.Object3D,
    mode: 'auto' | 'softProp' | 'solidWall' = 'auto',
    excludeSet?: Set<THREE.Object3D>,
    minPropHeight = 0.42
  ): void {
    if (!root) return;
    root.updateMatrixWorld(true);

    const children = root.children;
    for (let i = 0; i < children.length; i++) {
      const child = children[i];
      if (!child || !child.visible) continue;
      if (child.userData?.noCameraFade) continue;
      if (excludeSet && excludeSet.has(child)) continue;
      if (child.userData?.__eraverseFadeRegistered || child.userData?.__eraverseWallRegistered) {
        continue;
      }
      if ((child as THREE.InstancedMesh).isInstancedMesh) continue;
      if ((child as THREE.Light).isLight || (child as THREE.Points).isPoints || (child as THREE.Sprite).isSprite) {
        continue;
      }

      _tmpBox.setFromObject(child);
      if (_tmpBox.isEmpty()) continue;
      _tmpBox.getSize(_tmpSize);
      _tmpBox.getCenter(_tmpCenter);

      const maxHoriz = Math.max(_tmpSize.x, _tmpSize.z);
      const minHoriz = Math.min(_tmpSize.x, _tmpSize.z);

      // Skip huge terrain/ocean slabs and low ground curbs/roads/markings
      if (maxHoriz > 78 || _tmpSize.y < minPropHeight || _tmpBox.max.y < 0.55) {
        continue;
      }

      // If this is a large container sub-group (like a row of buildings or street block),
      // recurse one level so individual props/buildings fade or pull-in independently.
      if (maxHoriz > 26 && child.children.length > 1) {
        this.registerDistrictSubtree(child, mode, excludeSet, minPropHeight);
        continue;
      }

      const isLargeSolidStructure =
        mode === 'solidWall' ||
        (mode === 'auto' && minHoriz >= 4.4 && _tmpSize.y >= 3.4 && maxHoriz >= 6.0);

      if (isLargeSolidStructure) {
        const wallMeshes: THREE.Mesh[] = [];
        child.traverse((o) => {
          if ((o as THREE.Mesh).isMesh && !isSkippedGroundOrShadowMesh(o as THREE.Mesh)) {
            wallMeshes.push(o as THREE.Mesh);
          }
        });
        if (wallMeshes.length > 0) {
          this.registerSolidWall(wallMeshes, {
            x: _tmpCenter.x,
            z: _tmpCenter.z,
            radius: Math.hypot(_tmpSize.x * 0.5, _tmpSize.z * 0.5) + 0.5
          });
        }
      } else {
        this.registerFadeProp(child, undefined, false);
      }
    }
  }

  /**
   * Indexes the active interior room's furniture, desks, pillars, bookshelves,
   * displays, and partitions so indoor props softly fade when blocking the player.
   * Skips floors, ceilings, outer perimeter walls, and NPC avatar rigs.
   */
  public setActiveInteriorRoom(
    roomRoot: THREE.Object3D | null,
    excludeNpcRoots?: THREE.Object3D[]
  ): void {
    if (roomRoot === this.activeInteriorRoot) return;

    // Immediately restore any active interior fades before switching rooms
    this.restoreAllInteriorFades();
    this.clearInteriorRegistry();
    this.activeInteriorRoot = roomRoot;
    this.smoothedArmDist = null;
    this.cachedWallSafeDist = null;
    this.cachedWallEntry = null;

    if (!roomRoot) return;

    // Also smoothly reset any outdoor fades while indoors
    this.restoreAllOutdoorFades();

    const excludeSet = new Set<THREE.Object3D>();
    if (excludeNpcRoots) {
      for (let i = 0; i < excludeNpcRoots.length; i++) {
        if (excludeNpcRoots[i]) excludeSet.add(excludeNpcRoots[i]);
      }
    }

    roomRoot.updateMatrixWorld(true);
    const scanInteriorContainer = (container: THREE.Object3D, depth: number) => {
      const kids = container.children;
      for (let i = 0; i < kids.length; i++) {
        const child = kids[i];
        if (!child || !child.visible) continue;
        if (excludeSet.has(child)) continue;
        if (child.userData?.__eraverseFadeRegistered) continue;
        if ((child as THREE.Light).isLight || (child as THREE.Points).isPoints || (child as THREE.Sprite).isSprite) {
          continue;
        }
        if ((child as THREE.InstancedMesh).isInstancedMesh) continue;

        _tmpBox.setFromObject(child);
        if (_tmpBox.isEmpty()) continue;
        _tmpBox.getSize(_tmpSize);

        const maxHoriz = Math.max(_tmpSize.x, _tmpSize.z);
        const minHoriz = Math.min(_tmpSize.x, _tmpSize.z);

        // Skip floor slabs, carpets, and high ceilings/light strips
        if (_tmpSize.y < 0.28 || _tmpBox.max.y < 0.45 || _tmpBox.min.y > 5.4) {
          continue;
        }
        // Skip outer perimeter structural room walls (very long & tall thin slabs)
        if (maxHoriz > 13.5 && _tmpSize.y > 3.6 && minHoriz < 1.6) {
          continue;
        }
        // If a nested container holds many furniture items (e.g., shop interior wrapper),
        // descend so each shelf/table/counter fades individually.
        if (depth < 2 && maxHoriz > 8.5 && child.children.length > 2) {
          scanInteriorContainer(child, depth + 1);
          continue;
        }

        this.registerFadeProp(
          child,
          { targetOpacity: this.defaultTargetOpacity },
          true
        );
      }
    };

    scanInteriorContainer(roomRoot, 0);
  }

  /**
   * Main per-frame update:
   * 1. Runs fast 2D corridor pre-filter + throttled multi-probe raycasts.
   * 2. Applies smooth damped spring-arm pull-in for solid walls (writing outSafeCamPos).
   * 3. Smoothly damps ghost opacity (~20%) on blocking soft props and restores original
   *    shared materials once clear.
   */
  public update(params: CameraOcclusionUpdateParams): void {
    const {
      dt,
      elapsed,
      frameCount,
      raycastInterval,
      playerX,
      playerY,
      playerZ,
      pivotY,
      desiredCamPos,
      isInterior,
      enabled,
      outSafeCamPos
    } = params;

    outSafeCamPos.copy(desiredCamPos);

    if (!enabled) {
      this.smoothedArmDist = null;
      this.cachedWallSafeDist = null;
      this.cachedWallEntry = null;
      this.stepFadeAnimations(dt, elapsed);
      return;
    }

    const desiredDx = desiredCamPos.x - playerX;
    const desiredDy = desiredCamPos.y - pivotY;
    const desiredDz = desiredCamPos.z - playerZ;
    const desiredDist = Math.hypot(desiredDx, desiredDy, desiredDz);

    if (desiredDist < 0.15) {
      this.stepFadeAnimations(dt, elapsed);
      return;
    }

    const invDesiredDist = 1 / desiredDist;
    const dirX = desiredDx * invDesiredDist;
    const dirY = desiredDy * invDesiredDist;
    const dirZ = desiredDz * invDesiredDist;

    const shouldRunRaycast =
      raycastInterval <= 1 || frameCount % raycastInterval === 0;

    // ------------------------------------------------------------------------
    // 1. SOLID WALL SPRING-ARM CHECK (Outdoors)
    // ------------------------------------------------------------------------
    if (!isInterior) {
      if (shouldRunRaycast) {
        this.shortlistWallMeshes.length = 0;
        this.shortlistWallByMesh.clear();

        for (let i = 0; i < this.solidWallEntries.length; i++) {
          const w = this.solidWallEntries[i];
          const thresh = w.radius + 1.4;
          const dSq = distSqPointToSegment2D(
            w.x,
            w.z,
            playerX,
            playerZ,
            desiredCamPos.x,
            desiredCamPos.z
          );
          if (dSq <= thresh * thresh) {
            for (let m = 0; m < w.meshes.length; m++) {
              const mesh = w.meshes[m];
              if (mesh.visible) {
                this.shortlistWallMeshes.push(mesh);
                this.shortlistWallByMesh.set(mesh, w);
              }
            }
          }
        }

        if (this.shortlistWallMeshes.length > 0) {
          _rayOrigin.set(playerX, pivotY, playerZ);
          _rayDir.set(dirX, dirY, dirZ);
          this.raycaster.set(_rayOrigin, _rayDir);
          this.raycaster.near = 0.25;
          this.raycaster.far = desiredDist;
          const wallHits = this.raycaster.intersectObjects(this.shortlistWallMeshes, false);
          if (wallHits.length > 0) {
            const closestHit = wallHits[0];
            this.cachedWallSafeDist = Math.max(1.55, closestHit.distance - 0.45);
            this.cachedWallEntry = this.shortlistWallByMesh.get(closestHit.object) ?? null;
          } else {
            this.cachedWallSafeDist = null;
            this.cachedWallEntry = null;
          }
        } else {
          this.cachedWallSafeDist = null;
          this.cachedWallEntry = null;
        }
      }

      const targetArmDist =
        this.cachedWallSafeDist !== null && this.cachedWallSafeDist < desiredDist
          ? this.cachedWallSafeDist
          : desiredDist;

      if (this.smoothedArmDist === null) {
        this.smoothedArmDist = targetArmDist;
      } else {
        // Fast pull-in so walls never hide the player; smooth gentle release back out
        const armLambda = targetArmDist < this.smoothedArmDist ? 18 : 7;
        this.smoothedArmDist = THREE.MathUtils.damp(
          this.smoothedArmDist,
          targetArmDist,
          armLambda,
          dt
        );
      }

      if (this.smoothedArmDist < desiredDist - 0.02) {
        outSafeCamPos.set(
          playerX + dirX * this.smoothedArmDist,
          Math.max(playerY + 1.05, pivotY + dirY * this.smoothedArmDist),
          playerZ + dirZ * this.smoothedArmDist
        );
        // If pulled very close to a building doorway/overhang, gently soften its wall trim too
        if (
          this.cachedWallEntry &&
          this.cachedWallEntry.closeFadeMaterials.length > 0 &&
          this.smoothedArmDist < 4.5
        ) {
          this.cachedWallEntry.lastCloseTime = elapsed;
          this.activeWallFadeEntries.add(this.cachedWallEntry);
        }
      }
    } else {
      this.smoothedArmDist = null;
      this.cachedWallSafeDist = null;
      this.cachedWallEntry = null;
    }

    // ------------------------------------------------------------------------
    // 2. SOFT-GHOST OBSTACLE FADE CHECK (Trees, Palms, Props & Interior Items)
    // ------------------------------------------------------------------------
    if (shouldRunRaycast) {
      const entries = isInterior ? this.interiorFadeEntries : this.outdoorFadeEntries;
      this.shortlistFadeMeshes.length = 0;
      this.hitEntryIdsThisTick.clear();

      const actualCamX = outSafeCamPos.x;
      const actualCamY = outSafeCamPos.y;
      const actualCamZ = outSafeCamPos.z;
      const minSegY = Math.min(playerY + 0.35, actualCamY) - 0.5;
      const maxSegY = Math.max(playerY + 2.35, actualCamY) + 0.8;

      for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        if (!entry.root.visible) continue;
        if (entry.maxY < minSegY || entry.minY > maxSegY) continue;

        const corridorPad = entry.radius + 1.15;
        const dSq = distSqPointToSegment2D(
          entry.x,
          entry.z,
          playerX,
          playerZ,
          actualCamX,
          actualCamZ
        );
        if (dSq > corridorPad * corridorPad) continue;

        // Lens proximity guard: if camera is sitting directly inside foliage/canopy,
        // immediately ghost this prop even if a narrow ray passes under its leaves.
        const camDx = entry.x - actualCamX;
        const camDz = entry.z - actualCamZ;
        const lensRadius = entry.radius + 0.7;
        if (
          camDx * camDx + camDz * camDz < lensRadius * lensRadius &&
          actualCamY >= entry.minY - 0.3 &&
          actualCamY <= entry.maxY + 0.5
        ) {
          this.hitEntryIdsThisTick.add(entry.id);
          continue;
        }

        for (let m = 0; m < entry.meshes.length; m++) {
          const mesh = entry.meshes[m];
          if (mesh.visible) {
            this.shortlistFadeMeshes.push(mesh);
          }
        }
      }

      if (this.shortlistFadeMeshes.length > 0) {
        _camToPivot.set(
          actualCamX - playerX,
          actualCamY - pivotY,
          actualCamZ - playerZ
        );
        const segLen = _camToPivot.length();

        if (segLen > 0.35) {
          // Horizontal right vector perpendicular to camera sightline for shoulder probes
          _rightVec.crossVectors(_camToPivot, _upVec);
          if (_rightVec.lengthSq() > 1e-5) {
            _rightVec.normalize();
          } else {
            _rightVec.set(1, 0, 0);
          }

          // Multi-probe sightline bundle: torso center, head, left/right shoulders
          const runProbe = (ox: number, oy: number, oz: number) => {
            _rayOrigin.set(ox, oy, oz);
            _rayDir.set(actualCamX - ox, actualCamY - oy, actualCamZ - oz);
            const len = _rayDir.length();
            if (len < 0.35) return;
            _rayDir.multiplyScalar(1 / len);
            this.raycaster.set(_rayOrigin, _rayDir);
            this.raycaster.near = 0.12;
            this.raycaster.far = len;
            const hits = this.raycaster.intersectObjects(this.shortlistFadeMeshes, false);
            for (let h = 0; h < hits.length; h++) {
              const entryId = hits[h].object.userData?.__eraverseFadeEntryId;
              if (typeof entryId === 'number') {
                this.hitEntryIdsThisTick.add(entryId);
              }
            }
          };

          // Probe 1: Lower torso / crouch-crawl height
          runProbe(playerX, playerY + 0.72, playerZ);
          // Probe 2: Torso center
          runProbe(playerX, playerY + 1.35, playerZ);
          // Probe 3: Head / upper silhouette
          runProbe(playerX, playerY + 2.1, playerZ);
          // Probe 4 & 5: Shoulder width probes (eliminates half-body occlusion on thin trunks/posts)
          const shoulderOffset = 0.52;
          runProbe(
            playerX + _rightVec.x * shoulderOffset,
            playerY + 1.55,
            playerZ + _rightVec.z * shoulderOffset
          );
          runProbe(
            playerX - _rightVec.x * shoulderOffset,
            playerY + 1.55,
            playerZ - _rightVec.z * shoulderOffset
          );
        }
      }

      // Mark all hit prop groups active with current timestamp
      this.hitEntryIdsThisTick.forEach((entryId) => {
        const entry = this.fadeEntryById.get(entryId);
        if (!entry) return;
        entry.lastHitTime = elapsed;
        entry.isFading = true;
        this.activeFadingIds.add(entryId);
      });
    }

    // ------------------------------------------------------------------------
    // 3. SMOOTH OPACITY DAMPING & ORIGINAL MATERIAL RESTORATION
    // ------------------------------------------------------------------------
    this.stepFadeAnimations(dt, elapsed);
  }

  private stepFadeAnimations(dt: number, elapsed: number): void {
    // Soft-ghost prop fade transitions
    if (this.activeFadingIds.size > 0) {
      const toRemove: number[] = [];
      this.activeFadingIds.forEach((entryId) => {
        const entry = this.fadeEntryById.get(entryId);
        if (!entry) {
          toRemove.push(entryId);
          return;
        }

        const stillBlocked = elapsed - entry.lastHitTime <= this.releaseHysteresisSec;
        const desiredOpacity = stillBlocked ? entry.targetOpacity : 1.0;
        const fadeLambda = stillBlocked ? 15 : 10;

        entry.currentOpacity = THREE.MathUtils.damp(
          entry.currentOpacity,
          desiredOpacity,
          fadeLambda,
          dt
        );

        if (!stillBlocked && entry.currentOpacity >= 0.988) {
          entry.currentOpacity = 1.0;
          entry.isFading = false;
          this.restoreEntryMaterials(entry);
          toRemove.push(entryId);
        } else {
          this.applyEntryOpacity(entry, entry.currentOpacity);
        }
      });

      for (let i = 0; i < toRemove.length; i++) {
        this.activeFadingIds.delete(toRemove[i]);
      }
    }

    // Close-range building doorway wall trim fade transitions
    if (this.activeWallFadeEntries.size > 0) {
      const doneWalls: SolidWallEntry[] = [];
      this.activeWallFadeEntries.forEach((w) => {
        const stillClose = elapsed - w.lastCloseTime <= 0.16;
        const targetOp = stillClose ? 0.3 : 1.0;
        w.currentWallOpacity = THREE.MathUtils.damp(
          w.currentWallOpacity,
          targetOp,
          stillClose ? 14 : 10,
          dt
        );
        if (!stillClose && w.currentWallOpacity >= 0.99) {
          w.currentWallOpacity = 1.0;
          for (let m = 0; m < w.closeFadeMaterials.length; m++) {
            w.closeFadeMaterials[m].opacity = 1.0;
          }
          doneWalls.push(w);
        } else {
          for (let m = 0; m < w.closeFadeMaterials.length; m++) {
            w.closeFadeMaterials[m].opacity = w.currentWallOpacity;
          }
        }
      });
      for (let i = 0; i < doneWalls.length; i++) {
        this.activeWallFadeEntries.delete(doneWalls[i]);
      }
    }
  }

  private applyEntryOpacity(entry: FadeObstacleEntry, opacityFactor: number): void {
    const clamped = Math.max(0.08, Math.min(1.0, opacityFactor));
    for (let i = 0; i < entry.bindings.length; i++) {
      const b = entry.bindings[i];
      if (!b.isSwapped) {
        if (!b.fadeMaterial) {
          if (Array.isArray(b.origMaterial)) {
            b.fadeMaterial = b.origMaterial.map(createFadeMaterialClone);
          } else {
            b.fadeMaterial = createFadeMaterialClone(b.origMaterial);
          }
        }
        b.mesh.material = b.fadeMaterial;
        b.mesh.renderOrder = 2;
        b.isSwapped = true;
      }

      if (Array.isArray(b.fadeMaterial)) {
        for (let m = 0; m < b.fadeMaterial.length; m++) {
          b.fadeMaterial[m].opacity = Math.min(b.origOpacities[m], clamped);
        }
      } else if (b.fadeMaterial) {
        b.fadeMaterial.opacity = Math.min(b.origOpacities[0], clamped);
      }
    }
  }

  private restoreEntryMaterials(entry: FadeObstacleEntry): void {
    for (let i = 0; i < entry.bindings.length; i++) {
      const b = entry.bindings[i];
      if (b.isSwapped) {
        b.mesh.material = b.origMaterial;
        b.mesh.renderOrder = b.origRenderOrder;
        b.isSwapped = false;
      }
    }
  }

  private restoreAllOutdoorFades(): void {
    for (let i = 0; i < this.outdoorFadeEntries.length; i++) {
      const e = this.outdoorFadeEntries[i];
      if (e.isFading || e.currentOpacity < 0.999) {
        e.currentOpacity = 1.0;
        e.isFading = false;
        e.lastHitTime = -10;
        this.restoreEntryMaterials(e);
        this.activeFadingIds.delete(e.id);
      }
    }
  }

  private restoreAllInteriorFades(): void {
    for (let i = 0; i < this.interiorFadeEntries.length; i++) {
      const e = this.interiorFadeEntries[i];
      e.currentOpacity = 1.0;
      e.isFading = false;
      e.lastHitTime = -10;
      this.restoreEntryMaterials(e);
      this.activeFadingIds.delete(e.id);
    }
  }

  private clearInteriorRegistry(): void {
    for (let i = 0; i < this.interiorFadeEntries.length; i++) {
      const e = this.interiorFadeEntries[i];
      this.restoreEntryMaterials(e);
      delete e.root.userData.__eraverseFadeRegistered;
      for (let m = 0; m < e.meshes.length; m++) {
        delete e.meshes[m].userData.__eraverseFadeEntryId;
      }
      for (let b = 0; b < e.bindings.length; b++) {
        disposeMaterialOrArray(e.bindings[b].fadeMaterial);
        e.bindings[b].fadeMaterial = null;
      }
      this.fadeEntryById.delete(e.id);
      this.activeFadingIds.delete(e.id);
    }
    this.interiorFadeEntries.length = 0;
  }

  /**
   * Restores and unregisters all outdoor soft-ghost fade props (used when switching
   * dynamic arena presets inside Hamster Paintball).
   */
  public clearOutdoorProps(): void {
    this.restoreAllOutdoorFades();
    for (let i = 0; i < this.outdoorFadeEntries.length; i++) {
      const e = this.outdoorFadeEntries[i];
      delete e.root.userData.__eraverseFadeRegistered;
      for (let m = 0; m < e.meshes.length; m++) {
        delete e.meshes[m].userData.__eraverseFadeEntryId;
      }
      for (let b = 0; b < e.bindings.length; b++) {
        disposeMaterialOrArray(e.bindings[b].fadeMaterial);
        e.bindings[b].fadeMaterial = null;
      }
      this.fadeEntryById.delete(e.id);
      this.activeFadingIds.delete(e.id);
    }
    this.outdoorFadeEntries.length = 0;
  }

  public dispose(): void {
    this.restoreAllOutdoorFades();
    this.clearInteriorRegistry();

    for (let i = 0; i < this.outdoorFadeEntries.length; i++) {
      const e = this.outdoorFadeEntries[i];
      for (let b = 0; b < e.bindings.length; b++) {
        disposeMaterialOrArray(e.bindings[b].fadeMaterial);
        e.bindings[b].fadeMaterial = null;
      }
    }
    this.outdoorFadeEntries.length = 0;
    this.fadeEntryById.clear();
    this.activeFadingIds.clear();
    this.solidWallEntries.length = 0;
    this.activeWallFadeEntries.clear();
    this.shortlistFadeMeshes.length = 0;
    this.shortlistWallMeshes.length = 0;
    this.shortlistWallByMesh.clear();
  }
}
