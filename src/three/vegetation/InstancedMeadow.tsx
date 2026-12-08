import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import {
  getPathWeight,
  getTerrainHeight,
  LANDMARKS,
  POND_CENTER,
  POND_RADIUS,
  POND_WATER_Y,
  WORLD_RADIUS,
} from '../../config/gardenWorld';
import { useGameStore } from '../../state/useGameStore';
import { GRAPHICS_PRESETS } from '../../config/graphicsPresets';

function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function InstancedMeadow() {
  const quality = useGameStore((s) => s.graphicsQuality);
  const preset = GRAPHICS_PRESETS[quality];

  const grassRef = useRef<THREE.InstancedMesh>(null);
  const flowerStemRef = useRef<THREE.InstancedMesh>(null);
  const flowerHeadRef = useRef<THREE.InstancedMesh>(null);
  const reedRef = useRef<THREE.InstancedMesh>(null);

  const windUniform = useMemo(() => ({ value: 0 }), []);

  // Tapered grass blade geometry (3 segments high for organic wind bend)
  const grassGeometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(0.11, 0.72, 1, 3);
    geo.translate(0, 0.36, 0);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const t = y / 0.72;
      pos.setX(i, pos.getX(i) * (1 - t * 0.85));
      pos.setZ(i, t * t * 0.09);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  const grassMaterial = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.82,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uWindTime = windUniform;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
           uniform float uWindTime;`,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
           vec4 wp = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
           float heightFactor = clamp(position.y / 0.72, 0.0, 1.0);
           float sway = sin(uWindTime * 1.9 + wp.x * 0.32 + wp.z * 0.27) * 0.17
                      + cos(uWindTime * 3.1 + wp.x * 0.65) * 0.045;
           transformed.x += sway * heightFactor * heightFactor;
           transformed.z += sway * 0.45 * heightFactor * heightFactor;`,
        );
    };
    return mat;
  }, [windUniform]);

  const flowerMaterial = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.65,
      metalness: 0.02,
    });
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uWindTime = windUniform;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
           uniform float uWindTime;`,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
           vec4 wp = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
           float sway = sin(uWindTime * 1.7 + wp.x * 0.3 + wp.z * 0.25) * 0.07;
           transformed.x += sway;`,
        );
    };
    return mat;
  }, [windUniform]);

  // Precompute valid placement positions for grass, wildflowers, and pond reeds
  const placements = useMemo(() => {
    const rand = seededRandom(20260605);
    const dummy = new THREE.Object3D();

    const grassMatrices: THREE.Matrix4[] = [];
    const grassColors: THREE.Color[] = [];
    const flowerStemMatrices: THREE.Matrix4[] = [];
    const flowerHeadMatrices: THREE.Matrix4[] = [];
    const flowerColors: THREE.Color[] = [];

    const grassPalette = [
      new THREE.Color('#4c7039'),
      new THREE.Color('#5a8042'),
      new THREE.Color('#6b8f48'),
      new THREE.Color('#3f6132'),
    ];

    const flowerPalette = [
      new THREE.Color('#fbf8ef'), // white daisy
      new THREE.Color('#f4eff6'), // cream white
      new THREE.Color('#e6b3be'), // soft pink rose
      new THREE.Color('#ab97c4'), // muted lavender
      new THREE.Color('#f0be7a'), // warm apricot tulip
      new THREE.Color('#f4dc81'), // buttercup gold
    ];

    // Grass placement
    let attempts = 0;
    while (grassMatrices.length < preset.grassCount && attempts < preset.grassCount * 4) {
      attempts++;
      const angle = rand() * Math.PI * 2;
      const dist = Math.sqrt(rand()) * (WORLD_RADIUS - 3);
      const x = Math.sin(angle) * dist;
      const z = Math.cos(angle) * dist;

      if (z < -53.5) continue;
      if (getPathWeight(x, z, 1.45, 0.9) > 0.32) continue;
      if (Math.hypot(x - POND_CENTER[0], z - POND_CENTER[1]) < POND_RADIUS + 0.5) continue;
      if (Math.hypot(x - LANDMARKS.fountainPos[0], z - LANDMARKS.fountainPos[1]) < 3.6) continue;
      if (Math.hypot(x - LANDMARKS.cottagePos[0], z - LANDMARKS.cottagePos[1]) < 5.2) continue;
      // Keep tiny clearing right around the Special Daisy clean
      if (Math.hypot(x - LANDMARKS.specialDaisyPos[0], z - LANDMARKS.specialDaisyPos[1]) < 1.3) continue;

      const y = getTerrainHeight(x, z);
      if (y < 0.52) continue;

      dummy.position.set(x, y - 0.02, z);
      dummy.rotation.set((rand() - 0.5) * 0.14, rand() * Math.PI * 2, (rand() - 0.5) * 0.14);
      const s = 0.65 + rand() * 0.8;
      dummy.scale.set(s, 0.72 + rand() * 0.78, s);
      dummy.updateMatrix();

      grassMatrices.push(dummy.matrix.clone());
      grassColors.push(grassPalette[Math.floor(rand() * grassPalette.length)]);
    }

    // Wildflower placement (dense in Area B Flower Meadow, plus clusters across all areas)
    attempts = 0;
    while (
      flowerHeadMatrices.length < preset.wildflowerCount &&
      attempts < preset.wildflowerCount * 6
    ) {
      attempts++;
      const biasMeadow = rand() < 0.58;
      const x = biasMeadow
        ? -2 + (rand() - 0.5) * 44
        : (rand() - 0.5) * (WORLD_RADIUS * 1.8);
      const z = biasMeadow
        ? 4 + (rand() - 0.5) * 40
        : (rand() - 0.5) * (WORLD_RADIUS * 1.8);

      if (Math.hypot(x, z) > WORLD_RADIUS - 4 || z < -54) continue;
      if (getPathWeight(x, z, 1.5, 0.8) > 0.25) continue;
      if (Math.hypot(x - POND_CENTER[0], z - POND_CENTER[1]) < POND_RADIUS + 0.8) continue;
      if (Math.hypot(x - LANDMARKS.fountainPos[0], z - LANDMARKS.fountainPos[1]) < 3.8) continue;
      if (Math.hypot(x - LANDMARKS.cottagePos[0], z - LANDMARKS.cottagePos[1]) < 5.4) continue;
      if (Math.hypot(x - LANDMARKS.specialDaisyPos[0], z - LANDMARKS.specialDaisyPos[1]) < 1.5) continue;

      const y = getTerrainHeight(x, z);
      if (y < 0.56) continue;

      const stemH = 0.28 + rand() * 0.34;
      dummy.position.set(x, y + stemH * 0.5, z);
      dummy.rotation.set((rand() - 0.5) * 0.15, rand() * Math.PI * 2, (rand() - 0.5) * 0.15);
      dummy.scale.set(1, stemH / 0.35, 1);
      dummy.updateMatrix();
      flowerStemMatrices.push(dummy.matrix.clone());

      dummy.position.set(x, y + stemH, z);
      const blossomScale = 0.8 + rand() * 0.65;
      dummy.scale.set(blossomScale, blossomScale * 0.65, blossomScale);
      dummy.updateMatrix();
      flowerHeadMatrices.push(dummy.matrix.clone());
      flowerColors.push(flowerPalette[Math.floor(rand() * flowerPalette.length)]);
    }

    // Pond shoreline reeds
    const reedMatrices: THREE.Matrix4[] = [];
    for (let i = 0; i < 110; i++) {
      const a = (i / 110) * Math.PI * 2 + rand() * 0.1;
      if (Math.abs(a - 0.05) < 0.48) continue; // Keep touch pier clear
      const r = POND_RADIUS - 0.6 + rand() * 1.9;
      const x = POND_CENTER[0] + Math.cos(a) * r;
      const z = POND_CENTER[1] + Math.sin(a) * r;
      const y = Math.max(POND_WATER_Y - 0.25, getTerrainHeight(x, z));
      dummy.position.set(x, y + 0.55, z);
      dummy.rotation.set((rand() - 0.5) * 0.2, rand() * Math.PI * 2, (rand() - 0.5) * 0.2);
      dummy.scale.set(1, 0.8 + rand() * 0.7, 1);
      dummy.updateMatrix();
      reedMatrices.push(dummy.matrix.clone());
    }

    // Lily pads on the pond
    const lilyPads: Array<{ pos: [number, number, number]; rot: number; scale: number; hasBloom: boolean }> = [];
    for (let i = 0; i < 16; i++) {
      const a = rand() * Math.PI * 2;
      const r = 1.8 + rand() * (POND_RADIUS - 3.6);
      const x = POND_CENTER[0] + Math.cos(a) * r;
      const z = POND_CENTER[1] + Math.sin(a) * r;
      lilyPads.push({
        pos: [x, POND_WATER_Y + 0.025, z],
        rot: rand() * Math.PI * 2,
        scale: 0.42 + rand() * 0.34,
        hasBloom: i % 3 === 0,
      });
    }

    return {
      grassMatrices,
      grassColors,
      flowerStemMatrices,
      flowerHeadMatrices,
      flowerColors,
      reedMatrices,
      lilyPads,
    };
  }, [preset.grassCount, preset.wildflowerCount]);

  useEffect(() => {
    if (grassRef.current) {
      placements.grassMatrices.forEach((m, i) => {
        grassRef.current!.setMatrixAt(i, m);
        grassRef.current!.setColorAt(i, placements.grassColors[i]);
      });
      grassRef.current.instanceMatrix.needsUpdate = true;
      if (grassRef.current.instanceColor) grassRef.current.instanceColor.needsUpdate = true;
    }

    if (flowerStemRef.current && flowerHeadRef.current) {
      placements.flowerStemMatrices.forEach((m, i) => {
        flowerStemRef.current!.setMatrixAt(i, m);
      });
      placements.flowerHeadMatrices.forEach((m, i) => {
        flowerHeadRef.current!.setMatrixAt(i, m);
        flowerHeadRef.current!.setColorAt(i, placements.flowerColors[i]);
      });
      flowerStemRef.current.instanceMatrix.needsUpdate = true;
      flowerHeadRef.current.instanceMatrix.needsUpdate = true;
      if (flowerHeadRef.current.instanceColor) {
        flowerHeadRef.current.instanceColor.needsUpdate = true;
      }
    }

    if (reedRef.current) {
      placements.reedMatrices.forEach((m, i) => {
        reedRef.current!.setMatrixAt(i, m);
      });
      reedRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [placements]);

  useFrame(({ clock }) => {
    windUniform.value = clock.getElapsedTime();
  });

  return (
    <group>
      {/* Wind-swaying Grass Blades */}
      <instancedMesh
        ref={grassRef}
        args={[grassGeometry, grassMaterial, placements.grassMatrices.length]}
        receiveShadow
        frustumCulled={false}
      />

      {/* Wildflower Stems */}
      <instancedMesh
        ref={flowerStemRef}
        args={[undefined, undefined, placements.flowerStemMatrices.length]}
        frustumCulled={false}
      >
        <cylinderGeometry args={[0.015, 0.02, 0.35, 5]} />
        <meshStandardMaterial color="#4a6e37" roughness={0.85} />
      </instancedMesh>

      {/* Wildflower Blossoms */}
      <instancedMesh
        ref={flowerHeadRef}
        args={[undefined, flowerMaterial, placements.flowerHeadMatrices.length]}
        frustumCulled={false}
      >
        <dodecahedronGeometry args={[0.11, 0]} />
      </instancedMesh>

      {/* Pond Reeds */}
      <instancedMesh
        ref={reedRef}
        args={[undefined, undefined, placements.reedMatrices.length]}
        frustumCulled={false}
      >
        <cylinderGeometry args={[0.018, 0.035, 1.25, 6]} />
        <meshStandardMaterial color="#587041" roughness={0.85} />
      </instancedMesh>

      {/* Lily Pads & Water Lilies */}
      {placements.lilyPads.map((pad, idx) => (
        <group key={idx} position={pad.pos} rotation={[0, pad.rot, 0]} scale={pad.scale}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <circleGeometry args={[1, 14, 0.18, Math.PI * 1.85]} />
            <meshStandardMaterial color="#4c7a44" roughness={0.62} side={THREE.DoubleSide} />
          </mesh>
          {pad.hasBloom && (
            <group position={[0.1, 0.08, 0]}>
              <mesh>
                <dodecahedronGeometry args={[0.24, 0]} />
                <meshStandardMaterial color="#f8e8ec" roughness={0.45} />
              </mesh>
              <mesh position={[0, 0.12, 0]}>
                <sphereGeometry args={[0.09, 8, 8]} />
                <meshStandardMaterial color="#f1c754" roughness={0.5} />
              </mesh>
            </group>
          )}
        </group>
      ))}
    </group>
  );
}
