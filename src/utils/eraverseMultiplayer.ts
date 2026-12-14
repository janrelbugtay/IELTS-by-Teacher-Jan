import * as THREE from 'three';
import { buildRealisticCharacter3D } from './realisticCharacterBuilder';
import { createSpeechBubbleSprite } from './eraverseFeatures';
import {
  createCustomizedGlbAvatar,
  type GlbAnimState,
  type GlbAvatarController
} from './eraverseGlbCharacters';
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
  rig: ReturnType<typeof buildRealisticCharacter3D>;
  glb: GlbAvatarController;
  defaultHipsY: number;
  petRig: CompanionPetRig | null;
  petSpecies: PetSpeciesId | null;
  targetPos: THREE.Vector3;
  targetRotY: number;
  walkCycle: number;
  speechSprite: THREE.Sprite | null;
  speechTimer: number;
}

export class EraVerseMultiplayerClient {
  private ws: WebSocket | null = null;
  private reconnectTimer: number | null = null;
  private reconnectAttempt = 0;
  private disposed = false;
  private lastMoveSentAt = 0;
  private localPeerId = '';
  private joinPayload: Omit<RemotePeerState, 'peerId'> | null = null;

  public onSnapshot?: (selfPeerId: string, peers: RemotePeerState[]) => void;
  public onPeerJoin?: (peer: RemotePeerState) => void;
  public onPeerUpdate?: (peer: RemotePeerState) => void;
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
        if (this.joinPayload && ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'eraverse:join', ...this.joinPayload }));
        }
      };

      ws.onmessage = (ev) => {
        try {
          const msg = JSON.parse(String(ev.data || '{}'));
          const t = String(msg?.type || '');
          if (t === 'eraverse:snapshot') {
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
              this.onPeerChat?.(String(msg.peerId), String(msg.name || 'Classmate'), String(msg.text));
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
    if (now - this.lastMoveSentAt < 95) return; // ~10 Hz
    this.lastMoveSentAt = now;
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify({ type: 'eraverse:move', ...payload }));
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

  constructor(scene: THREE.Scene) {
    this.scene = scene;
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

  public upsertPeer(peer: RemotePeerState) {
    const existing = this.entries.get(peer.peerId);
    if (!existing) {
      const rig = buildRealisticCharacter3D({
        name: peer.name,
        cohort: peer.cohort || 'Student',
        gender: peer.avatar?.gender || undefined,
        shirtColor: peer.avatar?.shirtColor || '#2563EB',
        skinTone: peer.avatar?.skinTone || '#F5CBA7',
        hairColor: peer.avatar?.hairColor || '#1E293B',
        hairStyle: peer.avatar?.hairStyle,
        accessoryType: peer.avatar?.accessory,
        bodyType: peer.avatar?.bodyType,
        clothingType: peer.avatar?.clothingType,
        pantsColor: peer.avatar?.pantsColor,
        beltType: peer.avatar?.beltType,
        vehicleType: peer.avatar?.vehicleType,
        showNameplate: true
      });
      rig.hipsGroup.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) obj.visible = false;
      });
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
          targetHeight: 2.24,
          priority: 'high'
        }
      );
      rig.root.add(glb.container);
      const defaultHipsY = rig.hipsGroup.position.y;
      rig.root.position.set(peer.x, peer.y, peer.z);
      rig.root.rotation.y = peer.rotY;
      this.scene.add(rig.root);

      let petRig: CompanionPetRig | null = null;
      if (peer.pet) {
        petRig = buildCompanionPet3D(peer.pet, peer.petName || undefined);
        petRig.root.position.set(peer.x - 1.3, peer.y, peer.z - 1.3);
        this.scene.add(petRig.root);
      }

      this.entries.set(peer.peerId, {
        state: peer,
        root: rig.root,
        rig,
        glb,
        defaultHipsY,
        petRig,
        petSpecies: peer.pet || null,
        targetPos: new THREE.Vector3(peer.x, peer.y, peer.z),
        targetRotY: peer.rotY,
        walkCycle: 0,
        speechSprite: null,
        speechTimer: 0
      });
      return;
    }

    existing.state = { ...existing.state, ...peer };
    existing.targetPos.set(peer.x, peer.y, peer.z);
    existing.targetRotY = peer.rotY;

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

  public removePeer(peerId: string) {
    const entry = this.entries.get(peerId);
    if (!entry) return;
    entry.glb.dispose();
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
    sprite.position.set(0, 3.35, 0);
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

  public update(dt: number, elapsed: number, localZone: string) {
    this.entries.forEach((entry) => {
      const sameZone = entry.state.zone === localZone;
      entry.root.visible = sameZone;
      if (entry.petRig) {
        entry.petRig.root.visible = sameZone;
      }
      if (!sameZone) return;

      const isPeerInBeachOrBoatZone =
        entry.targetPos.z > 78 ||
        (entry.targetPos.x > 92 && entry.targetPos.z > -92 && entry.targetPos.z < 140) ||
        entry.state.zone !== 'exterior';
      const isPeerOnSailingBoat = entry.targetPos.z > 147.5 && entry.targetPos.y > 0.65 && entry.targetPos.y < 2.2;

      // If a remote peer is riding on a boat, offset them into an open passenger row (Row 2 or Row 3)
      // so multiple online players sit neatly side-by-side without overlapping Seat #0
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

      // Smooth frame-rate-independent interpolation (zero GC)
      entry.root.position.x = THREE.MathUtils.damp(entry.root.position.x, desiredX, 10, dt);
      entry.root.position.y = THREE.MathUtils.damp(entry.root.position.y, entry.targetPos.y, 12, dt);
      entry.root.position.z = THREE.MathUtils.damp(entry.root.position.z, desiredZ, 10, dt);

      let deltaYaw = entry.targetRotY - entry.root.rotation.y;
      while (deltaYaw > Math.PI) deltaYaw -= Math.PI * 2;
      while (deltaYaw < -Math.PI) deltaYaw += Math.PI * 2;
      entry.root.rotation.y += deltaYaw * Math.min(1, dt * 11);

      const moveDist = Math.hypot(entry.root.position.x - desiredX, entry.root.position.z - desiredZ);
      const isMoving = !isPeerOnSailingBoat && (entry.state.moving || moveDist > 0.12);
      const isSeatedPose = entry.state.sitting || isPeerOnSailingBoat;

      // Never allow skateboards, scooters, or bikes on the beach, port, boats, or indoors
      entry.rig.vehicleGroup.visible = !isPeerInBeachOrBoatZone && !isSeatedPose;
      const effectivePeerHipsY = isPeerInBeachOrBoatZone ? 0.96 : entry.defaultHipsY;

      if (isSeatedPose) {
        entry.rig.hipsGroup.position.y = THREE.MathUtils.damp(entry.rig.hipsGroup.position.y, 0.56, 12, dt);
        entry.rig.leftLegGroup.rotation.x = THREE.MathUtils.damp(entry.rig.leftLegGroup.rotation.x, -1.12, 12, dt);
        entry.rig.rightLegGroup.rotation.x = THREE.MathUtils.damp(entry.rig.rightLegGroup.rotation.x, -1.12, 12, dt);
        entry.rig.leftArmGroup.rotation.x = THREE.MathUtils.damp(entry.rig.leftArmGroup.rotation.x, -0.45, 12, dt);
        entry.rig.rightArmGroup.rotation.x = THREE.MathUtils.damp(entry.rig.rightArmGroup.rotation.x, -0.45, 12, dt);
      } else {
        entry.rig.hipsGroup.position.y = THREE.MathUtils.damp(entry.rig.hipsGroup.position.y, effectivePeerHipsY, 12, dt);
        if (isMoving) {
          entry.walkCycle += dt * (entry.state.sprinting ? 11.5 : 7.5);
          const swing = Math.sin(entry.walkCycle) * (entry.state.sprinting ? 0.65 : 0.45);
          entry.rig.leftLegGroup.rotation.x = THREE.MathUtils.damp(entry.rig.leftLegGroup.rotation.x, swing, 14, dt);
          entry.rig.rightLegGroup.rotation.x = THREE.MathUtils.damp(entry.rig.rightLegGroup.rotation.x, -swing, 14, dt);
          entry.rig.leftArmGroup.rotation.x = THREE.MathUtils.damp(entry.rig.leftArmGroup.rotation.x, -swing * 0.85, 14, dt);
          entry.rig.rightArmGroup.rotation.x = THREE.MathUtils.damp(entry.rig.rightArmGroup.rotation.x, swing * 0.85, 14, dt);
        } else {
          entry.rig.leftLegGroup.rotation.x = THREE.MathUtils.damp(entry.rig.leftLegGroup.rotation.x, 0, 10, dt);
          entry.rig.rightLegGroup.rotation.x = THREE.MathUtils.damp(entry.rig.rightLegGroup.rotation.x, 0, 10, dt);
          entry.rig.leftArmGroup.rotation.x = THREE.MathUtils.damp(entry.rig.leftArmGroup.rotation.x, 0, 10, dt);
          entry.rig.rightArmGroup.rotation.x = THREE.MathUtils.damp(entry.rig.rightArmGroup.rotation.x, 0, 10, dt);
        }
      }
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
      entry.glb.update(dt);

      if (entry.speechTimer > 0) {
        entry.speechTimer -= dt;
        if (entry.speechTimer <= 0 && entry.speechSprite) {
          entry.root.remove(entry.speechSprite);
          entry.speechSprite.material.map?.dispose();
          entry.speechSprite.material.dispose();
          entry.speechSprite = null;
        }
      }

      if (entry.petRig) {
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
