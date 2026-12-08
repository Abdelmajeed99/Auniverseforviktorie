import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { DEFAULT_GARDEN_STORY } from '../config/gardenStory';
import { useGameStore } from '../state/useGameStore';

export function EndingCinematicOverlay() {
  const phase = useGameStore((s) => s.phase);
  const requestTeleportToEntrance = useGameStore((s) => s.requestTeleportToEntrance);
  const setPhase = useGameStore((s) => s.setPhase);

  const [step, setStep] = useState(0);

  useEffect(() => {
    if (phase !== 'ending') {
      setStep(0);
      return;
    }

    const timers = [
      window.setTimeout(() => setStep(1), 3500),
      window.setTimeout(() => setStep(2), 7500),
      window.setTimeout(() => setStep(3), 11000),
      window.setTimeout(() => setStep(4), 14500),
      window.setTimeout(() => setStep(5), 18500),
    ];

    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [phase]);

  if (phase !== 'ending') return null;

  const { lines, finalHeadline, finalSubline } = DEFAULT_GARDEN_STORY.endingCinematic;

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col items-center justify-end pb-12 px-6">
      <div className="mx-auto max-w-2xl text-center">
        <AnimatePresence mode="wait">
          {step < 4 && (
            <motion.div
              key={`line-${step}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.9 }}
              className="rounded-2xl border border-[#f5d89e]/30 bg-[#231914]/75 px-8 py-5 shadow-2xl"
            >
              <p className="font-display text-2xl italic text-[#fbf0d9] sm:text-3xl">
                {lines[step]}
              </p>
            </motion.div>
          )}

          {step >= 4 && (
            <motion.div
              key="finale-reveal"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.1 }}
              className="parchment-surface pointer-events-auto rounded-2xl px-10 py-8 text-[#3e2918]"
            >
              <p className="font-hand text-4xl font-bold tracking-wide text-[#8c2d3a] sm:text-5xl">
                {finalHeadline}
              </p>
              <p className="mt-2 font-display text-2xl italic text-[#5c3e26]">
                {finalSubline}
              </p>

              {step >= 5 && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 flex flex-wrap items-center justify-center gap-3"
                >
                  <button
                    type="button"
                    onClick={() => requestTeleportToEntrance()}
                    className="wax-seal-btn rounded-full px-6 py-2.5 text-sm font-medium text-[#fdf6eb] transition hover:brightness-110"
                  >
                    Return to Garden Entrance
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhase('playing')}
                    className="rounded-full border border-[#7c5838]/40 bg-[#efe0c4] px-5 py-2.5 text-sm font-medium text-[#4b3421] transition hover:bg-[#e5d1ac]"
                  >
                    Stay at Sunset Overlook
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
