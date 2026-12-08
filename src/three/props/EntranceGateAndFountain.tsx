import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { RigidBody } from '@react-three/rapier';
import { getTerrainHeight, LANDMARKS } from '../../config/gardenWorld';
import { useGameStore } from '../../state/useGameStore';
import { getProceduralTextures } from '../textures/proceduralTextures';

function makeWoodSignTexture(title: string, subtitle?: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#5c3f28';
  ctx.fillRect(0, 0, 512, 256);

  // Subtle wood grain
  for (let i = 0; i < 24; i++) {
    ctx.strokeStyle = 'rgba(35, 22, 12, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const y = i * 11;
    ctx.moveTo(0, y);
    ctx.lineTo(512, y + (Math.random() - 0.5) * 6);
    ctx.stroke();
  }

  ctx.strokeStyle = '#c8a36a';
  ctx.lineWidth = 5;
  ctx.strokeRect(14, 14, 484, 228);

  ctx.fillStyle = '#f8ecd4';
  ctx.textAlign = 'center';
  ctx.font = 'italic 600 44px Georgia, serif';
  ctx.fillText(title, 256, subtitle ? 112 : 140);

  if (subtitle) {
    ctx.fillStyle = '#e7cfa6';
    ctx.font = '24px Georgia, serif';
    ctx.fillText(subtitle, 256, 174);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function EntranceGateAndFountain() {
  const phase = useGameStore((s) => s.phase);
  const coinTossNonce = useGameStore((s) => s.coinTossNonce);
  const textures = useMemo(() => getProceduralTextures(), []);

  const leftGateRef = useRef<THREE.Group>(null);
  const rightGateRef = useRef<THREE.Group>(null);
  const coinRef = useRef<THREE.Mesh>(null);
  const waterJetRef = useRef<THREE.Mesh>(null);

  const lastCoinNonceRef = useRef(0);
  const coinProgressRef = useRef(1.2);

  const welcomeTex = useMemo(
    () => makeWoodSignTexture("Viktorie's Garden", 'A quiet place made just for you'),
    [],
  );
  const plaqueTex = useMemo(
    () => makeWoodSignTexture('Made with love,', 'just for Viktorie. ♡'),
    [],
  );

  const [gx, gz] = LANDMARKS.gatePos;
  const gy = getTerrainHeight(gx, gz);

  const [sx, sz] = LANDMARKS.welcomeSignPos;
  const sy = getTerrainHeight(sx, sz);

  const [px, pz] = LANDMARKS.plaquePos;
  const py = getTerrainHeight(px, pz);

  const [fx, fz] = LANDMARKS.fountainPos;
  const fy = getTerrainHeight(fx, fz);

  const [bx, bz] = LANDMARKS.entranceBenchPos;
  const by = getTerrainHeight(bx, bz);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();

    // Gate smoothly opens after intro begins or skips
    const targetOpen = phase === 'opening' ? Math.min(1, t / 7.5) * 0.45 : 1.0;
    const desiredAngle = targetOpen * (Math.PI * 0.46);
    if (leftGateRef.current && rightGateRef.current) {
      leftGateRef.current.rotation.y = THREE.MathUtils.lerp(
        leftGateRef.current.rotation.y,
        -desiredAngle,
        Math.min(1, delta * 2.2),
      );
      rightGateRef.current.rotation.y = THREE.MathUtils.lerp(
        rightGateRef.current.rotation.y,
        desiredAngle,
        Math.min(1, delta * 2.2),
      );
    }

    // Fountain water jet shimmer
    if (waterJetRef.current) {
      const pulse = 1 + Math.sin(t * 7.5) * 0.08;
      waterJetRef.current.scale.set(1, pulse, 1);
    }

    // Coin toss arc animation
    if (coinTossNonce !== lastCoinNonceRef.current) {
      lastCoinNonceRef.current = coinTossNonce;
      coinProgressRef.current = 0;
    }
    if (coinRef.current) {
      if (coinProgressRef.current < 1) {
        coinProgressRef.current = Math.min(1, coinProgressRef.current + delta * 1.45);
        const u = coinProgressRef.current;
        coinRef.current.visible = true;
        coinRef.current.position.set(
          THREE.MathUtils.lerp(-1.5, 0, u),
          0.9 + Math.sin(u * Math.PI) * 1.65 - u * 0.35,
          THREE.MathUtils.lerp(2.1, 0.25, u),
        );
        coinRef.current.rotation.x += delta * 18;
      } else {
        coinRef.current.visible = false;
      }
    }
  });

  return (
    <group>
      {/* Wooden & Stone Entrance Archway + Animated Double Gate */}
      <group position={[gx, gy, gz]}>
        {/* Left & Right Stone Pillars */}
        {[-2.35, 2.35].map((pxOffset, idx) => (
          <RigidBody key={idx} type="fixed" position={[pxOffset, 2.15, 0]} colliders="cuboid">
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.85, 4.3, 0.85]} />
              <meshStandardMaterial map={textures.stoneWall} color="#cfc5b2" roughness={0.9} />
            </mesh>
            <mesh position={[0, 2.28, 0]} castShadow>
              <boxGeometry args={[1.02, 0.24, 1.02]} />
              <meshStandardMaterial color="#d8cfbe" roughness={0.85} />
            </mesh>
            {/* Lantern atop pillar */}
            <mesh position={[0, 2.64, 0]}>
              <boxGeometry args={[0.26, 0.38, 0.26]} />
              <meshStandardMaterial
                color="#fff1cb"
                emissive="#ffbf66"
                emissiveIntensity={1.2}
              />
            </mesh>
          </RigidBody>
        ))}

        {/* Overhead Timber Arch Beam */}
        <mesh position={[0, 4.15, 0]} castShadow>
          <boxGeometry args={[5.5, 0.34, 0.48]} />
          <meshStandardMaterial map={textures.wood} color="#6b4b32" roughness={0.86} />
        </mesh>

        {/* Left Swinging Wooden Gate Leaf */}
        <group ref={leftGateRef} position={[-1.9, 0, 0]}>
          <mesh position={[0.92, 1.15, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.82, 2.05, 0.12]} />
            <meshStandardMaterial map={textures.wood} color="#78563a" roughness={0.84} />
          </mesh>
        </group>

        {/* Right Swinging Wooden Gate Leaf */}
        <group ref={rightGateRef} position={[1.9, 0, 0]}>
          <mesh position={[-0.92, 1.15, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.82, 2.05, 0.12]} />
            <meshStandardMaterial map={textures.wood} color="#78563a" roughness={0.84} />
          </mesh>
        </group>
      </group>

      {/* Carved Wooden Welcome Sign ("Viktorie's Garden") */}
      <group position={[sx, sy, sz]} rotation={[0, -0.45, 0]}>
        <RigidBody type="fixed" colliders="cuboid">
          <mesh position={[0, 0.9, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.09, 1.85, 8]} />
            <meshStandardMaterial map={textures.wood} color="#5e412b" roughness={0.9} />
          </mesh>
        </RigidBody>
        <mesh position={[0, 1.55, 0.05]} castShadow>
          <boxGeometry args={[1.65, 0.85, 0.09]} />
          <meshStandardMaterial map={welcomeTex} roughness={0.78} />
        </mesh>
        {/* Pinned cream note right below */}
        <mesh position={[0, 0.92, 0.08]} rotation={[0, 0, 0.04]}>
          <planeGeometry args={[0.42, 0.32]} />
          <meshStandardMaterial map={textures.parchment} roughness={0.9} />
        </mesh>
      </group>

      {/* Wooden Plaque ("Made with love, just for Viktorie.") */}
      <group position={[px, py, pz]} rotation={[0, 0.42, 0]}>
        <mesh position={[0, 0.6, 0]} castShadow>
          <cylinderGeometry args={[0.055, 0.07, 1.25, 7]} />
          <meshStandardMaterial map={textures.wood} color="#5e412b" roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.1, 0.04]} rotation={[-0.18, 0, 0]} castShadow>
          <boxGeometry args={[1.25, 0.65, 0.08]} />
          <meshStandardMaterial map={plaqueTex} roughness={0.8} />
        </mesh>
      </group>

      {/* Area A: Wishing Fountain */}
      <group position={[fx, fy, fz]}>
        <RigidBody type="fixed" colliders="hull">
          <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[2.15, 2.35, 0.72, 18]} />
            <meshStandardMaterial map={textures.stoneWall} color="#cfc8b9" roughness={0.86} />
          </mesh>
        </RigidBody>
        {/* Fountain water pool */}
        <mesh position={[0, 0.66, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.92, 24]} />
          <meshStandardMaterial
            color="#6ca2ad"
            roughness={0.12}
            metalness={0.28}
            transparent
            opacity={0.88}
          />
        </mesh>
        {/* Central tier column */}
        <mesh position={[0, 1.1, 0]} castShadow>
          <cylinderGeometry args={[0.25, 0.42, 1.5, 12]} />
          <meshStandardMaterial color="#d4cdbf" roughness={0.82} />
        </mesh>
        <mesh position={[0, 1.65, 0]} castShadow>
          <cylinderGeometry args={[0.85, 0.32, 0.25, 14]} />
          <meshStandardMaterial color="#d4cdbf" roughness={0.82} />
        </mesh>
        {/* Translucent water jet */}
        <mesh ref={waterJetRef} position={[0, 2.02, 0]}>
          <cylinderGeometry args={[0.08, 0.28, 0.68, 10]} />
          <meshStandardMaterial color="#dceff5" transparent opacity={0.55} roughness={0.1} />
        </mesh>
        {/* Tossed copper coin */}
        <mesh ref={coinRef} visible={false}>
          <cylinderGeometry args={[0.08, 0.08, 0.025, 12]} />
          <meshStandardMaterial color="#f2c464" metalness={0.85} roughness={0.2} />
        </mesh>
      </group>

      {/* Entrance Garden Bench */}
      <group position={[bx, by, bz]} rotation={[0, 1.1, 0]}>
        <RigidBody type="fixed" colliders="cuboid">
          <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.9, 0.1, 0.55]} />
            <meshStandardMaterial map={textures.wood} color="#7d583c" roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.82, -0.22]} rotation={[-0.12, 0, 0]} castShadow>
            <boxGeometry args={[1.9, 0.45, 0.08]} />
            <meshStandardMaterial map={textures.wood} color="#724f35" roughness={0.84} />
          </mesh>
          {[-0.75, 0.75].map((lx, i) => (
            <mesh key={i} position={[lx, 0.21, 0]} castShadow>
              <boxGeometry args={[0.1, 0.42, 0.48]} />
              <meshStandardMaterial color="#3c3730" roughness={0.7} />
            </mesh>
          ))}
        </RigidBody>
      </group>
    </group>
  );
}
