import { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { getTerrainHeight, LANDMARKS } from '../../config/gardenWorld';
import { useGameStore } from '../../state/useGameStore';
import { inputState } from '../../state/useInputStore';

/**
 * The Special Guiding Butterfly (Section 6):
 * Unique luminous azure & gold appearance. Occasionally flutters near Viktorie or pauses near
 * her shoulder/flowers, then leads her step-by-step along a natural path to a secret blossom
 * revealing: "Some little things are worth following. ♡"
 */
export function SpecialButterfly() {
  const butterflyFound = useGameStore((s) => s.butterflyFound);
  const groupRef = useRef<THREE.Group>(null);
  const leftWingRef = useRef<THREE.Mesh>(null);
  const rightWingRef = useRef<THREE.Mesh>(null);
  const [waypointIdx, setWaypointIdx] = useState(0);

  const waypoints = useMemo<Array<[number, number]>>(
    () => [
      LANDMARKS.butterflyStartPos,
      [-2.5, 11.5],
      [4.5, 5.5],
      [9.5, -4.5],
      LANDMARKS.butterflyDestinationPos,
    ],
    [],
  );

  const dest = LANDMARKS.butterflyDestinationPos;
  const destY = getTerrainHeight(dest[0], dest[1]);
  const posRef = useRef(
    new THREE.Vector3(
      waypoints[0][0],
      getTerrainHeight(waypoints[0][0], waypoints[0][1]) + 1.4,
      waypoints[0][1],
    ),
  );

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (!groupRef.current) return;

    const targetWP = butterflyFound
      ? waypoints[waypoints.length - 1]
      : waypoints[Math.min(waypointIdx, waypoints.length - 1)];

    const distPlayerToTarget = Math.hypot(
      inputState.playerX - targetWP[0],
      inputState.playerZ - targetWP[1],
    );

    if (!butterflyFound && waypointIdx < waypoints.length - 1 && distPlayerToTarget < 4.5) {
      setWaypointIdx((idx) => Math.min(waypoints.length - 1, idx + 1));
    }

    const isAtFinal = butterflyFound || waypointIdx === waypoints.length - 1;
    const distPlayerToButterfly = Math.hypot(
      inputState.playerX - posRef.current.x,
      inputState.playerZ - posRef.current.z,
    );

    let desiredX = targetWP[0] + Math.sin(t * 1.4) * (isAtFinal ? 0.35 : 0.9);
    let desiredZ = targetWP[1] + Math.cos(t * 1.2) * (isAtFinal ? 0.35 : 0.9);
    let desiredY =
      getTerrainHeight(targetWP[0], targetWP[1]) +
      (isAtFinal ? 1.15 : 1.55) +
      Math.sin(t * 2.5) * 0.22;

    // When Viktorie pauses near it along the way, it gently hovers beside her shoulder!
    if (!isAtFinal && !inputState.isMoving && distPlayerToButterfly < 6.5) {
      desiredX = inputState.playerX + Math.cos(inputState.playerYaw) * 0.55;
      desiredZ = inputState.playerZ - Math.sin(inputState.playerYaw) * 0.55;
      desiredY = inputState.playerY + 1.48 + Math.sin(t * 3) * 0.08;
    }

    posRef.current.lerp(new THREE.Vector3(desiredX, desiredY, desiredZ), Math.min(1, delta * 2.2));
    groupRef.current.position.copy(posRef.current);
    groupRef.current.rotation.y = Math.atan2(desiredX - posRef.current.x, desiredZ - posRef.current.z);

    const flap = Math.sin(t * 16) * 1.02;
    if (leftWingRef.current) leftWingRef.current.rotation.z = flap;
    if (rightWingRef.current) rightWingRef.current.rotation.z = -flap;
  });

  return (
    <group>
      {/* Guiding Azure & Gold Butterfly */}
      <group ref={groupRef}>
        <mesh ref={leftWingRef} position={[-0.14, 0, 0]} rotation={[0, 0, 0.35]}>
          <planeGeometry args={[0.28, 0.32]} />
          <meshStandardMaterial
            color="#6cc7eb"
            emissive="#4da6d6"
            emissiveIntensity={0.85}
            side={THREE.DoubleSide}
            roughness={0.3}
          />
        </mesh>
        <mesh ref={rightWingRef} position={[0.14, 0, 0]} rotation={[0, 0, -0.35]}>
          <planeGeometry args={[0.28, 0.32]} />
          <meshStandardMaterial
            color="#6cc7eb"
            emissive="#4da6d6"
            emissiveIntensity={0.85}
            side={THREE.DoubleSide}
            roughness={0.3}
          />
        </mesh>
        {/* Warm golden aura */}
        <pointLight color="#a3e4ff" intensity={1.8} distance={5} decay={2} />
      </group>

      {/* Secret Destination Blossom Shrine */}
      <group position={[dest[0], destY, dest[1]]}>
        <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.55, 0.68, 0.5, 8]} />
          <meshStandardMaterial color="#b9ae98" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.68, 0]}>
          <dodecahedronGeometry args={[0.24, 0]} />
          <meshStandardMaterial
            color="#96d7f0"
            emissive="#64b8df"
            emissiveIntensity={0.65}
            roughness={0.35}
          />
        </mesh>
      </group>
    </group>
  );
}
