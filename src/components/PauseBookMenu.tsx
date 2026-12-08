import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Compass,
  Keyboard,
  Lock,
  Monitor,
  Play,
  Sliders,
  Volume2,
  X,
} from 'lucide-react';
import { GRAPHICS_PRESETS, type GraphicsQuality } from '../config/graphicsPresets';
import { useGameStore } from '../state/useGameStore';
import { audioManager } from '../audio/AudioManager';

export function PauseBookMenu() {
  const phase = useGameStore((s) => s.phase);
  const togglePause = useGameStore((s) => s.togglePause);
  const requestTeleportToEntrance = useGameStore((s) => s.requestTeleportToEntrance);
  const audio = useGameStore((s) => s.audio);
  const setAudioSettings = useGameStore((s) => s.setAudioSettings);
  const graphicsQuality = useGameStore((s) => s.graphicsQuality);
  const setGraphicsQuality = useGameStore((s) => s.setGraphicsQuality);
  const fallback2DMode = useGameStore((s) => s.fallback2DMode);
  const setFallback2DMode = useGameStore((s) => s.setFallback2DMode);

  const [tab, setTab] = useState<'main' | 'controls' | 'sound' | 'graphics'>('main');

  if (phase !== 'paused') return null;

  const updateAudio = (patch: Partial<typeof audio>) => {
    setAudioSettings(patch);
    audioManager.updateSettings({ ...audio, ...patch });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f140e]/75 p-4 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="leather-book w-full max-w-2xl rounded-2xl p-4 sm:p-6"
      >
        <div className="parchment-surface rounded-xl p-6 text-[#382415] sm:p-8">
          <div className="flex items-start justify-between border-b border-[#8b6a46]/25 pb-4">
            <div>
              <p className="text-[11px] tracking-widest text-[#7d5839] uppercase">
                Garden Book · Paused
              </p>
              <h2 className="font-display text-3xl italic">Viktorie&apos;s Garden</h2>
            </div>
            <button
              type="button"
              onClick={togglePause}
              className="rounded-full p-1.5 text-[#6b4c32] hover:bg-[#8c6642]/15"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-[190px_1fr]">
            {/* Left Book Index */}
            <div className="space-y-2 border-b border-[#8b6a46]/20 pb-4 sm:border-b-0 sm:border-r sm:pb-0 sm:pr-4">
              <button
                type="button"
                onClick={togglePause}
                className="wax-seal-btn flex w-full items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-[#fdf6eb]"
              >
                <Play className="h-4 w-4" /> Resume
              </button>

              {[
                { id: 'controls' as const, label: 'Controls', icon: Keyboard },
                { id: 'sound' as const, label: 'Sound Settings', icon: Volume2 },
                { id: 'graphics' as const, label: 'Graphics', icon: Monitor },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-left text-xs font-medium transition ${
                      tab === item.id
                        ? 'bg-[#6c462b] text-[#fcf4e3]'
                        : 'hover:bg-[#8b6a46]/12 text-[#4c3420]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => requestTeleportToEntrance()}
                className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-left text-xs font-medium text-[#4c3420] hover:bg-[#8b6a46]/12"
              >
                <Compass className="h-4 w-4" />
                Return to Entrance
              </button>
            </div>

            {/* Right Book Page */}
            <div className="min-h-[210px]">
              {tab === 'main' && (
                <div className="space-y-3">
                  <p className="font-hand text-3xl text-[#7a313c]">
                    &ldquo;Take your time, pretty girl.&rdquo;
                  </p>
                  <p className="text-sm leading-relaxed text-[#4b3522]">
                    Every corner of this garden holds something gentle for you — hidden notes,
                    pressed wildflowers, a wish beneath the ancient tree, and a secret mailbox by
                    the cottage.
                  </p>
                  <div className="pt-4 text-[11px] text-[#7a5b3e]">
                    Choose a chapter on the left to adjust controls, sound, or graphics.
                  </div>
                </div>
              )}

              {tab === 'controls' && (
                <div className="space-y-3 text-xs leading-relaxed text-[#452f1d]">
                  <p className="font-display text-lg font-semibold italic">Desktop Controls</p>
                  <ul className="space-y-1">
                    <li>• <strong>W / A / S / D</strong> or Arrow Keys: Walk through the garden</li>
                    <li>• <strong>Mouse Drag</strong> or Double-click canvas: Rotate camera</li>
                    <li>• <strong>Mouse Wheel</strong>: Adjust camera distance</li>
                    <li>• <strong>Shift</strong>: Run lightly</li>
                    <li>• <strong>E</strong>: Interact with flowers, notes, water &amp; mailbox</li>
                    <li>• <strong>J</strong>: Open Botanical Journal &amp; Parchment Map</li>
                    <li>• <strong>ESC</strong>: Open / Close Garden Book</li>
                  </ul>
                  <p className="pt-2 font-display text-lg font-semibold italic">Mobile Controls</p>
                  <p>
                    Left thumb virtual joystick to move, drag the right side to look around, and
                    tap the wooden prompt button to interact.
                  </p>
                </div>
              )}

              {tab === 'sound' && (
                <div className="space-y-4 text-sm">
                  <p className="font-display text-xl italic">Garden Soundscape</p>

                  <div>
                    <div className="flex justify-between text-xs text-[#6a4c32]">
                      <span>Master Volume</span>
                      <span>{Math.round(audio.masterVolume * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.02}
                      value={audio.masterVolume}
                      onChange={(e) => updateAudio({ masterVolume: Number(e.target.value) })}
                      className="mt-1.5 w-full accent-[#7c4034]"
                    />
                  </div>

                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#8b6a46]/25 bg-[#fffaf0]/60 px-4 py-2.5 text-xs">
                    <span>Soft Instrumental Music</span>
                    <input
                      type="checkbox"
                      checked={!audio.musicMuted}
                      onChange={(e) => updateAudio({ musicMuted: !e.target.checked })}
                      className="h-4 w-4 accent-[#7c4034]"
                    />
                  </label>

                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#8b6a46]/25 bg-[#fffaf0]/60 px-4 py-2.5 text-xs">
                    <span>Birdsong, Wind, Water &amp; Footsteps</span>
                    <input
                      type="checkbox"
                      checked={!audio.sfxMuted}
                      onChange={(e) => updateAudio({ sfxMuted: !e.target.checked })}
                      className="h-4 w-4 accent-[#7c4034]"
                    />
                  </label>
                </div>
              )}

              {tab === 'graphics' && (
                <div className="space-y-3 text-xs">
                  <p className="font-display text-xl italic">Visual Quality</p>
                  <div className="space-y-2">
                    {(['low', 'medium', 'high'] as GraphicsQuality[]).map((presetKey) => {
                      const info = GRAPHICS_PRESETS[presetKey];
                      const active = graphicsQuality === presetKey && !fallback2DMode;
                      return (
                        <button
                          key={presetKey}
                          type="button"
                          onClick={() => {
                            setFallback2DMode(false);
                            setGraphicsQuality(presetKey);
                          }}
                          className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
                            active
                              ? 'border-[#7c4034] bg-[#f8ecd2] font-semibold'
                              : 'border-[#8b6a46]/25 bg-[#fffaf0]/50 hover:bg-[#f6e8cc]'
                          }`}
                        >
                          <div>
                            <p className="text-sm">{info.label}</p>
                            <p className="text-[11px] font-normal text-[#6d4f34]">
                              {info.description}
                            </p>
                          </div>
                          {active && <Sliders className="h-4 w-4 text-[#7c4034]" />}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setFallback2DMode(!fallback2DMode);
                      togglePause();
                    }}
                    className="mt-2 text-xs font-medium text-[#6d4f34] underline"
                  >
                    {fallback2DMode
                      ? 'Switch Back to Full 3D Garden'
                      : 'Switch to 2D Storybook Fallback Mode'}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Discreet Private Recipient Portal Link */}
          <div className="mt-5 flex items-center justify-between border-t border-[#8b6a46]/20 pt-3 text-[11px] text-[#7a5b3e]">
            <span>Made exclusively for Viktorie ♡</span>
            <a
              href="/recipient"
              className="flex items-center gap-1 text-[#7a5b3e] underline underline-offset-4 hover:text-[#4e331e]"
            >
              <Lock className="h-3 w-3" /> Private Recipient Portal
            </a>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
