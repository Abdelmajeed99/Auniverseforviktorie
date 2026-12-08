import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import gsap from 'gsap';
import type { GardenFlowerItem } from '../../config/universeConfig';

function createPetalShapeGeometry(width = 0.22, length = 0.56, cup = 0.08): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(-width, length * 0.35, -width * 1.1, length * 0.78, 0, length);
  shape.bezierCurveTo(width * 1.1, length * 0.78, width, length * 0.35, 0, 0);

  const geo = new THREE.ShapeGeometry(shape, 10);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const t = y / length;
    const zCurve = Math.sin(t * Math.PI) * cup - Math.abs(x) * 0.24;
    pos.setZ(i, zCurve);
  }
  geo.rotateX(-Math.PI / 2 + 0.16);
  geo.computeVertexNormals();
  return geo;
}

interface BotanicalFlower3DProps {
  flower: GardenFlowerItem;
  isBloomed: boolean;
  isSelected: boolean;
  onSelect: (flower: GardenFlowerItem) => void;
}

export function BotanicalFlower3D({
  flower,
  isBloomed,
  isSelected,
  onSelect,
}: BotanicalFlower3DProps) {
  const [hovered, setHovered] = useState(false);
  const groupRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const compassRingARef = useRef<THREE.Mesh>(null);
  const compassRingBRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.InstancedMesh>(null);
  const bloomRef = useRef({ value: isBloomed ? 1 : 0.12 });

  const outerGeo = useMemo(() => createPetalShapeGeometry(0.24, 0.62, 0.09), []);
  const innerGeo = useMemo(() => createPetalShapeGeometry(0.18, 0.44, 0.07), []);

  const stemCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0.05, 0.48, 0.03),
        new THREE.Vector3(-0.04, 0.96, -0.02),
        new THREE.Vector3(0, 1.42, 0),
      ]),
    [],
  );

  // Animate bloom progress with GSAP whenever isBloomed flips
  useEffect(() => {
    const tween = gsap.to(bloomRef.current, {
      value: isBloomed ? 1 : 0.16,
      duration: isBloomed ? 1.5 : 0.8,
      ease: isBloomed ? 'elastic.out(1, 0.65)' : 'power2.out',
    });
    return () => {
      tween.kill();
    };
  }, [isBloomed]);

  // Cursor state
  useEffect(() => {
    if (!hovered) return;
    document.body.style.cursor = 'pointer';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered]);

  const outerCount = flower.bloomStyle === 'sunrise-peony' ? 12 : flower.bloomStyle === 'whimsical-iris' ? 6 : 9;
  const innerCount = flower.bloomStyle === 'sunrise-peony' ? 9 : flower.bloomStyle === 'spiral-rose' ? 7 : 6;
  const particleDummy = useMemo(() => new THREE.Object3D(), []);
  const particleSeeds = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        angle: (i / 16) * Math.PI * 2,
        speed: 0.45 + (i % 4) * 0.2,
        offset: i * 0.5,
      })),
    [],
  );

  const outerRefs = useRef<Array<THREE.Mesh | null>>([]);
  const innerRefs = useRef<Array<THREE.Mesh | null>>([]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const bloom = bloomRef.current.value;

    if (groupRef.current) {
      groupRef.current.rotation.z = Math.sin(t * 0.9 + flower.position[0]) * 0.035;
      groupRef.current.rotation.x = Math.cos(t * 0.7 + flower.position[1]) * 0.025;
    }

    if (headRef.current) {
      const hoverBoost = hovered || isSelected ? 1.12 : 1.0;
      const targetScale = (0.78 + bloom * 0.34) * hoverBoost;
      headRef.current.scale.setScalar(THREE.MathUtils.lerp(headRef.current.scale.x, targetScale, 0.12));

      if (flower.bloomStyle === 'spiral-rose') {
        headRef.current.rotation.y = bloom * Math.PI * 0.4 + Math.sin(t * 0.6) * 0.08;
      } else if (flower.bloomStyle === 'whimsical-iris') {
        headRef.current.rotation.y = Math.sin(t * 1.1) * 0.16;
      }
    }

    // Open individual petals based on bloom value
    for (let i = 0; i < outerCount; i++) {
      const mesh = outerRefs.current[i];
      if (!mesh) continue;
      const closedTilt = -1.05;
      const openTilt =
        flower.bloomStyle === 'whimsical-iris'
          ? 0.32 + (i % 2) * 0.35
          : flower.bloomStyle === 'moonlight-lily'
            ? 0.42
            : 0.24;
      mesh.rotation.x = THREE.MathUtils.lerp(closedTilt, openTilt, bloom);
    }

    for (let i = 0; i < innerCount; i++) {
      const mesh = innerRefs.current[i];
      if (!mesh) continue;
      const closedTilt = -1.28;
      const openTilt = flower.bloomStyle === 'spiral-rose' ? -0.35 : -0.12;
      mesh.rotation.x = THREE.MathUtils.lerp(closedTilt, openTilt, bloom);
    }

    // Flower 4 Distance compass rings
    if (compassRingARef.current && compassRingBRef.current) {
      compassRingARef.current.rotation.z = t * 0.35;
      compassRingARef.current.rotation.x = Math.PI / 2 + Math.sin(t * 0.5) * 0.22;
      compassRingBRef.current.rotation.z = -t * 0.45;
      compassRingBRef.current.rotation.y = t * 0.3;
    }

    // Unique ambient shimmer particles per flower
    if (particlesRef.current) {
      for (let i = 0; i < particleSeeds.length; i++) {
        const s = particleSeeds[i];
        const rise = ((t * s.speed + s.offset) % 1.8) * (0.4 + bloom * 0.8);
        const rad =
          flower.bloomStyle === 'celestial-lotus'
            ? 0.55 + Math.sin(t + s.offset) * 0.18
            : 0.32 + rise * 0.28;
        const px = Math.cos(s.angle + t * 0.45) * rad;
        const pz = Math.sin(s.angle + t * 0.45) * rad;
        const py = 1.38 + rise;
        const sc = (isBloomed || hovered ? 0.036 : 0.018) * (1 - rise / 2.2);

        particleDummy.position.set(px, py, pz);
        particleDummy.scale.setScalar(Math.max(0.004, sc));
        particleDummy.updateMatrix();
        particlesRef.current.setMatrixAt(i, particleDummy.matrix);
      }
      particlesRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(flower);
  };

  return (
    <group
      ref={groupRef}
      position={[flower.position[0], 0, flower.position[1]]}
      onClick={handleClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Glowing ground halo around flower base */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
        <ringGeometry args={[0.38, 0.54, 32]} />
        <meshBasicMaterial
          color={isBloomed || hovered || isSelected ? flower.accentColor : flower.glowColor}
          transparent
          opacity={hovered || isSelected ? 0.72 : isBloomed ? 0.45 : 0.24}
          side={THREE.DoubleSide}
          toneMapped={false}
        />
      </mesh>

      {/* Sculpted curved botanical stem */}
      <mesh castShadow>
        <tubeGeometry args={[stemCurve, 16, 0.036, 8, false]} />
        <meshStandardMaterial color="#2e543a" roughness={0.65} />
      </mesh>

      {/* Two leaves */}
      <mesh position={[-0.14, 0.52, 0.06]} rotation={[0.45, 0.3, 0.6]} scale={[0.16, 0.42, 0.05]}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshStandardMaterial color="#346144" roughness={0.55} />
      </mesh>
      <mesh position={[0.16, 0.82, -0.05]} rotation={[-0.35, -0.4, -0.58]} scale={[0.14, 0.38, 0.05]}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshStandardMaterial color="#3b6b4b" roughness={0.55} />
      </mesh>

      {/* Flower Blossom Head */}
      <group ref={headRef} position={[0, 1.44, 0]}>
        {/* Luminous center core */}
        <mesh>
          <sphereGeometry args={[0.15, 16, 12]} />
          <meshStandardMaterial
            color={flower.accentColor}
            emissive={flower.accentColor}
            emissiveIntensity={hovered || isSelected ? 1.4 : isBloomed ? 0.95 : 0.45}
            roughness={0.3}
          />
        </mesh>

        {/* Outer ring of petals */}
        {Array.from({ length: outerCount }, (_, idx) => {
          const rotY = (idx / outerCount) * Math.PI * 2;
          return (
            <group key={`outer-${idx}`} rotation={[0, rotY, 0]}>
              <mesh
                ref={(el) => {
                  outerRefs.current[idx] = el;
                }}
                geometry={outerGeo}
                position={[0, 0, 0.1]}
                castShadow
              >
                <meshStandardMaterial
                  color={flower.petalColor}
                  emissive={flower.glowColor}
                  emissiveIntensity={hovered ? 0.52 : isBloomed ? 0.3 : 0.14}
                  roughness={0.38}
                  metalness={0.08}
                  side={THREE.DoubleSide}
                />
              </mesh>
            </group>
          );
        })}

        {/* Inner ring of petals */}
        {Array.from({ length: innerCount }, (_, idx) => {
          const rotY = ((idx + 0.5) / innerCount) * Math.PI * 2;
          return (
            <group key={`inner-${idx}`} rotation={[0, rotY, 0]}>
              <mesh
                ref={(el) => {
                  innerRefs.current[idx] = el;
                }}
                geometry={innerGeo}
                position={[0, 0.04, 0.07]}
              >
                <meshStandardMaterial
                  color={flower.petalColor}
                  emissive={flower.accentColor}
                  emissiveIntensity={hovered ? 0.45 : 0.22}
                  roughness={0.35}
                  side={THREE.DoubleSide}
                />
              </mesh>
            </group>
          );
        })}

        {/* Flower 4 Distance celestial brass compass rings */}
        {flower.hasDistanceMap && (
          <group>
            <mesh ref={compassRingARef}>
              <torusGeometry args={[0.68, 0.012, 8, 48]} />
              <meshBasicMaterial color="#e8c47a" transparent opacity={0.75} toneMapped={false} />
            </mesh>
            <mesh ref={compassRingBRef}>
              <torusGeometry args={[0.52, 0.008, 8, 40]} />
              <meshBasicMaterial color="#9ab9f5" transparent opacity={0.62} toneMapped={false} />
            </mesh>
          </group>
        )}

        {/* Local flower point light */}
        <pointLight
          color={flower.glowColor}
          intensity={hovered || isSelected ? 2.4 : isBloomed ? 1.45 : 0.75}
          distance={4.5}
        />
      </group>

      {/* Unique flower shimmer particles */}
      <instancedMesh ref={particlesRef} args={[undefined, undefined, particleSeeds.length]}>
        <sphereGeometry args={[1, 6, 6]} />
        <meshBasicMaterial color={flower.accentColor} transparent opacity={0.9} toneMapped={false} />
      </instancedMesh>
    </group>
  );
}
