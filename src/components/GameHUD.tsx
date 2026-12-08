import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Compass, Volume2, VolumeX, Pause } from 'lucide-react';
import { GARDEN_AREAS } from '../config/gardenWorld';
import { COLLECTIBLE_FLOWERS, DEFAULT_GARDEN_STORY } from '../config/gardenStory';
import { useGameStore } from '../state/useGameStore';
import { triggerInteractInput } from '../state/useInputStore';
import { audioManager } from '../audio/AudioManager';

export function GameHUD() {
  const phase = useGameStore((s) => s.phase);
  const activeModal = useGameStore((s) => s.activeModal);
  const currentArea = useGameStore((s) => s.currentArea);
  const nearby = useGameStore((s) => s.nearbyInteractable);
  const toastText = useGameStore((s) => s.toastText);
  const clearToast = useGameStore((s) => s.clearToast);
  const tutorialDismissed = useGameStore((s) => s.tutorialDismissed);
  const dismissTutorial = useGameStore((s) => s.dismissTutorial);
  const collectedFlowers = useGameStore((s) => s.collectedFlowers);
  const discoveredNotes = useGameStore((s) => s.discoveredNotes);
  const audio = useGameStore((s) => s.audio);
  const setAudioSettings = useGameStore((s) => s.setAudioSettings);
  const openJournal = useGameStore((s) => s.openJournal);
  const togglePause = useGameStore((s) => s.togglePause);
  const isTouchDevice = useGameStore((s) => s.isTouchDevice);

  useEffect(() => {
    if (!toastText) return;
    const t = window.setTimeout(() => clearToast(), 3600);
    return () => window.clearTimeout(t);
  }, [toastText, clearToast]);

  if (phase !== 'playing' || activeModal !== 'none') return null;

  const areaInfo = GARDEN_AREAS.find((a) => a.id === currentArea) ?? GARDEN_AREAS[0];
  const isMuted = audio.musicMuted && audio.sfxMuted;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-6">
      {/* Top Bar: Area Title Plaque & Subtle Garden Tools */}
      <div className="flex items-start justify-between gap-2 sm:gap-4">
        <motion.div
          key={areaInfo.id}
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="wood-plaque max-w-[165px] rounded-xl px-3 py-2 sm:max-w-none sm:px-4 sm:py-2.5"
        >
          <p className="font-display text-base italic leading-tight text-[#f7ebd1] sm:text-xl">
            {areaInfo.name}
          </p>
          <p className="hidden text-[11px] text-[#d9c39b]/85 sm:block">{areaInfo.subtitle}</p>
        </motion.div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => openJournal('flowers')}
            title="Botanical Journal & Map (J)"
            className="wood-plaque flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs text-[#f4e6c8] transition hover:brightness-110"
          >
            <BookOpen className="h-4 w-4 text-[#e2bc7d]" />
            <span className="hidden sm:inline">Journal</span>
            <span className="rounded-full bg-[#322215] px-1.5 py-0.5 text-[10px] text-[#e7cb97]">
              {collectedFlowers.length}/{COLLECTIBLE_FLOWERS.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => openJournal('map')}
            title="Garden Map"
            className="wood-plaque flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs text-[#f4e6c8] transition hover:brightness-110"
          >
            <Compass className="h-4 w-4 text-[#e2bc7d]" />
            <span className="hidden md:inline">Map</span>
          </button>

          <button
            type="button"
            onClick={() => {
              audioManager.unlockAndStart();
              const nextMuted = !isMuted;
              setAudioSettings({ musicMuted: nextMuted, sfxMuted: nextMuted });
              audioManager.updateSettings({
                masterVolume: audio.masterVolume,
                musicMuted: nextMuted,
                sfxMuted: nextMuted,
              });
            }}
            title={isMuted ? 'Unmute Sound' : 'Mute Sound'}
            className="wood-plaque rounded-xl p-2 text-[#f4e6c8] transition hover:brightness-110"
          >
            {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4 text-[#e2bc7d]" />}
          </button>

          <button
            type="button"
            onClick={() => togglePause()}
            title="Pause Menu (ESC)"
            className="wood-plaque flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs text-[#f4e6c8] transition hover:brightness-110"
          >
            <Pause className="h-4 w-4 text-[#e2bc7d]" />
            <span className="hidden sm:inline">Menu</span>
          </button>
        </div>
      </div>

      {/* Beginning Tutorial Card */}
      <AnimatePresence>
        {!tutorialDismissed && (
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            className="parchment-surface pointer-events-auto max-w-[260px] self-start rounded-xl p-3 text-[#3b2919] sm:max-w-xs sm:p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="font-display text-lg font-semibold italic">
                Exploring Viktorie&apos;s Garden
              </p>
              <button
                type="button"
                onClick={dismissTutorial}
                className="text-xs font-medium text-[#7c5838] underline"
              >
                Got it
              </button>
            </div>
            {isTouchDevice ? (
              <ul className="mt-2 space-y-1 text-xs text-[#543a24]">
                <li>• <strong>Left thumb</strong>: Walk gently along paths</li>
                <li>• <strong>Right screen</strong>: Drag to look around</li>
                <li>• <strong>Wooden button</strong>: Inspect notes &amp; flowers</li>
              </ul>
            ) : (
              <ul className="mt-2 space-y-1 text-xs text-[#543a24]">
                <li>• <strong>WASD</strong>: Walk &nbsp;·&nbsp; <strong>Shift</strong>: Run</li>
                <li>• <strong>Mouse drag / double-click</strong>: Look around</li>
                <li>• <strong>E</strong>: Interact &nbsp;·&nbsp; <strong>J</strong>: Journal &amp; Map &nbsp;·&nbsp; <strong>ESC</strong>: Pause</li>
              </ul>
            )}
            <p className="mt-2 border-t border-[#8b6a46]/20 pt-1.5 text-[11px] italic text-[#6d4f35]">
              Follow the paths to discover notes ({discoveredNotes.length}/
              {DEFAULT_GARDEN_STORY.hiddenNotes.length}), the Special Daisy, and the Sunset Lake.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Center: Toast Notification + Contextual Wooden Interaction Prompt */}
      <div className="flex flex-col items-center gap-3 pb-2">
        <AnimatePresence>
          {toastText && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="parchment-surface rounded-full px-5 py-2 text-sm font-medium text-[#3b2919]"
            >
              {toastText}
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {nearby && (
            <motion.button
              type="button"
              key={nearby.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              onClick={() => triggerInteractInput()}
              className="wood-plaque pointer-events-auto flex items-center gap-3 rounded-2xl px-5 py-3 text-left transition hover:scale-[1.02]"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#dfc189]/50 bg-[#2d1e12] font-display text-sm font-bold text-[#f7e7c5]">
                E
              </span>
              <div>
                <p className="font-display text-lg leading-tight text-[#fbf0d9]">
                  {nearby.label}
                </p>
                {nearby.sublabel && (
                  <p className="text-[11px] text-[#dcc296]/80">{nearby.sublabel}</p>
                )}
              </div>
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
