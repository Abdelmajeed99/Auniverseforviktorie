import { useMemo } from 'react';
import * as THREE from 'three';
import { RigidBody } from '@react-three/rapier';
import { getTerrainHeight, LANDMARKS } from '../../config/gardenWorld';
import { getProceduralTextures } from '../textures/proceduralTextures';

function makeSmallWoodSignTexture(text: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#5c3f28';
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = '#cca76e';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 492, 172);
  ctx.fillStyle = '#f8ecd4';
  ctx.textAlign = 'center';
  ctx.font = 'italic 600 32px Georgia, serif';
  ctx.fillText(text, 256, 106);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function GardenBench({
  pos,
  rotY,
}: {
  pos: [number, number];
  rotY: number;
}) {
  const textures = useMemo(() => getProceduralTextures(), []);
  const y = getTerrainHeight(pos[0], pos[1]);
  return (
    <group position={[pos[0], y, pos[1]]} rotation={[0, rotY, 0]}>
      <RigidBody type="fixed" colliders="cuboid">
        <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.0, 0.1, 0.58]} />
          <meshStandardMaterial map={textures.wood} color="#7c563a" roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.86, -0.24]} rotation={[-0.14, 0, 0]} castShadow>
          <boxGeometry args={[2.0, 0.48, 0.08]} />
          <meshStandardMaterial map={textures.wood} color="#6f4c32" roughness={0.84} />
        </mesh>
        {[-0.82, 0.82].map((lx, i) => (
          <mesh key={i} position={[lx, 0.22, 0]} castShadow>
            <boxGeometry args={[0.1, 0.44, 0.5]} />
            <meshStandardMaterial color="#3c352d" roughness={0.75} />
          </mesh>
        ))}
      </RigidBody>
    </group>
  );
}

export function SpecialInteractables() {
  const textures = useMemo(() => getProceduralTextures(), []);
  const wishingSignTex = useMemo(() => makeSmallWoodSignTexture('Everyone deserves a little wish.'), []);
  const comfortSignTex = useMemo(() => makeSmallWoodSignTexture('Having a difficult day?'), []);

  const [wsx, wsz] = LANDMARKS.wishingSignPos;
  const wsy = getTerrainHeight(wsx, wsz);

  const [gbx, gbz] = LANDMARKS.gardenBookPos;
  const gby = getTerrainHeight(gbx, gbz);

  const [ccx, ccz] = LANDMARKS.comfortCornerPos;
  const ccy = getTerrainHeight(ccx, ccz);

  const [cfx, cfz] = LANDMARKS.complimentFlowerPos;
  const cfy = getTerrainHeight(cfx, cfz);

  const [px, pz] = LANDMARKS.pondTouchPos;
  const py = getTerrainHeight(px, pz);

  const [sdx, sdz] = LANDMARKS.sunsetDaisyPos;
  const sdy = getTerrainHeight(sdx, sdz);

  return (
    <group>
      {/* Area C: Wishing Tree Bench & Sign + Personal Garden Book */}
      <GardenBench pos={LANDMARKS.wishingBenchPos} rotY={-0.85} />

      <group position={[wsx, wsy, wsz]} rotation={[0, -0.5, 0]}>
        <mesh position={[0, 0.55, 0]} castShadow>
          <cylinderGeometry args={[0.05, 0.065, 1.1, 7]} />
          <meshStandardMaterial color="#593d28" roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.05, 0.03]} castShadow>
          <boxGeometry args={[1.28, 0.48, 0.07]} />
          <meshStandardMaterial map={wishingSignTex} roughness={0.8} />
        </mesh>
      </group>

      {/* Physical Leather-Bound Personal Garden Book resting beside Wishing Tree Bench */}
      <group position={[gbx, gby + 0.52, gbz]} rotation={[0, -0.7, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.42, 0.07, 0.32]} />
          <meshStandardMaterial color="#6e3d2e" roughness={0.68} />
        </mesh>
        <mesh position={[0, 0.04, 0]}>
          <boxGeometry args={[0.38, 0.015, 0.28]} />
          <meshStandardMaterial map={textures.parchment} roughness={0.9} />
        </mesh>
      </group>

      {/* Area: Comfort Corner ("Having a difficult day?") */}
      <GardenBench pos={LANDMARKS.comfortCornerPos} rotY={-0.6} />
      <group position={[ccx - 1.4, ccy, ccz + 0.8]} rotation={[0, -0.55, 0]}>
        <mesh position={[0, 0.5, 0]} castShadow>
          <cylinderGeometry args={[0.045, 0.06, 1.0, 6]} />
          <meshStandardMaterial color="#5b3e28" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.98, 0.03]} castShadow>
          <boxGeometry args={[1.15, 0.44, 0.06]} />
          <meshStandardMaterial map={comfortSignTex} roughness={0.82} />
        </mesh>
      </group>
      {/* Warm brass lantern beside comfort bench */}
      <mesh position={[ccx + 1.25, ccy + 0.24, ccz - 0.5]} castShadow>
        <cylinderGeometry args={[0.14, 0.18, 0.45, 6]} />
        <meshStandardMaterial color="#ffe7ae" emissive="#ffb955" emissiveIntensity={1.4} />
      </mesh>
      <pointLight position={[ccx + 1.25, ccy + 0.6, ccz - 0.5]} color="#ffcf84" intensity={1.8} distance={7} />

      {/* Compliment Flower (Warm Luminous Rose Peony in Meadow Edge) */}
      <group position={[cfx, cfy, cfz]}>
        <mesh position={[0, 0.38, 0]}>
          <cylinderGeometry args={[0.025, 0.032, 0.76, 6]} />
          <meshStandardMaterial color="#466e35" roughness={0.8} />
        </mesh>
        <group position={[0, 0.8, 0]}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
            const a = (i / 7) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 0.14, 0, Math.sin(a) * 0.14]} rotation={[0.45, -a, 0]}>
                <sphereGeometry args={[0.13, 8, 6]} />
                <meshStandardMaterial
                  color="#efb5c2"
                  emissive="#e38299"
                  emissiveIntensity={0.45}
                  roughness={0.42}
                />
              </mesh>
            );
          })}
          <mesh position={[0, 0.06, 0]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshStandardMaterial color="#f6d887" roughness={0.4} />
          </mesh>
        </group>
        <pointLight position={[0, 1.0, 0]} color="#f6b3c2" intensity={1.2} distance={4.5} />
      </group>

      {/* Area D: Little Pond Flat Timber Shoreline Pier */}
      <group position={[px, Math.max(0.5, py), pz]} rotation={[0, -0.05, 0]}>
        <mesh position={[-0.4, 0.05, 0]} receiveShadow castShadow>
          <boxGeometry args={[2.1, 0.12, 1.75]} />
          <meshStandardMaterial map={textures.wood} color="#6f5038" roughness={0.88} />
        </mesh>
      </group>

      {/* Area F: Sunset Garden Overlook Bench & Newly Bloomed Finale Daisy */}
      <GardenBench pos={LANDMARKS.sunsetBenchPos} rotY={0.18} />
      <group position={[sdx, sdy, sdz]}>
        <mesh position={[0, 0.36, 0]}>
          <cylinderGeometry args={[0.024, 0.03, 0.72, 6]} />
          <meshStandardMaterial color="#4c743a" />
        </mesh>
        <group position={[0, 0.74, 0]} rotation={[0.22, 0, 0]}>
          {Array.from({ length: 12 }, (_, p) => {
            const a = (p / 12) * Math.PI * 2;
            return (
              <mesh
                key={p}
                position={[Math.cos(a) * 0.18, 0, Math.sin(a) * 0.18]}
                rotation={[0, -a, 0]}
              >
                <boxGeometry args={[0.24, 0.015, 0.08]} />
                <meshStandardMaterial
                  color="#fffdf8"
                  emissive="#ffe7ba"
                  emissiveIntensity={0.38}
                />
              </mesh>
            );
          })}
          <mesh position={[0, 0.03, 0]}>
            <sphereGeometry args={[0.095, 10, 8]} />
            <meshStandardMaterial color="#f2c44e" emissive="#ffb838" emissiveIntensity={0.3} />
          </mesh>
        </group>
        <pointLight position={[0, 1.1, 0]} color="#ffdf9e" intensity={1.4} distance={5} />
      </group>
    </group>
  );
}
