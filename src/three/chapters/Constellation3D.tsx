import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import gsap from 'gsap';
import { useUniverseStore } from '../../state/useUniverseStore';
import { universeAudio } from '../../audio/UniverseAudio';

function createCelestialPetalGeo(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(-0.22, 0.45, -0.26, 0.95, 0, 1.35);
  shape.bezierCurveTo(0.26, 0.95, 0.22, 0.45, 0, 0);
  const geo = new THREE.ShapeGeometry(shape, 12);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = y / 1.35;
    pos.setZ(i, Math.sin(t * Math.PI) * 0.14);
  }
  geo.rotateX(-Math.PI / 2 + 0.28);
  geo.computeVertexNormals();
  return geo;
}

export function Constellation3D() {
  const stars = useUniverseStore((s) => s.config.constellation.stars);
  const theme = useUniverseStore((s) => s.config.theme);
  const litIds = useUniverseStore((s) => s.progress.litStarIds);
  const completed = useUniverseStore((s) => s.progress.constellationCompleted);
  const activeStarId = useUniverseStore((s) => s.activeStarId);
  const lightStar = useUniverseStore((s) => s.lightStar);

  const [hoveredStarId, setHoveredStarId] = useState<string | null>(null);
  const rootRef = useRef<THREE.Group>(null);
  const flowerRevealRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const petalGeo = useMemo(() => createCelestialPetalGeo(), []);

  useEffect(() => {
    if (!hoveredStarId) return;
    document.body.style.cursor = 'pointer';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hoveredStarId]);

  useEffect(() => {
    if (!flowerRevealRef.current) return;
    if (completed) {
      gsap.fromTo(
        flowerRevealRef.current.scale,
        { x: 0.01, y: 0.01, z: 0.01 },
        { x: 1, y: 1, z: 1, duration: 1.8, ease: 'elastic.out(1, 0.65)' },
      );
    } else {
      flowerRevealRef.current.scale.set(0.001, 0.001, 0.001);
    }
  }, [completed]);

  const starPositions = useMemo(() => {
    return stars.map((s) => ({
      ...s,
      pos: [s.x * 2.65, s.y * 1.4 - 0.35, s.z * 1.2] as [number, number, number],
    }));
  }, [stars]);

  // Build glowing line segments between consecutive lit stars + perimeter closure on completion
  const lineSegments = useMemo(() => {
    const segments: Array<[[number, number, number], [number, number, number]]> = [];
    const litList = starPositions.filter((s) => litIds.includes(s.id));
    for (let i = 0; i < litList.length - 1; i++) {
      segments.push([litList[i].pos, litList[i + 1].pos]);
    }
    if (completed && starPositions.length >= 3) {
      // Connect outer ring & radial spokes into a star-blossom web
      for (let i = 0; i < starPositions.length; i++) {
        const next = starPositions[(i + 1) % starPositions.length];
        segments.push([starPositions[i].pos, next.pos]);
        segments.push([starPositions[i].pos, [0, -0.35, 0.08]]);
      }
    }
    return segments;
  }, [starPositions, litIds, completed]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (rootRef.current) {
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        state.pointer.x * 0.16,
        0.05,
      );
      rootRef.current.rotation.x = THREE.MathUtils.lerp(
        rootRef.current.rotation.x,
        -state.pointer.y * 0.1,
        0.05,
      );
    }
    if (flowerRevealRef.current && completed) {
      flowerRevealRef.current.rotation.y = t * 0.14;
      flowerRevealRef.current.position.y = -0.35 + Math.sin(t * 1.2) * 0.05;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = -t * 0.18;
    }
  });

  const handleStarClick = (e: ThreeEvent<MouseEvent>, id: string) => {
    e.stopPropagation();
    const alreadyLit = litIds.includes(id);
    const willComplete = !alreadyLit && litIds.length + 1 >= stars.length;
    universeAudio.playStarChime(litIds.length, willComplete);
    lightStar(id);
  };

  return (
    <group ref={rootRef}>
      {/* Subtle celestial astrolabe ring */}
      <mesh ref={ringRef} position={[0, -0.35, -0.3]}>
        <ringGeometry args={[2.15, 2.2, 72]} />
        <meshBasicMaterial
          color={completed ? theme.gold : theme.lavender}
          transparent
          opacity={completed ? 0.55 : 0.2}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Constellation connection threads */}
      {lineSegments.map((pts, idx) => (
        <Line
          key={`line-${idx}`}
          points={pts}
          color={completed ? theme.gold : '#dfd0f5'}
          lineWidth={completed ? 2.1 : 1.5}
          transparent
          opacity={completed ? 0.85 : 0.65}
        />
      ))}

      {/* Interactive Stars */}
      {starPositions.map((star, idx) => {
        const isLit = litIds.includes(star.id);
        const isHovered = hoveredStarId === star.id;
        const isActive = activeStarId === star.id;

        return (
          <group
            key={star.id}
            position={star.pos}
            onClick={(e) => handleStarClick(e, star.id)}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredStarId(star.id);
            }}
            onPointerOut={() => setHoveredStarId(null)}
          >
            {/* Large invisible hit-sphere for easy clicking on desktop & mobile */}
            <mesh>
              <sphereGeometry args={[0.42, 10, 10]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>

            {/* Core star jewel */}
            <mesh scale={(isLit ? 1.35 : 0.9) * (isHovered || isActive ? 1.28 : 1) * star.size}>
              <octahedronGeometry args={[0.14, 0]} />
              <meshBasicMaterial
                color={isLit ? '#ffe6a8' : '#c8b8eb'}
                toneMapped={false}
              />
            </mesh>

            {/* Outer radiant halo */}
            <mesh scale={isHovered || isActive ? 1.6 : isLit ? 1.25 : 0.95}>
              <ringGeometry args={[0.2, 0.24, 28]} />
              <meshBasicMaterial
                color={isLit ? theme.gold : theme.lavender}
                transparent
                opacity={isHovered || isActive ? 0.9 : isLit ? 0.68 : 0.28}
                side={THREE.DoubleSide}
                toneMapped={false}
              />
            </mesh>

            {/* Local starlight */}
            <pointLight
              color={isLit ? '#ffd884' : '#b7a3d8'}
              intensity={isLit ? 1.8 : isHovered ? 1.2 : 0.35 + (idx % 2) * 0.1}
              distance={3.6}
            />
          </group>
        );
      })}

      {/* Glowing Celestial Flower Revealed When All Stars Connect */}
      <group
        ref={flowerRevealRef}
        position={[0, -0.35, 0.08]}
        rotation={[Math.PI * 0.5, 0, 0]}
        scale={completed ? 1 : 0.001}
      >
        <mesh>
          <sphereGeometry args={[0.24, 18, 16]} />
          <meshBasicMaterial color="#fff0be" toneMapped={false} />
        </mesh>
        <pointLight color={theme.gold} intensity={completed ? 3.2 : 0} distance={9} />

        {Array.from({ length: 8 }, (_, idx) => (
          <group key={`cpetal-outer-${idx}`} rotation={[0, (idx / 8) * Math.PI * 2, 0]}>
            <mesh geometry={petalGeo} position={[0, 0, 0.18]}>
              <meshStandardMaterial
                color={theme.rose}
                emissive={theme.gold}
                emissiveIntensity={0.65}
                transparent
                opacity={0.78}
                roughness={0.25}
                side={THREE.DoubleSide}
                toneMapped={false}
              />
            </mesh>
          </group>
        ))}

        {Array.from({ length: 8 }, (_, idx) => (
          <group key={`cpetal-inner-${idx}`} rotation={[0, ((idx + 0.5) / 8) * Math.PI * 2, 0]}>
            <mesh geometry={petalGeo} position={[0, 0.06, 0.14]} scale={0.72}>
              <meshStandardMaterial
                color={theme.lavender}
                emissive="#ffe3a2"
                emissiveIntensity={0.75}
                transparent
                opacity={0.85}
                roughness={0.2}
                side={THREE.DoubleSide}
                toneMapped={false}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
