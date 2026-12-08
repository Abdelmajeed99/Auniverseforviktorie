import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { getTerrainHeight, LANDMARKS } from '../../config/gardenWorld';
import { useGameStore } from '../../state/useGameStore';
import { audioManager } from '../../audio/AudioManager';
import { getProceduralTextures } from '../textures/proceduralTextures';

export type DaisyPhase =
  | 'idle'
  | 'plucking'
  | 'last-pause'
  | 'reblooming'
  | 'revealed';

export interface DaisyUiBridge {
  daisyPhase: DaisyPhase;
  remainingCount: number;
  totalCount: number;
  lastLine: string | null;
  revealStep: number; // 0..4
  pluckNextAction: (() => void) | null;
  restartAction: (() => void) | null;
}

export const daisyBridge: DaisyUiBridge = {
  daisyPhase: 'idle',
  remainingCount: 12,
  totalCount: 12,
  lastLine: null,
  revealStep: 0,
  pluckNextAction: null,
  restartAction: null,
};

const daisyListeners = new Set<() => void>();
export function subscribeDaisyBridge(fn: () => void): () => void {
  daisyListeners.add(fn);
  return () => daisyListeners.delete(fn);
}
function notifyDaisyBridge() {
  for (const fn of daisyListeners) fn();
}

const TOTAL_PETALS = 12;

interface FallingPetal {
  id: number;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  rot: THREE.Euler;
  rotSpeed: THREE.Vector3;
  landed: boolean;
  landY: number;
  windPhase: number;
}

interface CelebrationButterfly {
  pos: THREE.Vector3;
  angle: number;
  radius: number;
  speed: number;
  heightVel: number;
  color: string;
}

interface CelebrationPetal {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  rot: THREE.Euler;
}

function createCurvedPetalGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(-0.075, 0.18, -0.095, 0.45, 0, 0.56);
  shape.bezierCurveTo(0.095, 0.45, 0.075, 0.18, 0, 0);

  const geo = new THREE.ShapeGeometry(shape, 10);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const t = y / 0.56;
    // Gentle outward petal cup + arched droop near tip
    const zCurve = Math.sin(t * Math.PI) * 0.055 - Math.abs(x) * 0.25;
    pos.setZ(i, zCurve);
  }
  geo.rotateX(-Math.PI / 2 + 0.14);
  geo.computeVertexNormals();
  return geo;
}

export function SpecialDaisy3D() {
  const gamePhase = useGameStore((s) => s.phase);
  const incrementDaisyCompleted = useGameStore((s) => s.incrementDaisyCompleted);
  const textures = useMemo(() => getProceduralTextures(), []);

  const [dx, dz] = LANDMARKS.specialDaisyPos;
  const dy = getTerrainHeight(dx, dz);

  const petalGeo = useMemo(() => createCurvedPetalGeometry(), []);
  const stemCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0.03, 0.35, 0.02),
        new THREE.Vector3(-0.02, 0.72, -0.01),
        new THREE.Vector3(0, 1.02, 0),
      ]),
    [],
  );

  const [attachedPetals, setAttachedPetals] = useState<boolean[]>(() =>
    Array(TOTAL_PETALS).fill(true),
  );
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [daisyPhase, setDaisyPhase] = useState<DaisyPhase>('idle');
  const [rebloomPetals, setRebloomPetals] = useState<number[]>(() => Array(TOTAL_PETALS).fill(0));
  const [fallingPetalsState, setFallingPetalsState] = useState<FallingPetal[]>([]);
  const [butterfliesState, setButterfliesState] = useState<CelebrationButterfly[]>([]);
  const [floatingPetalsState, setFloatingPetalsState] = useState<CelebrationPetal[]>([]);

  const phaseTimerRef = useRef(0);
  const pluckedCountRef = useRef(0);
  const headGroupRef = useRef<THREE.Group>(null);
  const glowMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const fallingRefs = useRef<Array<THREE.Mesh | null>>([]);
  const butterflyRefs = useRef<Array<THREE.Group | null>>([]);
  const floatRefs = useRef<Array<THREE.Mesh | null>>([]);

  const resetDaisy = () => {
    setAttachedPetals(Array(TOTAL_PETALS).fill(true));
    setRebloomPetals(Array(TOTAL_PETALS).fill(0));
    setFallingPetalsState([]);
    setButterfliesState([]);
    setFloatingPetalsState([]);
    pluckedCountRef.current = 0;
    phaseTimerRef.current = 0;
    setDaisyPhase('plucking');
    audioManager.setQuietMoment(false);
    daisyBridge.daisyPhase = 'plucking';
    daisyBridge.remainingCount = TOTAL_PETALS;
    daisyBridge.lastLine = null;
    daisyBridge.revealStep = 0;
    notifyDaisyBridge();
  };

  const pluckPetal = (index: number) => {
    if (gamePhase !== 'daisy') return;
    if (daisyPhase !== 'plucking' && daisyPhase !== 'idle') return;
    if (!attachedPetals[index]) return;

    const nextAttached = [...attachedPetals];
    nextAttached[index] = false;
    setAttachedPetals(nextAttached);
    setHoveredIdx(null);

    pluckedCountRef.current += 1;
    const isLovesMe = pluckedCountRef.current % 2 === 1;
    audioManager.playPetalPluck(isLovesMe);

    const angle = (index / TOTAL_PETALS) * Math.PI * 2;
    const startWorld = new THREE.Vector3(
      dx + Math.cos(angle) * 0.25,
      dy + 1.04,
      dz + Math.sin(angle) * 0.25,
    );
    const groundY = getTerrainHeight(startWorld.x, startWorld.z) + 0.035;

    const fallen: FallingPetal = {
      id: Date.now() + index,
      pos: startWorld,
      vel: new THREE.Vector3(
        Math.cos(angle) * 0.75 + 0.38,
        0.35,
        Math.sin(angle) * 0.75 + 0.18,
      ),
      rot: new THREE.Euler(0.2, -angle, 0),
      rotSpeed: new THREE.Vector3(2.4, 1.8, 2.9),
      landed: false,
      landY: groundY,
      windPhase: Math.random() * Math.PI * 2,
    };

    setFallingPetalsState((prev) => [...prev, fallen]);

    const remaining = nextAttached.filter(Boolean).length;
    daisyBridge.remainingCount = remaining;
    daisyBridge.lastLine = isLovesMe ? 'He loves me...' : 'He loves me not...';

    if (remaining === 0) {
      // Trigger the 8-step special rule!
      setDaisyPhase('last-pause');
      daisyBridge.daisyPhase = 'last-pause';
      phaseTimerRef.current = 0;
      audioManager.setQuietMoment(true);
    } else {
      setDaisyPhase('plucking');
      daisyBridge.daisyPhase = 'plucking';
    }
    notifyDaisyBridge();
  };

  // Expose interactive helpers to DaisyGameOverlay
  useEffect(() => {
    daisyBridge.pluckNextAction = () => {
      const idx = attachedPetals.findIndex(Boolean);
      if (idx >= 0) pluckPetal(idx);
    };
    daisyBridge.restartAction = resetDaisy;
    daisyBridge.totalCount = TOTAL_PETALS;
    notifyDaisyBridge();
  });

  useEffect(() => {
    if (gamePhase === 'daisy') {
      if (daisyPhase === 'idle') {
        setDaisyPhase('plucking');
        daisyBridge.daisyPhase = 'plucking';
        daisyBridge.remainingCount = attachedPetals.filter(Boolean).length;
        notifyDaisyBridge();
      }
    } else {
      audioManager.setQuietMoment(false);
    }
  }, [gamePhase]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();

    // Gentle breeze sway on daisy head (quieter during last-pause!)
    if (headGroupRef.current) {
      const swayAmp = daisyPhase === 'last-pause' ? 0.01 : 0.045;
      headGroupRef.current.rotation.z = Math.sin(t * 1.65) * swayAmp;
      headGroupRef.current.rotation.x = 0.24 + Math.cos(t * 1.2) * swayAmp * 0.6;
    }

    // Animate falling petals + keep them visible on the grass
    fallingPetalsState.forEach((fp, i) => {
      const mesh = fallingRefs.current[i];
      if (!mesh) return;
      if (!fp.landed) {
        fp.vel.y -= delta * 1.45;
        fp.vel.x += Math.sin(t * 2.8 + fp.windPhase) * delta * 0.55;
        fp.vel.z += Math.cos(t * 2.2 + fp.windPhase) * delta * 0.45;
        fp.pos.addScaledVector(fp.vel, delta);
        fp.rot.x += fp.rotSpeed.x * delta;
        fp.rot.y += fp.rotSpeed.y * delta;
        fp.rot.z += fp.rotSpeed.z * delta;

        const floorY = getTerrainHeight(fp.pos.x, fp.pos.z) + 0.035;
        if (fp.pos.y <= floorY) {
          fp.pos.y = floorY;
          fp.landed = true;
          fp.rot.x = -Math.PI / 2 + 0.08;
        }
      }
      mesh.position.copy(fp.pos);
      mesh.rotation.copy(fp.rot);
    });

    // Special re-bloom choreography
    if (daisyPhase === 'last-pause') {
      phaseTimerRef.current += delta;
      if (phaseTimerRef.current >= 1.55) {
        setDaisyPhase('reblooming');
        daisyBridge.daisyPhase = 'reblooming';
        phaseTimerRef.current = 0;
        audioManager.setQuietMoment(false);
        audioManager.playMagicBloom();

        // Release butterflies & floating petals!
        const palette = ['#f5e0c2', '#eab3bf', '#c9b3df', '#ffe699', '#ffffff'];
        setButterfliesState(
          Array.from({ length: 16 }, (_, idx) => ({
            pos: new THREE.Vector3(dx, dy + 0.95, dz),
            angle: (idx / 16) * Math.PI * 2,
            radius: 0.35 + (idx % 4) * 0.25,
            speed: 1.6 + (idx % 3) * 0.45,
            heightVel: 0.45 + (idx % 4) * 0.18,
            color: palette[idx % palette.length],
          })),
        );
        setFloatingPetalsState(
          Array.from({ length: 42 }, (_, idx) => ({
            pos: new THREE.Vector3(
              dx + Math.sin(idx * 3.7) * 1.4,
              dy + 0.7 + (idx % 5) * 0.35,
              dz + Math.cos(idx * 2.9) * 1.4,
            ),
            vel: new THREE.Vector3(
              Math.sin(idx) * 0.28,
              0.38 + (idx % 4) * 0.14,
              Math.cos(idx) * 0.28,
            ),
            rot: new THREE.Euler(idx, idx * 0.7, 0),
          })),
        );
        notifyDaisyBridge();
      }
    } else if (daisyPhase === 'reblooming') {
      phaseTimerRef.current += delta;
      const p = phaseTimerRef.current;

      setRebloomPetals((prev) =>
        prev.map((_, idx) => THREE.MathUtils.clamp((p - idx * 0.11) / 0.75, 0, 1)),
      );

      if (glowMatRef.current) {
        glowMatRef.current.opacity = Math.min(0.45, p * 0.2);
      }

      if (p > 2.2 && daisyBridge.revealStep < 1) {
        daisyBridge.revealStep = 1;
        notifyDaisyBridge();
      }
      if (p > 3.5 && daisyBridge.revealStep < 2) {
        daisyBridge.revealStep = 2;
        notifyDaisyBridge();
      }
      if (p > 4.6) {
        setDaisyPhase('revealed');
        daisyBridge.daisyPhase = 'revealed';
        daisyBridge.revealStep = 3;
        incrementDaisyCompleted();
        notifyDaisyBridge();
      }
    }

    // Animate celebration butterflies & floating petals
    butterfliesState.forEach((b, i) => {
      const grp = butterflyRefs.current[i];
      if (!grp) return;
      b.angle += b.speed * delta;
      b.radius = Math.min(4.2, b.radius + delta * 0.55);
      b.pos.x = dx + Math.cos(b.angle) * b.radius;
      b.pos.z = dz + Math.sin(b.angle) * b.radius;
      b.pos.y = Math.min(dy + 4.5, b.pos.y + b.heightVel * delta * 0.6);
      grp.position.copy(b.pos);
      grp.rotation.y = -b.angle;
      const flap = Math.sin(t * 17 + i) * 0.95;
      if (grp.children[0]) grp.children[0].rotation.z = flap;
      if (grp.children[1]) grp.children[1].rotation.z = -flap;
    });

    floatRefs.current.forEach((mesh, i) => {
      const fp = floatingPetalsState[i];
      if (!mesh || !fp) return;
      fp.pos.x += (fp.vel.x + Math.sin(t * 1.4 + i) * 0.25) * delta;
      fp.pos.y += fp.vel.y * delta;
      fp.pos.z += (fp.vel.z + Math.cos(t * 1.1 + i) * 0.25) * delta;
      if (fp.pos.y > dy + 4.8) fp.pos.y = dy + 0.5;
      fp.rot.x += delta * 1.6;
      fp.rot.y += delta * 1.2;
      mesh.position.copy(fp.pos);
      mesh.rotation.copy(fp.rot);
    });
  });

  const handlePetalClick = (idx: number, e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    pluckPetal(idx);
  };

  return (
    <group>
      {/* Hero Daisy Anchor in Flower Meadow */}
      <group position={[dx, dy, dz]}>
        {/* Soft sunlit stone ring highlighting the special daisy */}
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <ringGeometry args={[0.42, 0.72, 24]} />
          <meshStandardMaterial color="#e8dcc1" roughness={0.9} transparent opacity={0.65} />
        </mesh>

        {/* Subtle warm spotlight halo */}
        <mesh position={[0, 1.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.9, 24]} />
          <meshBasicMaterial
            ref={glowMatRef}
            color="#ffe5a3"
            transparent
            opacity={0.14}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Graceful curved green stem */}
        <mesh castShadow>
          <tubeGeometry args={[stemCurve, 12, 0.032, 8, false]} />
          <meshStandardMaterial color="#4a773a" roughness={0.78} />
        </mesh>

        {/* Basal leaves */}
        {[0.5, 2.5, 4.4].map((a, i) => (
          <mesh
            key={i}
            position={[Math.cos(a) * 0.16, 0.24 + i * 0.06, Math.sin(a) * 0.16]}
            rotation={[0.55, -a, 0]}
            scale={[0.85, 0.25, 1.8]}
          >
            <sphereGeometry args={[0.14, 8, 6]} />
            <meshStandardMaterial color="#4e7d3c" roughness={0.8} />
          </mesh>
        ))}

        {/* Daisy Blossom Head */}
        <group ref={headGroupRef} position={[0, 1.03, 0]} rotation={[0.24, 0, 0]}>
          {/* Textured golden-yellow stamen center */}
          <mesh position={[0, 0.03, 0]} scale={[1, 0.58, 1]} castShadow>
            <sphereGeometry args={[0.18, 18, 12]} />
            <meshStandardMaterial
              color="#f2c44d"
              emissive="#f5b335"
              emissiveIntensity={daisyPhase === 'reblooming' || daisyPhase === 'revealed' ? 0.55 : 0.16}
              roughness={0.55}
            />
          </mesh>

          {/* Individual Interactive 3D White Petals */}
          {attachedPetals.map((isAttached, idx) => {
            if (!isAttached) return null;
            const angle = (idx / TOTAL_PETALS) * Math.PI * 2;
            const isHovered = hoveredIdx === idx && gamePhase === 'daisy';
            return (
              <mesh
                key={idx}
                geometry={petalGeo}
                position={[Math.cos(angle) * 0.12, 0.02, Math.sin(angle) * 0.12]}
                rotation={[0, -angle + Math.PI / 2, 0]}
                scale={isHovered ? 1.12 : 1.0}
                onClick={(e) => handlePetalClick(idx, e)}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  setHoveredIdx(idx);
                  document.body.style.cursor = gamePhase === 'daisy' ? 'pointer' : 'default';
                }}
                onPointerOut={() => {
                  setHoveredIdx((prev) => (prev === idx ? null : prev));
                  document.body.style.cursor = 'default';
                }}
                castShadow
              >
                <meshStandardMaterial
                  map={textures.daisyPetal}
                  color={isHovered ? '#fff0d6' : '#ffffff'}
                  emissive={isHovered ? '#ffd79b' : '#fff8e8'}
                  emissiveIntensity={isHovered ? 0.35 : 0.08}
                  roughness={0.42}
                  side={THREE.DoubleSide}
                />
              </mesh>
            );
          })}

          {/* Re-bloomed Radiant New Petals */}
          {(daisyPhase === 'reblooming' || daisyPhase === 'revealed') &&
            rebloomPetals.map((scaleVal, idx) => {
              if (scaleVal <= 0.01) return null;
              const angle = (idx / TOTAL_PETALS) * Math.PI * 2 + 0.13;
              return (
                <mesh
                  key={`rebloom-${idx}`}
                  geometry={petalGeo}
                  position={[Math.cos(angle) * 0.12, 0.025, Math.sin(angle) * 0.12]}
                  rotation={[0, -angle + Math.PI / 2, 0]}
                  scale={scaleVal * 1.06}
                  castShadow
                >
                  <meshStandardMaterial
                    map={textures.daisyPetal}
                    color="#fffdf9"
                    emissive="#ffe7b5"
                    emissiveIntensity={0.42}
                    roughness={0.32}
                    side={THREE.DoubleSide}
                  />
                </mesh>
              );
            })}
        </group>

        <pointLight
          position={[0, 1.4, 0.4]}
          color="#ffe6a8"
          intensity={daisyPhase === 'reblooming' || daisyPhase === 'revealed' ? 3.5 : 1.5}
          distance={6}
        />
      </group>

      {/* Plucked Falling & Grass-Resting Petals */}
      {fallingPetalsState.map((fp, idx) => (
        <mesh
          key={fp.id}
          ref={(el) => {
            fallingRefs.current[idx] = el;
          }}
          geometry={petalGeo}
          position={fp.pos}
          scale={0.95}
          castShadow
        >
          <meshStandardMaterial
            map={textures.daisyPetal}
            color="#fffcf5"
            roughness={0.45}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}

      {/* Celebration Butterflies on Re-bloom */}
      {butterfliesState.map((b, idx) => (
        <group
          key={idx}
          ref={(el) => {
            butterflyRefs.current[idx] = el;
          }}
        >
          <mesh position={[-0.08, 0, 0]} rotation={[0, 0, 0.3]}>
            <planeGeometry args={[0.16, 0.18]} />
            <meshStandardMaterial color={b.color} emissive={b.color} emissiveIntensity={0.4} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0.08, 0, 0]} rotation={[0, 0, -0.3]}>
            <planeGeometry args={[0.16, 0.18]} />
            <meshStandardMaterial color={b.color} emissive={b.color} emissiveIntensity={0.4} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}

      {/* Celebration Floating Petals */}
      {floatingPetalsState.map((fp, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            floatRefs.current[idx] = el;
          }}
          position={fp.pos}
        >
          <planeGeometry args={[0.14, 0.09]} />
          <meshStandardMaterial color="#fff6f2" emissive="#ffdcb8" emissiveIntensity={0.28} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}
