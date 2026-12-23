import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CAMERA_PRESETS,
  type CameraPresetId,
  type LightingMoodId,
  computeExplosionOffsets,
  computeScrollPose,
  dampValue,
  detectSoftwareWebGL,
  getLightingConfig,
} from '../utils/sceneMath';
import { createProceduralTextures } from '../utils/sceneTextures';
import { createParticleField } from '../utils/particleField';

export interface SceneControlState {
  isDark: boolean;
  explodeFactor: number;
  cameraPreset: CameraPresetId;
  lightingMood: LightingMoodId;
  scrollProgressRef: React.MutableRefObject<number>;
  pointerNdcRef: React.MutableRefObject<{ x: number; y: number; active: boolean }>;
  orbitOffsetRef: React.MutableRefObject<{ yaw: number; pitch: number }>;
}

interface TransformerCoreSceneProps {
  controls: SceneControlState;
}

// Reusable scratch objects outside animation loop (zero GC)
const _targetColor = new THREE.Color();
const _targetBg = new THREE.Color();
const _targetKey = new THREE.Color();
const _targetSky = new THREE.Color();
const _targetGround = new THREE.Color();
const _targetRim = new THREE.Color();
const _targetCursorColor = new THREE.Color();
const _targetEmissive = new THREE.Color();
const _lookTarget = new THREE.Vector3();

function buildPowerCoreAssembly(textures: ReturnType<typeof createProceduralTextures>) {
  const root = new THREE.Group();
  root.name = 'power-core-assembly';

  const geometriesToDispose: THREE.BufferGeometry[] = [];
  const materialsToDispose: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometriesToDispose.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materialsToDispose.push(m);
    return m;
  };

  // Physically calibrated materials with clear roughness/metalness contrast
  const anodizedSteelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x22272e,
      metalness: 0.86,
      roughness: 0.36,
      bumpMap: textures.brushedBump,
      bumpScale: 0.012,
    })
  );

  const machinedAluminumMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xaab2be,
      metalness: 0.92,
      roughness: 0.24,
      bumpMap: textures.brushedBump,
      bumpScale: 0.009,
    })
  );

  const siliconSteelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b424c,
      metalness: 0.78,
      roughness: 0.52,
      bumpMap: textures.laminatedBump,
      bumpScale: 0.028,
    })
  );

  const brushedCopperMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xc96b3b,
      metalness: 0.94,
      roughness: 0.22,
      clearcoat: 0.35,
      clearcoatRoughness: 0.28,
      bumpMap: textures.brushedBump,
      bumpScale: 0.015,
    })
  );

  const brassLugMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd4a44d,
      metalness: 0.95,
      roughness: 0.2,
    })
  );

  const porcelainMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xdfe4ea,
      metalness: 0.04,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    })
  );

  const insulatorDarkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x181c22,
      metalness: 0.15,
      roughness: 0.72,
    })
  );

  const emissiveConduitMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf15a24,
      emissive: 0xf15a24,
      emissiveIntensity: 1.1,
      metalness: 0.2,
      roughness: 0.35,
    })
  );

  // 1. Soft contact shadow grounding disc (y = 0.012 to avoid Z-fighting)
  const shadowGeo = trackGeo(new THREE.CircleGeometry(3.4, 48));
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    })
  );
  const contactShadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  contactShadowMesh.rotation.x = -Math.PI / 2;
  contactShadowMesh.position.y = 0.012;
  root.add(contactShadowMesh);

  // 2. Stepped Beveled Hexagonal Base Plinth (ExtrudeGeometry)
  const hexShape = new THREE.Shape();
  const baseRadius = 2.45;
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3 + Math.PI / 6;
    const x = Math.cos(angle) * baseRadius;
    const y = Math.sin(angle) * baseRadius;
    if (i === 0) hexShape.moveTo(x, y);
    else hexShape.lineTo(x, y);
  }
  hexShape.closePath();

  const plinthGeo = trackGeo(
    new THREE.ExtrudeGeometry(hexShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.06,
      bevelSegments: 2,
    })
  );
  plinthGeo.rotateX(Math.PI / 2);
  const plinthMesh = new THREE.Mesh(plinthGeo, anodizedSteelMat);
  plinthMesh.position.y = 0.29;
  plinthMesh.castShadow = true;
  plinthMesh.receiveShadow = true;
  root.add(plinthMesh);

  // Secondary inner mounting slab
  const slabGeo = trackGeo(new THREE.BoxGeometry(3.35, 0.14, 1.55));
  const slabMesh = new THREE.Mesh(slabGeo, machinedAluminumMat);
  slabMesh.position.y = 0.36;
  slabMesh.castShadow = true;
  slabMesh.receiveShadow = true;
  root.add(slabMesh);

  // 3. Instanced perimeter hex bolts on plinth (12 bolts, 1 draw call)
  const boltGeo = trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 0.08, 6));
  const bolts = new THREE.InstancedMesh(boltGeo, brassLugMat, 12);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 12; i++) {
    const angle = (i * Math.PI * 2) / 12;
    const rad = i % 2 === 0 ? 2.08 : 1.92;
    dummy.position.set(Math.cos(angle) * rad, 0.33, Math.sin(angle) * rad);
    dummy.rotation.set(0, angle, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    bolts.setMatrixAt(i, dummy.matrix);
  }
  bolts.instanceMatrix.needsUpdate = true;
  bolts.computeBoundingSphere();
  root.add(bolts);

  // Sub-groups for silky exploded-view separation
  const coilsGroup = new THREE.Group();
  const busbarGroup = new THREE.Group();
  const insulatorsGroup = new THREE.Group();
  const capGroup = new THREE.Group();
  const outerFrameGroup = new THREE.Group();

  root.add(coilsGroup, busbarGroup, insulatorsGroup, capGroup, outerFrameGroup);

  // 4. Lower laminated yoke connecting the 3 transformer core legs
  const lowerYokeGeo = trackGeo(new THREE.BoxGeometry(3.15, 0.28, 0.86));
  const lowerYoke = new THREE.Mesh(lowerYokeGeo, siliconSteelMat);
  lowerYoke.position.y = 0.57;
  lowerYoke.castShadow = true;
  lowerYoke.receiveShadow = true;
  root.add(lowerYoke);

  // 5. Three Laminated Silicon-Steel Core Legs + Helical Copper Windings
  const legPositions = [-1.05, 0, 1.05];
  const legGeo = trackGeo(new THREE.BoxGeometry(0.56, 1.82, 0.56));
  const bobbinGeo = trackGeo(new THREE.CylinderGeometry(0.46, 0.46, 1.5, 24));
  const ringCollarGeo = trackGeo(new THREE.TorusGeometry(0.49, 0.032, 10, 28));

  // Build shared helical copper coil curve (TubeGeometry)
  const helixPts: THREE.Vector3[] = [];
  const turns = 9;
  const totalPts = 96;
  for (let i = 0; i <= totalPts; i++) {
    const t = i / totalPts;
    const ang = t * Math.PI * 2 * turns;
    const r = 0.495;
    helixPts.push(new THREE.Vector3(Math.cos(ang) * r, (t - 0.5) * 1.38, Math.sin(ang) * r));
  }
  const helixCurve = new THREE.CatmullRomCurve3(helixPts);
  const helixGeo = trackGeo(new THREE.TubeGeometry(helixCurve, 120, 0.044, 8, false));

  // Inner phase-glow core band
  const phaseBandGeo = trackGeo(new THREE.TorusGeometry(0.555, 0.018, 8, 32));

  // Shared ribbed porcelain insulator profile (LatheGeometry)
  const insProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.08, 0),
    new THREE.Vector2(0.16, 0),
    new THREE.Vector2(0.16, 0.08),
  ];
  for (let r = 0; r < 5; r++) {
    const y0 = 0.08 + r * 0.145;
    insProfile.push(new THREE.Vector2(0.11, y0 + 0.025));
    insProfile.push(new THREE.Vector2(0.245, y0 + 0.06));
    insProfile.push(new THREE.Vector2(0.245, y0 + 0.082));
    insProfile.push(new THREE.Vector2(0.105, y0 + 0.118));
  }
  insProfile.push(new THREE.Vector2(0.13, 0.84));
  insProfile.push(new THREE.Vector2(0.07, 0.86));
  const insulatorGeo = trackGeo(new THREE.LatheGeometry(insProfile, 24));

  const terminalRodGeo = trackGeo(new THREE.CylinderGeometry(0.042, 0.042, 0.34, 14));
  const terminalBallGeo = trackGeo(new THREE.SphereGeometry(0.085, 16, 12));

  legPositions.forEach((lx, idx) => {
    // Core leg
    const leg = new THREE.Mesh(legGeo, siliconSteelMat);
    leg.position.set(lx, 1.56, 0);
    leg.castShadow = true;
    leg.receiveShadow = true;
    root.add(leg);

    // Insulated bobbin & copper coil assembly
    const coilUnit = new THREE.Group();
    coilUnit.position.set(lx, 1.56, 0);

    const bobbin = new THREE.Mesh(bobbinGeo, insulatorDarkMat);
    coilUnit.add(bobbin);

    const coil = new THREE.Mesh(helixGeo, brushedCopperMat);
    coil.castShadow = true;
    coil.receiveShadow = true;
    coilUnit.add(coil);

    // Top/bottom retaining collars
    const topCollar = new THREE.Mesh(ringCollarGeo, machinedAluminumMat);
    topCollar.rotation.x = Math.PI / 2;
    topCollar.position.y = 0.72;
    coilUnit.add(topCollar);

    const botCollar = new THREE.Mesh(ringCollarGeo, machinedAluminumMat);
    botCollar.rotation.x = Math.PI / 2;
    botCollar.position.y = -0.72;
    coilUnit.add(botCollar);

    // Emissive energized phase indicator ring
    const phaseBand = new THREE.Mesh(phaseBandGeo, emissiveConduitMat);
    phaseBand.rotation.x = Math.PI / 2;
    phaseBand.position.y = (idx - 1) * 0.12;
    coilUnit.add(phaseBand);

    coilsGroup.add(coilUnit);

    // Ribbed porcelain high-voltage insulator bushing
    const insUnit = new THREE.Group();
    insUnit.position.set(lx, 2.75, 0);
    const ceramic = new THREE.Mesh(insulatorGeo, porcelainMat);
    ceramic.castShadow = true;
    insUnit.add(ceramic);

    const bushingCollar = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.21, 0.23, 0.08, 16)),
      anodizedSteelMat
    );
    bushingCollar.position.y = 0.04;
    insUnit.add(bushingCollar);

    insulatorsGroup.add(insUnit);

    // Brass top terminal cap & sphere
    const capUnit = new THREE.Group();
    capUnit.position.set(lx, 3.6, 0);
    const rod = new THREE.Mesh(terminalRodGeo, brassLugMat);
    rod.position.y = 0.15;
    capUnit.add(rod);
    const ball = new THREE.Mesh(terminalBallGeo, brassLugMat);
    ball.position.y = 0.34;
    capUnit.add(ball);
    capGroup.add(capUnit);
  });

  // 6. Upper Laminated Yoke + Precision Machined Busbar Bridge
  const upperYokeGeo = trackGeo(new THREE.BoxGeometry(3.2, 0.3, 0.88));
  const upperYoke = new THREE.Mesh(upperYokeGeo, siliconSteelMat);
  upperYoke.position.y = 2.58;
  upperYoke.castShadow = true;
  busbarGroup.add(upperYoke);

  const busBarGeo = trackGeo(new THREE.BoxGeometry(2.95, 0.09, 0.16));
  const frontBus = new THREE.Mesh(busBarGeo, brushedCopperMat);
  frontBus.position.set(0, 2.68, 0.56);
  busbarGroup.add(frontBus);

  const rearBus = new THREE.Mesh(busBarGeo, brushedCopperMat);
  rearBus.position.set(0, 2.68, -0.56);
  busbarGroup.add(rearBus);

  // Curved energized conduit jumpers connecting coils to rear busbar
  const jumperGeo = trackGeo(new THREE.TorusGeometry(0.45, 0.024, 8, 20, Math.PI));
  [-1.05, 0, 1.05].forEach((x) => {
    const jumper = new THREE.Mesh(jumperGeo, emissiveConduitMat);
    jumper.position.set(x, 2.34, 0.44);
    jumper.rotation.y = Math.PI / 2;
    busbarGroup.add(jumper);
  });

  // 7. Outer Architectural Stator / Cutaway Frame Arcs (expand outward in Exploded View)
  const arcSegments: { group: THREE.Group; dir: THREE.Vector3 }[] = [];
  const strutGeo = trackGeo(new THREE.BoxGeometry(0.11, 2.25, 0.24));
  const bracketGeo = trackGeo(new THREE.BoxGeometry(0.32, 0.09, 0.42));

  [
    { x: -1.96, z: 0.72, dir: new THREE.Vector3(-1, 0, 0.6) },
    { x: 1.96, z: 0.72, dir: new THREE.Vector3(1, 0, 0.6) },
    { x: -1.96, z: -0.72, dir: new THREE.Vector3(-1, 0, -0.6) },
    { x: 1.96, z: -0.72, dir: new THREE.Vector3(1, 0, -0.6) },
  ].forEach(({ x, z, dir }) => {
    const pillarGroup = new THREE.Group();
    pillarGroup.position.set(x, 1.56, z);

    const strut = new THREE.Mesh(strutGeo, anodizedSteelMat);
    strut.castShadow = true;
    pillarGroup.add(strut);

    const topBr = new THREE.Mesh(bracketGeo, machinedAluminumMat);
    topBr.position.y = 1.1;
    pillarGroup.add(topBr);

    const botBr = new THREE.Mesh(bracketGeo, machinedAluminumMat);
    botBr.position.y = -1.1;
    pillarGroup.add(botBr);

    const strip = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.03, 1.4, 0.03)),
      emissiveConduitMat
    );
    strip.position.set(dir.x > 0 ? 0.055 : -0.055, 0, 0);
    pillarGroup.add(strip);

    outerFrameGroup.add(pillarGroup);
    arcSegments.push({ group: pillarGroup, dir });
  });

  // Grounding perimeter precision orbit ring
  const orbitRingGeo = trackGeo(new THREE.TorusGeometry(2.78, 0.02, 8, 96));
  const orbitRingMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xf15a24,
      transparent: true,
      opacity: 0.35,
    })
  );
  const orbitRing = new THREE.Mesh(orbitRingGeo, orbitRingMat);
  orbitRing.rotation.x = Math.PI / 2;
  orbitRing.position.y = 0.03;
  root.add(orbitRing);

  return {
    root,
    coilsGroup,
    busbarGroup,
    insulatorsGroup,
    capGroup,
    arcSegments,
    emissiveConduitMat,
    orbitRingMat,
    anodizedSteelMat,
    shadowMat,
    dispose: () => {
      geometriesToDispose.forEach((g) => g.dispose());
      materialsToDispose.forEach((m) => m.dispose());
    },
  };
}

export function TransformerCoreScene({ controls }: TransformerCoreSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<SceneControlState>(controls);
  controlsRef.current = controls;

  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const isMobile = window.innerWidth < 768;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const dpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = !isSoftwareGl && !isMobile;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = renderer.domElement;
    canvas.setAttribute('data-testid', 'fraser-3d-canvas');
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    // Handle WebGL context loss gracefully
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const handleContextRestored = () => {
      setWebglFailed(false);
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    const initialLight = getLightingConfig(
      controlsRef.current.isDark,
      controlsRef.current.lightingMood
    );
    scene.background = new THREE.Color(initialLight.bgHex);
    scene.fog = new THREE.FogExp2(initialLight.fogHex, initialLight.fogDensity);

    // Procedural Studio Environment (RoomEnvironment) so metals/ceramics reflect realistically
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      isMobile ? 46 : 38,
      window.innerWidth / window.innerHeight,
      0.1,
      80
    );
    const startPreset = CAMERA_PRESETS[controlsRef.current.cameraPreset];
    camera.position.set(...startPreset.position);

    // Balanced 3-Point Studio Rig + Dynamic Cursor-Following Point Light
    const hemiLight = new THREE.HemisphereLight(
      initialLight.hemiSky,
      initialLight.hemiGround,
      initialLight.hemiIntensity
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(initialLight.keyColor, initialLight.keyIntensity);
    keyLight.position.set(6, 9, 6);
    if (!isSoftwareGl && !isMobile) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 26;
      keyLight.shadow.camera.left = -5;
      keyLight.shadow.camera.right = 5;
      keyLight.shadow.camera.top = 5;
      keyLight.shadow.camera.bottom = -5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(initialLight.rimColor, initialLight.rimIntensity);
    rimLight.position.set(-6, 4.5, -5.5);
    scene.add(rimLight);

    const cursorLight = new THREE.PointLight(
      initialLight.cursorLightColor,
      initialLight.cursorLightIntensity,
      14,
      1.6
    );
    cursorLight.position.set(2.5, 2.8, 3.8);
    scene.add(cursorLight);

    // Build Procedural Textures & 14-Part Composite Power Core
    const textures = createProceduralTextures(renderer.capabilities.getMaxAnisotropy());
    const assembly = buildPowerCoreAssembly(textures);
    // Offset cleanly right on desktop hero so headline breathes over open space & particles
    const baseOffsetX = isMobile ? 0 : 2.35;
    assembly.root.position.set(baseOffsetX, isMobile ? -1.45 : -0.15, 0);
    assembly.root.scale.setScalar(isMobile ? 0.56 : 0.86);
    scene.add(assembly.root);

    // Build Interactive 3D Electromagnetic Particle Field (scales down cleanly on mobile)
    const particleCount = isMobile ? 340 : 880;
    const secondaryHex = controlsRef.current.isDark ? 0x94a3b8 : 0x334155;
    const particleField = createParticleField(
      particleCount,
      dpr,
      initialLight.coreEmissiveHex,
      secondaryHex,
      controlsRef.current.isDark
    );
    scene.add(particleField.points);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Track base positions of outer stator struts for explosion offset
    const strutBasePositions = assembly.arcSegments.map((s) => s.group.position.clone());

    // Resize listener
    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const mobileNow = w < 768;
      const nextDpr = isSoftwareGl
        ? 1
        : Math.min(window.devicePixelRatio || 1, mobileNow ? 1.5 : 2);
      camera.fov = mobileNow ? 46 : 38;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(w, h);
      particleField.setPixelRatio(nextDpr);
    };
    window.addEventListener('resize', handleResize);

    // Animation loop state (zero React setState inside rAF!)
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let elapsed = 0;
    let curExplode = controlsRef.current.explodeFactor;
    let curScroll = controlsRef.current.scrollProgressRef.current;
    let curCamX = startPreset.position[0];
    let curCamY = startPreset.position[1];
    let curCamZ = startPreset.position[2];
    let curTargetX = startPreset.target[0] + (isMobile ? 0 : 0.72);
    let curTargetY = startPreset.target[1];
    let curTargetZ = startPreset.target[2];

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 85);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 100);
      }
    }

    function stepFrame() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;
      elapsed += reducedMotion ? dt * 0.2 : dt;

      const cfg = controlsRef.current;
      const mobileNow = window.innerWidth < 768;
      const targetOffsetX = mobileNow ? 0 : 2.35;
      const lightTarget = getLightingConfig(cfg.isDark, cfg.lightingMood);

      // Smoothly interpolate scene background, fog & lights
      const colorStep = 1 - Math.exp(-4.5 * dt);
      _targetBg.setHex(lightTarget.bgHex);
      if (scene.background instanceof THREE.Color) {
        scene.background.lerp(_targetBg, colorStep);
      }
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.lerp(_targetBg, colorStep);
        scene.fog.density = dampValue(scene.fog.density, lightTarget.fogDensity, 4.5, dt);
      }

      _targetKey.setHex(lightTarget.keyColor);
      keyLight.color.lerp(_targetKey, colorStep);
      keyLight.intensity = dampValue(keyLight.intensity, lightTarget.keyIntensity, 4.5, dt);

      _targetSky.setHex(lightTarget.hemiSky);
      _targetGround.setHex(lightTarget.hemiGround);
      hemiLight.color.lerp(_targetSky, colorStep);
      hemiLight.groundColor.lerp(_targetGround, colorStep);
      hemiLight.intensity = dampValue(hemiLight.intensity, lightTarget.hemiIntensity, 4.5, dt);

      _targetRim.setHex(lightTarget.rimColor);
      rimLight.color.lerp(_targetRim, colorStep);
      rimLight.intensity = dampValue(rimLight.intensity, lightTarget.rimIntensity, 4.5, dt);

      _targetCursorColor.setHex(lightTarget.cursorLightColor);
      cursorLight.color.lerp(_targetCursorColor, colorStep);
      cursorLight.intensity = dampValue(
        cursorLight.intensity,
        lightTarget.cursorLightIntensity,
        5,
        dt
      );

      _targetEmissive.setHex(lightTarget.coreEmissiveHex);
      assembly.emissiveConduitMat.color.lerp(_targetEmissive, colorStep);
      assembly.emissiveConduitMat.emissive.lerp(_targetEmissive, colorStep);
      const pulseWave = 0.88 + 0.14 * Math.sin(elapsed * 2.4);
      assembly.emissiveConduitMat.emissiveIntensity = dampValue(
        assembly.emissiveConduitMat.emissiveIntensity,
        lightTarget.coreEmissiveIntensity * pulseWave,
        5,
        dt
      );
      assembly.orbitRingMat.color.lerp(_targetEmissive, colorStep);
      assembly.shadowMat.opacity = dampValue(
        assembly.shadowMat.opacity,
        cfg.isDark ? 0.62 : 0.28,
        4.5,
        dt
      );
      _targetColor.setHex(cfg.isDark ? 0x22272e : 0x3b424c);
      assembly.anodizedSteelMat.color.lerp(_targetColor, colorStep);

      // Update dynamic cursor-following light position
      const ptr = cfg.pointerNdcRef.current;
      const desiredLightX = (ptr.active ? ptr.x * 4.8 : Math.sin(elapsed * 0.45) * 2.2) + targetOffsetX;
      const desiredLightY = (ptr.active ? ptr.y * 2.8 + 2.4 : 2.9);
      cursorLight.position.x = dampValue(cursorLight.position.x, desiredLightX, 5.5, dt);
      cursorLight.position.y = dampValue(cursorLight.position.y, desiredLightY, 5.5, dt);

      // Scroll-driven choreography
      const rawScroll = cfg.scrollProgressRef.current;
      curScroll = dampValue(curScroll, rawScroll, 6.0, dt);
      const heroScroll = Math.min(1, curScroll * 2.8);
      const pose = computeScrollPose(heroScroll);

      // Smoothly glide the hero Power Core cleanly away once scrolled past the hero
      // so Services/Projects shine cleanly over the interactive 3D particle field
      const deepDrift = Math.max(0, Math.min(1, (curScroll - 0.06) * 4.5));
      assembly.root.position.x = dampValue(
        assembly.root.position.x,
        targetOffsetX + deepDrift * (mobileNow ? 0 : 4.2),
        6,
        dt
      );
      assembly.root.position.y = dampValue(
        assembly.root.position.y,
        (mobileNow ? -1.45 : -0.15) + deepDrift * 6.8,
        6,
        dt
      );
      const coreScale = mobileNow ? 0.56 : 0.86;
      const fadedScale = Math.max(0.01, coreScale * (1 - deepDrift * 0.55));
      assembly.root.scale.setScalar(fadedScale);
      assembly.root.visible = deepDrift < 0.96;

      // Idle spin + scroll twist + gentle drag orbit offset + mouse parallax tilt
      const orbit = cfg.orbitOffsetRef.current;
      const idleRot = reducedMotion ? 0 : elapsed * 0.16;
      const targetRotY = idleRot + pose.rotationOffsetY + orbit.yaw + (ptr.active ? ptr.x * 0.22 : 0);
      const targetRotX = pose.tiltX + orbit.pitch + (ptr.active ? -ptr.y * 0.12 : 0);
      assembly.root.rotation.y = dampValue(assembly.root.rotation.y, targetRotY, 4.5, dt);
      assembly.root.rotation.x = dampValue(
        assembly.root.rotation.x,
        THREE.MathUtils.clamp(targetRotX, -0.45, 0.55),
        4.5,
        dt
      );

      // Exploded view damping
      curExplode = dampValue(curExplode, cfg.explodeFactor, 6.2, dt);
      const offsets = computeExplosionOffsets(curExplode);
      assembly.coilsGroup.position.y = offsets.coilLift;
      assembly.busbarGroup.position.y = offsets.busbarLift;
      assembly.insulatorsGroup.position.y = offsets.insulatorLift;
      assembly.capGroup.position.y = offsets.capLift;
      assembly.arcSegments.forEach((seg, idx) => {
        const base = strutBasePositions[idx];
        seg.group.position.x = base.x + seg.dir.x * offsets.outerFrameSpread;
        seg.group.position.z = base.z + seg.dir.z * offsets.outerFrameSpread;
      });

      // Smooth Camera Preset Transitions
      const preset = CAMERA_PRESETS[cfg.cameraPreset];
      const desiredCamX = preset.position[0] + (mobileNow ? -1.1 : 0.4);
      const desiredCamY = preset.position[1] + (mobileNow ? 0.65 : 0.15);
      const desiredCamZ = preset.position[2] + pose.cameraPullback + (mobileNow ? 2.4 : 0.35);
      const desiredTargetX = mobileNow ? 0 : preset.target[0] + 0.55;
      const desiredTargetY = mobileNow ? preset.target[1] - 0.15 : preset.target[1];

      curCamX = dampValue(curCamX, desiredCamX, 4.2, dt);
      curCamY = dampValue(curCamY, desiredCamY, 4.2, dt);
      curCamZ = dampValue(curCamZ, desiredCamZ, 4.2, dt);
      curTargetX = dampValue(curTargetX, desiredTargetX, 4.2, dt);
      curTargetY = dampValue(curTargetY, desiredTargetY, 4.2, dt);
      curTargetZ = dampValue(curTargetZ, preset.target[2], 4.2, dt);

      camera.position.set(curCamX, curCamY, curCamZ);
      _lookTarget.set(curTargetX, curTargetY, curTargetZ);
      camera.lookAt(_lookTarget);

      // Update Interactive 3D Electromagnetic Particle Field
      particleField.update({
        elapsed,
        dt,
        cursorNdcX: ptr.x,
        cursorNdcY: ptr.y,
        cursorActive: ptr.active,
        scrollProgress: curScroll,
        primaryHex: lightTarget.coreEmissiveHex,
        secondaryHex: cfg.isDark ? 0xa3b3c9 : 0x334155,
        isDark: cfg.isDark,
      });

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(stepFrame);
      } else {
        frameId = requestAnimationFrame(stepFrame);
      }
    }

    // Start render loop
    frameId = requestAnimationFrame(stepFrame);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      particleField.dispose();
      assembly.dispose();
      textures.dispose();
      envTarget.texture.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div
        className="fixed inset-0 z-0 pointer-events-none blueprint-grid flex items-center justify-end pr-16 opacity-60"
        aria-hidden="true"
      >
        <svg viewBox="0 0 420 420" className="w-[420px] h-[420px] text-[#F15A24]/30">
          <circle cx="210" cy="210" r="170" fill="none" stroke="currentColor" strokeWidth="1.2" strokeDasharray="6 6" />
          <circle cx="210" cy="210" r="120" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <rect x="135" y="135" width="150" height="150" rx="12" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M165 250V170M210 250V170M255 250V170" stroke="currentColor" strokeWidth="12" strokeLinecap="square" />
        </svg>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 z-0 pointer-events-none"
      aria-hidden="true"
    />
  );
}
