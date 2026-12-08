import { Suspense, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import { useUniverseStore } from '../state/useUniverseStore';
import { CameraRig, FairytaleAtmosphere } from './FairytaleAtmosphere';
import { OpeningEnvelope3D } from './chapters/OpeningEnvelope3D';
import { EnchantedGarden3D } from './chapters/EnchantedGarden3D';
import { Constellation3D } from './chapters/Constellation3D';
import { PickAPetal3D } from './chapters/PickAPetal3D';
import { FinalDome3D } from './chapters/FinalDome3D';

function CustomAtmosphereStage() {
  const chapter = useUniverseStore((s) => s.progress.currentChapter);
  const customScenes = useUniverseStore((s) => s.config.customScenes);
  const theme = useUniverseStore((s) => s.config.theme);

  const ringRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);

  const customScene = chapter.startsWith('custom-')
    ? customScenes.find((s) => `custom-${s.id}` === chapter)
    : undefined;

  const accent = customScene?.accentColor || theme.gold;

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.14;
      ringRef.current.rotation.y = Math.sin(t * 0.4) * 0.25;
    }
    if (innerRef.current) {
      innerRef.current.rotation.z = -t * 0.2;
      innerRef.current.rotation.x = Math.cos(t * 0.35) * 0.2;
    }
  });

  return (
    <group position={[0, 1.2, -1.8]}>
      <mesh ref={ringRef}>
        <torusGeometry args={[2.5, 0.015, 8, 64]} />
        <meshBasicMaterial color={accent} transparent opacity={0.42} toneMapped={false} />
      </mesh>
      <mesh ref={innerRef}>
        <torusGeometry args={[1.85, 0.01, 8, 56]} />
        <meshBasicMaterial color={theme.lavender} transparent opacity={0.32} toneMapped={false} />
      </mesh>
      <pointLight color={accent} intensity={1.8} distance={10} />
    </group>
  );
}

function ReadyNotifier() {
  const isLoaded = useUniverseStore((s) => s.isLoaded);
  const setLoadingProgress = useUniverseStore((s) => s.setLoadingProgress);
  const setLoaded = useUniverseStore((s) => s.setLoaded);

  useEffect(() => {
    setLoadingProgress(76);
    const t1 = window.setTimeout(() => setLoadingProgress(94), 280);
    const t2 = window.setTimeout(() => {
      if (!useUniverseStore.getState().isLoaded) {
        setLoaded(true);
      }
    }, 680);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [isLoaded, setLoadingProgress, setLoaded]);

  return null;
}

function PostEffects() {
  const qualityTier = useUniverseStore((s) => s.qualityTier);
  if (qualityTier === 'balanced') {
    return (
      <EffectComposer multisampling={0}>
        <Bloom intensity={0.32} luminanceThreshold={0.78} mipmapBlur />
        <Vignette eskil={false} offset={0.22} darkness={0.38} />
      </EffectComposer>
    );
  }
  return (
    <EffectComposer multisampling={0}>
      <Bloom
        intensity={0.42}
        luminanceThreshold={0.72}
        luminanceSmoothing={0.38}
        mipmapBlur
      />
      <Vignette eskil={false} offset={0.18} darkness={0.44} />
    </EffectComposer>
  );
}

export function UniverseCanvas() {
  const chapter = useUniverseStore((s) => s.progress.currentChapter);
  const qualityTier = useUniverseStore((s) => s.qualityTier);
  const theme = useUniverseStore((s) => s.config.theme);

  return (
    <div className="fixed inset-0 z-0 touch-none select-none">
      <Canvas
        shadows
        dpr={qualityTier === 'cinematic' ? [1, 1.85] : [1, 1.35]}
        camera={{ position: [0, 0.35, 5.2], fov: 48, near: 0.1, far: 180 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
      >
        <color attach="background" args={[theme.midnight]} />
        <fogExp2 attach="fog" args={[theme.midnight, 0.022]} />

        <Suspense fallback={null}>
          <ReadyNotifier />
          <CameraRig />
          <FairytaleAtmosphere />

          {chapter === 'opening' && <OpeningEnvelope3D />}
          {chapter === 'garden' && <EnchantedGarden3D />}
          {chapter === 'constellation' && <Constellation3D />}
          {chapter === 'pick-a-petal' && <PickAPetal3D />}
          {chapter === 'final-room' && <FinalDome3D />}
          {(chapter === 'museum' ||
            chapter === 'postcard' ||
            chapter === 'distance-map' ||
            chapter === 'timeline' ||
            chapter === 'quiz' ||
            chapter.startsWith('custom-')) && <CustomAtmosphereStage />}

          <PostEffects />
        </Suspense>
      </Canvas>
    </div>
  );
}
