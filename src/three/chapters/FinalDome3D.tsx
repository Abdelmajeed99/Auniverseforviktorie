import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import gsap from 'gsap';
import { useUniverseStore } from '../../state/useUniverseStore';
import { universeAudio } from '../../audio/UniverseAudio';

function sampleWordTo3DPoints(word: string, targetCount: number): Float32Array {
  const result = new Float32Array(targetCount * 3);
  if (typeof document === 'undefined') {
    for (let i = 0; i < targetCount; i++) {
      const a = (i / targetCount) * Math.PI * 2;
      result[i * 3] = Math.cos(a) * 3;
      result[i * 3 + 1] = 2.6 + Math.sin(a) * 1.2;
      result[i * 3 + 2] = 0;
    }
    return result;
  }

  const canvas = document.createElement('canvas');
  canvas.width = 1100;
  canvas.height = 260;
  const ctx = canvas.getContext('2d');
  if (!ctx) return result;

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const cleanWord = (word || 'VIKTORIE').toUpperCase();
  const fontSize = cleanWord.length > 9 ? 112 : 148;
  ctx.font = `700 ${fontSize}px Georgia, "Cormorant Garamond", serif`;

  // Draw characters with generous tracking so letterforms stay crisp in 3D space
  const chars = cleanWord.split('');
  const spacing = cleanWord.length > 9 ? 78 : 96;
  const startX = canvas.width / 2 - ((chars.length - 1) * spacing) / 2;
  chars.forEach((ch, idx) => {
    ctx.fillText(ch, startX + idx * spacing, canvas.height / 2);
  });

  const img = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const candidates: Array<[number, number]> = [];
  const step = 3;
  for (let y = 0; y < canvas.height; y += step) {
    for (let x = 0; x < canvas.width; x += step) {
      const idx = (y * canvas.width + x) * 4;
      if (img[idx] > 140) {
        candidates.push([x, y]);
      }
    }
  }

  if (candidates.length === 0) {
    candidates.push([canvas.width / 2, canvas.height / 2]);
  }

  for (let i = 0; i < targetCount; i++) {
    const pick = candidates[(i * 11 + (i % 17) * 23) % candidates.length];
    const nx = ((pick[0] / canvas.width) - 0.5) * 5.6;
    const ny = (0.5 - pick[1] / canvas.height) * 1.35 + 1.55;
    const nz = ((i % 5) - 2) * 0.015;
    result[i * 3] = nx;
    result[i * 3 + 1] = ny;
    result[i * 3 + 2] = nz;
  }

  return result;
}

export function FinalDome3D() {
  const theme = useUniverseStore((s) => s.config.theme);
  const secretWord = useUniverseStore((s) => s.config.finalRoom.secretRevealWord);
  const quality = useUniverseStore((s) => s.qualityTier);
  const finalBookOpened = useUniverseStore((s) => s.progress.finalBookOpened);
  const secretRevealed = useUniverseStore((s) => s.progress.secretRevealed);
  const setFinalBookOpened = useUniverseStore((s) => s.setFinalBookOpened);

  const [bookHovered, setBookHovered] = useState(false);

  const bookCoverRef = useRef<THREE.Group>(null);
  const bookGlowRef = useRef<THREE.PointLight>(null);
  const floatingFlowersRef = useRef<THREE.InstancedMesh>(null);
  const secretFlowersRef = useRef<THREE.InstancedMesh>(null);
  const candleLightARef = useRef<THREE.PointLight>(null);
  const candleLightBRef = useRef<THREE.PointLight>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    if (!bookHovered || finalBookOpened) return;
    document.body.style.cursor = 'pointer';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [bookHovered, finalBookOpened]);

  // Animate 3D antique book cover opening
  useEffect(() => {
    if (!bookCoverRef.current) return;
    const targetRot = finalBookOpened ? -Math.PI * 0.85 : 0;
    const tween = gsap.to(bookCoverRef.current.rotation, {
      z: targetRot,
      duration: 1.15,
      ease: 'power3.inOut',
    });
    return () => {
      tween.kill();
    };
  }, [finalBookOpened]);

  // Floating dome blossoms
  const floatCount = quality === 'cinematic' ? 56 : 28;
  const floatingSeeds = useMemo(
    () =>
      Array.from({ length: floatCount }, (_, i) => ({
        radius: 1.6 + (i % 6) * 0.72,
        height: 1.0 + ((i * 0.37) % 4.6),
        angle: i * 1.15,
        speed: 0.16 + (i % 4) * 0.05,
        scale: 0.09 + (i % 3) * 0.035,
      })),
    [floatCount],
  );

  // Secret finale thousands of tiny glowing flowers forming "VIKTORIE"
  const secretCount = quality === 'cinematic' ? 2000 : 1050;
  const secretTargets = useMemo(
    () => sampleWordTo3DPoints(secretWord, secretCount),
    [secretWord, secretCount],
  );
  const secretCurrentPos = useMemo(() => {
    const arr = new Float32Array(secretCount * 3);
    for (let i = 0; i < secretCount; i++) {
      const a = i * 0.75;
      const r = 0.8 + (i % 15) * 0.35;
      arr[i * 3] = Math.cos(a) * r;
      arr[i * 3 + 1] = 0.2 + ((i * 0.05) % 4.8);
      arr[i * 3 + 2] = Math.sin(a) * r - 1.0;
    }
    return arr;
  }, [secretCount]);

  useEffect(() => {
    if (!floatingFlowersRef.current) return;
    const palette = [
      new THREE.Color(theme.rose),
      new THREE.Color(theme.gold),
      new THREE.Color(theme.lavender),
      new THREE.Color(theme.cream),
    ];
    for (let i = 0; i < floatCount; i++) {
      floatingFlowersRef.current.setColorAt(i, palette[i % palette.length]);
    }
    if (floatingFlowersRef.current.instanceColor) {
      floatingFlowersRef.current.instanceColor.needsUpdate = true;
    }
  }, [floatCount, theme]);

  useEffect(() => {
    if (!secretFlowersRef.current || !secretRevealed) return;
    const palette = [
      new THREE.Color('#ffd98c'),
      new THREE.Color('#ee8da6'),
      new THREE.Color('#fff1da'),
      new THREE.Color('#c2a5f0'),
      new THREE.Color('#e8be6c'),
    ];
    for (let i = 0; i < secretCount; i++) {
      secretFlowersRef.current.setColorAt(i, palette[i % palette.length]);
    }
    if (secretFlowersRef.current.instanceColor) {
      secretFlowersRef.current.instanceColor.needsUpdate = true;
    }
  }, [secretCount, theme, secretRevealed]);

  const domeArches = useMemo(
    () => Array.from({ length: 8 }, (_, i) => ((i + 0.5) / 8) * Math.PI),
    [],
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;

    // Candle flicker
    if (candleLightARef.current) {
      candleLightARef.current.intensity = 1.65 + Math.sin(t * 7.3) * 0.22;
    }
    if (candleLightBRef.current) {
      candleLightBRef.current.intensity = 1.65 + Math.cos(t * 6.8) * 0.22;
    }

    // Floating flowers orbit inside glass dome
    if (floatingFlowersRef.current) {
      for (let i = 0; i < floatingSeeds.length; i++) {
        const f = floatingSeeds[i];
        const a = f.angle + t * f.speed;
        dummy.position.set(
          Math.cos(a) * f.radius,
          f.height + Math.sin(t * 1.1 + f.angle) * 0.24,
          Math.sin(a) * f.radius,
        );
        dummy.rotation.set(t * 0.6 + f.angle, t * 0.8, Math.sin(t + f.angle) * 0.5);
        dummy.scale.setScalar(f.scale * (secretRevealed ? 0.55 : 1));
        dummy.updateMatrix();
        floatingFlowersRef.current.setMatrixAt(i, dummy.matrix);
      }
      floatingFlowersRef.current.instanceMatrix.needsUpdate = true;
    }

    // Secret glowing flower particles forming "VIKTORIE"
    if (secretFlowersRef.current && secretRevealed) {
      const lerpSpeed = Math.min(1, delta * 3.8);
      for (let i = 0; i < secretCount; i++) {
        const ix = i * 3;
        const tx = secretTargets[ix] + Math.sin(t * 1.6 + i * 0.1) * 0.01;
        const ty = secretTargets[ix + 1] + Math.cos(t * 1.4 + i * 0.13) * 0.01;
        const tz = secretTargets[ix + 2];

        secretCurrentPos[ix] += (tx - secretCurrentPos[ix]) * lerpSpeed;
        secretCurrentPos[ix + 1] += (ty - secretCurrentPos[ix + 1]) * lerpSpeed;
        secretCurrentPos[ix + 2] += (tz - secretCurrentPos[ix + 2]) * lerpSpeed;

        dummy.position.set(secretCurrentPos[ix], secretCurrentPos[ix + 1], secretCurrentPos[ix + 2]);
        dummy.rotation.set(0, 0, t * 0.9 + i);
        const pulse = 0.017 + 0.006 * Math.sin(t * 3.0 + i * 0.4);
        dummy.scale.setScalar(pulse);
        dummy.updateMatrix();
        secretFlowersRef.current.setMatrixAt(i, dummy.matrix);
      }
      secretFlowersRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const handleBookClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!finalBookOpened) {
      universeAudio.playEnvelopeOpen();
      setFinalBookOpened(true);
    }
  };

  return (
    <group>
      {/* Conservatory Mosaic Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[7.2, 64]} />
        <meshStandardMaterial color="#15101b" roughness={0.42} metalness={0.28} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <ringGeometry args={[2.1, 2.22, 64]} />
        <meshBasicMaterial color={theme.gold} transparent opacity={0.45} />
      </mesh>

      {/* Glass Dome Conservatory Ribbed Arches */}
      <group position={[0, 0, 0]}>
        {domeArches.map((rotY, idx) => (
          <mesh key={`rib-${idx}`} rotation={[0, rotY, 0]}>
            <torusGeometry args={[6.8, 0.04, 8, 48, Math.PI]} />
            <meshStandardMaterial color="#3c2f2d" metalness={0.75} roughness={0.35} />
          </mesh>
        ))}
        {/* Horizontal glass-dome ring high above the floral name */}
        <mesh position={[0, 4.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[5.22, 0.03, 8, 64]} />
          <meshStandardMaterial color={theme.gold} metalness={0.72} roughness={0.32} />
        </mesh>
        {/* Subtle translucent glass dome shell */}
        <mesh>
          <sphereGeometry args={[6.75, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshPhysicalMaterial
            color="#a9b8e8"
            transparent
            opacity={0.07}
            roughness={0.12}
            metalness={0.1}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Flanking Antique Brass Candelabras */}
      {[-2.35, 2.35].map((cx, sideIdx) => (
        <group key={`candelabra-${sideIdx}`} position={[cx, 0, -0.8]}>
          <mesh position={[0, 0.75, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.12, 1.5, 12]} />
            <meshStandardMaterial color={theme.gold} metalness={0.78} roughness={0.28} />
          </mesh>
          {[-0.22, 0, 0.22].map((ox, ci) => (
            <group key={ci} position={[ox, 1.56 + (ci === 1 ? 0.1 : 0), 0]}>
              <mesh>
                <cylinderGeometry args={[0.03, 0.032, 0.24, 10]} />
                <meshStandardMaterial color="#f5e9d4" roughness={0.7} />
              </mesh>
              <mesh position={[0, 0.16, 0]}>
                <coneGeometry args={[0.025, 0.08, 8]} />
                <meshBasicMaterial color="#ffcf70" toneMapped={false} />
              </mesh>
            </group>
          ))}
          <pointLight
            ref={sideIdx === 0 ? candleLightARef : candleLightBRef}
            position={[0, 1.9, 0.2]}
            color="#ffba5a"
            intensity={1.65}
            distance={7.5}
          />
        </group>
      ))}

      {/* Central Velvet Pedestal & Antique Book (fades quietly during secret word display) */}
      <group visible={!secretRevealed}>
        {/* Pedestal */}
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.48, 0.62, 0.9, 24]} />
          <meshStandardMaterial color="#2a111a" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.91, 0]}>
          <cylinderGeometry args={[0.56, 0.56, 0.06, 24]} />
          <meshStandardMaterial color={theme.gold} metalness={0.7} roughness={0.32} />
        </mesh>

        {/* Small Antique Book */}
        <group
          position={[0, 1.0, 0]}
          rotation={[0.24, 0, 0]}
          onClick={handleBookClick}
          onPointerOver={(e) => {
            e.stopPropagation();
            setBookHovered(true);
          }}
          onPointerOut={() => setBookHovered(false)}
        >
          {/* Back cover + aged cream pages */}
          <mesh position={[0, -0.02, 0]} castShadow>
            <boxGeometry args={[0.78, 0.04, 0.98]} />
            <meshStandardMaterial color="#4a111e" roughness={0.65} />
          </mesh>
          <mesh position={[0.01, 0.02, 0]}>
            <boxGeometry args={[0.72, 0.055, 0.92]} />
            <meshStandardMaterial color="#f4e8d2" roughness={0.7} />
          </mesh>

          {/* Hinged Front Book Cover */}
          <group ref={bookCoverRef} position={[-0.38, 0.05, 0]}>
            <mesh position={[0.38, 0, 0]} castShadow>
              <boxGeometry args={[0.78, 0.035, 0.98]} />
              <meshStandardMaterial
                color="#561425"
                emissive={bookHovered ? theme.burgundy : '#1c050a'}
                emissiveIntensity={bookHovered ? 0.6 : 0.2}
                roughness={0.55}
              />
            </mesh>
            {/* Gold Filigree Frame on Book Cover */}
            <mesh position={[0.38, 0.022, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.2, 0.24, 24]} />
              <meshStandardMaterial color={theme.gold} metalness={0.8} roughness={0.22} />
            </mesh>
          </group>

          <pointLight
            ref={bookGlowRef}
            position={[0, 0.55, 0.25]}
            color="#ffe3a6"
            intensity={bookHovered || finalBookOpened ? 2.2 : 1.0}
            distance={4.5}
          />
        </group>
      </group>

      {/* Floating Luminous Flowers inside Glass Dome */}
      <instancedMesh ref={floatingFlowersRef} args={[undefined, undefined, floatCount]}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#f3c782"
          emissiveIntensity={0.48}
          roughness={0.35}
          toneMapped={false}
        />
      </instancedMesh>

      {/* Thousands of Tiny Glowing Flowers Forming "VIKTORIE" */}
      {secretRevealed && (
        <group>
          <pointLight position={[0, 1.8, 3.2]} color="#fff5e6" intensity={2.2} distance={14} />
          <instancedMesh ref={secretFlowersRef} args={[undefined, undefined, secretCount]}>
            <octahedronGeometry args={[1, 0]} />
            <meshBasicMaterial color="#ffffff" toneMapped={false} />
          </instancedMesh>
        </group>
      )}
    </group>
  );
}
