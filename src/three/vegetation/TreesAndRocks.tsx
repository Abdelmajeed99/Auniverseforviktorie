import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { RigidBody } from '@react-three/rapier';
import { getTerrainHeight, LANDMARKS } from '../../config/gardenWorld';
import { getProceduralTextures } from '../textures/proceduralTextures';

interface TreePlacement {
  x: number;
  z: number;
  scale: number;
  variant: 'oak' | 'birch' | 'blossom';
  rot: number;
}

const TREE_PLACEMENTS: TreePlacement[] = [
  // Entrance Garden
  { x: -12.5, z: 42.0, scale: 1.1, variant: 'oak', rot: 0.4 },
  { x: 14.5, z: 43.5, scale: 1.18, variant: 'blossom', rot: 1.2 },
  { x: -16.0, z: 27.5, scale: 1.0, variant: 'birch', rot: 2.1 },
  { x: 17.5, z: 24.0, scale: 1.08, variant: 'oak', rot: 0.9 },
  // Meadow borders
  { x: -24.5, z: 14.0, scale: 1.25, variant: 'oak', rot: 1.7 },
  { x: 20.5, z: -8.0, scale: 1.15, variant: 'birch', rot: 0.3 },
  { x: -19.0, z: -16.0, scale: 1.05, variant: 'blossom', rot: 2.6 },
  { x: 14.0, z: -22.0, scale: 1.2, variant: 'oak', rot: 1.0 },
  // Wishing Tree Grove surrounding oaks/birches
  { x: 46.5, z: 16.0, scale: 1.15, variant: 'oak', rot: 0.7 },
  { x: 44.0, z: -4.5, scale: 1.05, variant: 'birch', rot: 2.2 },
  { x: 25.0, z: -4.0, scale: 0.95, variant: 'blossom', rot: 1.5 },
  { x: 35.0, z: 26.5, scale: 1.12, variant: 'oak', rot: 0.2 },
  // Pond area willows/birches
  { x: -45.5, z: -2.0, scale: 1.22, variant: 'birch', rot: 1.9 },
  { x: -42.0, z: -20.5, scale: 1.15, variant: 'oak', rot: 2.4 },
  { x: -28.0, z: 8.5, scale: 1.0, variant: 'blossom', rot: 0.6 },
  // Cottage & Sunset Garden framing
  { x: -31.0, z: -36.0, scale: 1.25, variant: 'oak', rot: 1.3 },
  { x: 27.5, z: -48.0, scale: 1.2, variant: 'oak', rot: 2.8 },
  { x: 6.5, z: -48.5, scale: 1.05, variant: 'blossom', rot: 0.8 },
  // Perimeter backdrop trees
  { x: -44.0, z: 32.0, scale: 1.35, variant: 'oak', rot: 0.5 },
  { x: 42.0, z: 36.0, scale: 1.3, variant: 'oak', rot: 1.8 },
  { x: -50.0, z: 12.0, scale: 1.25, variant: 'birch', rot: 2.5 },
  { x: 50.0, z: -18.0, scale: 1.35, variant: 'oak', rot: 0.9 },
];

const ROCK_PLACEMENTS: Array<{ x: number; z: number; scale: [number, number, number]; rot: number }> = [
  { x: -23.5, z: -12.8, scale: [1.3, 0.85, 1.1], rot: 0.5 },
  { x: -44.2, z: -12.0, scale: [1.8, 1.1, 1.5], rot: 1.4 },
  { x: -38.5, z: 4.5, scale: [1.2, 0.75, 1.0], rot: 2.1 },
  { x: -47.0, z: 17.5, scale: [2.2, 1.5, 1.8], rot: 0.9 },
  { x: 23.0, z: -53.0, scale: [1.5, 0.95, 1.2], rot: 1.7 },
  { x: -14.5, z: 46.2, scale: [1.6, 1.1, 1.4], rot: 0.3 },
];

function StandardTree({ tree }: { tree: TreePlacement }) {
  const textures = useMemo(() => getProceduralTextures(), []);
  const y = getTerrainHeight(tree.x, tree.z);

  const foliageColors =
    tree.variant === 'blossom'
      ? ['#f1cad2', '#e8b9c4', '#f7dce1']
      : tree.variant === 'birch'
        ? ['#6e9651', '#7ea35a', '#5f8745']
        : ['#466c3b', '#527a43', '#3b5c31'];

  const trunkColor = tree.variant === 'birch' ? '#ded8cc' : '#6b5340';

  return (
    <group position={[tree.x, y, tree.z]} rotation={[0, tree.rot, 0]} scale={tree.scale}>
      <RigidBody type="fixed" colliders="hull">
        <mesh position={[0, 1.8, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.24, 0.42, 3.8, 8]} />
          <meshStandardMaterial
            map={tree.variant === 'birch' ? undefined : textures.bark}
            bumpMap={textures.barkBump}
            bumpScale={0.05}
            color={trunkColor}
            roughness={0.92}
          />
        </mesh>
      </RigidBody>

      {/* Main branches */}
      <mesh position={[0.45, 3.3, 0.15]} rotation={[0.1, 0, -0.52]} castShadow>
        <cylinderGeometry args={[0.1, 0.17, 1.6, 6]} />
        <meshStandardMaterial color={trunkColor} roughness={0.9} />
      </mesh>
      <mesh position={[-0.42, 3.2, -0.18]} rotation={[-0.12, 0, 0.48]} castShadow>
        <cylinderGeometry args={[0.1, 0.17, 1.55, 6]} />
        <meshStandardMaterial color={trunkColor} roughness={0.9} />
      </mesh>

      {/* Organic overlapping canopy clusters */}
      <mesh position={[0, 4.6, 0]} castShadow receiveShadow>
        <dodecahedronGeometry args={[1.95, 1]} />
        <meshStandardMaterial color={foliageColors[0]} roughness={0.86} />
      </mesh>
      <mesh position={[1.15, 3.9, 0.45]} castShadow receiveShadow>
        <dodecahedronGeometry args={[1.38, 1]} />
        <meshStandardMaterial color={foliageColors[1]} roughness={0.86} />
      </mesh>
      <mesh position={[-1.05, 4.05, -0.35]} castShadow receiveShadow>
        <dodecahedronGeometry args={[1.42, 1]} />
        <meshStandardMaterial color={foliageColors[2]} roughness={0.86} />
      </mesh>
      <mesh position={[0.1, 5.55, -0.25]} castShadow receiveShadow>
        <dodecahedronGeometry args={[1.3, 1]} />
        <meshStandardMaterial color={foliageColors[1]} roughness={0.84} />
      </mesh>
    </group>
  );
}

function AncientWishingTree() {
  const textures = useMemo(() => getProceduralTextures(), []);
  const lanternsRef = useRef<THREE.Group>(null);
  const [wx, wz] = LANDMARKS.wishingTreePos;
  const wy = getTerrainHeight(wx, wz);

  useFrame(({ clock }) => {
    if (!lanternsRef.current) return;
    const t = clock.getElapsedTime();
    lanternsRef.current.children.forEach((child, idx) => {
      child.rotation.z = Math.sin(t * 1.4 + idx * 1.3) * 0.08;
      child.rotation.x = Math.cos(t * 1.1 + idx * 0.9) * 0.05;
    });
  });

  const lanternPositions: Array<[number, number, number]> = [
    [-2.5, 4.1, 1.8],
    [2.6, 4.4, 1.4],
    [0.8, 3.9, -2.7],
    [-1.8, 4.7, -2.1],
    [2.1, 5.0, -0.8],
  ];

  const ribbonColors = ['#e8a6b2', '#f2d388', '#bfa6d8', '#f5efe0', '#e59f71'];

  return (
    <group position={[wx, wy, wz]}>
      {/* Ancient sculpted trunk */}
      <RigidBody type="fixed" colliders="hull">
        <mesh position={[0, 2.7, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.78, 1.45, 5.6, 12]} />
          <meshStandardMaterial
            map={textures.bark}
            bumpMap={textures.barkBump}
            bumpScale={0.08}
            color="#5a4332"
            roughness={0.94}
          />
        </mesh>
      </RigidBody>

      {/* Spreading ancient roots */}
      {[0, 1.1, 2.2, 3.4, 4.5, 5.4].map((angle, i) => (
        <mesh
          key={i}
          position={[Math.cos(angle) * 1.6, 0.35, Math.sin(angle) * 1.6]}
          rotation={[Math.sin(angle) * 0.65, angle, Math.cos(angle) * 0.65]}
          castShadow
          receiveShadow
        >
          <cylinderGeometry args={[0.2, 0.45, 2.3, 7]} />
          <meshStandardMaterial map={textures.bark} color="#58402e" roughness={0.94} />
        </mesh>
      ))}

      {/* Broad spreading canopy */}
      {[
        { p: [0, 6.4, 0] as [number, number, number], r: 3.4, c: '#4c753d' },
        { p: [-2.4, 5.4, 1.2] as [number, number, number], r: 2.35, c: '#5c8447' },
        { p: [2.5, 5.5, 0.9] as [number, number, number], r: 2.4, c: '#486d39' },
        { p: [0.3, 5.6, -2.3] as [number, number, number], r: 2.35, c: '#557d43' },
        { p: [-1.4, 6.2, -1.6] as [number, number, number], r: 2.1, c: '#658c4d' },
        { p: [1.6, 6.8, 0.5] as [number, number, number], r: 2.0, c: '#6a9051' },
      ].map((blob, i) => (
        <mesh key={i} position={blob.p} castShadow receiveShadow>
          <dodecahedronGeometry args={[blob.r, 1]} />
          <meshStandardMaterial color={blob.c} roughness={0.86} />
        </mesh>
      ))}

      {/* Hanging lanterns, glowing fairy lights, and wish ribbons */}
      <group ref={lanternsRef}>
        {lanternPositions.map(([lx, ly, lz], i) => (
          <group key={i} position={[lx, ly, lz]}>
            <mesh position={[0, -0.45, 0]}>
              <cylinderGeometry args={[0.01, 0.01, 0.9, 4]} />
              <meshStandardMaterial color="#3c2a1b" />
            </mesh>
            <mesh position={[0, -0.95, 0]}>
              <cylinderGeometry args={[0.14, 0.11, 0.28, 6]} />
              <meshStandardMaterial
                color="#fff0c2"
                emissive="#ffbb55"
                emissiveIntensity={1.6}
                roughness={0.3}
              />
            </mesh>
            {/* Hanging wish ribbon beside each lantern */}
            <mesh position={[0.22, -0.65, 0]} rotation={[0, 0, 0.08]}>
              <boxGeometry args={[0.06, 0.75, 0.015]} />
              <meshStandardMaterial color={ribbonColors[i % ribbonColors.length]} roughness={0.7} />
            </mesh>
          </group>
        ))}
      </group>

      <pointLight position={[0, 4.2, 0]} color="#ffd58f" intensity={3.8} distance={14} decay={1.6} />
    </group>
  );
}

export function TreesAndRocks() {
  return (
    <group>
      {TREE_PLACEMENTS.map((tree, idx) => (
        <StandardTree key={idx} tree={tree} />
      ))}

      <AncientWishingTree />

      {/* Mossy Granite Boulders */}
      {ROCK_PLACEMENTS.map((rock, idx) => {
        const y = getTerrainHeight(rock.x, rock.z);
        return (
          <RigidBody
            key={idx}
            type="fixed"
            position={[rock.x, y + rock.scale[1] * 0.4, rock.z]}
            rotation={[0, rock.rot, 0]}
            colliders="hull"
          >
            <mesh scale={rock.scale} castShadow receiveShadow>
              <dodecahedronGeometry args={[1, 1]} />
              <meshStandardMaterial color="#7d7c74" roughness={0.92} />
            </mesh>
          </RigidBody>
        );
      })}
    </group>
  );
}
