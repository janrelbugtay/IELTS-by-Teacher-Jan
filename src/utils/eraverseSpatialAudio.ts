// ============================================================================
// PROCEDURAL SPATIAL 3D AMBIENT AUDIO ENGINE FOR ERAVERSE
// Surface-aware footsteps, coastal lagoon waves, summit breeze, chimes & SFX
// Zero external audio assets — 100% Web Audio API synthesis
// ============================================================================

export type FootstepSurface = 'grass' | 'stone' | 'wood' | 'carpet';

export class EraVerseSpatialAudio {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private waveGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private ambientStarted = false;
  private lastStepTime = 0;
  private lastZoneUpdate = 0;

  public enabled = true;
  public ambientEnabled = true;
  public sfxVolume = 0.75;

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.ctx && !this.noiseBuffer) {
      const sr = this.ctx.sampleRate;
      const buf = this.ctx.createBuffer(1, sr * 2, sr);
      const data = buf.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < data.length; i++) {
        const white = Math.random() * 2 - 1;
        // Soft pink-ish filtered noise for natural water & breeze
        lastOut = (lastOut + 0.04 * white) / 1.04;
        data[i] = lastOut * 3.2;
      }
      this.noiseBuffer = buf;
    }
    return this.ctx;
  }

  public unlockAndStartAmbient() {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer || this.ambientStarted) return;
    this.ambientStarted = true;

    try {
      // 1. Coastal Lagoon Waves (low-pass filtered pink noise + slow LFO swell)
      const waveSrc = ctx.createBufferSource();
      waveSrc.buffer = this.noiseBuffer;
      waveSrc.loop = true;

      const waveFilter = ctx.createBiquadFilter();
      waveFilter.type = 'lowpass';
      waveFilter.frequency.value = 340;
      waveFilter.Q.value = 0.8;

      const waveLfo = ctx.createOscillator();
      waveLfo.type = 'sine';
      waveLfo.frequency.value = 0.14; // ~7-second gentle wave swell
      const waveLfoGain = ctx.createGain();
      waveLfoGain.gain.value = 140;
      waveLfo.connect(waveLfoGain);
      waveLfoGain.connect(waveFilter.frequency);

      const waveGain = ctx.createGain();
      waveGain.gain.value = 0.0001;

      waveSrc.connect(waveFilter);
      waveFilter.connect(waveGain);
      waveGain.connect(ctx.destination);
      waveSrc.start();
      waveLfo.start();
      this.waveGain = waveGain;

      // 2. Summit / Campus Breeze (band-pass filtered air)
      const windSrc = ctx.createBufferSource();
      windSrc.buffer = this.noiseBuffer;
      windSrc.loop = true;

      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.frequency.value = 620;
      windFilter.Q.value = 1.6;

      const windGain = ctx.createGain();
      windGain.gain.value = 0.0001;

      windSrc.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(ctx.destination);
      windSrc.start();
      this.windGain = windGain;
    } catch {
      this.ambientStarted = false;
    }
  }

  /**
   * Call periodically (e.g. 6-10 Hz) to smoothly attenuate ambient ocean waves
   * and summit wind based on player's live 3D coordinates.
   */
  public updateSpatialZones(playerX: number, playerY: number, playerZ: number, isIndoor: boolean) {
    if (!this.ctx || !this.ambientStarted || !this.waveGain || !this.windGain) return;
    const now = this.ctx.currentTime;
    if (now - this.lastZoneUpdate < 0.25) return;
    this.lastZoneUpdate = now;
    if (!this.enabled || !this.ambientEnabled || isIndoor) {
      this.waveGain.gain.setTargetAtTime(0.0001, now, 0.35);
      this.windGain.gain.setTargetAtTime(0.0001, now, 0.35);
      return;
    }

    // Distance to East Beach Lagoon (X ~ 118, Z ~ 15) and South Beach (Z ~ 108)
    const distEastShore = Math.max(0, 118 - playerX);
    const distSouthShore = Math.max(0, 108 - playerZ);
    const shoreDist = Math.min(distEastShore, distSouthShore);
    const waveProximity = Math.max(0, 1 - shoreDist / 75);
    const targetWaveVol = Math.max(0.0001, waveProximity * waveProximity * 0.14 * this.sfxVolume);

    // Summit / High-elevation breeze (Y > 25m) or light open campus air
    const altitudeFactor = Math.min(1, Math.max(0.08, (playerY - 5) / 55));
    const targetWindVol = Math.max(0.0001, altitudeFactor * 0.085 * this.sfxVolume);

    this.waveGain.gain.setTargetAtTime(targetWaveVol, now, 0.4);
    this.windGain.gain.setTargetAtTime(targetWindVol, now, 0.4);
  }

  public detectSurface(x: number, y: number, z: number, isIndoor: boolean): FootstepSurface {
    if (isIndoor) return 'carpet';
    // Fishing pier / wooden boardwalk near East Beach or South Pier
    if ((x > 96 && z > -25 && z < 45) || (z > 92 && Math.abs(x) < 18)) return 'wood';
    // Central plaza & paved academic promenades
    if (
      Math.hypot(x, z) < 28 ||
      (Math.abs(z) < 9 && x > -155 && x < 55) ||
      (Math.abs(x) < 8 && z > -55 && z < 55) ||
      y > 40
    ) {
      return 'stone';
    }
    return 'grass';
  }

  public playSurfaceFootstep(surface: FootstepSurface, sprinting: boolean) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const minInterval = sprinting ? 0.22 : 0.34;
    if (now - this.lastStepTime < minInterval) return;
    this.lastStepTime = now;

    const vol = (sprinting ? 0.085 : 0.06) * this.sfxVolume;

    if (surface === 'stone' || surface === 'wood') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = surface === 'wood' ? 'triangle' : 'sine';
      const f0 = surface === 'wood' ? 168 + Math.random() * 24 : 210 + Math.random() * 35;
      osc.frequency.setValueAtTime(f0, now);
      osc.frequency.exponentialRampToValueAtTime(surface === 'wood' ? 72 : 95, now + 0.055);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.06);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.065);
    } else if (this.noiseBuffer) {
      // Soft rustle for grass / muted thump for indoor carpet
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = surface === 'grass' ? 880 + Math.random() * 240 : 280 + Math.random() * 70;
      filter.Q.value = 1.2;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(vol * 1.15, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.075);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now, Math.random() * 1.2, 0.09);
    }
  }

  public playDoorChime(entering = true) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = entering ? [587.33, 880.0] : [659.25, 493.88];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.085);
      gain.gain.setValueAtTime(0.09 * this.sfxVolume, now + idx * 0.085);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.085 + 0.32);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.085);
      osc.stop(now + idx * 0.085 + 0.35);
    });
  }

  public playQuestFanfare() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    chord.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.065;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.11 * this.sfxVolume, t);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }

  public playPetChirp() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.16);
    gain.gain.setValueAtTime(0.08 * this.sfxVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playFastTravelWhoosh() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(840, now + 0.22);
    gain.gain.setValueAtTime(0.09 * this.sfxVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.27);
  }

  public dispose() {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.ambientStarted = false;
    this.waveGain = null;
    this.windGain = null;
  }
}
