import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { inputState } from '../../state/useInputStore';

/**
 * Charming fairytale-inspired female protagonist representing Viktorie's presence
 * in the garden (without attempting to recreate her real face or appearance).
 * Features layered sage-cream dress, flowing skirt, ribboned sunhat, and smooth
 * procedural idle, walking, running, turning, and interaction animations.
 */
export function ViktorieCharacter({ interactAnimNonce = 0 }: { interactAnimNonce?: number }) {
  const rootRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const skirtRef = useRef<THREE.Mesh>(null);
  const scarfRef = useRef<THREE.Mesh>(null);

  const stridePhaseRef = useRef(0);
  const interactTimerRef = useRef(0);
  const prevNonceRef = useRef(interactAnimNonce);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();

    if (interactAnimNonce !== prevNonceRef.current) {
      prevNonceRef.current = interactAnimNonce;
      interactTimerRef.current = 0.65;
    }
    if (interactTimerRef.current > 0) {
      interactTimerRef.current = Math.max(0, interactTimerRef.current - delta);
    }

    const moving = inputState.isMoving;
    const running = inputState.isRunning;
    const freq = running ? 11.5 : 7.4;

    if (moving) {
      stridePhaseRef.current += delta * freq;
    }

    const swingAmp = moving ? (running ? 0.72 : 0.44) : 0.03;
    const phase = moving ? stridePhaseRef.current : t * 1.8;
    const legSwing = Math.sin(phase) * swingAmp;
    const armSwing = Math.sin(phase) * (swingAmp * 0.85);
    const bounce = moving ? Math.abs(Math.cos(phase)) * (running ? 0.065 : 0.032) : Math.sin(t * 2) * 0.01;

    const interactCurve = Math.sin((interactTimerRef.current / 0.65) * Math.PI);

    if (rootRef.current) {
      rootRef.current.position.y = bounce - interactCurve * 0.14;
    }

    if (torsoRef.current) {
      const targetLean = moving ? (running ? 0.14 : 0.06) : 0;
      torsoRef.current.rotation.x = THREE.MathUtils.lerp(
        torsoRef.current.rotation.x,
        targetLean + interactCurve * 0.34,
        Math.min(1, delta * 10),
      );
      torsoRef.current.rotation.y = moving ? Math.sin(phase) * 0.05 : 0;
    }

    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, legSwing, 0.25);
      rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, -legSwing, 0.25);
    }

    if (leftArmRef.current && rightArmRef.current) {
      leftArmRef.current.rotation.x = THREE.MathUtils.lerp(
        leftArmRef.current.rotation.x,
        -armSwing,
        0.25,
      );
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(
        rightArmRef.current.rotation.x,
        armSwing - interactCurve * 0.95,
        0.25,
      );
    }

    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(t * 0.7) * 0.06;
      headRef.current.rotation.x = interactCurve * 0.22;
    }

    if (skirtRef.current) {
      skirtRef.current.rotation.x = moving ? (running ? -0.14 : -0.06) : Math.sin(t * 1.4) * 0.015;
    }

    if (scarfRef.current) {
      scarfRef.current.rotation.x = moving ? (running ? 0.45 : 0.22) : 0.08 + Math.sin(t * 2.4) * 0.04;
    }
  });

  return (
    <group ref={rootRef}>
      {/* Legs & Garden Boots */}
      <group ref={leftLegRef} position={[-0.1, 0.56, 0]}>
        <mesh position={[0, -0.25, 0]} castShadow>
          <cylinderGeometry args={[0.055, 0.048, 0.5, 8]} />
          <meshStandardMaterial color="#e8cbb8" roughness={0.65} />
        </mesh>
        <mesh position={[0, -0.5, 0.035]} castShadow>
          <boxGeometry args={[0.095, 0.11, 0.16]} />
          <meshStandardMaterial color="#5f3f2b" roughness={0.75} />
        </mesh>
      </group>

      <group ref={rightLegRef} position={[0.1, 0.56, 0]}>
        <mesh position={[0, -0.25, 0]} castShadow>
          <cylinderGeometry args={[0.055, 0.048, 0.5, 8]} />
          <meshStandardMaterial color="#e8cbb8" roughness={0.65} />
        </mesh>
        <mesh position={[0, -0.5, 0.035]} castShadow>
          <boxGeometry args={[0.095, 0.11, 0.16]} />
          <meshStandardMaterial color="#5f3f2b" roughness={0.75} />
        </mesh>
      </group>

      {/* Flowing Sage-Linen Skirt */}
      <mesh ref={skirtRef} position={[0, 0.68, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.17, 0.36, 0.58, 16]} />
        <meshStandardMaterial color="#6e8d68" roughness={0.78} />
      </mesh>
      {/* Cream Apron / Overskirt Accent */}
      <mesh position={[0, 0.72, 0.09]} castShadow>
        <cylinderGeometry args={[0.15, 0.29, 0.46, 12, 1, false, -0.9, 1.8]} />
        <meshStandardMaterial color="#f5ecda" roughness={0.82} />
      </mesh>

      {/* Upper Torso, Bodice & Arms */}
      <group ref={torsoRef} position={[0, 0.96, 0]}>
        {/* Cream linen blouse & warm moss bodice */}
        <mesh position={[0, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.145, 0.165, 0.42, 12]} />
          <meshStandardMaterial color="#f4ead5" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.16, 0]} castShadow>
          <cylinderGeometry args={[0.152, 0.17, 0.28, 12]} />
          <meshStandardMaterial color="#5f7e59" roughness={0.78} />
        </mesh>

        {/* Soft Ribbon Sash trailing gently */}
        <mesh ref={scarfRef} position={[0, 0.08, -0.17]} rotation={[0.15, 0, 0]} castShadow>
          <boxGeometry args={[0.08, 0.36, 0.025]} />
          <meshStandardMaterial color="#d89ba5" roughness={0.65} />
        </mesh>

        {/* Left & Right Arms */}
        <group ref={leftArmRef} position={[-0.2, 0.36, 0]}>
          <mesh position={[0, -0.17, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.038, 0.36, 8]} />
            <meshStandardMaterial color="#f4ead5" roughness={0.75} />
          </mesh>
          <mesh position={[0, -0.37, 0]}>
            <sphereGeometry args={[0.042, 8, 8]} />
            <meshStandardMaterial color="#ebd0bd" roughness={0.6} />
          </mesh>
        </group>

        <group ref={rightArmRef} position={[0.2, 0.36, 0]}>
          <mesh position={[0, -0.17, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.038, 0.36, 8]} />
            <meshStandardMaterial color="#f4ead5" roughness={0.75} />
          </mesh>
          <mesh position={[0, -0.37, 0]}>
            <sphereGeometry args={[0.042, 8, 8]} />
            <meshStandardMaterial color="#ebd0bd" roughness={0.6} />
          </mesh>
        </group>

        {/* Head, Soft Chestnut Hair & Straw Garden Sunhat */}
        <group ref={headRef} position={[0, 0.54, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.135, 16, 14]} />
            <meshStandardMaterial color="#edd2bf" roughness={0.58} />
          </mesh>
          {/* Chestnut hair & gentle side braids */}
          <mesh position={[0, 0.03, -0.03]} castShadow>
            <sphereGeometry args={[0.145, 14, 12]} />
            <meshStandardMaterial color="#684531" roughness={0.82} />
          </mesh>
          <mesh position={[-0.1, -0.14, -0.05]} rotation={[0.1, 0, 0.12]} castShadow>
            <cylinderGeometry args={[0.035, 0.025, 0.28, 7]} />
            <meshStandardMaterial color="#684531" roughness={0.82} />
          </mesh>
          <mesh position={[0.1, -0.14, -0.05]} rotation={[0.1, 0, -0.12]} castShadow>
            <cylinderGeometry args={[0.035, 0.025, 0.28, 7]} />
            <meshStandardMaterial color="#684531" roughness={0.82} />
          </mesh>

          {/* Fairytale Woven Sunhat with Blush Ribbon */}
          <group position={[0, 0.1, -0.01]} rotation={[-0.08, 0, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.29, 0.31, 0.025, 20]} />
              <meshStandardMaterial color="#dfc28f" roughness={0.86} />
            </mesh>
            <mesh position={[0, 0.065, 0]} castShadow>
              <cylinderGeometry args={[0.135, 0.15, 0.11, 16]} />
              <meshStandardMaterial color="#d8b982" roughness={0.86} />
            </mesh>
            <mesh position={[0, 0.025, 0]}>
              <cylinderGeometry args={[0.153, 0.153, 0.03, 16]} />
              <meshStandardMaterial color="#d9949f" roughness={0.6} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
