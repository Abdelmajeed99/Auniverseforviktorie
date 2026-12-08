import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { COLLECTIBLE_FLOWERS, DEFAULT_GARDEN_STORY } from '../../config/gardenStory';
import { getTerrainHeight, LANDMARKS } from '../../config/gardenWorld';
import { useGameStore } from '../../state/useGameStore';
import { getProceduralTextures } from '../textures/proceduralTextures';

function CarvedHeartMesh({
  position,
  discovered,
}: {
  position: [number, number];
  discovered: boolean;
}) {
  const ref = useRef<THREE.Group>(null);
  const y = getTerrainHeight(position[0], position[1]);

  const heartGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0.14);
    s.bezierCurveTo(0, 0.24, -0.18, 0.24, -0.18, 0.1);
    s.bezierCurveTo(-0.18, -0.02, 0, -0.12, 0, -0.2);
    s.bezierCurveTo(0, -0.12, 0.18, -0.02, 0.18, 0.1);
    s.bezierCurveTo(0.18, 0.24, 0, 0.24, 0, 0.14);
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    geo.center();
    return geo;
  }, []);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.position.y = y + 0.42 + Math.sin(t * 2.1) * 0.07;
    ref.current.rotation.y = t * 0.85;
  });

  return (
    <group ref={ref} position={[position[0], y + 0.42, position[1]]}>
      <mesh geometry={heartGeo} castShadow>
        <meshStandardMaterial
          color={discovered ? '#f0a6b2' : '#d76b7c'}
          emissive="#d6586e"
          emissiveIntensity={discovered ? 0.25 : 0.75}
          roughness={0.35}
        />
      </mesh>
    </group>
  );
}

export function CollectibleFlowers() {
  const collectedFlowers = useGameStore((s) => s.collectedFlowers);
  const discoveredNotes = useGameStore((s) => s.discoveredNotes);
  const discoveredHearts = useGameStore((s) => s.discoveredHearts);
  const textures = useMemo(() => getProceduralTextures(), []);
  const noteRefs = useRef<Array<THREE.Group | null>>([]);
  const flowerRefs = useRef<Array<THREE.Group | null>>([]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    flowerRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      grp.rotation.z = Math.sin(t * 1.9 + idx) * 0.06;
    });
    noteRefs.current.forEach((grp, idx) => {
      if (!grp) return;
      grp.rotation.y = Math.sin(t * 0.8 + idx * 1.7) * 0.12;
    });
  });

  return (
    <group>
      {/* Collectible Optional Botanical Flowers */}
      {COLLECTIBLE_FLOWERS.map((flower, idx) => {
        const isCollected = collectedFlowers.includes(flower.id);
        const y = getTerrainHeight(flower.position[0], flower.position[1]);
        return (
          <group
            key={flower.id}
            ref={(el) => {
              flowerRefs.current[idx] = el;
            }}
            position={[flower.position[0], y, flower.position[1]]}
          >
            {/* Stem */}
            <mesh position={[0, 0.26, 0]}>
              <cylinderGeometry args={[0.022, 0.028, 0.52, 6]} />
              <meshStandardMaterial color="#466e35" roughness={0.8} />
            </mesh>
            {/* Leaves */}
            <mesh position={[0.09, 0.18, 0]} rotation={[0, 0, -0.6]}>
              <sphereGeometry args={[0.08, 6, 4]} />
              <meshStandardMaterial color="#537f3e" roughness={0.8} />
            </mesh>
            {/* Flower head */}
            <group position={[0, 0.54, 0]} scale={isCollected ? 0.55 : 1.0}>
              {Array.from({ length: flower.petalCount }, (_, p) => {
                const a = (p / flower.petalCount) * Math.PI * 2;
                return (
                  <mesh
                    key={p}
                    position={[Math.cos(a) * 0.12, 0, Math.sin(a) * 0.12]}
                    rotation={[0.4, -a, 0]}
                  >
                    <sphereGeometry args={[0.09, 8, 6]} />
                    <meshStandardMaterial
                      color={flower.color}
                      emissive={flower.color}
                      emissiveIntensity={isCollected ? 0.08 : 0.35}
                      roughness={0.45}
                    />
                  </mesh>
                );
              })}
              <mesh position={[0, 0.04, 0]}>
                <sphereGeometry args={[0.08, 8, 8]} />
                <meshStandardMaterial color={flower.accentColor} roughness={0.4} />
              </mesh>
            </group>
            {!isCollected && (
              <pointLight position={[0, 0.75, 0]} color={flower.color} intensity={0.9} distance={3.5} />
            )}
          </group>
        );
      })}

      {/* Physical Hidden Notes placed thoughtfully in the environment */}
      {DEFAULT_GARDEN_STORY.hiddenNotes.map((note, idx) => {
        const y = getTerrainHeight(note.position[0], note.position[1]);
        const found = discoveredNotes.includes(note.id);
        return (
          <group
            key={note.id}
            ref={(el) => {
              noteRefs.current[idx] = el;
            }}
            position={[note.position[0], y, note.position[1]]}
          >
            {/* Physical pedestal / wooden post / stone plinth holding the note */}
            {note.placementStyle === 'tree-pin' ? (
              <mesh position={[0, 0.72, 0]} castShadow>
                <cylinderGeometry args={[0.07, 0.09, 1.44, 7]} />
                <meshStandardMaterial map={textures.wood} color="#63452d" roughness={0.88} />
              </mesh>
            ) : (
              <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[0.32, 0.38, 0.56, 8]} />
                <meshStandardMaterial color="#a69d8b" roughness={0.9} />
              </mesh>
            )}

            {/* Physical Parchment Letter Sheet */}
            <mesh
              position={[0, note.placementStyle === 'tree-pin' ? 1.42 : 0.59, 0]}
              rotation={note.placementStyle === 'tree-pin' ? [-0.25, 0, 0] : [-Math.PI / 2, 0, 0.25]}
            >
              <planeGeometry args={[0.38, 0.46]} />
              <meshStandardMaterial
                map={textures.parchment}
                emissive="#ffe29c"
                emissiveIntensity={found ? 0.08 : 0.32}
                roughness={0.85}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        );
      })}

      {/* Carved Interactive Hidden Hearts */}
      <CarvedHeartMesh
        position={LANDMARKS.entranceHeartPos}
        discovered={discoveredHearts.includes('heart-entrance')}
      />
      <CarvedHeartMesh
        position={LANDMARKS.difficultHeartPos}
        discovered={discoveredHearts.includes('heart-secret')}
      />
    </group>
  );
}
