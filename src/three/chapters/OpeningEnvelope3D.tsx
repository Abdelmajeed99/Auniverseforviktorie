import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import gsap from 'gsap';
import { useUniverseStore } from '../../state/useUniverseStore';
import { universeAudio } from '../../audio/UniverseAudio';

export function OpeningEnvelope3D() {
  const envelopeOpened = useUniverseStore((s) => s.progress.envelopeOpened);
  const markEnvelopeOpened = useUniverseStore((s) => s.markEnvelopeOpened);
  const theme = useUniverseStore((s) => s.config.theme);

  const [hovered, setHovered] = useState(false);
  const [animating, setAnimating] = useState(false);

  const rootRef = useRef<THREE.Group>(null);
  const flapRef = useRef<THREE.Group>(null);
  const sealRef = useRef<THREE.Group>(null);
  const letterRef = useRef<THREE.Group>(null);

  // Flap triangle geometry
  const flapGeo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-1.38, 0);
    shape.lineTo(1.38, 0);
    shape.lineTo(0, -0.92);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.014, bevelEnabled: false });
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Wax seal embossed V ring
  useEffect(() => {
    if (!hovered || envelopeOpened) return;
    document.body.style.cursor = 'pointer';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered, envelopeOpened]);

  // Synchronize open state with GSAP animation
  useEffect(() => {
    if (!flapRef.current || !sealRef.current || !letterRef.current) return;
    if (envelopeOpened) {
      const tl = gsap.timeline();
      tl.to(sealRef.current.scale, {
        x: 1.25,
        y: 1.25,
        z: 1.25,
        duration: 0.35,
        ease: 'back.out(2)',
      })
        .to(
          sealRef.current.position,
          { y: -0.35, z: 0.25, duration: 0.45, ease: 'power2.in' },
          0.1,
        )
        .to(
          sealRef.current.scale,
          { x: 0.01, y: 0.01, z: 0.01, duration: 0.35, ease: 'power2.in' },
          0.25,
        )
        .to(
          flapRef.current.rotation,
          { x: -Math.PI * 0.88, duration: 0.95, ease: 'power3.inOut' },
          0.25,
        )
        .to(
          letterRef.current.position,
          { y: 0.95, z: 0.35, duration: 1.15, ease: 'power3.out' },
          0.65,
        )
        .to(
          letterRef.current.rotation,
          { x: -0.08, duration: 1.0, ease: 'power2.out' },
          0.65,
        );
      return () => {
        tl.kill();
      };
    } else {
      flapRef.current.rotation.x = 0;
      sealRef.current.scale.set(1, 1, 1);
      sealRef.current.position.set(0, -0.1, 0.075);
      letterRef.current.position.set(0, 0, 0.01);
      letterRef.current.rotation.set(0, 0, 0);
    }
  }, [envelopeOpened]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (!rootRef.current) return;

    const targetTiltY = state.pointer.x * 0.22;
    const targetTiltX = -state.pointer.y * 0.14;
    const hoverLift = hovered && !envelopeOpened ? 0.14 : 0;
    const openedOffsetY = envelopeOpened ? -0.45 : 0;

    rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetTiltY, 0.07);
    rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetTiltX, 0.07);
    rootRef.current.position.y = THREE.MathUtils.lerp(
      rootRef.current.position.y,
      Math.sin(t * 1.15) * 0.06 + hoverLift + openedOffsetY,
      0.08,
    );
  });

  const handleOpenClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (envelopeOpened || animating) return;
    setAnimating(true);
    universeAudio.playEnvelopeOpen();
    markEnvelopeOpened();
    setTimeout(() => setAnimating(false), 1200);
  };

  return (
    <group>
      {/* Distant Enchanted Garden Silhouette on the Horizon */}
      <group position={[0, -2.5, -18]}>
        {/* Misty valley ground */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.2, 0]}>
          <circleGeometry args={[28, 48]} />
          <meshStandardMaterial color="#0b1021" roughness={0.95} />
        </mesh>

        {/* Distant archway silhouette */}
        <mesh position={[0, 1.4, -2]}>
          <torusGeometry args={[2.1, 0.1, 10, 32, Math.PI]} />
          <meshStandardMaterial color="#1b1426" roughness={0.8} />
        </mesh>
        <mesh position={[-2.1, 0.4, -2]}>
          <cylinderGeometry args={[0.1, 0.12, 2.2, 8]} />
          <meshStandardMaterial color="#1b1426" />
        </mesh>
        <mesh position={[2.1, 0.4, -2]}>
          <cylinderGeometry args={[0.1, 0.12, 2.2, 8]} />
          <meshStandardMaterial color="#1b1426" />
        </mesh>

        {/* Distant cypress & willow silhouettes */}
        {[-7.5, -4.8, 4.9, 7.6, -10.5, 10.2].map((x, idx) => (
          <group key={idx} position={[x, 0, -3 - (idx % 2) * 2.5]}>
            <mesh position={[0, 1.8 + (idx % 3) * 0.6, 0]}>
              <coneGeometry args={[1.1 + (idx % 2) * 0.4, 3.8 + (idx % 3), 10]} />
              <meshStandardMaterial color="#0d1424" roughness={0.95} />
            </mesh>
          </group>
        ))}

        {/* Warm distant garden lanterns */}
        {[-2.8, 0, 2.8, -5.5, 5.5].map((x, i) => (
          <mesh key={`lantern-${i}`} position={[x, 0.8 + (i % 2) * 0.4, -1.5]}>
            <sphereGeometry args={[0.09, 10, 10]} />
            <meshBasicMaterial color="#f5cf86" toneMapped={false} />
          </mesh>
        ))}
      </group>

      {/* Center Floating Antique Envelope */}
      <group
        ref={rootRef}
        position={[0, 0.05, 0.5]}
        onClick={handleOpenClick}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        <pointLight
          position={[0, 0.4, 1.6]}
          color={theme.gold}
          intensity={hovered ? 1.8 : 1.15}
          distance={6}
        />

        {/* Envelope main body */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2.8, 1.85, 0.08]} />
          <meshStandardMaterial color="#efe0c6" roughness={0.62} metalness={0.05} />
        </mesh>

        {/* Burgundy velvet inner lining visible when opened */}
        <mesh position={[0, 0.02, 0.042]}>
          <planeGeometry args={[2.68, 1.72]} />
          <meshStandardMaterial color={theme.burgundy} roughness={0.85} />
        </mesh>

        {/* Decorative gold foil trim */}
        <mesh position={[0, 0, 0.044]}>
          <ringGeometry args={[1.38, 1.4, 4]} />
          <meshStandardMaterial color={theme.gold} metalness={0.6} roughness={0.3} />
        </mesh>

        {/* Rising cream letter card */}
        <group ref={letterRef} position={[0, 0, 0.01]}>
          <mesh>
            <boxGeometry args={[2.46, 1.58, 0.025]} />
            <meshStandardMaterial color="#fbf4e6" roughness={0.55} />
          </mesh>
          {/* Gold corner flourish bar on rising letter */}
          <mesh position={[0, 0.55, 0.016]}>
            <boxGeometry args={[1.4, 0.025, 0.005]} />
            <meshStandardMaterial color={theme.gold} metalness={0.7} roughness={0.25} />
          </mesh>
        </group>

        {/* Front bottom & side envelope pocket */}
        <mesh position={[0, -0.3, 0.052]}>
          <boxGeometry args={[2.76, 1.22, 0.018]} />
          <meshStandardMaterial color="#ebd8b8" roughness={0.64} />
        </mesh>

        {/* Hinged top triangular flap */}
        <group ref={flapRef} position={[0, 0.91, 0.058]}>
          <mesh geometry={flapGeo}>
            <meshStandardMaterial
              color="#f3e4ca"
              roughness={0.58}
              metalness={0.04}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>

        {/* Embossed Golden Wax Seal */}
        <group ref={sealRef} position={[0, -0.1, 0.075]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.25, 0.27, 0.045, 24]} />
            <meshStandardMaterial
              color="#d8b062"
              emissive="#b38232"
              emissiveIntensity={hovered ? 0.55 : 0.22}
              metalness={0.72}
              roughness={0.28}
            />
          </mesh>
          <mesh position={[0, 0, 0.026]}>
            <torusGeometry args={[0.17, 0.018, 10, 28]} />
            <meshStandardMaterial color="#f5dc9b" metalness={0.85} roughness={0.22} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
