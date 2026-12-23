import * as THREE from 'three';

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

export interface ProceduralTextureSet {
  brushedBump: THREE.CanvasTexture;
  laminatedBump: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const aniso = Math.max(1, Math.min(maxAnisotropy, 8));

  // 1. Brushed Copper / Machined Aluminum micro-groove bump texture (linear space)
  const brushCanvas = document.createElement('canvas');
  brushCanvas.width = 256;
  brushCanvas.height = 256;
  const bCtx = brushCanvas.getContext('2d');
  if (bCtx) {
    const rng = createSeededRandom(4217);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y++) {
      const shade = Math.round(108 + rng() * 42);
      bCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
      bCtx.fillRect(0, y, 256, 1);
      if (rng() > 0.7) {
        const hi = Math.round(150 + rng() * 35);
        bCtx.fillStyle = `rgba(${hi},${hi},${hi},0.35)`;
        bCtx.fillRect(Math.floor(rng() * 140), y, 40 + Math.floor(rng() * 90), 1);
      }
    }
  }
  const brushedBump = new THREE.CanvasTexture(brushCanvas);
  brushedBump.wrapS = THREE.RepeatWrapping;
  brushedBump.wrapT = THREE.RepeatWrapping;
  brushedBump.repeat.set(3, 2);
  brushedBump.anisotropy = aniso;

  // 2. Laminated silicon-steel core horizontal plates texture (linear space)
  const lamCanvas = document.createElement('canvas');
  lamCanvas.width = 256;
  lamCanvas.height = 256;
  const lCtx = lamCanvas.getContext('2d');
  if (lCtx) {
    const rng = createSeededRandom(9012);
    lCtx.fillStyle = '#7c7c7c';
    lCtx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 4) {
      const tone = Math.round(105 + rng() * 38);
      lCtx.fillStyle = `rgb(${tone},${tone},${tone})`;
      lCtx.fillRect(0, y, 256, 3);
      lCtx.fillStyle = '#383838';
      lCtx.fillRect(0, y + 3, 256, 1);
    }
  }
  const laminatedBump = new THREE.CanvasTexture(lamCanvas);
  laminatedBump.wrapS = THREE.RepeatWrapping;
  laminatedBump.wrapT = THREE.RepeatWrapping;
  laminatedBump.repeat.set(2, 4);
  laminatedBump.anisotropy = aniso;

  // 3. Soft radial contact shadow disc texture (sRGB / alpha)
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const sCtx = shadowCanvas.getContext('2d');
  if (sCtx) {
    const grad = sCtx.createRadialGradient(128, 128, 12, 128, 128, 120);
    grad.addColorStop(0, 'rgba(0,0,0,0.68)');
    grad.addColorStop(0.45, 'rgba(0,0,0,0.28)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, 256, 256);
  }
  const contactShadow = new THREE.CanvasTexture(shadowCanvas);
  contactShadow.colorSpace = THREE.SRGBColorSpace;

  return {
    brushedBump,
    laminatedBump,
    contactShadow,
    dispose: () => {
      brushedBump.dispose();
      laminatedBump.dispose();
      contactShadow.dispose();
    },
  };
}
