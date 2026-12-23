export type CameraPresetId = 'overview' | 'windings' | 'insulators' | 'blueprint';
export type LightingMoodId = 'studio' | 'copper' | 'voltage';

export interface CameraPresetConfig {
  id: CameraPresetId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface LightingConfig {
  bgHex: number;
  fogHex: number;
  fogDensity: number;
  keyColor: number;
  keyIntensity: number;
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  rimColor: number;
  rimIntensity: number;
  cursorLightColor: number;
  cursorLightIntensity: number;
  coreEmissiveHex: number;
  coreEmissiveIntensity: number;
}

export const CAMERA_PRESETS: Record<CameraPresetId, CameraPresetConfig> = {
  overview: {
    id: 'overview',
    label: 'Overview',
    position: [6.0, 3.3, 8.2],
    target: [-0.35, 1.85, 0],
  },
  windings: {
    id: 'windings',
    label: 'Copper Coils',
    position: [3.2, 2.0, 4.9],
    target: [-0.15, 1.55, 0],
  },
  insulators: {
    id: 'insulators',
    label: 'Insulators',
    position: [-3.8, 4.3, 5.4],
    target: [0, 2.85, 0],
  },
  blueprint: {
    id: 'blueprint',
    label: 'Elevation',
    position: [0, 1.85, 9.6],
    target: [-0.25, 1.8, 0],
  },
};

export function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

/**
 * Computes frame-rate independent exponential damping step.
 */
export function dampValue(current: number, target: number, lambda: number, dt: number): number {
  const safeDt = Math.max(0, Math.min(dt, 0.1));
  return current + (target - current) * (1 - Math.exp(-lambda * safeDt));
}

/**
 * Maps hero scroll progress [0..1] into smooth assembly tilt and vertical drift.
 */
export function computeScrollPose(scrollProgress: number): {
  rotationOffsetY: number;
  tiltX: number;
  cameraPullback: number;
} {
  const t = clamp01(scrollProgress);
  const eased = t * t * (3 - 2 * t);
  return {
    rotationOffsetY: eased * Math.PI * 0.65,
    tiltX: eased * 0.18,
    cameraPullback: eased * 2.2,
  };
}

/**
 * Computes exploded-view Y/radial offsets for modular sub-assemblies.
 */
export function computeExplosionOffsets(explodeFactor: number): {
  busbarLift: number;
  insulatorLift: number;
  outerFrameSpread: number;
  coilLift: number;
  capLift: number;
} {
  const e = clamp01(explodeFactor);
  return {
    busbarLift: e * 1.15,
    insulatorLift: e * 1.85,
    outerFrameSpread: e * 0.72,
    coilLift: e * 0.42,
    capLift: e * 2.35,
  };
}

/**
 * Returns physically tuned dynamic lighting values based on theme (light/dark) and mood.
 */
export function getLightingConfig(isDark: boolean, mood: LightingMoodId): LightingConfig {
  if (!isDark) {
    // Crisp Daylight Architectural Studio
    if (mood === 'copper') {
      return {
        bgHex: 0xf4f1eb,
        fogHex: 0xf4f1eb,
        fogDensity: 0.032,
        keyColor: 0xffd2a6,
        keyIntensity: 2.8,
        hemiSky: 0xfff8f0,
        hemiGround: 0x9b8f82,
        hemiIntensity: 1.05,
        rimColor: 0xf15a24,
        rimIntensity: 2.2,
        cursorLightColor: 0xff8a50,
        cursorLightIntensity: 5.5,
        coreEmissiveHex: 0xf15a24,
        coreEmissiveIntensity: 0.65,
      };
    }
    if (mood === 'voltage') {
      return {
        bgHex: 0xeef2f6,
        fogHex: 0xeef2f6,
        fogDensity: 0.032,
        keyColor: 0xeef6ff,
        keyIntensity: 2.9,
        hemiSky: 0xdbeafe,
        hemiGround: 0x64748b,
        hemiIntensity: 1.15,
        rimColor: 0x0ea5e9,
        rimIntensity: 1.9,
        cursorLightColor: 0x38bdf8,
        cursorLightIntensity: 5.0,
        coreEmissiveHex: 0x0284c7,
        coreEmissiveIntensity: 0.7,
      };
    }
    return {
      bgHex: 0xf7f6f3,
      fogHex: 0xf7f6f3,
      fogDensity: 0.028,
      keyColor: 0xfff4e6,
      keyIntensity: 2.8,
      hemiSky: 0xdde7f2,
      hemiGround: 0x8f9499,
      hemiIntensity: 1.1,
      rimColor: 0xd94814,
      rimIntensity: 1.5,
      cursorLightColor: 0xf15a24,
      cursorLightIntensity: 4.0,
      coreEmissiveHex: 0xd94814,
      coreEmissiveIntensity: 0.5,
    };
  }

  // Dark Mode: "Midnight Switchgear" cinematic lighting
  if (mood === 'copper') {
    return {
      bgHex: 0x0c0a09,
      fogHex: 0x0c0a09,
      fogDensity: 0.038,
      keyColor: 0xffc690,
      keyIntensity: 3.1,
      hemiSky: 0x4b3b30,
      hemiGround: 0x1a1412,
      hemiIntensity: 0.65,
      rimColor: 0xf15a24,
      rimIntensity: 3.2,
      cursorLightColor: 0xff7b42,
      cursorLightIntensity: 11.0,
      coreEmissiveHex: 0xf15a24,
      coreEmissiveIntensity: 1.35,
    };
  }
  if (mood === 'voltage') {
    return {
      bgHex: 0x080c12,
      fogHex: 0x080c12,
      fogDensity: 0.038,
      keyColor: 0xd8ecff,
      keyIntensity: 2.6,
      hemiSky: 0x3b638f,
      hemiGround: 0x0f172a,
      hemiIntensity: 0.72,
      rimColor: 0x38bdf8,
      rimIntensity: 2.9,
      cursorLightColor: 0x38bdf8,
      cursorLightIntensity: 10.5,
      coreEmissiveHex: 0x38bdf8,
      coreEmissiveIntensity: 1.25,
    };
  }
  return {
    bgHex: 0x0b0d10,
    fogHex: 0x0b0d10,
    fogDensity: 0.036,
    keyColor: 0xffe4c4,
    keyIntensity: 2.9,
    hemiSky: 0x4e6685,
    hemiGround: 0x1a1d22,
    hemiIntensity: 0.75,
    rimColor: 0xf15a24,
    rimIntensity: 2.6,
    cursorLightColor: 0xf58245,
    cursorLightIntensity: 9.0,
    coreEmissiveHex: 0xf15a24,
    coreEmissiveIntensity: 1.1,
  };
}

export function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}
