import * as THREE from 'three';
import { createSpeechBubbleSprite } from './eraverseFeatures';
import {
  createCustomizedGlbAvatar,
  type GlbAnimState,
  type GlbAvatarController
} from './eraverseGlbCharacters';
import {
  createLightweightAvatarProxy,
  getGlbSlotBudgetForTier,
  type LightweightAvatarProxyRig
} from './eraversePerfOptimizers';
import { PetSpeciesId } from './eraverseQuestsAndLife';
import {
  buildCompanionPet3D,
  CompanionPetRig,
  updateCompanionPet
} from './eraverseWorldUpgrades';

export interface RemotePeerAvatarConfig {
  gender: string;
  shirtColor: string;
  skinTone: string;
  hairColor: string;
  hairStyle?: string;
  accessory?: string;
  hatType?: string;
  bagType?: string;
  bodyType?: string;
  clothingType?: string;
  pantsColor?: string;
  beltType?: string;
  vehicleType?: string;
  cohort?: string;
  role?: string;
}

export interface RemotePeerState {
  peerId: string;
  userId: string;
  name: string;
  role: string;
  cohort: string;
  zone: string; // 'campus' or building id
  x: number;
  y: number;
  z: number;
  rotY: number;
  moving: boolean;
  sprinting: boolean;
  sitting: boolean;
  emote: string;
  pet: PetSpeciesId | null;
  petName: string;
  avatar: RemotePeerAvatarConfig;
}

export type CompactPeerMoveTuple = [string, number, number, number, number, number];

export interface LivePeerSummary {
  peerId: string;
  name: string;
  cohort: string;
  zone: string;
  x: number;
  z: number;
  pet: PetSpeciesId | null;
}

interface RemotePeerSceneEntry {
  state: RemotePeerState;
  root: THREE.Group;
  proxyRig: LightweightAvatarProxyRig;
  nameplateSprite: THREE.Sprite;
  glb: GlbAvatarController | null;
  glbMounted: boolean;
  petRig: CompanionPetRig | null;
  petSpecies: PetSpeciesId | null;
  targetPos: THREE.Vector3;
  targetRotY: number;
  walkCycle: number;
  speechSprite: THREE.Sprite | null;
  speechTimer: number;
  animAccumDt: number;
}

function createPeerNameplateSprite(name: string, cohort: string): THREE.Sprite {
  const c = document.createElement('canvas');
  c.width = 360;
  c.height = 72;
  const ctx = c.getContext('2d')!;
  const label = (name || 'Classmate').trim().slice(0, 22);
  const isTeacher = /teacher|admin|faculty/i.test(cohort || '');

  ctx.font = '800 28px Plus Jakarta Sans, Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(15, 23, 42, 0.9)';
  ctx.shadowBlur = 9;
  ctx.lineJoin = 'round';
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.8)';
  ctx.strokeText(label, 180, 36);
  ctx.fillStyle = isTeacher ? '#fde68a' : '#ffffff';
  ctx.fillText(label, 180, 36);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true, depthWrite: false })
  );
  sprite.scale.set(2.0, 0.4, 1);
  sprite.position.set(0, 3.45, 0);
  return sprite;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export class EraVerseMultiplayerClient {
  private ws: WebSocket | null = null;
  private reconnectTimer: number | null = null;
  private reconnectAttempt = 0;
  private disposed = false;
  private lastMoveSentAt = 0;
  private moveSeq = 0;
  private lastSentZone = '';
  private lastSentX = NaN;
  private lastSentY = NaN;
  private lastSentZ = NaN;
  private lastSentRotY = NaN;
  private lastSentFlags = -1;
  private localPeerId = '';
  private joinPayload: Omit<RemotePeerState, 'peerId'> | null = null;

  public onSnapshot?: (selfPeerId: string, peers: RemotePeerState[]) => void;
  public onPeerJoin?: (peer: RemotePeerState) => void;
  public onPeerUpdate?: (peer: RemotePeerState) => void;
  public onPeerBatch?: (zone: string, tuples: CompactPeerMoveTuple[]) => void;
  public onPeerZone?: (
    peerId: string,
    zone: string,
    x: number,
    y: number,
    z: number,
    rotY: number
  ) => void;
  public onPeerLeave?: (peerId: string) => void;
  public onPeerChat?: (peerId: string, name: string, text: string) => void;
  public onPeerEmote?: (peerId: string, emote: string) => void;
  public onConnectionChange?: (connected: boolean, count: number) => void;

  public connect(initial: Omit<RemotePeerState, 'peerId'>) {
    this.joinPayload = initial;
    this.disposed = false;
    this.openSocket();
  }

  private openSocket() {
    if (this.disposed || typeof window === 'undefined') return;
    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/eraverse-ws`;
      const ws = new WebSocket(wsUrl);
      this.ws = ws;

      ws.onopen = () => {
        this.reconnectAttempt = 0;
        this.moveSeq = 0;
        this.lastSentZone = '';
        if (this.joinPayload && ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'eraverse:join', ...this.joinPayload }));
        }
      };

      ws.onmessage = (ev) => {
        try {
          const msg = JSON.parse(String(ev.data || '{}'));
          const t = String(msg?.type || '');
          if (t === 'eraverse:batch' && Array.isArray(msg.p)) {
            const zone = String(msg.z || 'campus');
            const filtered = (msg.p as CompactPeerMoveTuple[]).filter(
              (item) => Array.isArray(item) && item[0] !== this.localPeerId
            );
            if (filtered.length > 0) {
              this.onPeerBatch?.(zone, filtered);
            }
          } else if (t === 'eraverse:peer_zone' && msg.peerId) {
            if (msg.peerId !== this.localPeerId) {
              this.onPeerZone?.(
                String(msg.peerId),
                String(msg.zone || 'campus'),
                Number(msg.x) || 0,
                Number(msg.y) || 0,
                Number(msg.z) || 0,
                Number(msg.rotY) || 0
              );
            }
          } else if (t === 'eraverse:snapshot') {
            this.localPeerId = String(msg.selfPeerId || '');
            const peers = Array.isArray(msg.peers) ? (msg.peers as RemotePeerState[]) : [];
            const others = peers.filter((p) => p.peerId !== this.localPeerId);
            this.onSnapshot?.(this.localPeerId, others);
            this.onConnectionChange?.(true, others.length + 1);
          } else if (t === 'eraverse:peer_join' && msg.peer) {
            if (msg.peer.peerId !== this.localPeerId) {
              this.onPeerJoin?.(msg.peer as RemotePeerState);
            }
          } else if (t === 'eraverse:peer_update' && msg.peer) {
            if (msg.peer.peerId !== this.localPeerId) {
              this.onPeerUpdate?.(msg.peer as RemotePeerState);
            }
          } else if (t === 'eraverse:peer_leave' && msg.peerId) {
            this.onPeerLeave?.(String(msg.peerId));
          } else if (t === 'eraverse:chat' && msg.peerId && msg.text) {
            if (msg.peerId !== this.localPeerId) {
              this.onPeerChat?.(
                String(msg.peerId),
                String(msg.name || 'Classmate'),
                String(msg.text)
              );
            }
          } else if (t === 'eraverse:emote' && msg.peerId && msg.emote) {
            if (msg.peerId !== this.localPeerId) {
              this.onPeerEmote?.(String(msg.peerId), String(msg.emote));
            }
          }
        } catch {}
      };

      ws.onclose = () => {
        this.ws = null;
        this.onConnectionChange?.(false, 1);
        if (!this.disposed) {
          const delay = Math.min(12000, 1200 * Math.pow(1.6, this.reconnectAttempt++));
          this.reconnectTimer = window.setTimeout(() => this.openSocket(), delay);
        }
      };

      ws.onerror = () => {
        // Handled cleanly by onclose reconnect
      };
    } catch {}
  }

  public sendMove(payload: {
    zone: string;
    x: number;
    y: number;
    z: number;
    rotY: number;
    moving: boolean;
    sprinting: boolean;
    sitting: boolean;
  }) {
    if (this.joinPayload) {
      Object.assign(this.joinPayload, payload);
    }
    const now = performance.now();
    const flags =
      (payload.moving ? 1 : 0) |
      (payload.sprinting ? 2 : 0) |
      (payload.sitting ? 4 : 0);

    const zoneChanged = payload.zone !== this.lastSentZone;
    const flagsChanged = flags !== this.lastSentFlags;
    const moved =
      Math.abs(payload.x - this.lastSentX) > 0.025 ||
      Math.abs(payload.y - this.lastSentY) > 0.025 ||
      Math.abs(payload.z - this.lastSentZ) > 0.025 ||
      Math.abs(payload.rotY - this.lastSentRotY) > 0.025;

    const elapsedMs = now - this.lastMoveSentAt;
    // Zone transitions send immediately; movement sends up to 25 Hz (40ms); idle sends 1.8s keepalive
    if (!zoneChanged && !flagsChanged) {
      if (moved) {
        if (elapsedMs < 40) return; // ~25 Hz ultra low-latency cap
      } else {
        if (elapsedMs < 1800) return; // idle keepalive heartbeat
      }
    }

    this.lastMoveSentAt = now;
    this.lastSentZone = payload.zone;
    this.lastSentX = payload.x;
    this.lastSentY = payload.y;
    this.lastSentZ = payload.z;
    this.lastSentRotY = payload.rotY;
    this.lastSentFlags = flags;

    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(
        JSON.stringify({
          type: 'eraverse:move',
          seq: ++this.moveSeq,
          zone: payload.zone,
          x: round2(payload.x),
          y: round2(payload.y),
          z: round2(payload.z),
          rotY: round2(payload.rotY),
          f: flags
        })
      );
    }
  }

  public sendProfileUpdate(patch: {
    avatar?: RemotePeerAvatarConfig;
    pet?: PetSpeciesId | null;
    petName?: string;
    name?: string;
  }) {
    if (this.joinPayload) {
      if (patch.avatar) this.joinPayload.avatar = patch.avatar;
      if (patch.pet !== undefined) this.joinPayload.pet = patch.pet;
      if (patch.petName !== undefined) this.joinPayload.petName = patch.petName;
      if (patch.name) this.joinPayload.name = patch.name;
    }
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'eraverse:profile', ...patch }));
    }
  }

  public sendEmote(emote: string) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'eraverse:emote', emote }));
    }
  }

  public sendChat(text: string) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'eraverse:chat', text }));
    }
  }

  public dispose() {
    this.disposed = true;
    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      try {
        this.ws.close();
      } catch {}
      this.ws = null;
    }
  }
}

export class RemotePeerSceneManager {
  private scene: THREE.Scene;
  private entries = new Map<string, RemotePeerSceneEntry>();
  private tempVec = new THREE.Vector3();
  private activeGlbCount = 0;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
  }

  public getActiveGlbCount(): number {
    return this.activeGlbCount;
  }

  public setSnapshot(peers: RemotePeerState[]) {
    const incomingIds = new Set(peers.map((p) => p.peerId));
    for (const id of Array.from(this.entries.keys())) {
      if (!incomingIds.has(id)) {
        this.removePeer(id);
      }
    }
    peers.forEach((p) => this.upsertPeer(p));
  }

  public applyCompactBatch(zone: string, tuples: CompactPeerMoveTuple[]) {
    for (let i = 0; i < tuples.length; i++) {
      const [peerId, x, y, z, rotY, flags] = tuples[i];
      const entry = this.entries.get(peerId);
      if (!entry) continue;
      entry.state.zone = zone;
      entry.state.x = x;
      entry.state.y = y;
      entry.state.z = z;
      entry.state.rotY = rotY;
      entry.state.moving = (flags & 1) !== 0;
      entry.state.sprinting = (flags & 2) !== 0;
      entry.state.sitting = (flags & 4) !== 0;
      entry.targetPos.set(x, y, z);
      entry.targetRotY = rotY;
    }
  }

  public applyPeerZone(
    peerId: string,
    zone: string,
    x: number,
    y: number,
    z: number,
    rotY: number
  ) {
    const entry = this.entries.get(peerId);
    if (!entry) return;
    entry.state.zone = zone;
    entry.state.x = x;
    entry.state.y = y;
    entry.state.z = z;
    entry.state.rotY = rotY;
    entry.targetPos.set(x, y, z);
    entry.targetRotY = rotY;
    // Snap cleanly across zone teleport boundaries so peer never streaks across map
    entry.root.position.set(x, y, z);
    entry.root.rotation.y = rotY;
  }

  public upsertPeer(peer: RemotePeerState) {
    const existing = this.entries.get(peer.peerId);
    if (!existing) {
      const root = new THREE.Group();
      root.position.set(peer.x, peer.y, peer.z);
      root.rotation.y = peer.rotY;

      const proxyRig = createLightweightAvatarProxy({
        shirtColor: peer.avatar?.shirtColor || '#2563EB',
        pantsColor: peer.avatar?.pantsColor || '#1E293B',
        skinColor: peer.avatar?.skinTone || '#F5CBA7',
        hairColor: peer.avatar?.hairColor || '#1E293B',
        gender: peer.avatar?.gender,
        scale: 1.0
      });
      root.add(proxyRig.root);

      const nameplateSprite = createPeerNameplateSprite(peer.name, peer.cohort || 'Student');
      root.add(nameplateSprite);

      this.scene.add(root);

      let petRig: CompanionPetRig | null = null;
      if (peer.pet) {
        petRig = buildCompanionPet3D(peer.pet, peer.petName || undefined);
        petRig.root.position.set(peer.x - 1.3, peer.y, peer.z - 1.3);
        this.scene.add(petRig.root);
      }

      this.entries.set(peer.peerId, {
        state: { ...peer },
        root,
        proxyRig,
        nameplateSprite,
        glb: null,
        glbMounted: false,
        petRig,
        petSpecies: peer.pet || null,
        targetPos: new THREE.Vector3(peer.x, peer.y, peer.z),
        targetRotY: peer.rotY,
        walkCycle: 0,
        speechSprite: null,
        speechTimer: 0,
        animAccumDt: 0
      });
      return;
    }

    const avatarChanged =
      peer.avatar &&
      JSON.stringify(peer.avatar) !== JSON.stringify(existing.state.avatar);

    existing.state = { ...existing.state, ...peer };
    existing.targetPos.set(peer.x, peer.y, peer.z);
    existing.targetRotY = peer.rotY;

    // If peer customized outfit/appearance, rebuild their GLB on next proximity tick
    if (avatarChanged && existing.glbMounted) {
      this.releasePeerGlb(existing);
    }

    // Sync companion pet change
    if (peer.pet !== existing.petSpecies) {
      if (existing.petRig) {
        this.scene.remove(existing.petRig.root);
        existing.petRig = null;
      }
      existing.petSpecies = peer.pet || null;
      if (peer.pet) {
        const newPet = buildCompanionPet3D(peer.pet, peer.petName || undefined);
        newPet.root.position.copy(existing.root.position).add(new THREE.Vector3(-1.2, 0, -1.2));
        this.scene.add(newPet.root);
        existing.petRig = newPet;
      }
    }
  }

  private mountPeerGlb(entry: RemotePeerSceneEntry) {
    if (entry.glbMounted) return;
    const peer = entry.state;
    const glb = createCustomizedGlbAvatar(
      {
        id: peer.userId || peer.peerId,
        name: peer.name,
        cohort: peer.cohort,
        gender: peer.avatar?.gender,
        shirtColor: peer.avatar?.shirtColor,
        skinTone: peer.avatar?.skinTone,
        hairColor: peer.avatar?.hairColor,
        accessoryType: peer.avatar?.accessory,
        hatType: peer.avatar?.hatType,
        bagType: peer.avatar?.bagType,
        allowShopGear: true,
        pantsColor: peer.avatar?.pantsColor,
        bodyType: peer.avatar?.bodyType,
        vehicleType: peer.avatar?.vehicleType
      },
      {
        targetHeight: 3.18,
        priority: 'high',
        onReady: () => {
          if (entry.glb === glb) {
            entry.proxyRig.root.visible = false;
          }
        }
      }
    );
    entry.root.add(glb.container);
    entry.glb = glb;
    entry.glbMounted = true;
    if (glb.isLoaded()) {
      entry.proxyRig.root.visible = false;
    }
    this.activeGlbCount++;
  }

  private releasePeerGlb(entry: RemotePeerSceneEntry) {
    if (!entry.glbMounted) return;
    if (entry.glb) {
      entry.root.remove(entry.glb.container);
      entry.glb.dispose();
      entry.glb = null;
    }
    entry.glbMounted = false;
    entry.proxyRig.root.visible = true;
    this.activeGlbCount = Math.max(0, this.activeGlbCount - 1);
  }

  public removePeer(peerId: string) {
    const entry = this.entries.get(peerId);
    if (!entry) return;
    this.releasePeerGlb(entry);
    entry.nameplateSprite.material.map?.dispose();
    entry.nameplateSprite.material.dispose();
    if (entry.speechSprite) {
      entry.speechSprite.material.map?.dispose();
      entry.speechSprite.material.dispose();
    }
    this.scene.remove(entry.root);
    if (entry.petRig) {
      this.scene.remove(entry.petRig.root);
    }
    this.entries.delete(peerId);
  }

  public triggerPeerEmote(peerId: string, emote: string) {
    const entry = this.entries.get(peerId);
    if (!entry) return;
    entry.state.emote = emote;
  }

  public showPeerSpeech(peerId: string, name: string, text: string) {
    const entry = this.entries.get(peerId);
    if (!entry) return;
    if (entry.speechSprite) {
      entry.root.remove(entry.speechSprite);
      entry.speechSprite.material.map?.dispose();
      entry.speechSprite.material.dispose();
    }
    const sprite = createSpeechBubbleSprite(name, text, false);
    sprite.position.set(0, 3.85, 0);
    entry.root.add(sprite);
    entry.speechSprite = sprite;
    entry.speechTimer = 6.5;
  }

  public getLiveSummaries(): LivePeerSummary[] {
    const out: LivePeerSummary[] = [];
    this.entries.forEach((entry) => {
      out.push({
        peerId: entry.state.peerId,
        name: entry.state.name,
        cohort: entry.state.cohort,
        zone: entry.state.zone,
        x: entry.root.position.x,
        z: entry.root.position.z,
        pet: entry.petSpecies
      });
    });
    return out;
  }

  public update(
    dt: number,
    elapsed: number,
    localZone: string,
    playerX = 0,
    playerZ = 0,
    tierIndex = 3,
    frameCount = 0
  ) {
    const budget = getGlbSlotBudgetForTier(tierIndex);
    let mountsThisTick = 0;
    let idx = 0;

    this.entries.forEach((entry) => {
      idx++;
      const sameZone = entry.state.zone === localZone;
      entry.root.visible = sameZone;
      if (entry.petRig) {
        entry.petRig.root.visible = sameZone;
      }
      if (!sameZone) {
        // Release off-zone GLB skeletons so classmates in other rooms consume 0 GPU skinning
        if (entry.glbMounted) {
          this.releasePeerGlb(entry);
        }
        return;
      }

      const distToLocal = Math.hypot(
        entry.root.position.x - playerX,
        entry.root.position.z - playerZ
      );

      // Lazy-activate full detailed GLB for nearby online peers (staggered to avoid spikes)
      if (!entry.glbMounted) {
        if (
          distToLocal <= budget.wakeRadius &&
          this.activeGlbCount < budget.maxActiveGlb &&
          mountsThisTick < budget.maxMountsPerPass
        ) {
          this.mountPeerGlb(entry);
          mountsThisTick++;
        }
      } else if (distToLocal > budget.sleepRadius) {
        this.releasePeerGlb(entry);
      }

      const isPeerInBeachOrBoatZone =
        entry.targetPos.z > 78 ||
        (entry.targetPos.x > 92 && entry.targetPos.z > -92 && entry.targetPos.z < 140) ||
        entry.state.zone !== 'campus';
      const isPeerOnSailingBoat =
        entry.targetPos.z > 147.5 && entry.targetPos.y > 0.65 && entry.targetPos.y < 2.2;

      let desiredX = entry.targetPos.x;
      let desiredZ = entry.targetPos.z;
      if (isPeerOnSailingBoat) {
        let hash = 0;
        for (let i = 0; i < entry.state.peerId.length; i++) {
          hash = (hash * 31 + entry.state.peerId.charCodeAt(i)) | 0;
        }
        const rowZOffset = Math.abs(hash) % 2 === 0 ? -0.98 : -1.96;
        const sideXOffset = Math.abs(hash >> 2) % 2 === 0 ? 0 : 1.68;
        const cosH = Math.cos(entry.targetRotY);
        const sinH = Math.sin(entry.targetRotY);
        desiredX += sideXOffset * cosH + rowZOffset * sinH;
        desiredZ += -sideXOffset * sinH + rowZOffset * cosH;
      }

      // Smooth frame-rate-independent interpolation (snap if teleported > 18m)
      const snapDistSq =
        (entry.root.position.x - desiredX) ** 2 +
        (entry.root.position.z - desiredZ) ** 2;
      if (snapDistSq > 324) {
        entry.root.position.set(desiredX, entry.targetPos.y, desiredZ);
      } else {
        entry.root.position.x = THREE.MathUtils.damp(entry.root.position.x, desiredX, 17, dt);
        entry.root.position.y = THREE.MathUtils.damp(entry.root.position.y, entry.targetPos.y, 18, dt);
        entry.root.position.z = THREE.MathUtils.damp(entry.root.position.z, desiredZ, 17, dt);
      }

      let deltaYaw = entry.targetRotY - entry.root.rotation.y;
      while (deltaYaw > Math.PI) deltaYaw -= Math.PI * 2;
      while (deltaYaw < -Math.PI) deltaYaw += Math.PI * 2;
      entry.root.rotation.y += deltaYaw * Math.min(1, dt * 18);

      const moveDist = Math.hypot(entry.root.position.x - desiredX, entry.root.position.z - desiredZ);
      const isMoving = !isPeerOnSailingBoat && (entry.state.moving || moveDist > 0.12);
      const isSeatedPose = entry.state.sitting || isPeerOnSailingBoat;

      if (entry.glbMounted && entry.glb) {
        // Hide lightweight proxy once detailed GLB finishes loading
        if (entry.proxyRig.root.visible && entry.glb.isLoaded()) {
          entry.proxyRig.root.visible = false;
        }

        // Distance-based Animation LOD (60 Hz near, 30 Hz mid, 15 Hz far)
        const animStride = distToLocal < 22 ? 1 : distToLocal < 42 ? 2 : 4;
        entry.animAccumDt += dt;
        if (animStride === 1 || (frameCount + idx) % animStride === 0) {
          const peerOnVehicle =
            !isPeerInBeachOrBoatZone &&
            Boolean(entry.state.avatar?.vehicleType) &&
            entry.state.avatar?.vehicleType !== 'none';
          const peerGlbState: GlbAnimState = isSeatedPose
            ? 'sit'
            : entry.state.emote === 'dance'
            ? 'dance'
            : entry.state.emote === 'cheer'
            ? 'cheer'
            : entry.state.emote === 'wave' || entry.state.emote === 'highfive'
            ? 'wave'
            : peerOnVehicle
            ? 'idle'
            : isMoving
            ? entry.state.sprinting
              ? 'run'
              : 'walk'
            : 'idle';
          const peerMoveSpeed = isMoving ? (entry.state.sprinting ? 11.5 : 5.4) : 0;
          entry.glb.setAnimState(peerGlbState, false, peerMoveSpeed);
          entry.glb.container.position.y = isSeatedPose ? -0.04 : peerOnVehicle ? 0.24 : 0;
          entry.glb.update(entry.animAccumDt);
          entry.animAccumDt = 0;
        }
      } else {
        entry.proxyRig.root.visible = true;
      }

      // Animate articulated humanoid proxy limbs whenever proxy is visible (distant or while GLB loads)
      if (entry.proxyRig.root.visible) {
        const pr = entry.proxyRig;
        if (isSeatedPose) {
          pr.hipsGroup.position.y = THREE.MathUtils.damp(pr.hipsGroup.position.y, pr.defaultHipsY - 0.34, 12, dt);
          pr.leftLeg.rotation.x = THREE.MathUtils.damp(pr.leftLeg.rotation.x, -1.35, 12, dt);
          pr.rightLeg.rotation.x = THREE.MathUtils.damp(pr.rightLeg.rotation.x, -1.35, 12, dt);
          pr.leftArm.rotation.x = THREE.MathUtils.damp(pr.leftArm.rotation.x, -0.32, 10, dt);
          pr.rightArm.rotation.x = THREE.MathUtils.damp(pr.rightArm.rotation.x, -0.32, 10, dt);
        } else if (isMoving) {
          entry.walkCycle += dt * (entry.state.sprinting ? 11.2 : 7.8);
          const sw = Math.sin(entry.walkCycle) * (entry.state.sprinting ? 0.62 : 0.46);
          pr.hipsGroup.position.y = THREE.MathUtils.damp(
            pr.hipsGroup.position.y,
            pr.defaultHipsY + Math.abs(Math.sin(entry.walkCycle)) * 0.055,
            14,
            dt
          );
          pr.leftLeg.rotation.x = THREE.MathUtils.damp(pr.leftLeg.rotation.x, sw, 15, dt);
          pr.rightLeg.rotation.x = THREE.MathUtils.damp(pr.rightLeg.rotation.x, -sw, 15, dt);
          pr.leftArm.rotation.x = THREE.MathUtils.damp(pr.leftArm.rotation.x, -sw * 0.72, 15, dt);
          pr.rightArm.rotation.x = THREE.MathUtils.damp(pr.rightArm.rotation.x, sw * 0.72, 15, dt);
          pr.bodyGroup.rotation.y = THREE.MathUtils.damp(pr.bodyGroup.rotation.y, sw * 0.14, 10, dt);
        } else {
          pr.hipsGroup.position.y = THREE.MathUtils.damp(
            pr.hipsGroup.position.y,
            pr.defaultHipsY + Math.sin(elapsed * 2.2 + idx) * 0.015,
            10,
            dt
          );
          pr.leftLeg.rotation.x = THREE.MathUtils.damp(pr.leftLeg.rotation.x, 0, 10, dt);
          pr.rightLeg.rotation.x = THREE.MathUtils.damp(pr.rightLeg.rotation.x, 0, 10, dt);
          const isWaving = entry.state.emote === 'wave' || entry.state.emote === 'highfive';
          pr.leftArm.rotation.x = THREE.MathUtils.damp(pr.leftArm.rotation.x, 0, 10, dt);
          pr.rightArm.rotation.x = THREE.MathUtils.damp(pr.rightArm.rotation.x, isWaving ? -2.3 : 0, 10, dt);
          pr.bodyGroup.rotation.y = THREE.MathUtils.damp(pr.bodyGroup.rotation.y, 0, 8, dt);
        }
      }

      if (entry.speechTimer > 0) {
        entry.speechTimer -= dt;
        if (entry.speechTimer <= 0 && entry.speechSprite) {
          entry.root.remove(entry.speechSprite);
          entry.speechSprite.material.map?.dispose();
          entry.speechSprite.material.dispose();
          entry.speechSprite = null;
        }
      }

      if (entry.petRig && distToLocal < 48) {
        this.tempVec.copy(entry.root.position);
        updateCompanionPet(
          entry.petRig,
          this.tempVec,
          entry.root.rotation.y,
          isMoving,
          entry.state.sitting,
          dt,
          elapsed
        );
      }
    });
  }

  public dispose() {
    for (const id of Array.from(this.entries.keys())) {
      this.removePeer(id);
    }
  }
}
