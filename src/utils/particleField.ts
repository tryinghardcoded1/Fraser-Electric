import * as THREE from 'three';

export interface ParticleThemeColors {
  primary: number;
  secondary: number;
  opacity: number;
}

export interface ParticleFieldHandle {
  points: THREE.Points;
  update: (params: {
    elapsed: number;
    dt: number;
    cursorNdcX: number;
    cursorNdcY: number;
    cursorActive: boolean;
    scrollProgress: number;
    primaryHex: number;
    secondaryHex: number;
    isDark: boolean;
  }) => void;
  setPixelRatio: (dpr: number) => void;
  dispose: () => void;
}

/**
 * Pure helper to calculate deterministic spiral/shell initial coordinates
 * for unit testing and consistent first-paint framing.
 */
export function generateParticlePositions(count: number, radiusX = 9.5, radiusY = 6.2, depthZ = 10): {
  basePositions: Float32Array;
  phases: Float32Array;
  scales: Float32Array;
  colorMix: Float32Array;
} {
  const basePositions = new Float32Array(count * 3);
  const phases = new Float32Array(count);
  const scales = new Float32Array(count);
  const colorMix = new Float32Array(count);

  let seed = 133791;
  const rand = () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };

  for (let i = 0; i < count; i++) {
    const ringBias = rand();
    // Mix structured orbital field around the hero core with deep ambient parallax dust
    const angle = rand() * Math.PI * 2;
    const isOrbital = ringBias < 0.55;

    let x: number;
    let y: number;
    let z: number;

    if (isOrbital) {
      const r = 2.6 + rand() * 5.2;
      x = Math.cos(angle) * r * (radiusX / 7.8);
      y = (rand() - 0.45) * radiusY * 0.9;
      z = Math.sin(angle) * r * 0.85 - 0.5;
    } else {
      x = (rand() - 0.5) * radiusX * 2.25;
      y = (rand() - 0.5) * radiusY * 2.15;
      z = (rand() - 0.5) * depthZ - 1.5;
    }

    basePositions[i * 3] = x;
    basePositions[i * 3 + 1] = y;
    basePositions[i * 3 + 2] = z;

    phases[i] = rand() * Math.PI * 2;
    scales[i] = isOrbital ? 0.55 + rand() * 1.15 : 0.35 + rand() * 0.78;
    colorMix[i] = rand() < 0.28 ? 1.0 : rand() * 0.45;
  }

  return { basePositions, phases, scales, colorMix };
}

/**
 * Pure scroll displacement math for a particle given its base position and scroll [0..1].
 */
export function computeParticleScrollShift(
  baseX: number,
  baseY: number,
  baseZ: number,
  phase: number,
  scrollProgress: number
): { x: number; y: number; z: number } {
  const s = Math.max(0, Math.min(1, scrollProgress));
  const twist = s * 0.55;
  const cosT = Math.cos(twist);
  const sinT = Math.sin(twist);

  const rx = baseX * cosT - baseZ * sinT * 0.55;
  const rz = baseX * sinT * 0.55 + baseZ * cosT;
  const ry = baseY + (s - 0.15) * 3.8 + Math.sin(phase + s * Math.PI * 2) * 0.35 * s;

  return { x: rx, y: ry, z: rz + s * 1.6 };
}

const VERTEX_SHADER = `
  attribute float aScale;
  attribute float aColorMix;
  attribute float aPhase;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uScroll;
  uniform vec3 uPrimaryColor;
  uniform vec3 uSecondaryColor;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    float dist = max(1.5, -mvPosition.z);

    float twinkle = 0.72 + 0.28 * sin(uTime * 1.6 + aPhase * 3.14159);
    float sizePx = aScale * (58.0 / dist) * uPixelRatio;
    gl_PointSize = clamp(sizePx, 2.4, 18.0);

    // Shift tint subtly as the user scrolls deeper
    float mixFactor = clamp(aColorMix + sin(uScroll * 3.14159 + aPhase) * 0.18, 0.0, 1.0);
    vColor = mix(uSecondaryColor, uPrimaryColor, mixFactor);

    // Soft depth attenuation so near/far particles never harshly clip
    float nearFade = smoothstep(1.5, 3.5, dist);
    float farFade = 1.0 - smoothstep(15.0, 28.0, dist);
    vAlpha = nearFade * farFade * twinkle * (0.55 + 0.45 * aColorMix);

    gl_Position = projectionMatrix * mvPosition;
  }
`;

const FRAGMENT_SHADER = `
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    // Crisp luminous core + smooth soft halo
    float core = smoothstep(0.5, 0.04, d);
    float hot = smoothstep(0.18, 0.0, d) * 0.55;
    float alpha = (core * 0.8 + hot) * vAlpha * uOpacity;

    gl_FragColor = vec4(vColor + hot * 0.18, alpha);
  }
`;

export function createParticleField(
  count: number,
  initialDpr: number,
  initialPrimaryHex: number,
  initialSecondaryHex: number,
  isDark: boolean
): ParticleFieldHandle {
  const { basePositions, phases, scales, colorMix } = generateParticlePositions(count);

  const positions = new Float32Array(basePositions.length);
  positions.set(basePositions);

  // Per-particle spring offsets so cursor pushes/attracts smoothly without snapping
  const offsets = new Float32Array(count * 3);

  const geometry = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(positions, 3);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position', posAttr);
  geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
  geometry.setAttribute('aColorMix', new THREE.BufferAttribute(colorMix, 1));
  geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 30);

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: initialDpr },
      uScroll: { value: 0 },
      uPrimaryColor: { value: new THREE.Color(initialPrimaryHex) },
      uSecondaryColor: { value: new THREE.Color(initialSecondaryHex) },
      uOpacity: { value: isDark ? 0.92 : 0.62 },
    },
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
  });

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;

  // Reusable scratch colors to prevent GC inside render loop
  const _targetPrimary = new THREE.Color();
  const _targetSecondary = new THREE.Color();
  let lastBlendingDark = isDark;
  let smoothCursorX = 0;
  let smoothCursorY = 0;
  let smoothScroll = 0;

  return {
    points,
    setPixelRatio(dpr: number) {
      material.uniforms.uPixelRatio.value = dpr;
    },
    update({
      elapsed,
      dt,
      cursorNdcX,
      cursorNdcY,
      cursorActive,
      scrollProgress,
      primaryHex,
      secondaryHex,
      isDark: darkNow,
    }) {
      const safeDt = Math.max(0.001, Math.min(dt, 0.08));
      const lerpCursor = 1 - Math.exp(-5.5 * safeDt);
      const lerpColor = 1 - Math.exp(-4.0 * safeDt);
      const springReturn = 1 - Math.exp(-3.4 * safeDt);

      smoothCursorX += ((cursorActive ? cursorNdcX : 0) - smoothCursorX) * lerpCursor;
      smoothCursorY += ((cursorActive ? cursorNdcY : 0) - smoothCursorY) * lerpCursor;
      smoothScroll += (scrollProgress - smoothScroll) * (1 - Math.exp(-6.0 * safeDt));

      material.uniforms.uTime.value = elapsed;
      material.uniforms.uScroll.value = smoothScroll;

      _targetPrimary.setHex(primaryHex);
      _targetSecondary.setHex(secondaryHex);
      material.uniforms.uPrimaryColor.value.lerp(_targetPrimary, lerpColor);
      material.uniforms.uSecondaryColor.value.lerp(_targetSecondary, lerpColor);

      const targetOpacity = darkNow ? 0.92 : 0.56;
      material.uniforms.uOpacity.value +=
        (targetOpacity - material.uniforms.uOpacity.value) * lerpColor;

      if (darkNow !== lastBlendingDark) {
        lastBlendingDark = darkNow;
        material.blending = darkNow ? THREE.AdditiveBlending : THREE.NormalBlending;
        material.needsUpdate = true;
      }

      // Project cursor NDC into approximate world space plane around hero core
      const cursorWorldX = smoothCursorX * 7.2;
      const cursorWorldY = smoothCursorY * 4.4 + 1.1;
      const interactRadius = 3.1;
      const interactRadiusSq = interactRadius * interactRadius;

      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const bx = basePositions[i3];
        const by = basePositions[i3 + 1];
        const bz = basePositions[i3 + 2];
        const phase = phases[i];

        // Scroll-driven helical depth shift
        const shifted = computeParticleScrollShift(bx, by, bz, phase, smoothScroll);

        // Ambient gentle electromagnetic drift
        const driftX = Math.sin(elapsed * 0.38 + phase) * 0.24;
        const driftY = Math.cos(elapsed * 0.32 + phase * 1.3) * 0.22;
        const driftZ = Math.sin(elapsed * 0.26 + phase * 0.7) * 0.28;

        const targetBaseX = shifted.x + driftX;
        const targetBaseY = shifted.y + driftY;
        const targetBaseZ = shifted.z + driftZ;

        // Smooth cursor swirl / magnetic deflection force
        let desiredOx = 0;
        let desiredOy = 0;
        let desiredOz = 0;

        if (cursorActive) {
          const dx = targetBaseX - cursorWorldX;
          const dy = targetBaseY - cursorWorldY;
          const distSq = dx * dx + dy * dy;
          if (distSq < interactRadiusSq && distSq > 0.0001) {
            const dist = Math.sqrt(distSq);
            const falloff = 1 - dist / interactRadius;
            const force = falloff * falloff * 1.55;
            const invDist = 1 / dist;
            // Subtle swirl + outward magnetic push
            desiredOx = (dx * invDist - dy * invDist * 0.42) * force;
            desiredOy = (dy * invDist + dx * invDist * 0.42) * force;
            desiredOz = falloff * 1.1;
          }
        }

        // Smooth spring toward target offset
        offsets[i3] += (desiredOx - offsets[i3]) * springReturn;
        offsets[i3 + 1] += (desiredOy - offsets[i3 + 1]) * springReturn;
        offsets[i3 + 2] += (desiredOz - offsets[i3 + 2]) * springReturn;

        arr[i3] = targetBaseX + offsets[i3];
        arr[i3 + 1] = targetBaseY + offsets[i3 + 1];
        arr[i3 + 2] = targetBaseZ + offsets[i3 + 2];
      }

      posAttr.needsUpdate = true;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
