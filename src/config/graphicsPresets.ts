export type GraphicsQuality = 'low' | 'medium' | 'high';

export interface GraphicsPresetConfig {
  label: string;
  description: string;
  dpr: [number, number];
  shadows: boolean;
  shadowMapSize: number;
  grassCount: number;
  wildflowerCount: number;
  butterflyCount: number;
  birdCount: number;
  petalParticleCount: number;
  fireflyCount: number;
  enablePostProcessing: boolean;
  enableBloom: boolean;
  enableVignette: boolean;
  waterSegments: number;
  terrainSegments: number;
}

export const GRAPHICS_PRESETS: Record<GraphicsQuality, GraphicsPresetConfig> = {
  low: {
    label: 'Gentle',
    description: 'Optimized for laptops & mobile devices',
    dpr: [1, 1.25],
    shadows: false,
    shadowMapSize: 512,
    grassCount: 2800,
    wildflowerCount: 700,
    butterflyCount: 10,
    birdCount: 5,
    petalParticleCount: 45,
    fireflyCount: 45,
    enablePostProcessing: false,
    enableBloom: false,
    enableVignette: false,
    waterSegments: 32,
    terrainSegments: 96,
  },
  medium: {
    label: 'Balanced',
    description: 'Smooth shadows, rich meadow, subtle bloom',
    dpr: [1, 1.5],
    shadows: true,
    shadowMapSize: 1024,
    grassCount: 7500,
    wildflowerCount: 1650,
    butterflyCount: 18,
    birdCount: 9,
    petalParticleCount: 90,
    fireflyCount: 90,
    enablePostProcessing: true,
    enableBloom: true,
    enableVignette: true,
    waterSegments: 48,
    terrainSegments: 128,
  },
  high: {
    label: 'Enchanted',
    description: 'Full lush foliage, soft shadows & cinematic glow',
    dpr: [1, 2],
    shadows: true,
    shadowMapSize: 2048,
    grassCount: 13500,
    wildflowerCount: 2800,
    butterflyCount: 26,
    birdCount: 12,
    petalParticleCount: 150,
    fireflyCount: 150,
    enablePostProcessing: true,
    enableBloom: true,
    enableVignette: true,
    waterSegments: 64,
    terrainSegments: 160,
  },
};

export function detectDefaultQuality(): GraphicsQuality {
  if (typeof window === 'undefined') return 'medium';
  const isTouch = window.matchMedia?.('(pointer: coarse)').matches || window.innerWidth < 768;
  if (isTouch) return 'low';
  const cores = navigator.hardwareConcurrency || 4;
  if (cores >= 8) return 'high';
  return 'medium';
}
