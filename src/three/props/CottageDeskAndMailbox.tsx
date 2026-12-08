import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { RigidBody } from '@react-three/rapier';
import { getTerrainHeight, LANDMARKS } from '../../config/gardenWorld';
import { useGameStore } from '../../state/useGameStore';
import { getProceduralTextures } from '../textures/proceduralTextures';

function makeMailboxSignTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#5e4028';
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = '#d4af74';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 492, 172);
  ctx.fillStyle = '#f8ecd4';
  ctx.textAlign = 'center';
  ctx.font = 'italic 600 34px Georgia, serif';
  ctx.fillText('A little letter from you?', 256, 108);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function CottageDeskAndMailbox() {
  const mailboxDoorOpen = useGameStore((s) => s.mailboxDoorOpen);
  const sentLetterCount = useGameStore((s) => s.sentLetterCount);
  const textures = useMemo(() => getProceduralTextures(), []);
  const mailboxSignTex = useMemo(() => makeMailboxSignTexture(), []);

  const doorGroupRef = useRef<THREE.Group>(null);
  const flagGroupRef = useRef<THREE.Group>(null);

  const [cx, cz] = LANDMARKS.cottagePos;
  const cy = getTerrainHeight(cx, cz);

  const [mx, mz] = LANDMARKS.mailboxPos;
  const my = getTerrainHeight(mx, mz);

  const [dx, dz] = LANDMARKS.deskPos;
  const dy = getTerrainHeight(dx, dz);

  const [dcx, dcz] = LANDMARKS.distantCottagePos;

  useFrame((_, delta) => {
    if (doorGroupRef.current) {
      const targetDoor = mailboxDoorOpen ? Math.PI * 0.56 : 0;
      doorGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        doorGroupRef.current.rotation.x,
        targetDoor,
        Math.min(1, delta * 6),
      );
    }
    if (flagGroupRef.current) {
      const targetFlag = sentLetterCount > 0 ? 0 : -Math.PI * 0.45;
      flagGroupRef.current.rotation.z = THREE.MathUtils.lerp(
        flagGroupRef.current.rotation.z,
        targetFlag,
        Math.min(1, delta * 4),
      );
    }
  });

  return (
    <group>
      {/* Storybook Garden Cottage */}
      <group position={[cx, cy, cz]} rotation={[0, 0.42, 0]}>
        <RigidBody type="fixed" colliders="cuboid">
          <mesh position={[0, 1.8, 0]} castShadow receiveShadow>
            <boxGeometry args={[5.6, 3.6, 4.4]} />
            <meshStandardMaterial map={textures.stoneWall} color="#e5dccb" roughness={0.88} />
          </mesh>
        </RigidBody>

        {/* Pitched Roof */}
        <mesh position={[0, 4.45, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[4.4, 2.3, 4]} />
          <meshStandardMaterial color="#7a4c3a" roughness={0.84} />
        </mesh>

        {/* Chimney */}
        <mesh position={[1.7, 4.8, -0.9]} castShadow>
          <boxGeometry args={[0.7, 2.1, 0.7]} />
          <meshStandardMaterial map={textures.stoneWall} color="#9e8f7e" roughness={0.9} />
        </mesh>

        {/* Warm Wooden Door */}
        <mesh position={[0, 1.1, 2.22]}>
          <boxGeometry args={[1.05, 2.15, 0.1]} />
          <meshStandardMaterial map={textures.wood} color="#634229" roughness={0.82} />
        </mesh>

        {/* Glowing Warm Cottage Windows */}
        {[-1.55, 1.55].map((wx, i) => (
          <mesh key={i} position={[wx, 2.0, 2.22]}>
            <planeGeometry args={[0.82, 0.92]} />
            <meshStandardMaterial
              color="#ffe5a3"
              emissive="#ffba59"
              emissiveIntensity={1.15}
              roughness={0.3}
            />
          </mesh>
        ))}

        <pointLight position={[0, 2.2, 3.2]} color="#ffd594" intensity={2.6} distance={10} decay={1.8} />
      </group>

      {/* Area E: The Vintage Detailed Wooden Mailbox */}
      <group position={[mx, my, mz]} rotation={[0, 0.52, 0]}>
        <RigidBody type="fixed" colliders="cuboid">
          <mesh position={[0, 0.58, 0]} castShadow>
            <boxGeometry args={[0.16, 1.18, 0.16]} />
            <meshStandardMaterial map={textures.wood} color="#5c3f29" roughness={0.88} />
          </mesh>
          {/* Wooden mailbox box + curved roof */}
          <mesh position={[0, 1.24, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.48, 0.36, 0.68]} />
            <meshStandardMaterial map={textures.wood} color="#7c5538" roughness={0.78} />
          </mesh>
          <mesh position={[0, 1.43, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.24, 0.24, 0.68, 12, 1, false, 0, Math.PI]} />
            <meshStandardMaterial map={textures.wood} color="#6b472d" roughness={0.8} />
          </mesh>
        </RigidBody>

        {/* Decorative Engraved Brass Heart on Mailbox Side */}
        <mesh position={[0.245, 1.24, 0]} rotation={[0, Math.PI / 2, 0]}>
          <circleGeometry args={[0.08, 16]} />
          <meshStandardMaterial color="#d9af62" metalness={0.72} roughness={0.3} />
        </mesh>

        {/* Articulated Mailbox Front Door & Metal Handle */}
        <group ref={doorGroupRef} position={[0, 1.07, 0.34]}>
          <mesh position={[0, 0.17, 0.02]}>
            <boxGeometry args={[0.42, 0.34, 0.04]} />
            <meshStandardMaterial map={textures.wood} color="#6b482e" roughness={0.8} />
          </mesh>
          {/* Metal handle */}
          <mesh position={[0, 0.27, 0.06]}>
            <boxGeometry args={[0.14, 0.035, 0.05]} />
            <meshStandardMaterial color="#c9a55c" metalness={0.85} roughness={0.25} />
          </mesh>
          {/* Envelope slot outline */}
          <mesh position={[0, 0.18, 0.045]}>
            <boxGeometry args={[0.26, 0.03, 0.01]} />
            <meshStandardMaterial color="#2b1b10" />
          </mesh>
        </group>

        {/* Articulated Red/Brass Flag */}
        <group ref={flagGroupRef} position={[0.26, 1.26, 0.16]}>
          <mesh position={[0, 0.18, 0]}>
            <boxGeometry args={[0.025, 0.36, 0.03]} />
            <meshStandardMaterial color="#b9484e" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.32, -0.06]}>
            <boxGeometry args={[0.025, 0.11, 0.14]} />
            <meshStandardMaterial color="#c94b52" roughness={0.5} />
          </mesh>
        </group>

        {/* Sign beside mailbox: "A little letter from you?" */}
        <group position={[0.82, 0, 0.12]} rotation={[0, -0.2, 0]}>
          <mesh position={[0, 0.45, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.05, 0.9, 6]} />
            <meshStandardMaterial color="#593c26" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.92, 0.03]} castShadow>
            <boxGeometry args={[1.08, 0.42, 0.06]} />
            <meshStandardMaterial map={mailboxSignTex} roughness={0.8} />
          </mesh>
        </group>
      </group>

      {/* Section 8: Secluded Wooden Writing Desk with Handwritten Letter, Fountain Pen, Dried Flowers & Keepsake */}
      <group position={[dx, dy, dz]} rotation={[0, -0.35, 0]}>
        {/* Wooden Pergola Overhead */}
        {[
          [-1.35, -1.0],
          [1.35, -1.0],
          [-1.35, 1.0],
          [1.35, 1.0],
        ].map(([pxO, pzO], idx) => (
          <mesh key={idx} position={[pxO, 1.45, pzO]} castShadow>
            <cylinderGeometry args={[0.07, 0.09, 2.9, 8]} />
            <meshStandardMaterial map={textures.wood} color="#63442c" roughness={0.88} />
          </mesh>
        ))}
        <mesh position={[0, 2.85, 0]} castShadow>
          <boxGeometry args={[3.1, 0.14, 2.4]} />
          <meshStandardMaterial map={textures.wood} color="#6f4d33" roughness={0.86} />
        </mesh>

        {/* Wooden Desk */}
        <RigidBody type="fixed" colliders="cuboid">
          <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.65, 0.09, 0.92]} />
            <meshStandardMaterial map={textures.wood} color="#7c5639" roughness={0.75} />
          </mesh>
          {[
            [-0.72, -0.36],
            [0.72, -0.36],
            [-0.72, 0.36],
            [0.72, 0.36],
          ].map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 0.39, lz]} castShadow>
              <boxGeometry args={[0.09, 0.78, 0.09]} />
              <meshStandardMaterial map={textures.wood} color="#64422a" roughness={0.85} />
            </mesh>
          ))}
        </RigidBody>

        {/* Desk Props: Handwritten Letter, Wax Envelope, Fountain Pen, Dried Flowers, Vintage Photo */}
        <mesh position={[-0.08, 0.832, 0.05]} rotation={[-Math.PI / 2, 0, 0.08]}>
          <planeGeometry args={[0.42, 0.54]} />
          <meshStandardMaterial map={textures.parchment} roughness={0.92} />
        </mesh>
        {/* Wax-sealed envelope */}
        <mesh position={[-0.45, 0.835, 0.14]} rotation={[0, 0.28, 0]}>
          <boxGeometry args={[0.24, 0.015, 0.17]} />
          <meshStandardMaterial color="#ebd8b8" roughness={0.88} />
        </mesh>
        <mesh position={[-0.45, 0.846, 0.14]}>
          <cylinderGeometry args={[0.028, 0.028, 0.01, 10]} />
          <meshStandardMaterial color="#9e2f3d" roughness={0.45} />
        </mesh>
        {/* Brass Fountain Pen */}
        <mesh position={[0.24, 0.838, 0.12]} rotation={[0, 0.5, Math.PI / 2]}>
          <cylinderGeometry args={[0.012, 0.016, 0.24, 8]} />
          <meshStandardMaterial color="#2b2421" metalness={0.45} roughness={0.35} />
        </mesh>
        {/* Small Glass Vase with Dried Lavender & Rose */}
        <mesh position={[0.52, 0.93, -0.18]}>
          <cylinderGeometry args={[0.06, 0.075, 0.22, 10]} />
          <meshStandardMaterial color="#d8e7e4" transparent opacity={0.72} roughness={0.15} />
        </mesh>
        <mesh position={[0.52, 1.08, -0.18]}>
          <dodecahedronGeometry args={[0.11, 0]} />
          <meshStandardMaterial color="#b49ac2" roughness={0.8} />
        </mesh>
        {/* Small Framed Keepsake Photo */}
        <group position={[-0.48, 0.94, -0.22]} rotation={[-0.18, 0.3, 0]}>
          <mesh>
            <boxGeometry args={[0.24, 0.28, 0.03]} />
            <meshStandardMaterial color="#62422a" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0, 0.018]}>
            <planeGeometry args={[0.19, 0.23]} />
            <meshStandardMaterial color="#eadbc3" roughness={0.85} />
          </mesh>
        </group>

        <pointLight position={[0, 1.65, 0]} color="#ffe1a8" intensity={1.8} distance={7} decay={2} />
      </group>

      {/* Distant Cottage Silhouette resting on a grassy lake island */}
      <group position={[dcx, -0.45, dcz]} rotation={[0, 0.35, 0]} scale={1.5}>
        <mesh position={[0, -0.6, 0]}>
          <cylinderGeometry args={[6.8, 9.2, 1.35, 16]} />
          <meshStandardMaterial color="#48633a" roughness={0.94} />
        </mesh>
        <mesh position={[0, 1.6, 0]}>
          <boxGeometry args={[5.2, 3.2, 4.0]} />
          <meshStandardMaterial color="#705d4e" roughness={0.95} />
        </mesh>
        <mesh position={[0, 4.1, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[4.1, 2.2, 4]} />
          <meshStandardMaterial color="#4b362b" roughness={0.92} />
        </mesh>
        <mesh position={[0, 1.8, 2.02]}>
          <planeGeometry args={[0.9, 0.9]} />
          <meshStandardMaterial color="#ffdf9a" emissive="#ffb84d" emissiveIntensity={1.6} />
        </mesh>
      </group>
    </group>
  );
}
