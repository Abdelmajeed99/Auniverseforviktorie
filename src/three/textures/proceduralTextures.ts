import * as THREE from 'three';

interface TextureBundle {
  bark: THREE.CanvasTexture;
  barkBump: THREE.CanvasTexture;
  wood: THREE.CanvasTexture;
  cobble: THREE.CanvasTexture;
  cobbleBump: THREE.CanvasTexture;
  stoneWall: THREE.CanvasTexture;
  grassGround: THREE.CanvasTexture;
  parchment: THREE.CanvasTexture;
  daisyPetal: THREE.CanvasTexture;
}

let cachedBundle: TextureBundle | null = null;

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
  srgb = true,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function getProceduralTextures(): TextureBundle {
  if (cachedBundle) return cachedBundle;

  // 1. Bark + Bark Bump
  const [barkC, barkCtx] = makeCanvas(256, 256);
  const [barkBumpC, barkBumpCtx] = makeCanvas(256, 256);
  barkCtx.fillStyle = '#4f3b2b';
  barkCtx.fillRect(0, 0, 256, 256);
  barkBumpCtx.fillStyle = '#808080';
  barkBumpCtx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 420; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const w = 2 + Math.random() * 6;
    const h = 24 + Math.random() * 68;
    const shade = Math.floor(42 + Math.random() * 44);
    barkCtx.fillStyle = `rgb(${shade + 18}, ${shade + 6}, ${shade - 8})`;
    barkCtx.fillRect(x, y, w, h);

    const b = Math.floor(70 + Math.random() * 140);
    barkBumpCtx.fillStyle = `rgb(${b}, ${b}, ${b})`;
    barkBumpCtx.fillRect(x, y, w, h);
  }
  for (let i = 0; i < 36; i++) {
    barkCtx.fillStyle = 'rgba(84, 114, 62, 0.28)';
    barkCtx.beginPath();
    barkCtx.arc(Math.random() * 256, Math.random() * 256, 4 + Math.random() * 11, 0, Math.PI * 2);
    barkCtx.fill();
  }

  // 2. Aged Wood Planks
  const [woodC, woodCtx] = makeCanvas(256, 256);
  woodCtx.fillStyle = '#7c5838';
  woodCtx.fillRect(0, 0, 256, 256);
  for (let p = 0; p < 8; p++) {
    const y = p * 32;
    const tone = 110 + Math.floor((p % 3) * 11);
    woodCtx.fillStyle = `rgb(${tone}, ${Math.floor(tone * 0.72)}, ${Math.floor(tone * 0.48)})`;
    woodCtx.fillRect(0, y + 1, 256, 30);
    woodCtx.fillStyle = 'rgba(42, 26, 15, 0.42)';
    woodCtx.fillRect(0, y, 256, 1.5);
    for (let g = 0; g < 18; g++) {
      woodCtx.strokeStyle = 'rgba(55, 34, 19, 0.22)';
      woodCtx.lineWidth = 1;
      woodCtx.beginPath();
      const gy = y + 4 + Math.random() * 24;
      woodCtx.moveTo(0, gy);
      woodCtx.bezierCurveTo(85, gy + (Math.random() - 0.5) * 6, 170, gy + (Math.random() - 0.5) * 6, 256, gy);
      woodCtx.stroke();
    }
  }

  // 3. Natural Limestone Stepping Stone Texture
  const [cobbleC, cobbleCtx] = makeCanvas(256, 256);
  const [cobbleBumpC, cobbleBumpCtx] = makeCanvas(256, 256);
  cobbleCtx.fillStyle = '#c8bdab';
  cobbleCtx.fillRect(0, 0, 256, 256);
  cobbleBumpCtx.fillStyle = '#808080';
  cobbleBumpCtx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 650; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 2 + Math.random() * 10;
    const lum = 175 + Math.floor(Math.random() * 38);
    cobbleCtx.fillStyle = `rgba(${lum}, ${lum - 7}, ${lum - 18}, 0.28)`;
    cobbleCtx.beginPath();
    cobbleCtx.arc(x, y, r, 0, Math.PI * 2);
    cobbleCtx.fill();

    const b = 100 + Math.floor(Math.random() * 80);
    cobbleBumpCtx.fillStyle = `rgba(${b}, ${b}, ${b}, 0.25)`;
    cobbleBumpCtx.beginPath();
    cobbleBumpCtx.arc(x, y, r, 0, Math.PI * 2);
    cobbleBumpCtx.fill();
  }

  // 4. Dry Stone Wall
  const [stoneC, stoneCtx] = makeCanvas(256, 256);
  stoneCtx.fillStyle = '#736c61';
  stoneCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 28) {
    let x = (y / 28) % 2 ? -18 : 0;
    while (x < 256) {
      const w = 34 + Math.random() * 26;
      const shade = 118 + Math.floor(Math.random() * 40);
      stoneCtx.fillStyle = `rgb(${shade}, ${shade - 4}, ${shade - 12})`;
      stoneCtx.fillRect(x + 2, y + 2, w - 4, 24);
      x += w;
    }
  }
  for (let i = 0; i < 30; i++) {
    stoneCtx.fillStyle = 'rgba(84, 110, 62, 0.25)';
    stoneCtx.beginPath();
    stoneCtx.arc(Math.random() * 256, Math.random() * 256, 5 + Math.random() * 14, 0, Math.PI * 2);
    stoneCtx.fill();
  }

  // 5. Lush Grass & Clover Turf
  const [grassC, grassCtx] = makeCanvas(256, 256);
  grassCtx.fillStyle = '#4e6f3d';
  grassCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 950; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 1 + Math.random() * 3.5;
    const g = 95 + Math.floor(Math.random() * 44);
    grassCtx.fillStyle = `rgba(${Math.floor(g * 0.66)}, ${g}, ${Math.floor(g * 0.44)}, 0.45)`;
    grassCtx.beginPath();
    grassCtx.arc(x, y, r, 0, Math.PI * 2);
    grassCtx.fill();
  }

  // 6. Parchment Paper
  const [parchC, parchCtx] = makeCanvas(256, 256);
  const pGrad = parchCtx.createRadialGradient(128, 128, 20, 128, 128, 180);
  pGrad.addColorStop(0, '#fbf3e0');
  pGrad.addColorStop(1, '#e6d3ad');
  parchCtx.fillStyle = pGrad;
  parchCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 240; i++) {
    parchCtx.fillStyle = `rgba(130, 98, 56, ${Math.random() * 0.06})`;
    parchCtx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }

  // 7. Soft Daisy Petal Texture
  const [petalC, petalCtx] = makeCanvas(128, 256);
  const grad = petalCtx.createLinearGradient(0, 256, 0, 0);
  grad.addColorStop(0, '#f5e7bd');
  grad.addColorStop(0.2, '#fffdf7');
  grad.addColorStop(1, '#ffffff');
  petalCtx.fillStyle = grad;
  petalCtx.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 9; i++) {
    const x = 18 + i * 11.5;
    petalCtx.strokeStyle = 'rgba(224, 214, 192, 0.35)';
    petalCtx.lineWidth = 1.2;
    petalCtx.beginPath();
    petalCtx.moveTo(64, 250);
    petalCtx.quadraticCurveTo(x, 128, x, 12);
    petalCtx.stroke();
  }

  cachedBundle = {
    bark: finalizeTexture(barkC, 2, 3),
    barkBump: finalizeTexture(barkBumpC, 2, 3, false),
    wood: finalizeTexture(woodC, 1, 1),
    cobble: finalizeTexture(cobbleC, 2, 2),
    cobbleBump: finalizeTexture(cobbleBumpC, 2, 2, false),
    stoneWall: finalizeTexture(stoneC, 4, 1),
    grassGround: finalizeTexture(grassC, 24, 24),
    parchment: finalizeTexture(parchC, 1, 1),
    daisyPetal: finalizeTexture(petalC, 1, 1),
  };

  return cachedBundle;
}
