// EraVerse Mobile GPU Tier Profiler, Live Adaptive FPS Governor & Responsive Viewport Helpers

export type GraphicsQualityMode = 'auto' | 'low' | 'medium' | 'high';

export type MobileGpuTier = 'software' | 'low' | 'mid' | 'high' | 'desktop';

export interface PerfTierConfig {
  index: number;
  id: 'ultra_fast' | 'fast' | 'balanced' | 'high_mobile' | 'desktop_high';
  label: string;
  dprCap: number;
  /** Minimum pixelRatio when scaling down on high-DPI phones */
  dprValue: number;
  cameraFar: number;
  fogDensity: number;
  shadowsEnabled: boolean;
  shadowMapSize: number;
  shadowMod: number;
  npcMaxVisibleDist: number;
  npcNearAnimDist: number;
  npcMidAnimDist: number;
  npcFarSkipMod: number;
  npcMaxActivePerFrame: number;
  effectFreezeDist: number;
  trafficFreezeDist: number;
  oceanFreezeZ: number;
  oceanFreezeX: number;
  showDistantDecor: boolean;
  showPetals: boolean;
  showSeabirds: boolean;
  showSpectators: boolean;
  skyUpdateMod: number;
  trafficUpdateMod: number;
  audioUpdateMod: number;
  holoCheckMod: number;
  exposure: number;
}

export interface DeviceGpuProfile {
  isSoftwareGl: boolean;
  isPhoneOrMobile: boolean;
  gpuTier: MobileGpuTier;
  gpuRenderer: string;
  initialAutoTier: number;
  maxAutoTier: number;
}

export const PERF_TIERS: readonly PerfTierConfig[] = [
  // Tier 0: Ultra-Fast (Budget phones or heavy lag recovery)
  {
    index: 0,
    id: 'ultra_fast',
    label: 'Ultra-Fast',
    dprCap: 0.7,
    dprValue: 0.68,
    cameraFar: 150,
    fogDensity: 0.0046,
    shadowsEnabled: false,
    shadowMapSize: 512,
    shadowMod: 8,
    npcMaxVisibleDist: 32,
    npcNearAnimDist: 14,
    npcMidAnimDist: 23,
    npcFarSkipMod: 4,
    npcMaxActivePerFrame: 8,
    effectFreezeDist: 48,
    trafficFreezeDist: 64,
    oceanFreezeZ: 36,
    oceanFreezeX: 56,
    showDistantDecor: false,
    showPetals: false,
    showSeabirds: false,
    showSpectators: false,
    skyUpdateMod: 4,
    trafficUpdateMod: 4,
    audioUpdateMod: 6,
    holoCheckMod: 90,
    exposure: 0.93
  },
  // Tier 1: Fast Mobile (Default for budget/mid phones — crisp & super fluid)
  {
    index: 1,
    id: 'fast',
    label: 'Fast',
    dprCap: 0.85,
    dprValue: 0.82,
    cameraFar: 195,
    fogDensity: 0.0038,
    shadowsEnabled: false,
    shadowMapSize: 512,
    shadowMod: 6,
    npcMaxVisibleDist: 42,
    npcNearAnimDist: 18,
    npcMidAnimDist: 30,
    npcFarSkipMod: 3,
    npcMaxActivePerFrame: 12,
    effectFreezeDist: 66,
    trafficFreezeDist: 86,
    oceanFreezeZ: 20,
    oceanFreezeX: 46,
    showDistantDecor: false,
    showPetals: false,
    showSeabirds: true,
    showSpectators: true,
    skyUpdateMod: 3,
    trafficUpdateMod: 3,
    audioUpdateMod: 4,
    holoCheckMod: 60,
    exposure: 0.94
  },
  // Tier 2: Balanced Mobile (Default for strong phones / tablets)
  {
    index: 2,
    id: 'balanced',
    label: 'Balanced',
    dprCap: 1.0,
    dprValue: 1.0,
    cameraFar: 265,
    fogDensity: 0.003,
    shadowsEnabled: false,
    shadowMapSize: 512,
    shadowMod: 5,
    npcMaxVisibleDist: 54,
    npcNearAnimDist: 22,
    npcMidAnimDist: 38,
    npcFarSkipMod: 3,
    npcMaxActivePerFrame: 18,
    effectFreezeDist: 90,
    trafficFreezeDist: 118,
    oceanFreezeZ: 0,
    oceanFreezeX: 34,
    showDistantDecor: true,
    showPetals: true,
    showSeabirds: true,
    showSpectators: true,
    skyUpdateMod: 2,
    trafficUpdateMod: 2,
    audioUpdateMod: 3,
    holoCheckMod: 45,
    exposure: 0.95
  },
  // Tier 3: High Mobile / Medium Desktop (Lightweight shadows enabled)
  {
    index: 3,
    id: 'high_mobile',
    label: 'High',
    dprCap: 1.15,
    dprValue: 1.12,
    cameraFar: 360,
    fogDensity: 0.0024,
    shadowsEnabled: true,
    shadowMapSize: 768,
    shadowMod: 4,
    npcMaxVisibleDist: 64,
    npcNearAnimDist: 28,
    npcMidAnimDist: 46,
    npcFarSkipMod: 2,
    npcMaxActivePerFrame: 28,
    effectFreezeDist: 118,
    trafficFreezeDist: 155,
    oceanFreezeZ: -15,
    oceanFreezeX: 24,
    showDistantDecor: true,
    showPetals: true,
    showSeabirds: true,
    showSpectators: true,
    skyUpdateMod: 1,
    trafficUpdateMod: 1,
    audioUpdateMod: 2,
    holoCheckMod: 35,
    exposure: 0.96
  },
  // Tier 4: Desktop Full
  {
    index: 4,
    id: 'desktop_high',
    label: 'Ultra',
    dprCap: 1.35,
    dprValue: 1.35,
    cameraFar: 480,
    fogDensity: 0.0019,
    shadowsEnabled: true,
    shadowMapSize: 1024,
    shadowMod: 3,
    npcMaxVisibleDist: 76,
    npcNearAnimDist: 32,
    npcMidAnimDist: 52,
    npcFarSkipMod: 2,
    npcMaxActivePerFrame: 60,
    effectFreezeDist: 155,
    trafficFreezeDist: 225,
    oceanFreezeZ: -30,
    oceanFreezeX: 15,
    showDistantDecor: true,
    showPetals: true,
    showSeabirds: true,
    showSpectators: true,
    skyUpdateMod: 1,
    trafficUpdateMod: 1,
    audioUpdateMod: 1,
    holoCheckMod: 30,
    exposure: 0.96
  }
];

const GRAPHICS_STORAGE_KEY = 'eraverse_graphics_mode_v2';

export function loadSavedGraphicsMode(isPhoneOrMobile: boolean): GraphicsQualityMode {
  try {
    const raw = window.localStorage.getItem(GRAPHICS_STORAGE_KEY);
    if (raw === 'auto' || raw === 'low' || raw === 'medium' || raw === 'high') {
      return raw;
    }
  } catch {
    // Ignore private-mode storage errors
  }
  return isPhoneOrMobile ? 'auto' : 'high';
}

export function saveGraphicsMode(mode: GraphicsQualityMode): void {
  try {
    window.localStorage.setItem(GRAPHICS_STORAGE_KEY, mode);
  } catch {
    // Ignore private-mode storage errors
  }
}

export function isPhoneViewport(): boolean {
  if (typeof window === 'undefined') return false;
  const shortSide = Math.min(window.innerWidth, window.innerHeight);
  const longSide = Math.max(window.innerWidth, window.innerHeight);
  const coarsePointer =
    typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  const mobileUa = /Android|iPhone|iPod|IEMobile|Opera Mini|Mobile/i.test(navigator.userAgent || '');
  return (
    mobileUa ||
    shortSide < 600 ||
    (coarsePointer && longSide <= 1024) ||
    (navigator.maxTouchPoints > 0 && shortSide < 820)
  );
}

/**
 * Profiles the device GPU renderer string, hardware concurrency, and RAM once at boot
 * to pick an optimal starting tier for phones without a sluggish warmup period.
 */
export function detectDeviceGpuProfile(): DeviceGpuProfile {
  const mobile = isPhoneViewport();
  let gpuRenderer = '';
  let isSoftwareGl = false;

  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) {
      isSoftwareGl = true;
    } else {
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      gpuRenderer = String(gl.getParameter(param) || '');
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpuRenderer);
    }
  } catch {
    isSoftwareGl = false;
  }

  if (isSoftwareGl) {
    return {
      isSoftwareGl: true,
      isPhoneOrMobile: mobile,
      gpuTier: 'software',
      gpuRenderer,
      initialAutoTier: 0,
      maxAutoTier: 0
    };
  }

  if (!mobile) {
    return {
      isSoftwareGl: false,
      isPhoneOrMobile: false,
      gpuTier: 'desktop',
      gpuRenderer,
      initialAutoTier: 4,
      maxAutoTier: 4
    };
  }

  const cores = typeof navigator.hardwareConcurrency === 'number' ? navigator.hardwareConcurrency : 4;
  const memGb =
    typeof (navigator as Navigator & { deviceMemory?: number }).deviceMemory === 'number'
      ? (navigator as Navigator & { deviceMemory?: number }).deviceMemory!
      : 4;

  // Classify mobile GPUs accurately across Android (Adreno/Mali/PowerVR/Xclipse) & iOS (Apple GPU)
  const isLowGpu =
    /Mali-T|Mali-4|Mali-G31|Mali-G51|Mali-G52|Mali-G57|PowerVR|IMG|Adreno \(TM\) [345]\d\d|Adreno \(TM\) 61\d|Adreno \(TM\) 62\d|Tegra/i.test(
      gpuRenderer
    ) ||
    cores <= 4 ||
    memGb <= 3;

  const isFlagshipGpu =
    !isLowGpu &&
    (/Adreno \(TM\) [78]\d\d|Adreno \(TM\) 68\d|Adreno \(TM\) 69\d|Mali-G71\d|Mali-G72\d|Immortalis|Xclipse|Apple GPU/i.test(
      gpuRenderer
    ) &&
      cores >= 6 &&
      memGb >= 4);

  if (isLowGpu) {
    return {
      isSoftwareGl: false,
      isPhoneOrMobile: true,
      gpuTier: 'low',
      gpuRenderer,
      initialAutoTier: 0,
      maxAutoTier: 1
    };
  }

  if (isFlagshipGpu) {
    return {
      isSoftwareGl: false,
      isPhoneOrMobile: true,
      gpuTier: 'high',
      gpuRenderer,
      initialAutoTier: 2,
      maxAutoTier: 3
    };
  }

  return {
    isSoftwareGl: false,
    isPhoneOrMobile: true,
    gpuTier: 'mid',
    gpuRenderer,
    initialAutoTier: 1,
    maxAutoTier: 2
  };
}

export function resolveTierForMode(
  mode: GraphicsQualityMode,
  profile: DeviceGpuProfile,
  autoTierIndex: number
): PerfTierConfig {
  if (profile.isSoftwareGl) return PERF_TIERS[0];
  if (mode === 'auto') {
    const clamped = Math.max(0, Math.min(profile.maxAutoTier, autoTierIndex));
    return PERF_TIERS[clamped];
  }
  if (mode === 'low') {
    return profile.isPhoneOrMobile ? PERF_TIERS[0] : PERF_TIERS[1];
  }
  if (mode === 'medium') {
    return profile.isPhoneOrMobile ? PERF_TIERS[2] : PERF_TIERS[3];
  }
  // mode === 'high'
  return profile.isPhoneOrMobile ? PERF_TIERS[3] : PERF_TIERS[4];
}

export function resolvePixelRatioForTier(tier: PerfTierConfig, isSoftwareGl: boolean, isMobile: boolean): number {
  if (isSoftwareGl) return 1;
  const nativeDpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  if (isMobile && tier.dprValue < 1) {
    // Allow true sub-1.0 dynamic resolution scaling on high-DPI phones (massive GPU fill-rate boost)
    return tier.dprValue;
  }
  return Math.min(nativeDpr, tier.dprCap);
}

/**
 * Computes vertical FOV with automatic portrait widening so the avatar and campus horizon
 * never feel overly zoomed-in when holding a phone vertically.
 */
export function computeResponsiveCameraFov(
  aspect: number,
  isParagliding: boolean,
  isSprinting: boolean
): number {
  const baseFov = isParagliding ? 63 : isSprinting ? 59 : 55;
  if (aspect >= 0.95) return baseFov;
  // Smoothly widen vertical FOV as aspect narrows (e.g. 0.46 on 9:19.5 phones -> +11 deg)
  const narrowFactor = Math.max(0, Math.min(1, (0.95 - aspect) / 0.5));
  return Math.min(69, baseFov + narrowFactor * 11.5);
}

/**
 * Zero-allocation rolling FPS governor with fast lag step-down and cautious hysteresis step-up.
 */
export class LiveFpsGovernor {
  private emaFrameMs = 16.7;
  private severeLagStreak = 0;
  private mildLagStreak = 0;
  private smoothStreak = 0;
  private cooldownFrames = 90; // Let initial shader/GLB load settle
  private activeTier: number;
  private readonly minTier: number;
  private readonly maxTier: number;

  constructor(initialTier: number, minTier: number, maxTier: number) {
    this.activeTier = initialTier;
    this.minTier = minTier;
    this.maxTier = maxTier;
  }

  public getTierIndex(): number {
    return this.activeTier;
  }

  public resetToTier(tierIndex: number): void {
    this.activeTier = Math.max(this.minTier, Math.min(this.maxTier, tierIndex));
    this.emaFrameMs = 16.7;
    this.severeLagStreak = 0;
    this.mildLagStreak = 0;
    this.smoothStreak = 0;
    this.cooldownFrames = 90;
  }

  /**
   * Samples a frame delta in seconds. Returns a new tier index when a step change is warranted,
   * or null if no change is needed.
   */
  public sample(rawDtSeconds: number): number | null {
    // Ignore tab-resume or modal pauses (> 160ms single frame)
    const frameMs = rawDtSeconds * 1000;
    if (frameMs <= 1 || frameMs > 160) return null;

    this.emaFrameMs = this.emaFrameMs * 0.9 + frameMs * 0.1;

    if (this.cooldownFrames > 0) {
      this.cooldownFrames--;
      return null;
    }

    // Fast drop on severe lag (< 27 FPS)
    if (this.emaFrameMs > 37) {
      this.severeLagStreak++;
      this.smoothStreak = 0;
      if (this.severeLagStreak >= 22 && this.activeTier > this.minTier) {
        this.activeTier--;
        this.severeLagStreak = 0;
        this.mildLagStreak = 0;
        this.cooldownFrames = 180; // ~3-5s before considering changes again
        return this.activeTier;
      }
      return null;
    }

    // Steady drop on sustained lag (< 35 FPS)
    if (this.emaFrameMs > 28.5) {
      this.mildLagStreak++;
      this.severeLagStreak = Math.max(0, this.severeLagStreak - 1);
      this.smoothStreak = 0;
      if (this.mildLagStreak >= 48 && this.activeTier > this.minTier) {
        this.activeTier--;
        this.mildLagStreak = 0;
        this.cooldownFrames = 240;
        return this.activeTier;
      }
      return null;
    }

    // Hysteresis recovery: only promote after sustained silky-smooth FPS (> 53 FPS)
    this.severeLagStreak = Math.max(0, this.severeLagStreak - 2);
    this.mildLagStreak = Math.max(0, this.mildLagStreak - 2);
    if (this.emaFrameMs < 18.8 && this.activeTier < this.maxTier) {
      this.smoothStreak++;
      if (this.smoothStreak >= 220) {
        this.activeTier++;
        this.smoothStreak = 0;
        this.cooldownFrames = 300;
        return this.activeTier;
      }
    } else {
      this.smoothStreak = Math.max(0, this.smoothStreak - 2);
    }

    return null;
  }
}
