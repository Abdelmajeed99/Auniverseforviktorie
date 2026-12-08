import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw, ArrowLeft } from 'lucide-react';
import { DEFAULT_GARDEN_STORY } from '../config/gardenStory';
import { useGameStore } from '../state/useGameStore';
import { daisyBridge, subscribeDaisyBridge } from '../three/props/SpecialDaisy3D';

export function DaisyGameOverlay() {
  const phase = useGameStore((s) => s.phase);
  const setPhase = useGameStore((s) => s.setPhase);
  const [, setTick] = useState(0);

  useEffect(() => {
    return subscribeDaisyBridge(() => setTick((n) => n + 1));
  }, []);

  if (phase !== 'daisy') return null;

  const { daisyPhase, remainingCount, totalCount, lastLine, revealStep } = daisyBridge;
  const { finalLeadIn, finalHeadline, finalSubline } = DEFAULT_GARDEN_STORY.daisyGame;

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between p-5 sm:p-8">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setPhase('playing')}
          className="wood-plaque pointer-events-auto flex items-center gap-2 rounded-full px-4 py-2 text-xs text-[#f6ebd3] transition hover:brightness-110"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Step Back to the Meadow
        </button>

        {daisyPhase === 'plucking' && (
          <div className="wood-plaque rounded-full px-4 py-1.5 text-xs text-[#e9d7b5]">
            {remainingCount} of {totalCount} petals remaining
          </div>
        )}
      </div>

      {/* Center/Bottom Poetic Text */}
      <div className="mx-auto flex max-w-xl flex-col items-center text-center">
        <AnimatePresence mode="wait">
          {daisyPhase === 'plucking' && (
            <motion.div
              key={lastLine ?? 'start'}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="flex flex-col items-center gap-3"
            >
              {lastLine ? (
                <div className="parchment-surface rounded-2xl px-8 py-4 text-[#3b2817]">
                  <p className="font-hand text-3xl sm:text-4xl">{lastLine}</p>
                </div>
              ) : (
                <div className="wood-plaque rounded-xl px-6 py-3 text-sm text-[#f7ecd5]">
                  Click each white petal directly on the 3D daisy...
                </div>
              )}

              <button
                type="button"
                onClick={() => daisyBridge.pluckNextAction?.()}
                className="pointer-events-auto rounded-full border border-[#e7cb95]/50 bg-[#2d2116]/80 px-5 py-2 text-xs text-[#f7ebd1] transition hover:bg-[#3f2e1f]"
              >
                Pluck a Petal ({remainingCount} left)
              </button>
            </motion.div>
          )}

          {daisyPhase === 'last-pause' && (
            <motion.div
              key="pause"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="rounded-full bg-[#1d1711]/70 px-6 py-2.5 text-sm italic text-[#f6ebd3]"
            >
              ...
            </motion.div>
          )}

          {(daisyPhase === 'reblooming' || daisyPhase === 'revealed') && (
            <motion.div
              key="rebloom-text"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9 }}
              className="parchment-surface pointer-events-auto rounded-2xl px-9 py-6 text-[#3b2717]"
            >
              <p className="font-display text-xl italic text-[#5e4028]">
                {finalLeadIn[0]}
              </p>
              {revealStep >= 1 && (
                <motion.p
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-1 font-display text-2xl italic text-[#4d331f]"
                >
                  {finalLeadIn[1]}
                </motion.p>
              )}

              {revealStep >= 2 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.8 }}
                  className="mt-4 border-t border-[#8b6a46]/25 pt-4"
                >
                  <p className="font-hand text-4xl font-bold text-[#8c2d3a] sm:text-5xl">
                    {finalHeadline}
                  </p>
                  <p className="mt-1 font-display text-xl italic text-[#634329]">
                    {finalSubline}
                  </p>
                  <p className="mt-2 text-[11px] tracking-widest text-[#7c5838] uppercase">
                    {DEFAULT_GARDEN_STORY.centralMessage}
                  </p>
                </motion.div>
              )}

              {daisyPhase === 'revealed' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-5 flex flex-wrap items-center justify-center gap-3"
                >
                  <button
                    type="button"
                    onClick={() => daisyBridge.restartAction?.()}
                    className="wax-seal-btn flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-medium text-[#fdf6eb] transition hover:brightness-110"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Play Again
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhase('playing')}
                    className="rounded-full border border-[#7d5939]/40 bg-[#efe0c4] px-5 py-2 text-xs font-medium text-[#4a321f] transition hover:bg-[#e4d0ab]"
                  >
                    Continue Exploring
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
