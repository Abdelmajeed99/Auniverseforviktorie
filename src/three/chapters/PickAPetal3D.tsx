import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { useUniverseStore } from '../../state/useUniverseStore';
import { universeAudio } from '../../audio/UniverseAudio';

export interface PickAPetalStateSnapshot {
  totalPetals: number;
  pluckedCount: number;
  currentLine: string | null;
  isFinished: boolean;
  pluckNext: (() => void) | null;
  resetFlower: (() => void) | null;
}

export const pickAPetalBridge: PickAPetalStateSnapshot = {
  totalPetals: 7,
  pluckedCount: 0,
  currentLine: null,
  isFinished: false,
  pluckNext: null,
  resetFlower: null,
};

const listeners = new Set<() => void>();
export function subscribePickAPetal(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
function notifyBridge() {
  for (const fn of listeners) fn();
}

function createRealisticPetalGeo(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(-0.16, 0.28, -0.22, 0.72, 0, 0.96);
  shape.bezierCurveTo(0.22, 0.72, 0.16, 0.28, 0, 0);

  const geo = new THREE.ShapeGeometry(shape, 14);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const t = y / 0.96;
    const cup = Math.sin(t * Math.PI) * 0.085 - Math.abs(x) * 0.28;
    pos.setZ(i, cup);
  }
  geo.rotateX(-Math.PI / 2 + 0.18);
  geo.computeVertexNormals();
  return geo;
}

interface FallenPetal {
  id: number;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  rot: THREE.Euler;
  rotVel: THREE.Vector3;
  landed: boolean;
  phase: number;
}

export function PickAPetal3D() {
  const petalLines = useUniverseStore((s) => s.config.pickAPetal.petalLines);
  const finalLine = useUniverseStore((s) => s.config.pickAPetal.finalLine);
  const theme = useUniverseStore((s) => s.config.theme);
  const setPluckedPetalsCount = useUniverseStore((s) => s.setPluckedPetalsCount);

  const totalPetals = Math.max(2, petalLines.length + 1);

  const [attached, setAttached] = useState<boolean[]>(() => Array(totalPetals).fill(true));
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [pluckedCount, setPluckedCount] = useState(0);
  const [currentLine, setCurrentLine] = useState<string | null>(null);
  const [fallenPetals, setFallenPetals] = useState<FallenPetal[]>([]);

  const flowerGroupRef = useRef<THREE.Group>(null);
  const fallenMeshRefs = useRef<Array<THREE.Mesh | null>>([]);
  const petalGeo = useMemo(() => createRealisticPetalGeo(), []);

  const stemCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, -0.1, 0),
        new THREE.Vector3(0.05, 0.35, 0.03),
        new THREE.Vector3(-0.04, 0.85, -0.02),
        new THREE.Vector3(0, 1.32, 0),
      ]),
    [],
  );

  // Reset if creator edits petal count
  useEffect(() => {
    setAttached(Array(totalPetals).fill(true));
    setPluckedCount(0);
    setCurrentLine(null);
    setFallenPetals([]);
  }, [totalPetals]);

  useEffect(() => {
    if (hoveredIdx === null) return;
    document.body.style.cursor = 'pointer';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hoveredIdx]);

  const pluckPetal = (petalIdx: number) => {
    if (!attached[petalIdx]) return;

    const nextAttached = [...attached];
    nextAttached[petalIdx] = false;

    const nextPlucked = pluckedCount + 1;
    const isFinal = nextPlucked >= totalPetals;
    const line = isFinal
      ? finalLine
      : petalLines[(nextPlucked - 1) % petalLines.length] ?? finalLine;

    universeAudio.playPetalPluck(isFinal);

    const angle = (petalIdx / totalPetals) * Math.PI * 2;
    const startPos = new THREE.Vector3(
      Math.sin(angle) * 0.32,
      1.34,
      Math.cos(angle) * 0.32,
    );

    const newFallen: FallenPetal = {
      id: Date.now() + petalIdx,
      pos: startPos,
      vel: new THREE.Vector3(Math.sin(angle) * 0.95, 0.48, Math.cos(angle) * 0.95),
      rot: new THREE.Euler(0.2, angle, 0.1),
      rotVel: new THREE.Vector3(1.6, 2.2, 1.4),
      landed: false,
      phase: petalIdx * 0.9,
    };

    setAttached(nextAttached);
    setHoveredIdx(null);
    setPluckedCount(nextPlucked);
    setCurrentLine(line);
    setPluckedPetalsCount(nextPlucked);
    setFallenPetals((prev) => [...prev, newFallen]);
  };

  const pluckNext = () => {
    const firstAttached = attached.findIndex(Boolean);
    if (firstAttached >= 0) {
      pluckPetal(firstAttached);
    }
  };

  const resetFlower = () => {
    universeAudio.playFlowerBloom('celesta-bloom');
    setAttached(Array(totalPetals).fill(true));
    setPluckedCount(0);
    setCurrentLine(null);
    setFallenPetals([]);
    setPluckedPetalsCount(0);
  };

  useEffect(() => {
    pickAPetalBridge.totalPetals = totalPetals;
    pickAPetalBridge.pluckedCount = pluckedCount;
    pickAPetalBridge.currentLine = currentLine;
    pickAPetalBridge.isFinished = pluckedCount >= totalPetals;
    pickAPetalBridge.pluckNext = pluckNext;
    pickAPetalBridge.resetFlower = resetFlower;
    notifyBridge();
  });

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const isFinished = pluckedCount >= totalPetals;

    if (flowerGroupRef.current) {
      const tiltX = state.pointer.y * 0.08 + Math.sin(t * 0.9) * 0.025;
      const tiltZ = -state.pointer.x * 0.1 + Math.cos(t * 0.8) * 0.025;
      flowerGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        flowerGroupRef.current.rotation.x,
        tiltX,
        0.06,
      );
      flowerGroupRef.current.rotation.z = THREE.MathUtils.lerp(
        flowerGroupRef.current.rotation.z,
        tiltZ,
        0.06,
      );
      flowerGroupRef.current.rotation.y = Math.sin(t * 0.4) * 0.12 + (isFinished ? t * 0.25 : 0);
    }

    // Simulate gentle breeze physics for detached petals
    for (let i = 0; i < fallenPetals.length; i++) {
      const p = fallenPetals[i];
      const mesh = fallenMeshRefs.current[i];
      if (!mesh) continue;

      if (!p.landed) {
        p.vel.y -= delta * 0.95;
        p.vel.y = Math.max(p.vel.y, -0.78);
        p.vel.x += Math.sin(t * 2.4 + p.phase) * delta * 0.45;
        p.vel.z += Math.cos(t * 2.1 + p.phase) * delta * 0.4;
        p.pos.addScaledVector(p.vel, delta);
        p.rot.x += p.rotVel.x * delta;
        p.rot.y += p.rotVel.y * delta;
        p.rot.z += p.rotVel.z * delta;

        if (p.pos.y <= 0.035) {
          p.pos.y = 0.035;
          p.landed = true;
          p.rot.x = -0.05;
          p.rot.z = 0.05;
        }
      }

      mesh.position.copy(p.pos);
      mesh.rotation.copy(p.rot);
    }
  });

  const isFinished = pluckedCount >= totalPetals;

  return (
    <group>
      {/* Moonlit velvet ground ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[4.5, 48]} />
        <meshStandardMaterial color="#121822" roughness={0.92} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[1.35, 1.42, 48]} />
        <meshBasicMaterial color={theme.gold} transparent opacity={0.28} />
      </mesh>

      {/* Spotlight on flower */}
      <pointLight
        position={[0.8, 3.2, 2.2]}
        color="#ffe8c4"
        intensity={isFinished ? 3.2 : 2.1}
        distance={9}
      />

      {/* Flower Sculpture */}
      <group ref={flowerGroupRef}>
        {/* Botanical stem */}
        <mesh castShadow>
          <tubeGeometry args={[stemCurve, 20, 0.042, 10, false]} />
          <meshStandardMaterial color="#2f5a3d" roughness={0.62} />
        </mesh>

        {/* Leaves */}
        <mesh position={[-0.22, 0.56, 0.05]} rotation={[0.3, 0.2, 0.65]} scale={[0.18, 0.45, 0.05]}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshStandardMaterial color="#386b49" roughness={0.55} />
        </mesh>
        <mesh position={[0.21, 0.82, -0.04]} rotation={[-0.25, -0.3, -0.62]} scale={[0.16, 0.4, 0.05]}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshStandardMaterial color="#3f7350" roughness={0.55} />
        </mesh>

        {/* Blossom Head */}
        <group position={[0, 1.34, 0]} rotation={[0.38, 0, 0]}>
          {/* Calyx / receptacle */}
          <mesh position={[0, -0.08, 0]}>
            <coneGeometry args={[0.2, 0.18, 12]} />
            <meshStandardMaterial color="#355e42" roughness={0.7} />
          </mesh>

          {/* Golden Center */}
          <mesh scale={[1, 0.68, 1]}>
            <sphereGeometry args={[0.24, 24, 18]} />
            <meshStandardMaterial
              color="#f2c45e"
              emissive={isFinished ? '#ffcf6e' : '#c98e27'}
              emissiveIntensity={isFinished ? 1.25 : 0.35}
              roughness={0.42}
            />
          </mesh>

          {/* Individual Clickable Petals */}
          {Array.from({ length: totalPetals }, (_, idx) => {
            if (!attached[idx]) return null;
            const angle = (idx / totalPetals) * Math.PI * 2;
            const isHovered = hoveredIdx === idx;
            return (
              <group key={`petal-${idx}`} rotation={[0, angle, 0]}>
                <mesh
                  geometry={petalGeo}
                  position={[0, isHovered ? 0.04 : 0, 0.21]}
                  rotation={[isHovered ? -0.18 : 0.05, 0, 0]}
                  scale={isHovered ? 1.07 : 1}
                  castShadow
                  onClick={(e: ThreeEvent<MouseEvent>) => {
                    e.stopPropagation();
                    pluckPetal(idx);
                  }}
                  onPointerOver={(e) => {
                    e.stopPropagation();
                    setHoveredIdx(idx);
                  }}
                  onPointerOut={() => setHoveredIdx(null)}
                >
                  <meshStandardMaterial
                    color={isHovered ? '#fff2f4' : '#f7ebe2'}
                    emissive={isHovered ? theme.rose : '#542434'}
                    emissiveIntensity={isHovered ? 0.55 : 0.12}
                    roughness={0.36}
                    side={THREE.DoubleSide}
                  />
                </mesh>
              </group>
            );
          })}
        </group>
      </group>

      {/* Detached Falling & Resting Petals */}
      {fallenPetals.map((fp, i) => (
        <mesh
          key={fp.id}
          ref={(el) => {
            fallenMeshRefs.current[i] = el;
          }}
          geometry={petalGeo}
          position={fp.pos}
          rotation={fp.rot}
          scale={0.88}
        >
          <meshStandardMaterial
            color="#f6e9e4"
            emissive={theme.rose}
            emissiveIntensity={0.14}
            roughness={0.4}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}
