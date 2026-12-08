import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { useRapier } from '@react-three/rapier';
import { getTerrainHeight, LANDMARKS } from '../../config/gardenWorld';
import { useGameStore } from '../../state/useGameStore';
import { inputState } from '../../state/useInputStore';
import { daisyBridge } from '../props/SpecialDaisy3D';

export function ThirdPersonCamera() {
  const { camera } = useThree();
  const { rapier, world } = useRapier();

  const phase = useGameStore((s) => s.phase);
  const daisyCompletedCount = useGameStore((s) => s.daisyCompletedCount);

  const smoothPosRef = useRef(new THREE.Vector3(0, 3.2, 61));
  const smoothTargetRef = useRef(new THREE.Vector3(0, 1.5, 48));
  const openingClockRef = useRef(0);
  const endingClockRef = useRef(0);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);

    if (phase === 'loading') {
      camera.position.set(0, 2.8, 61);
      camera.lookAt(0, 1.8, 48);
      return;
    }

    if (phase === 'opening') {
      openingClockRef.current += delta;
      const u = Math.min(1, openingClockRef.current / 9.5);
      const ease = u * u * (3 - 2 * u);

      const desiredPos = new THREE.Vector3(
        Math.sin(u * Math.PI) * 1.4,
        THREE.MathUtils.lerp(2.7, 2.15, ease),
        THREE.MathUtils.lerp(60.5, 50.8, ease),
      );
      const desiredTarget = new THREE.Vector3(
        0,
        THREE.MathUtils.lerp(2.0, 1.55, ease),
        THREE.MathUtils.lerp(48.5, 41.0, ease),
      );

      smoothPosRef.current.lerp(desiredPos, Math.min(1, delta * 3.5));
      smoothTargetRef.current.lerp(desiredTarget, Math.min(1, delta * 3.5));
      camera.position.copy(smoothPosRef.current);
      camera.lookAt(smoothTargetRef.current);
      return;
    }
    openingClockRef.current = 0;

    if (phase === 'daisy') {
      const [dx, dz] = LANDMARKS.specialDaisyPos;
      const dy = getTerrainHeight(dx, dz);
      const isCloseStage =
        daisyBridge.daisyPhase === 'last-pause' ||
        daisyBridge.daisyPhase === 'reblooming' ||
        daisyBridge.daisyPhase === 'revealed';

      const dist = isCloseStage ? 1.05 : 1.52;
      const desiredPos = new THREE.Vector3(dx + 0.12, dy + (isCloseStage ? 1.58 : 1.82), dz + dist);
      const desiredTarget = new THREE.Vector3(dx, dy + 1.02, dz);

      smoothPosRef.current.lerp(desiredPos, Math.min(1, delta * 3.2));
      smoothTargetRef.current.lerp(desiredTarget, Math.min(1, delta * 4.0));
      camera.position.copy(smoothPosRef.current);
      camera.lookAt(smoothTargetRef.current);
      return;
    }

    if (phase === 'ending') {
      endingClockRef.current += delta;
      const t = endingClockRef.current;
      const [bx, bz] = LANDMARKS.sunsetBenchPos;
      const by = getTerrainHeight(bx, bz);
      const [sdx, sdz] = LANDMARKS.sunsetDaisyPos;
      const sdy = getTerrainHeight(sdx, sdz);

      const desiredPos = new THREE.Vector3();
      const desiredTarget = new THREE.Vector3();

      if (t < 5.0) {
        // Panoramic view over Sunset Bench & Lake
        const u = t / 5.0;
        desiredPos.set(bx - 5.5 + u * 3.2, by + 3.2 - u * 0.6, bz + 7.2 - u * 1.4);
        desiredTarget.set(bx + 1.2, by + 0.8, bz - 16);
      } else if (t < 11.5) {
        // Gliding warmly toward the Sunset Bench
        const u = (t - 5.0) / 6.5;
        desiredPos.set(bx - 2.3 + u * 3.4, by + 2.4 - u * 0.45, bz + 5.8 - u * 2.2);
        desiredTarget.set(bx + 1.1, by + 0.9, bz - 2.5);
      } else if (t < 18.0) {
        // Moving close to the newly bloomed Finale Daisy overlooking the golden lake
        const u = (t - 11.5) / 6.5;
        desiredPos.set(sdx + 0.3, sdy + 1.45 - u * 0.15, sdz + 2.1 - u * 0.75);
        desiredTarget.set(sdx, sdy + 0.72, sdz);
      } else {
        // Sweeping elevated finale panorama of the entire enchanted garden
        const orbit = (t - 18.0) * 0.12;
        desiredPos.set(Math.sin(orbit) * 28, 17.5, -18 + Math.cos(orbit) * 28);
        desiredTarget.set(0, 1.5, 4);
      }

      smoothPosRef.current.lerp(desiredPos, Math.min(1, delta * 1.8));
      smoothTargetRef.current.lerp(desiredTarget, Math.min(1, delta * 2.1));
      camera.position.copy(smoothPosRef.current);
      camera.lookAt(smoothTargetRef.current);
      return;
    }
    endingClockRef.current = 0;

    // Standard Third-Person Follow Camera with Collision Avoidance
    const px = inputState.playerX;
    const py = inputState.playerY;
    const pz = inputState.playerZ;

    const lookTarget = new THREE.Vector3(px, py + 1.48, pz);

    // Subtle meadow guide toward Special Daisy when exploring Area B before completing it
    if (daisyCompletedCount === 0) {
      const dToDaisy = Math.hypot(px - LANDMARKS.specialDaisyPos[0], pz - LANDMARKS.specialDaisyPos[1]);
      if (dToDaisy > 3.2 && dToDaisy < 16.5) {
        const pull = (1 - dToDaisy / 16.5) * 0.14;
        const dy = getTerrainHeight(LANDMARKS.specialDaisyPos[0], LANDMARKS.specialDaisyPos[1]);
        lookTarget.lerp(
          new THREE.Vector3(LANDMARKS.specialDaisyPos[0], dy + 1.0, LANDMARKS.specialDaisyPos[1]),
          pull,
        );
      }
    }

    const yaw = inputState.cameraYaw;
    const pitch = inputState.cameraPitch;
    const zoom = inputState.cameraZoom;

    const horizDist = Math.cos(pitch) * zoom;
    const vertDist = Math.sin(pitch) * zoom;

    const camOffset = new THREE.Vector3(
      Math.sin(yaw) * horizDist,
      vertDist,
      Math.cos(yaw) * horizDist,
    );

    // Raycast from lookTarget along camOffset to prevent wall/cottage clipping
    const rayDir = camOffset.clone().normalize();
    const ray = new rapier.Ray(
      { x: lookTarget.x, y: lookTarget.y, z: lookTarget.z },
      { x: rayDir.x, y: rayDir.y, z: rayDir.z },
    );
    const hit = world.castRay(ray, zoom, true);
    let safeDist = zoom;
    if (hit && hit.timeOfImpact > 0.9 && hit.timeOfImpact < zoom) {
      safeDist = Math.max(1.3, hit.timeOfImpact - 0.35);
    }

    const desiredPos = lookTarget.clone().addScaledVector(rayDir, safeDist);
    const terrainFloor = getTerrainHeight(desiredPos.x, desiredPos.z) + 0.65;
    if (desiredPos.y < terrainFloor) {
      desiredPos.y = terrainFloor;
    }

    smoothTargetRef.current.lerp(lookTarget, Math.min(1, delta * 12));
    smoothPosRef.current.lerp(desiredPos, Math.min(1, delta * 9));

    camera.position.copy(smoothPosRef.current);
    camera.lookAt(smoothTargetRef.current);
  });

  return null;
}
