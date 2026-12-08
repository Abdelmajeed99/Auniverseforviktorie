import { useRef, useState } from 'react';
import { Sparkles, Wind } from 'lucide-react';
import { useGameStore } from '../state/useGameStore';
import { inputState, triggerInteractInput } from '../state/useInputStore';
import { audioManager } from '../audio/AudioManager';

export function MobileControls() {
  const phase = useGameStore((s) => s.phase);
  const activeModal = useGameStore((s) => s.activeModal);
  const isTouchDevice = useGameStore((s) => s.isTouchDevice);
  const nearby = useGameStore((s) => s.nearbyInteractable);

  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const [sprintActive, setSprintActive] = useState(false);
  const joyOriginRef = useRef<{ x: number; y: number; id: number } | null>(null);
  const camOriginRef = useRef<{ x: number; y: number; id: number } | null>(null);

  if (!isTouchDevice || phase !== 'playing' || activeModal !== 'none') return null;

  const maxRadius = 42;

  return (
    <div className="pointer-events-none fixed inset-0 z-25 flex items-end justify-between p-5">
      {/* Left Virtual Joystick */}
      <div
        className="pointer-events-auto relative flex h-28 w-28 touch-none items-center justify-center rounded-full border border-[#dfc38e]/45 bg-[#2a1e14]/55"
        onPointerDown={(e) => {
          audioManager.unlockAndStart();
          e.currentTarget.setPointerCapture(e.pointerId);
          const rect = e.currentTarget.getBoundingClientRect();
          joyOriginRef.current = {
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2,
            id: e.pointerId,
          };
        }}
        onPointerMove={(e) => {
          if (!joyOriginRef.current || joyOriginRef.current.id !== e.pointerId) return;
          const dx = e.clientX - joyOriginRef.current.x;
          const dy = e.clientY - joyOriginRef.current.y;
          const dist = Math.hypot(dx, dy);
          const clamped = Math.min(maxRadius, dist);
          const angle = Math.atan2(dy, dx);
          const kx = Math.cos(angle) * clamped;
          const ky = Math.sin(angle) * clamped;
          setKnobOffset({ x: kx, y: ky });
          inputState.joystickX = kx / maxRadius;
          inputState.joystickY = -ky / maxRadius;
        }}
        onPointerUp={(e) => {
          if (joyOriginRef.current?.id !== e.pointerId) return;
          joyOriginRef.current = null;
          setKnobOffset({ x: 0, y: 0 });
          inputState.joystickX = 0;
          inputState.joystickY = 0;
        }}
        onPointerCancel={() => {
          joyOriginRef.current = null;
          setKnobOffset({ x: 0, y: 0 });
          inputState.joystickX = 0;
          inputState.joystickY = 0;
        }}
      >
        <div
          className="h-12 w-12 rounded-full border border-[#f5e3be]/60 bg-[#6b4d33]/90 shadow-lg"
          style={{
            transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
          }}
        />
      </div>

      {/* Right Touch Camera Look Area + Action Buttons */}
      <div className="flex flex-col items-end gap-3">
        <div
          className="pointer-events-auto h-36 w-36 touch-none rounded-2xl border border-[#dfc38e]/20 bg-[#1f291c]/20"
          onPointerDown={(e) => {
            audioManager.unlockAndStart();
            e.currentTarget.setPointerCapture(e.pointerId);
            camOriginRef.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
          }}
          onPointerMove={(e) => {
            if (!camOriginRef.current || camOriginRef.current.id !== e.pointerId) return;
            const dx = e.clientX - camOriginRef.current.x;
            const dy = e.clientY - camOriginRef.current.y;
            camOriginRef.current.x = e.clientX;
            camOriginRef.current.y = e.clientY;
            inputState.cameraYaw -= dx * 0.006;
            inputState.cameraPitch = Math.max(
              0.1,
              Math.min(1.05, inputState.cameraPitch + dy * 0.0045),
            );
          }}
          onPointerUp={(e) => {
            if (camOriginRef.current?.id === e.pointerId) camOriginRef.current = null;
          }}
        >
          <span className="block p-2 text-right text-[10px] text-[#f4ead5]/55">
            Drag to look
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              const next = !sprintActive;
              setSprintActive(next);
              inputState.sprint = next;
            }}
            className={`wood-plaque flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs ${
              sprintActive ? 'ring-2 ring-[#f3d18d]' : ''
            }`}
          >
            <Wind className="h-3.5 w-3.5" />
            {sprintActive ? 'Running' : 'Walk'}
          </button>

          {nearby && (
            <button
              type="button"
              onClick={() => triggerInteractInput()}
              className="wax-seal-btn flex items-center gap-1.5 rounded-full px-5 py-3 text-sm font-medium text-[#fdf6eb]"
            >
              <Sparkles className="h-4 w-4" />
              Interact
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
