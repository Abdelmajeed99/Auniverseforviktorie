import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import {
  getSunsetFactorAt,
  getTerrainHeight,
  POND_CENTER,
  POND_WATER_Y,
} from '../../config/gardenWorld';
import { useGameStore } from '../../state/useGameStore';
import { GRAPHICS_PRESETS } from '../../config/graphicsPresets';
import { inputState } from '../../state/useInputStore';

interface ButterflyAgent {
  anchorX: number;
  anchorZ: number;
  radius: number;
  speed: number;
  phase: number;
  baseHeight: number;
  color: string;
}

interface BirdAgent {
  centerX: number;
  centerZ: number;
  radius: number;
  altitude: number;
  speed: number;
  phase: number;
}

export function ButterfliesAndBirds() {
  const quality = useGameStore((s) => s.graphicsQuality);
  const phase = useGameStore((s) => s.phase);
  const preset = GRAPHICS_PRESETS[quality];

  const butterflyRefs = useRef<Array<THREE.Group | null>>([]);
  const birdRefs = useRef<Array<THREE.Group | null>>([]);
  const dragonflyRefs = useRef<Array<THREE.Group | null>>([]);
  const petalMeshRef = useRef<THREE.InstancedMesh>(null);
  const fireflyMeshRef = useRef<THREE.InstancedMesh>(null);
  const fireflyMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const butterflies = useMemo<ButterflyAgent[]>(() => {
    const palette = ['#f5e2c8', '#eab2c0', '#cbb6df', '#f7d486', '#fff8eb'];
    const anchors: Array<[number, number]> = [
      [0, 38],
      [-2, 4],
      [6, 10],
      [-10, -2],
      [32, 10],
      [-12, -28],
      [16, -46],
    ];
    return Array.from({ length: preset.butterflyCount }, (_, i) => {
      const a = anchors[i % anchors.length];
      return {
        anchorX: a[0] + Math.sin(i * 3.2) * 7,
        anchorZ: a[1] + Math.cos(i * 2.7) * 7,
        radius: 2.2 + (i % 4) * 1.1,
        speed: 0.6 + (i % 5) * 0.16,
        phase: i * 1.43,
        baseHeight: 0.8 + (i % 3) * 0.45,
        color: palette[i % palette.length],
      };
    });
  }, [preset.butterflyCount]);

  const birds = useMemo<BirdAgent[]>(() => {
    return Array.from({ length: preset.birdCount }, (_, i) => ({
      centerX: Math.sin(i * 1.7) * 18,
      centerZ: -10 + Math.cos(i * 2.3) * 28,
      radius: 16 + (i % 4) * 7,
      altitude: 16 + (i % 5) * 3.5,
      speed: 0.22 + (i % 3) * 0.06,
      phase: i * 0.9,
    }));
  }, [preset.birdCount]);

  const dragonflies = useMemo(
    () =>
      Array.from({ length: 6 }, (_, i) => ({
        phase: i * 1.15,
        radius: 2.4 + (i % 3) * 2.1,
        speed: 1.05 + (i % 2) * 0.3,
      })),
    [],
  );

  const petalsData = useMemo(
    () =>
      Array.from({ length: preset.petalParticleCount }, (_, i) => ({
        x: (Math.sin(i * 12.9) * 0.5) * 90,
        z: (Math.cos(i * 7.3) * 0.5) * 95 - 5,
        yOffset: (i * 1.7) % 10,
        speed: 0.45 + (i % 4) * 0.18,
        drift: 0.5 + (i % 3) * 0.35,
        color: i % 3 === 0 ? '#f6e7e9' : i % 3 === 1 ? '#fffaf0' : '#ead49d',
      })),
    [preset.petalParticleCount],
  );

  const firefliesData = useMemo(
    () =>
      Array.from({ length: preset.fireflyCount }, (_, i) => {
        const inSunset = i % 2 === 0;
        const x = inSunset ? -15 + Math.sin(i * 5.7) * 42 : (Math.sin(i * 8.1)) * 48;
        const z = inSunset ? -48 + Math.cos(i * 4.9) * 20 : (Math.cos(i * 6.3)) * 44;
        return {
          x,
          z,
          baseY: Math.max(0.2, getTerrainHeight(x, z)) + 0.5 + (i % 4) * 0.65,
          phase: i * 0.97,
        };
      }),
    [preset.fireflyCount],
  );

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    // Butterflies
    butterflies.forEach((b, idx) => {
      const group = butterflyRefs.current[idx];
      if (!group) return;
      const a = t * b.speed + b.phase;
      const x = b.anchorX + Math.sin(a) * b.radius + Math.cos(a * 2.1) * 0.7;
      const z = b.anchorZ + Math.cos(a * 0.85) * b.radius;
      const y = getTerrainHeight(x, z) + b.baseHeight + Math.sin(t * 2.8 + b.phase) * 0.32;
      group.position.set(x, y, z);
      group.rotation.y = Math.atan2(Math.cos(a) * b.radius, -Math.sin(a * 0.85) * b.radius);

      const flap = Math.sin(t * 15 + b.phase) * 0.95;
      if (group.children[0]) group.children[0].rotation.z = flap;
      if (group.children[1]) group.children[1].rotation.z = -flap;
    });

    // Soaring Birds
    birds.forEach((bird, idx) => {
      const group = birdRefs.current[idx];
      if (!group) return;
      const a = t * bird.speed + bird.phase;
      const x = bird.centerX + Math.cos(a) * bird.radius;
      const z = bird.centerZ + Math.sin(a) * bird.radius;
      const y = bird.altitude + Math.sin(t * 0.7 + bird.phase) * 1.4;
      group.position.set(x, y, z);
      group.rotation.y = -a;

      const wingFlap = Math.sin(t * 6.5 + bird.phase) * 0.45;
      if (group.children[0]) group.children[0].rotation.z = wingFlap;
      if (group.children[1]) group.children[1].rotation.z = -wingFlap;
    });

    // Pond Dragonflies
    dragonflies.forEach((df, idx) => {
      const group = dragonflyRefs.current[idx];
      if (!group) return;
      const a = t * df.speed + df.phase;
      const x = POND_CENTER[0] + Math.sin(a) * df.radius;
      const z = POND_CENTER[1] + Math.cos(a * 1.3) * df.radius;
      const y = POND_WATER_Y + 0.42 + Math.sin(t * 3.6 + df.phase) * 0.14;
      group.position.set(x, y, z);
      group.rotation.y = a + Math.PI / 2;
    });

    // Floating Petals & Leaves
    if (petalMeshRef.current) {
      for (let i = 0; i < petalsData.length; i++) {
        const p = petalsData[i];
        const fall = (t * p.speed + p.yOffset) % 9.0;
        const y = 9.2 - fall + Math.max(0, getTerrainHeight(p.x, p.z));
        const x = p.x + Math.sin(t * 0.9 + i) * p.drift;
        const z = p.z + Math.cos(t * 0.75 + i) * p.drift;
        dummy.position.set(x, y, z);
        dummy.rotation.set(t * 1.4 + i, t * 0.9 + i, Math.sin(t + i));
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        petalMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      petalMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    // Sunset Fireflies
    const sunset = getSunsetFactorAt(inputState.playerZ, phase === 'ending');
    const fireflyAlpha = THREE.MathUtils.clamp((sunset - 0.15) * 1.15, 0.14, 0.95);
    if (fireflyMatRef.current) {
      fireflyMatRef.current.opacity = fireflyAlpha;
    }
    if (fireflyMeshRef.current) {
      for (let i = 0; i < firefliesData.length; i++) {
        const f = firefliesData[i];
        const pulse = 0.45 + 0.55 * Math.max(0, Math.sin(t * 2.5 + f.phase));
        const s = (0.04 + pulse * 0.045) * (0.35 + sunset * 0.85);
        dummy.position.set(
          f.x + Math.sin(t * 0.8 + f.phase) * 1.1,
          f.baseY + Math.cos(t * 1.1 + f.phase) * 0.45,
          f.z + Math.sin(t * 0.65 - f.phase) * 1.1,
        );
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        fireflyMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      fireflyMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Ambient Garden Butterflies */}
      {butterflies.map((b, idx) => (
        <group
          key={idx}
          ref={(el) => {
            butterflyRefs.current[idx] = el;
          }}
        >
          <mesh position={[-0.07, 0, 0]} rotation={[0, 0, 0.3]}>
            <planeGeometry args={[0.14, 0.16]} />
            <meshStandardMaterial color={b.color} side={THREE.DoubleSide} roughness={0.5} />
          </mesh>
          <mesh position={[0.07, 0, 0]} rotation={[0, 0, -0.3]}>
            <planeGeometry args={[0.14, 0.16]} />
            <meshStandardMaterial color={b.color} side={THREE.DoubleSide} roughness={0.5} />
          </mesh>
        </group>
      ))}

      {/* Soaring Birds Overhead */}
      {birds.map((_, idx) => (
        <group
          key={idx}
          ref={(el) => {
            birdRefs.current[idx] = el;
          }}
        >
          <mesh position={[-0.24, 0, 0]} rotation={[0, 0.15, 0.1]}>
            <boxGeometry args={[0.48, 0.03, 0.16]} />
            <meshStandardMaterial color="#4e463e" roughness={0.85} />
          </mesh>
          <mesh position={[0.24, 0, 0]} rotation={[0, -0.15, -0.1]}>
            <boxGeometry args={[0.48, 0.03, 0.16]} />
            <meshStandardMaterial color="#4e463e" roughness={0.85} />
          </mesh>
        </group>
      ))}

      {/* Pond Dragonflies */}
      {dragonflies.map((_, idx) => (
        <group
          key={idx}
          ref={(el) => {
            dragonflyRefs.current[idx] = el;
          }}
        >
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.015, 0.01, 0.24, 5]} />
            <meshStandardMaterial color="#46838d" metalness={0.55} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0.2]}>
            <planeGeometry args={[0.34, 0.06]} />
            <meshStandardMaterial color="#d8eef2" transparent opacity={0.7} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}

      {/* Floating Petals & Leaves */}
      <instancedMesh
        ref={petalMeshRef}
        args={[undefined, undefined, petalsData.length]}
        frustumCulled={false}
      >
        <planeGeometry args={[0.12, 0.08]} />
        <meshStandardMaterial color="#f6e9ea" side={THREE.DoubleSide} roughness={0.7} />
      </instancedMesh>

      {/* Evening & Sunset Fireflies */}
      <instancedMesh
        ref={fireflyMeshRef}
        args={[undefined, undefined, firefliesData.length]}
        frustumCulled={false}
      >
        <sphereGeometry args={[1, 6, 6]} />
        <meshBasicMaterial
          ref={fireflyMatRef}
          color="#ffe38c"
          transparent
          opacity={0.3}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </instancedMesh>
    </group>
  );
}
