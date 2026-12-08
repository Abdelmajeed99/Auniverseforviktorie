import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import { useUniverseStore } from '../state/useUniverseStore';

const SKY_VERTEX = /* glsl */ `
  varying vec3 vWorldDirection;
  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldDirection = normalize(worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const SKY_FRAGMENT = /* glsl */ `
  uniform vec3 uTopColor;
  uniform vec3 uMidColor;
  uniform vec3 uHorizonColor;
  uniform float uTime;
  varying vec3 vWorldDirection;

  void main() {
    float h = clamp(vWorldDirection.y * 0.5 + 0.5, 0.0, 1.0);
    vec3 base = mix(uHorizonColor, uMidColor, smoothstep(0.15, 0.52, h));
    base = mix(base, uTopColor, smoothstep(0.48, 0.92, h));

    // Subtle soft nebula veil
    float wave = sin(vWorldDirection.x * 4.5 + uTime * 0.08) * cos(vWorldDirection.z * 3.8 - uTime * 0.06);
    vec3 nebula = vec3(0.45, 0.25, 0.48) * smoothstep(0.25, 0.95, wave * 0.5 + 0.5) * 0.14 * smoothstep(0.25, 0.85, h);

    gl_FragColor = vec4(base + nebula, 1.0);
  }
`;

const CHAPTER_CAMERA_PRESETS: Record<
  string,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  opening: { pos: [0, 0.35, 5.2], target: [0, 0.1, 0] },
  garden: { pos: [0, 5.2, 11.5], target: [0, 0.8, -1.8] },
  constellation: { pos: [0, 0.25, 8.6], target: [0, 0.1, 0] },
  'pick-a-petal': { pos: [0, 2.05, 4.45], target: [0, 0.72, 0] },
  museum: { pos: [0, 1.4, 8.2], target: [0, 1.2, 0] },
  postcard: { pos: [0, 0.8, 7.5], target: [0, 0.8, 0] },
  'final-room': { pos: [0, 2.15, 7.8], target: [0, 1.2, 0] },
};

export function CameraRig() {
  const chapter = useUniverseStore((s) => s.progress.currentChapter);
  const finalBookOpened = useUniverseStore((s) => s.progress.finalBookOpened);
  const secretRevealed = useUniverseStore((s) => s.progress.secretRevealed);
  const { camera, pointer, size } = useThree();

  const lookTargetRef = useRef(new THREE.Vector3(0, 0.1, 0));
  const basePosRef = useRef(new THREE.Vector3(0, 0.35, 5.2));
  const tweenActiveRef = useRef(false);

  useEffect(() => {
    // Garden chapter uses its own camera controller (OrbitControls + glide)
    if (chapter === 'garden') return;

    const isPortrait = size.width < size.height;
    const portraitZoomOut = isPortrait ? 1.36 : 1.0;

    let preset = CHAPTER_CAMERA_PRESETS[chapter] ?? {
      pos: [0, 1.4, 7.4] as [number, number, number],
      target: [0, 1.0, 0] as [number, number, number],
    };

    if (chapter === 'final-room') {
      if (secretRevealed) {
        preset = { pos: [0, 1.75, 11.4], target: [0, 1.35, 0] };
      } else if (finalBookOpened) {
        preset = { pos: [0, 2.35, 4.7], target: [0, 1.25, 0] };
      }
    }

    const adjustedPosZ = preset.pos[2] * portraitZoomOut;

    tweenActiveRef.current = true;
    const tweenObj = {
      px: camera.position.x,
      py: camera.position.y,
      pz: camera.position.z,
      tx: lookTargetRef.current.x,
      ty: lookTargetRef.current.y,
      tz: lookTargetRef.current.z,
    };

    const tl = gsap.to(tweenObj, {
      px: preset.pos[0],
      py: preset.pos[1],
      pz: adjustedPosZ,
      tx: preset.target[0],
      ty: preset.target[1],
      tz: preset.target[2],
      duration: 1.45,
      ease: 'power3.inOut',
      onUpdate: () => {
        basePosRef.current.set(tweenObj.px, tweenObj.py, tweenObj.pz);
        lookTargetRef.current.set(tweenObj.tx, tweenObj.ty, tweenObj.tz);
      },
      onComplete: () => {
        tweenActiveRef.current = false;
      },
    });

    return () => {
      tl.kill();
      tweenActiveRef.current = false;
    };
  }, [chapter, finalBookOpened, secretRevealed, camera, size.width, size.height]);

  useFrame(() => {
    if (chapter === 'garden') return;

    const parallaxStrength = chapter === 'opening' || chapter === 'constellation' ? 0.35 : 0.22;
    const desiredX = basePosRef.current.x + pointer.x * parallaxStrength;
    const desiredY = basePosRef.current.y + pointer.y * parallaxStrength * 0.65;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, desiredX, 0.06);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, desiredY, 0.06);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, basePosRef.current.z, 0.08);
    camera.lookAt(lookTargetRef.current);
  });

  return null;
}

export function FairytaleAtmosphere() {
  const theme = useUniverseStore((s) => s.config.theme);
  const chapter = useUniverseStore((s) => s.progress.currentChapter);
  const quality = useUniverseStore((s) => s.qualityTier);

  const starCount = quality === 'cinematic' ? 1800 : 900;
  const fireflyCount = quality === 'cinematic' ? 90 : 45;
  const petalCount = quality === 'cinematic' ? 56 : 28;

  const skyMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        vertexShader: SKY_VERTEX,
        fragmentShader: SKY_FRAGMENT,
        uniforms: {
          uTopColor: { value: new THREE.Color('#060918') },
          uMidColor: { value: new THREE.Color('#131938') },
          uHorizonColor: { value: new THREE.Color('#3b1222') },
          uTime: { value: 0 },
        },
      }),
    [],
  );

  useEffect(() => {
    const mid = new THREE.Color(theme.midnight).lerp(new THREE.Color('#1c244c'), 0.35);
    const horizon = new THREE.Color(theme.burgundy).lerp(new THREE.Color(theme.midnight), 0.25);
    skyMat.uniforms.uTopColor.value.set(theme.midnight).multiplyScalar(0.7);
    skyMat.uniforms.uMidColor.value.copy(mid);
    skyMat.uniforms.uHorizonColor.value.copy(horizon);
  }, [theme, skyMat]);

  // Starfield points
  const starsGeo = useMemo(() => {
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    const palette = [
      new THREE.Color('#fff9ed'),
      new THREE.Color('#e7c98d'),
      new THREE.Color('#cab8ea'),
      new THREE.Color('#eab7c4'),
    ];
    for (let i = 0; i < starCount; i++) {
      const r = 36 + Math.random() * 48;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = Math.abs(r * Math.cos(phi)) * 0.85 - 8;
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [starCount]);

  // Fireflies instanced mesh
  const fireflyMeshRef = useRef<THREE.InstancedMesh>(null);
  const fireflyDummy = useMemo(() => new THREE.Object3D(), []);
  const fireflies = useMemo(
    () =>
      Array.from({ length: fireflyCount }, (_, i) => ({
        baseX: (Math.sin(i * 17.3) * 0.5) * 26,
        baseY: 0.4 + ((i * 1.37) % 6.5),
        baseZ: (Math.cos(i * 11.7) * 0.5) * 24 - 2,
        speed: 0.45 + (i % 5) * 0.16,
        phase: i * 1.13,
        radius: 0.7 + (i % 4) * 0.45,
      })),
    [fireflyCount],
  );

  // Drifting petals instanced mesh
  const petalMeshRef = useRef<THREE.InstancedMesh>(null);
  const petalDummy = useMemo(() => new THREE.Object3D(), []);
  const driftingPetals = useMemo(
    () =>
      Array.from({ length: petalCount }, (_, i) => ({
        x: Math.sin(i * 9.1) * 14,
        y: (i * 0.85) % 10,
        z: Math.cos(i * 5.7) * 12 - 2,
        speed: 0.35 + (i % 4) * 0.14,
        sway: 0.6 + (i % 3) * 0.3,
        phase: i * 0.92,
      })),
    [petalCount],
  );

  // Delicate background butterflies
  const butterflyRefs = useRef<Array<THREE.Group | null>>([]);
  const butterflies = useMemo(
    () =>
      Array.from({ length: quality === 'cinematic' ? 8 : 4 }, (_, i) => ({
        anchorX: Math.sin(i * 2.1) * 6.5,
        anchorY: 1.5 + (i % 3) * 0.9,
        anchorZ: Math.cos(i * 1.8) * 5.5 - 2,
        radius: 1.8 + (i % 3) * 0.8,
        speed: 0.55 + (i % 3) * 0.15,
        phase: i * 1.7,
        color: i % 2 === 0 ? '#e7c17c' : '#d89ab0',
      })),
    [quality],
  );

  const starsRef = useRef<THREE.Points>(null);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    skyMat.uniforms.uTime.value = t;

    if (starsRef.current) {
      starsRef.current.rotation.y += delta * 0.008;
    }

    // Animate fireflies with subtle cursor attraction
    if (fireflyMeshRef.current) {
      const mx = state.pointer.x * 3.0;
      const my = state.pointer.y * 2.0 + 1.5;

      for (let i = 0; i < fireflies.length; i++) {
        const f = fireflies[i];
        const px = f.baseX + Math.sin(t * f.speed + f.phase) * f.radius + mx * 0.08;
        const py = f.baseY + Math.cos(t * f.speed * 0.8 + f.phase) * 0.55 + my * 0.05;
        const pz = f.baseZ + Math.sin(t * f.speed * 0.65 + f.phase * 1.4) * f.radius;
        const pulse = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.4 + f.phase * 2));
        const scale = 0.032 * pulse;

        fireflyDummy.position.set(px, py, pz);
        fireflyDummy.scale.setScalar(scale);
        fireflyDummy.updateMatrix();
        fireflyMeshRef.current.setMatrixAt(i, fireflyDummy.matrix);
      }
      fireflyMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    // Animate drifting rose/cream petals
    if (petalMeshRef.current) {
      for (let i = 0; i < driftingPetals.length; i++) {
        const p = driftingPetals[i];
        const y = ((p.y - t * p.speed) % 10 + 10) % 10 - 1;
        const x = p.x + Math.sin(t * 0.8 + p.phase) * p.sway;
        const z = p.z + Math.cos(t * 0.7 + p.phase) * p.sway;

        petalDummy.position.set(x, y, z);
        petalDummy.rotation.set(t * 0.7 + p.phase, t * 0.9, Math.sin(t + p.phase) * 0.6);
        petalDummy.scale.set(0.08, 0.11, 0.04);
        petalDummy.updateMatrix();
        petalMeshRef.current.setMatrixAt(i, petalDummy.matrix);
      }
      petalMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    // Animate glowing butterflies
    for (let i = 0; i < butterflies.length; i++) {
      const g = butterflyRefs.current[i];
      if (!g) continue;
      const b = butterflies[i];
      const ang = t * b.speed + b.phase;
      const nx = b.anchorX + Math.cos(ang) * b.radius;
      const nz = b.anchorZ + Math.sin(ang * 1.2) * b.radius;
      const ny = b.anchorY + Math.sin(t * 1.6 + b.phase) * 0.35;
      g.position.set(nx, ny, nz);
      g.rotation.y = -ang + Math.PI * 0.5;
      const flap = Math.sin(t * 11 + b.phase) * 0.72;
      if (g.children[0]) g.children[0].rotation.z = flap;
      if (g.children[1]) g.children[1].rotation.z = -flap;
    }
  });

  return (
    <group>
      {/* Sky dome */}
      <mesh material={skyMat} scale={110}>
        <sphereGeometry args={[1, 32, 24]} />
      </mesh>

      {/* Subtle ambient & moonlight */}
      <ambientLight intensity={0.42} color="#c5b4e3" />
      <directionalLight
        position={[12, 18, 10]}
        intensity={0.85}
        color="#f6dfc0"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <pointLight position={[-8, 6, -10]} intensity={1.1} distance={28} color={theme.rose} />
      <pointLight position={[8, 4, 6]} intensity={0.9} distance={26} color={theme.lavender} />

      {/* Moonlight Disc in Distance */}
      {chapter !== 'pick-a-petal' && (
        <mesh position={[-14, 18, -42]}>
          <circleGeometry args={[3.1, 36]} />
          <meshBasicMaterial color="#fdf4df" transparent opacity={0.85} fog={false} />
        </mesh>
      )}

      {/* Twinkling Starfield */}
      <points ref={starsRef} geometry={starsGeo}>
        <pointsMaterial
          size={0.22}
          vertexColors
          transparent
          opacity={0.92}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      {/* Fireflies */}
      <instancedMesh ref={fireflyMeshRef} args={[undefined, undefined, fireflyCount]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial color="#f9da8b" transparent opacity={0.95} toneMapped={false} />
      </instancedMesh>

      {/* Drifting Petals */}
      <instancedMesh ref={petalMeshRef} args={[undefined, undefined, petalCount]}>
        <planeGeometry args={[1, 1.3]} />
        <meshStandardMaterial
          color={theme.rose}
          emissive={theme.burgundy}
          emissiveIntensity={0.25}
          side={THREE.DoubleSide}
          transparent
          opacity={0.72}
          roughness={0.5}
        />
      </instancedMesh>

      {/* Nocturnal Fairytale Butterflies (visible in garden, opening, final room) */}
      {(chapter === 'garden' || chapter === 'opening' || chapter === 'final-room') &&
        butterflies.map((b, idx) => (
          <group
            key={idx}
            ref={(el) => {
              butterflyRefs.current[idx] = el;
            }}
          >
            <mesh position={[-0.06, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.09, 8]} />
              <meshBasicMaterial
                color={b.color}
                side={THREE.DoubleSide}
                transparent
                opacity={0.85}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[0.06, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.09, 8]} />
              <meshBasicMaterial
                color={b.color}
                side={THREE.DoubleSide}
                transparent
                opacity={0.85}
                toneMapped={false}
              />
            </mesh>
          </group>
        ))}
    </group>
  );
}
