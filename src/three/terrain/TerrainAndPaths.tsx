import { useMemo } from 'react';
import * as THREE from 'three';
import { RigidBody } from '@react-three/rapier';
import {
  getPathWeight,
  getTerrainHeight,
  PATH_POLYLINES,
  POND_CENTER,
} from '../../config/gardenWorld';
import { useGameStore } from '../../state/useGameStore';
import { GRAPHICS_PRESETS } from '../../config/graphicsPresets';
import { getProceduralTextures } from '../textures/proceduralTextures';

interface SteppingStone {
  pos: [number, number, number];
  rotY: number;
  scale: [number, number, number];
}

export function TerrainAndPaths() {
  const quality = useGameStore((s) => s.graphicsQuality);
  const preset = GRAPHICS_PRESETS[quality];
  const textures = useMemo(() => getProceduralTextures(), []);

  const terrainGeometry = useMemo(() => {
    const size = 186;
    const segs = preset.terrainSegments;
    const geo = new THREE.PlaneGeometry(size, size, segs, segs);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    const grassColor = new THREE.Color('#5a7c45');
    const sunlitMeadow = new THREE.Color('#6c8d4c');
    const pathColor = new THREE.Color('#d2c0a1');
    const pondBedColor = new THREE.Color('#4a4435');
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = getTerrainHeight(x, z);
      pos.setY(i, y);

      const pathW = getPathWeight(x, z, 1.35, 1.35);
      const meadowNoise = 0.5 + 0.5 * Math.sin(x * 0.17) * Math.cos(z * 0.19);
      tmp.copy(grassColor).lerp(sunlitMeadow, meadowNoise * 0.65);

      const dPond = Math.hypot(x - POND_CENTER[0], z - POND_CENTER[1]);
      if (dPond < 11.4 || z < -55.5) {
        const shoreBlend = Math.min(1, Math.max(0, y < 0.5 ? 0.85 : 0.3));
        tmp.lerp(pondBedColor, shoreBlend);
      }

      if (pathW > 0.01) {
        tmp.lerp(pathColor, pathW * 0.88);
      }

      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, [preset.terrainSegments]);

  const steppingStones = useMemo<SteppingStone[]>(() => {
    const stones: SteppingStone[] = [];
    for (const line of PATH_POLYLINES) {
      for (let i = 0; i < line.length - 1; i++) {
        const [ax, az] = line[i];
        const [bx, bz] = line[i + 1];
        const segLen = Math.hypot(bx - ax, bz - az);
        const steps = Math.max(2, Math.floor(segLen / 1.45));
        const angle = Math.atan2(bx - ax, bz - az);
        for (let s = 0; s < steps; s++) {
          const t = s / steps;
          const jitterX = Math.sin(s * 3.1 + i * 7.3) * 0.48;
          const jitterZ = Math.cos(s * 2.7 + i * 5.1) * 0.32;
          const x = ax + (bx - ax) * t + jitterX;
          const z = az + (bz - az) * t + jitterZ;
          const y = getTerrainHeight(x, z) + 0.025;
          stones.push({
            pos: [x, y, z],
            rotY: angle + Math.sin(s * 5.2) * 0.4,
            scale: [
              0.78 + Math.abs(Math.sin(s * 2.1)) * 0.42,
              0.12,
              0.62 + Math.abs(Math.cos(s * 1.9)) * 0.35,
            ],
          });
        }
      }
    }
    return stones;
  }, []);

  const wallSegments = useMemo(() => {
    const items: Array<{ pos: [number, number, number]; rotY: number; len: number }> = [];
    const radius = 58;
    const segments = 28;
    for (let i = 0; i < segments; i++) {
      const a0 = (i / segments) * Math.PI * 2;
      const a1 = ((i + 1) / segments) * Math.PI * 2;
      const midA = (a0 + a1) * 0.5;
      const mx = Math.sin(midA) * radius;
      const mz = Math.cos(midA) * radius;
      // Leave the South Entrance Gate open & the North Lake Overlook open
      if (mz > 44 && Math.abs(mx) < 10) continue;
      if (mz < -44) continue;
      const p0x = Math.sin(a0) * radius;
      const p0z = Math.cos(a0) * radius;
      const p1x = Math.sin(a1) * radius;
      const p1z = Math.cos(a1) * radius;
      const len = Math.hypot(p1x - p0x, p1z - p0z) + 0.5;
      const rotY = Math.atan2(p1x - p0x, p1z - p0z);
      items.push({
        pos: [mx, getTerrainHeight(mx, mz) + 0.75, mz],
        rotY,
        len,
      });
    }
    return items;
  }, []);

  return (
    <group>
      {/* Continuous Physics-Enabled Sculpted Terrain */}
      <RigidBody type="fixed" colliders="trimesh" friction={1.0} restitution={0}>
        <mesh geometry={terrainGeometry} receiveShadow>
          <meshStandardMaterial
            vertexColors
            map={textures.grassGround}
            roughness={0.93}
            metalness={0.02}
          />
        </mesh>
      </RigidBody>

      {/* Hand-laid European Flagstone Stepping Stones along Garden Paths */}
      <group>
        {steppingStones.map((stone, idx) => (
          <mesh
            key={idx}
            position={stone.pos}
            rotation={[0, stone.rotY, 0]}
            scale={stone.scale}
            receiveShadow
          >
            <cylinderGeometry args={[0.58, 0.65, 1, 7]} />
            <meshStandardMaterial
              map={textures.cobble}
              bumpMap={textures.cobbleBump}
              bumpScale={0.04}
              color="#dfd4be"
              roughness={0.88}
            />
          </mesh>
        ))}
      </group>

      {/* Low Dry-Stone Garden Perimeter Walls */}
      {wallSegments.map((seg, idx) => (
        <RigidBody
          key={idx}
          type="fixed"
          position={seg.pos}
          rotation={[0, seg.rotY, 0]}
          colliders="cuboid"
        >
          <mesh castShadow receiveShadow>
            <boxGeometry args={[1.1, 1.85, seg.len]} />
            <meshStandardMaterial
              map={textures.stoneWall}
              roughness={0.92}
              color="#bfb7a8"
            />
          </mesh>
          {/* Coping stone cap */}
          <mesh position={[0, 0.96, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.28, 0.16, seg.len]} />
            <meshStandardMaterial color="#c8beab" roughness={0.86} />
          </mesh>
        </RigidBody>
      ))}
    </group>
  );
}
