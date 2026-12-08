import type { AreaId } from './gardenStory';

export const WORLD_RADIUS = 66;
export const POND_CENTER: [number, number] = [-34, -6];
export const POND_RADIUS = 10.0;
export const POND_WATER_Y = 0.42;

export const LAKE_START_Z = -56.5;
export const LAKE_WATER_Y = -0.55;

export interface AreaDefinition {
  id: AreaId;
  name: string;
  subtitle: string;
  center: [number, number];
  radius: number;
  mapPos: [number, number]; // normalized [0..1, 0..1] for parchment map
}

export const GARDEN_AREAS: AreaDefinition[] = [
  {
    id: 'entrance',
    name: 'The Entrance Garden',
    subtitle: 'Stone archways, roses, and a quiet welcome',
    center: [0, 38],
    radius: 17,
    mapPos: [0.5, 0.84],
  },
  {
    id: 'meadow',
    name: 'The Flower Meadow',
    subtitle: 'Wildflowers swaying beneath golden light',
    center: [-2, 4],
    radius: 20,
    mapPos: [0.48, 0.56],
  },
  {
    id: 'wishing-tree',
    name: 'The Wishing Tree',
    subtitle: 'Ancient roots, lanterns, and gentle wishes',
    center: [33, 9],
    radius: 17,
    mapPos: [0.78, 0.57],
  },
  {
    id: 'pond',
    name: 'The Little Pond',
    subtitle: 'Lily pads, dragonflies, and still reflections',
    center: [-33, -6],
    radius: 17,
    mapPos: [0.22, 0.45],
  },
  {
    id: 'letterbox',
    name: 'Cottage & Secret Letterbox',
    subtitle: 'Parchment ink, warm wood, and a two-week promise',
    center: [-11, -29],
    radius: 16,
    mapPos: [0.38, 0.28],
  },
  {
    id: 'sunset',
    name: 'The Sunset Garden',
    subtitle: 'An elevated terrace above the shimmering lake',
    center: [16, -47],
    radius: 18,
    mapPos: [0.64, 0.14],
  },
];

export const LANDMARKS = {
  gatePos: [0, 48.5] as [number, number],
  welcomeSignPos: [3.2, 44.8] as [number, number],
  plaquePos: [-3.4, 42.6] as [number, number],
  fountainPos: [9.5, 34.5] as [number, number],
  entranceBenchPos: [-8.5, 36.5] as [number, number],
  entranceHeartPos: [-12.2, 46.8] as [number, number],

  specialDaisyPos: [-2.0, 4.0] as [number, number],
  complimentFlowerPos: [11.5, 2.0] as [number, number],

  wishingTreePos: [35.0, 8.0] as [number, number],
  wishingSignPos: [27.5, 6.2] as [number, number],
  wishingBenchPos: [29.0, 12.2] as [number, number],
  gardenBookPos: [29.4, 12.1] as [number, number],

  comfortCornerPos: [25.5, 26.5] as [number, number],

  pondTouchPos: [-21.6, -5.8] as [number, number],

  cottagePos: [-21.5, -35.0] as [number, number],
  mailboxPos: [-12.4, -27.6] as [number, number],
  deskPos: [-3.8, -31.2] as [number, number],

  butterflyStartPos: [-8.0, 17.0] as [number, number],
  butterflyDestinationPos: [14.5, -16.5] as [number, number],

  difficultHeartPos: [-48.5, 16.5] as [number, number],

  sunsetBenchPos: [16.5, -51.5] as [number, number],
  sunsetDaisyPos: [19.2, -50.8] as [number, number],
  distantCottagePos: [-28.0, -96.0] as [number, number],
} as const;

export const PATH_POLYLINES: Array<Array<[number, number]>> = [
  // Main path: Gate -> Entrance -> Meadow -> Cottage/Mailbox -> Sunset Overlook
  [
    [0, 54],
    [0, 48],
    [0, 39],
    [-1, 24],
    [-2, 10],
    [-4, -6],
    [-8, -20],
    [-11, -27],
    [-3, -32],
    [6, -37],
    [12, -43],
    [16.5, -49.5],
  ],
  // Entrance fountain & comfort corner branch
  [
    [0, 38],
    [8.5, 34.5],
    [17, 30.5],
    [25, 26.5],
  ],
  // Meadow to Wishing Tree branch
  [
    [0, 14],
    [12, 11.5],
    [23, 9.5],
    [29, 9.0],
  ],
  // Meadow to Little Pond Pier
  [
    [-3, 3],
    [-12, -1.5],
    [-22.5, -5.6],
  ],
  // Cottage to Wooden Desk branch
  [
    [-11, -27],
    [-6, -29.5],
    [-3.8, -31.2],
  ],
];

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function distSqToSegment(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const abx = bx - ax;
  const abz = bz - az;
  const lenSq = abx * abx + abz * abz;
  if (lenSq < 1e-6) return (px - ax) ** 2 + (pz - az) ** 2;
  const t = clamp01(((px - ax) * abx + (pz - az) * abz) / lenSq);
  const cx = ax + t * abx;
  const cz = az + t * abz;
  return (px - cx) ** 2 + (pz - cz) ** 2;
}

/**
 * Returns 1.0 directly on a garden stone path, tapering smoothly to 0.0 outside `halfWidth + blend`.
 */
export function getPathWeight(x: number, z: number, halfWidth = 1.65, blend = 1.4): number {
  let minD2 = Infinity;
  for (const line of PATH_POLYLINES) {
    for (let i = 0; i < line.length - 1; i++) {
      const [ax, az] = line[i];
      const [bx, bz] = line[i + 1];
      const d2 = distSqToSegment(x, z, ax, az, bx, bz);
      if (d2 < minD2) minD2 = d2;
    }
  }
  const d = Math.sqrt(minD2);
  return 1 - smoothstep(halfWidth, halfWidth + blend, d);
}

/**
 * Deterministic continuous heightfield shared identically by 3D terrain mesh,
 * Rapier physics collider, player grounding, camera collision, and prop placement.
 */
export function getTerrainHeight(x: number, z: number): number {
  // Subtle natural countryside rolling undulations (safely above pond & lake levels)
  const rolling =
    Math.sin(x * 0.065) * Math.cos(z * 0.055) * 0.48 +
    Math.sin((x + z) * 0.04) * 0.34 +
    Math.cos(x * 0.14 - z * 0.11) * 0.14;

  let h = 1.65 + rolling;

  // Entrance courtyard gentle terrace around (0, 40)
  const dEntrance = Math.hypot(x - 0, z - 40);
  const wEntrance = 1 - smoothstep(10, 22, dEntrance);
  h = h * (1 - wEntrance) + 1.05 * wEntrance;

  // Special Daisy sunlit knoll in meadow (-2, 4)
  const dDaisy = Math.hypot(x + 2, z - 4);
  h += (1 - smoothstep(0, 9.5, dDaisy)) * 0.55;

  // Wishing Tree gentle rise around (35, 8)
  const dTree = Math.hypot(x - 35, z - 8);
  const wTree = 1 - smoothstep(6, 19, dTree);
  h = h * (1 - wTree) + 2.35 * wTree;

  // Comfort corner terrace around (25.5, 26.5)
  const dComfort = Math.hypot(x - 25.5, z - 26.5);
  const wComfort = 1 - smoothstep(4, 11, dComfort);
  h = h * (1 - wComfort) + 1.55 * wComfort;

  // Cottage & Letterbox plateau around (-13, -30)
  const dCottage = Math.hypot(x + 13, z + 30);
  const wCottage = 1 - smoothstep(9, 20, dCottage);
  h = h * (1 - wCottage) + 1.85 * wCottage;

  // Sunset Garden elevated overlook around (16, -48)
  const dSunset = Math.hypot(x - 16.5, z + 48.5);
  const wSunset = 1 - smoothstep(8, 22, dSunset);
  h = h * (1 - wSunset) + 4.65 * wSunset;

  // Gentle climb ramp along path up to Sunset Garden
  const dRamp = Math.hypot(x - 4, z + 38);
  const wRamp = 1 - smoothstep(4, 14, dRamp);
  h = h * (1 - wRamp * 0.55) + 3.05 * (wRamp * 0.55);

  // Little Pond recessed basin around (-34, -6)
  const dPond = Math.hypot(x - POND_CENTER[0], z - POND_CENTER[1]);
  if (dPond < 12.2) {
    const pondMask = 1 - smoothstep(4.2, 12.0, dPond);
    const basinDepth = -0.95;
    h = h * (1 - pondMask) + basinDepth * pondMask;
  }

  // Northern Lake dropoff past z < -54 (except Sunset terrace bluff extending to z = -55)
  const bluffClear = 1 - smoothstep(10, 20, Math.hypot(x - 16.5, z + 51));
  const lakeEdgeZ = -54.5 - bluffClear * 3.5;
  if (z < lakeEdgeZ + 6) {
    const lakeDrop = smoothstep(lakeEdgeZ + 6, lakeEdgeZ - 5, z);
    h = h * (1 - lakeDrop) + -2.2 * lakeDrop;
  }

  // Outer perimeter rim hills outside playable wall (r > 62)
  const radial = Math.hypot(x, z * 0.92);
  if (radial > 61 && z > -53) {
    const rim = smoothstep(61, 78, radial);
    h += rim * 6.5;
  }

  return h;
}

export function detectAreaAt(x: number, z: number): AreaDefinition {
  let closest = GARDEN_AREAS[0];
  let bestScore = Infinity;
  for (const area of GARDEN_AREAS) {
    const dist = Math.hypot(x - area.center[0], z - area.center[1]);
    const normalized = dist / area.radius;
    if (normalized < bestScore) {
      bestScore = normalized;
      closest = area;
    }
  }
  return closest;
}

/**
 * Returns 0.0 (daylight) -> 1.0 (rich golden hour sunset) smoothly as Viktorie walks north
 * toward the Sunset Garden or when ending cinematic is active.
 */
export function getSunsetFactorAt(z: number, endingActive: boolean): number {
  if (endingActive) return 1.0;
  return smoothstep(-16, -47, z);
}
