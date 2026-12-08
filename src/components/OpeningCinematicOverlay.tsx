import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { DEFAULT_GARDEN_STORY } from '../config/gardenStory';
import { useGameStore } from '../state/useGameStore';
import { audioManager } from '../audio/AudioManager';

export function OpeningCinematicOverlay() {
  const phase = useGameStore((s) => s.phase);
  const setPhase = useGameStore((s) => s.setPhase);
  const setHasUserInteracted = useGameStore((s) => s.setHasUserInteracted);

  const [step, setStep] = useState(0);

  useEffect(() => {
    if (phase !== 'opening') {
      setStep(0);
      return;
    }

    const t1 = window.setTimeout(() => setStep(1), 1600);
    const t2 = window.setTimeout(() => setStep(2), 4000);
    const t3 = window.setTimeout(() => setStep(3), 6500);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [phase]);

  if (phase !== 'opening') return null;

  const enterGarden = () => {
    audioManager.unlockAndStart();
    audioManager.playDiscoverChime();
    setHasUserInteracted();
    setPhase('playing');
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between p-6 sm:p-10">
      {/* Top Row: Optional Skip Intro */}
      <div className="flex items-center justify-between gap-3">
        <div className="truncate rounded-full border border-[#e3c792]/35 bg-[#1e261c]/70 px-3 py-1.5 text-[10px] tracking-widest text-[#e9d7b5] uppercase backdrop-blur-xs sm:px-4 sm:text-xs">
          A Garden Only for Viktorie
        </div>
        <button
          type="button"
          onClick={enterGarden}
          className="pointer-events-auto wood-plaque shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[11px] font-medium tracking-wider text-[#f3e6ca] uppercase transition hover:brightness-110 sm:px-4 sm:text-xs"
        >
          Skip Intro →
        </button>
      </div>

      {/* Center Story Beats */}
      <div className="mx-auto flex max-w-xl flex-col items-center text-center">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="sign"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.7 }}
              className="wood-plaque rounded-xl px-8 py-5"
            >
              <p className="font-display text-3xl italic text-[#f8ebd0] sm:text-4xl">
                {DEFAULT_GARDEN_STORY.opening.signTitle}
              </p>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key="note-1"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.7 }}
              className="parchment-surface rounded-xl px-8 py-5 text-[#3e2b1b]"
            >
              <p className="font-hand text-3xl sm:text-4xl">
                "{DEFAULT_GARDEN_STORY.opening.noteLines[0]}"
              </p>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="note-2"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.7 }}
              className="parchment-surface rounded-xl px-8 py-5 text-[#3e2b1b]"
            >
              <p className="font-hand text-2xl sm:text-3xl">
                "{DEFAULT_GARDEN_STORY.opening.noteLines[1]}"
              </p>
            </motion.div>
          )}

          {step >= 3 && (
            <motion.div
              key="shall-we"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7 }}
              className="parchment-surface pointer-events-auto flex flex-col items-center rounded-2xl px-9 py-6 text-[#3a2819]"
            >
              <p className="font-display text-3xl italic sm:text-4xl">
                {DEFAULT_GARDEN_STORY.opening.gatePrompt}
              </p>
              <p className="mt-1.5 text-xs tracking-wide text-[#6b5038]">
                The garden gate is open for you, Viktorie.
              </p>
              <button
                type="button"
                onClick={enterGarden}
                className="wax-seal-btn mt-5 rounded-full px-7 py-2.5 font-display text-lg tracking-wide text-[#fdf6eb] transition hover:scale-[1.03]"
              >
                Step Inside the Garden ♡
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Whisper */}
      <div className="text-center text-xs tracking-wide text-[#f2e5c9]/80">
        Click &quot;Step Inside&quot; or &quot;Skip Intro&quot; to awaken music &amp; garden sounds
      </div>
    </div>
  );
}
