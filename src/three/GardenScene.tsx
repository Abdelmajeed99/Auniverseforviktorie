import { Suspense, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { Physics } from '@react-three/rapier';
import { Bloom, EffectComposer, Vignette } from '@react-three/postprocessing';
import { useGameStore } from '../state/useGameStore';
import { GRAPHICS_PRESETS } from '../config/graphicsPresets';
import { AtmosphereAndLighting } from './sky/AtmosphereAndLighting';
import { TerrainAndPaths } from './terrain/TerrainAndPaths';
import { RealisticWater } from './water/RealisticWater';
import { InstancedMeadow } from './vegetation/InstancedMeadow';
import { TreesAndRocks } from './vegetation/TreesAndRocks';
import { ButterfliesAndBirds } from './wildlife/ButterfliesAndBirds';
import { SpecialButterfly } from './wildlife/SpecialButterfly';
import { EntranceGateAndFountain } from './props/EntranceGateAndFountain';
import { CottageDeskAndMailbox } from './props/CottageDeskAndMailbox';
import { CollectibleFlowers } from './props/CollectibleFlowers';
import { SpecialInteractables } from './props/SpecialInteractables';
import { SpecialDaisy3D } from './props/SpecialDaisy3D';
import { PlayerController } from './player/PlayerController';
import { ThirdPersonCamera } from './player/ThirdPersonCamera';
import { InteractionManager } from './InteractionManager';
import { inputState, resetMovementKeys, triggerInteractInput } from '../state/useInputStore';
import { audioManager } from '../audio/AudioManager';

function GardenPostProcessing() {
  const quality = useGameStore((s) => s.graphicsQuality);
  const preset = GRAPHICS_PRESETS[quality];
  if (!preset.enablePostProcessing) return null;

  return (
    <EffectComposer multisampling={0}>
      <Bloom
        intensity={preset.enableBloom ? 0.28 : 0}
        luminanceThreshold={0.78}
        luminanceSmoothing={0.35}
        mipmapBlur
      />
      <Vignette eskil={false} offset={0.2} darkness={preset.enableVignette ? 0.36 : 0} />
    </EffectComposer>
  );
}

function SceneReadySignal() {
  const setLoadingProgress = useGameStore((s) => s.setLoadingProgress);
  const phase = useGameStore((s) => s.phase);
  const setPhase = useGameStore((s) => s.setPhase);

  useEffect(() => {
    setLoadingProgress(100);
    if (phase === 'loading') {
      const timer = window.setTimeout(() => {
        if (useGameStore.getState().phase === 'loading') {
          setPhase('opening');
        }
      }, 650);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [phase, setLoadingProgress, setPhase]);

  return null;
}

export function GardenScene() {
  const quality = useGameStore((s) => s.graphicsQuality);
  const preset = GRAPHICS_PRESETS[quality];

  // Global keyboard, mouse look, wheel zoom, and ESC pause handlers
  useEffect(() => {
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        return;
      }

      const code = e.code;
      if (code === 'Escape') {
        document.exitPointerLock?.();
        resetMovementKeys();
        useGameStore.getState().togglePause();
        return;
      }

      const state = useGameStore.getState();
      if (state.phase !== 'playing' || state.activeModal !== 'none') return;

      if (code === 'KeyW' || code === 'ArrowUp') inputState.forward = true;
      if (code === 'KeyS' || code === 'ArrowDown') inputState.backward = true;
      if (code === 'KeyA' || code === 'ArrowLeft') inputState.left = true;
      if (code === 'KeyD' || code === 'ArrowRight') inputState.right = true;
      if (code === 'ShiftLeft' || code === 'ShiftRight') inputState.sprint = true;
      if (code === 'KeyE') triggerInteractInput();
      if (code === 'KeyJ') {
        document.exitPointerLock?.();
        state.openJournal('flowers');
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const code = e.code;
      if (code === 'KeyW' || code === 'ArrowUp') inputState.forward = false;
      if (code === 'KeyS' || code === 'ArrowDown') inputState.backward = false;
      if (code === 'KeyA' || code === 'ArrowLeft') inputState.left = false;
      if (code === 'KeyD' || code === 'ArrowRight') inputState.right = false;
      if (code === 'ShiftLeft' || code === 'ShiftRight') inputState.sprint = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target || target.tagName !== 'CANVAS') return;
      audioManager.unlockAndStart();
      useGameStore.getState().setHasUserInteracted();
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      const state = useGameStore.getState();
      if (state.phase !== 'playing' || state.activeModal !== 'none') return;

      if (document.pointerLockElement?.tagName === 'CANVAS') {
        inputState.cameraYaw -= e.movementX * 0.0028;
        inputState.cameraPitch = Math.max(
          0.08,
          Math.min(1.05, inputState.cameraPitch + e.movementY * 0.0024),
        );
      } else if (dragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        inputState.cameraYaw -= dx * 0.0045;
        inputState.cameraPitch = Math.max(
          0.08,
          Math.min(1.05, inputState.cameraPitch + dy * 0.0038),
        );
      }
    };

    const onPointerUp = () => {
      dragging = false;
    };

    const onWheel = (e: WheelEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target || target.tagName !== 'CANVAS') return;
      inputState.cameraZoom = Math.max(3.6, Math.min(11.5, inputState.cameraZoom + e.deltaY * 0.004));
    };

    const onBlur = () => {
      dragging = false;
      resetMovementKeys();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('blur', onBlur);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  return (
    <div className="fixed inset-0 h-full w-full">
      <Canvas
        shadows={preset.shadows}
        dpr={preset.dpr}
        camera={{ fov: 50, near: 0.15, far: 360, position: [0, 2.8, 61] }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onDoubleClick={(e) => {
          const state = useGameStore.getState();
          if (state.phase === 'playing' && state.activeModal === 'none') {
            (e.target as HTMLCanvasElement)?.requestPointerLock?.();
          }
        }}
      >
        <Suspense fallback={null}>
          <AtmosphereAndLighting />

          <Physics gravity={[0, -9.81, 0]}>
            <TerrainAndPaths />
            <TreesAndRocks />
            <EntranceGateAndFountain />
            <CottageDeskAndMailbox />
            <SpecialInteractables />
            <PlayerController />
            <ThirdPersonCamera />
          </Physics>

          <RealisticWater />
          <InstancedMeadow />
          <ButterfliesAndBirds />
          <SpecialButterfly />
          <CollectibleFlowers />
          <SpecialDaisy3D />
          <InteractionManager />
          <GardenPostProcessing />
          <SceneReadySignal />
        </Suspense>
      </Canvas>
    </div>
  );
}
