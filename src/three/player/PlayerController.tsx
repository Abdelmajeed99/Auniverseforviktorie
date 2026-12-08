import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import {
  CapsuleCollider,
  RigidBody,
  useRapier,
  type RapierCollider,
  type RapierRigidBody,
} from '@react-three/rapier';
import type { KinematicCharacterController } from '@dimforge/rapier3d-compat';
import {
  detectAreaAt,
  getPathWeight,
  getTerrainHeight,
  POND_CENTER,
  POND_RADIUS,
  WORLD_RADIUS,
} from '../../config/gardenWorld';
import { useGameStore } from '../../state/useGameStore';
import { inputState } from '../../state/useInputStore';
import { audioManager } from '../../audio/AudioManager';
import { ViktorieCharacter } from './ViktorieCharacter';

export function PlayerController() {
  const { world } = useRapier();
  const rigidBodyRef = useRef<RapierRigidBody>(null);
  const colliderRef = useRef<RapierCollider>(null);
  const visualGroupRef = useRef<THREE.Group>(null);
  const controllerRef = useRef<KinematicCharacterController | null>(null);

  const phase = useGameStore((s) => s.phase);
  const activeModal = useGameStore((s) => s.activeModal);
  const setCurrentArea = useGameStore((s) => s.setCurrentArea);
  const teleportRequest = useGameStore((s) => s.teleportRequest);
  const lastTeleportRef = useRef<number>(0);

  const posRef = useRef(new THREE.Vector3(0, getTerrainHeight(0, 41.5), 41.5));
  const yawRef = useRef(Math.PI); // facing North (-Z)
  const footstepTimerRef = useRef(0);

  // Initialize Rapier KinematicCharacterController
  useEffect(() => {
    const ctrl = world.createCharacterController(0.06);
    ctrl.enableAutostep(0.55, 0.25, true);
    ctrl.enableSnapToGround(0.5);
    ctrl.setMaxSlopeClimbAngle((54 * Math.PI) / 180);
    controllerRef.current = ctrl;

    return () => {
      if (controllerRef.current) {
        world.removeCharacterController(controllerRef.current);
        controllerRef.current = null;
      }
    };
  }, [world]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);

    // Handle explicit teleport requests (e.g., Return to Entrance or Map quick travel)
    if (teleportRequest && teleportRequest.nonce !== lastTeleportRef.current) {
      lastTeleportRef.current = teleportRequest.nonce;
      const ty = getTerrainHeight(teleportRequest.x, teleportRequest.z);
      posRef.current.set(teleportRequest.x, ty, teleportRequest.z);
      if (typeof teleportRequest.yaw === 'number') {
        yawRef.current = teleportRequest.yaw;
      }
      if (rigidBodyRef.current) {
        rigidBodyRef.current.setNextKinematicTranslation({
          x: posRef.current.x,
          y: posRef.current.y + 0.85,
          z: posRef.current.z,
        });
      }
    }

    const canMove = phase === 'playing' && activeModal === 'none';

    let moveX = 0;
    let moveZ = 0;

    if (canMove) {
      const kbForward = (inputState.forward ? 1 : 0) - (inputState.backward ? 1 : 0);
      const kbRight = (inputState.right ? 1 : 0) - (inputState.left ? 1 : 0);

      const rawForward = kbForward + inputState.joystickY;
      const rawRight = kbRight + inputState.joystickX;

      const mag = Math.hypot(rawForward, rawRight);
      if (mag > 0.05) {
        const nf = rawForward / Math.max(1, mag);
        const nr = rawRight / Math.max(1, mag);

        // Camera forward in XZ plane: (-sin(cameraYaw), -cos(cameraYaw))
        const sinY = Math.sin(inputState.cameraYaw);
        const cosY = Math.cos(inputState.cameraYaw);

        moveX = -sinY * nf + cosY * nr;
        moveZ = -cosY * nf - sinY * nr;
      }
    }

    const moveLen = Math.hypot(moveX, moveZ);
    const isMoving = moveLen > 0.05;
    const isRunning = isMoving && inputState.sprint;
    const speed = isRunning ? 7.6 : 4.25;

    inputState.isMoving = isMoving;
    inputState.isRunning = isRunning;

    if (isMoving && rigidBodyRef.current && colliderRef.current && controllerRef.current) {
      const nx = moveX / moveLen;
      const nz = moveZ / moveLen;

      // Smooth character facing toward movement direction
      const targetYaw = Math.atan2(nx, nz);
      let diff = targetYaw - yawRef.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      yawRef.current += diff * Math.min(1, delta * 11);

      const desired = {
        x: nx * speed * delta,
        y: -2.0 * delta,
        z: nz * speed * delta,
      };

      controllerRef.current.computeColliderMovement(colliderRef.current, desired);
      const corrected = controllerRef.current.computedMovement();

      let nextX = posRef.current.x + corrected.x;
      let nextZ = posRef.current.z + corrected.z;

      // Keep out of deep pond center & deep northern lake
      const distPond = Math.hypot(nextX - POND_CENTER[0], nextZ - POND_CENTER[1]);
      if (distPond < POND_RADIUS - 0.8) {
        const pushAngle = Math.atan2(nextZ - POND_CENTER[1], nextX - POND_CENTER[0]);
        nextX = POND_CENTER[0] + Math.cos(pushAngle) * (POND_RADIUS - 0.8);
        nextZ = POND_CENTER[1] + Math.sin(pushAngle) * (POND_RADIUS - 0.8);
      }

      // Lake bluff safety edge
      if (nextZ < -54.5) nextZ = -54.5;

      // Valley perimeter safety clamp
      const radial = Math.hypot(nextX, nextZ);
      if (radial > WORLD_RADIUS - 9) {
        const s = (WORLD_RADIUS - 9) / radial;
        nextX *= s;
        nextZ *= s;
      }

      const groundY = getTerrainHeight(nextX, nextZ);
      posRef.current.set(nextX, groundY, nextZ);

      // Footsteps synced to stride cadence
      footstepTimerRef.current -= delta;
      if (footstepTimerRef.current <= 0) {
        const onStone = getPathWeight(nextX, nextZ) > 0.35;
        audioManager.playFootstep(onStone, isRunning);
        footstepTimerRef.current = isRunning ? 0.31 : 0.46;
      }
    } else if (rigidBodyRef.current) {
      const groundY = getTerrainHeight(posRef.current.x, posRef.current.z);
      posRef.current.y = groundY;
    }

    if (rigidBodyRef.current) {
      rigidBodyRef.current.setNextKinematicTranslation({
        x: posRef.current.x,
        y: posRef.current.y + 0.85,
        z: posRef.current.z,
      });
    }

    if (visualGroupRef.current) {
      visualGroupRef.current.position.copy(posRef.current);
      visualGroupRef.current.rotation.y = yawRef.current;
    }

    // Broadcast player position for camera, atmosphere, water audio & area detection
    inputState.playerX = posRef.current.x;
    inputState.playerY = posRef.current.y;
    inputState.playerZ = posRef.current.z;
    inputState.playerYaw = yawRef.current;

    const area = detectAreaAt(posRef.current.x, posRef.current.z);
    setCurrentArea(area.id);
    audioManager.setArea(area.id);

    // Spatial water audio proximity (pond or fountain)
    const dPond = Math.hypot(posRef.current.x - POND_CENTER[0], posRef.current.z - POND_CENTER[1]);
    const dFountain = Math.hypot(posRef.current.x - 9.5, posRef.current.z - 34.5);
    const pondProximity = Math.max(0, 1 - Math.max(0, dPond - 9) / 14);
    const fountainProximity = Math.max(0, 1 - dFountain / 14) * 0.7;
    audioManager.setWaterProximity(Math.max(pondProximity, fountainProximity));
  });

  return (
    <>
      <RigidBody
        ref={rigidBodyRef}
        type="kinematicPosition"
        colliders={false}
        position={[0, getTerrainHeight(0, 41.5) + 0.85, 41.5]}
      >
        <CapsuleCollider ref={colliderRef} args={[0.5, 0.34]} />
      </RigidBody>

      <group ref={visualGroupRef} position={[0, getTerrainHeight(0, 41.5), 41.5]}>
        <ViktorieCharacter />
      </group>
    </>
  );
}
