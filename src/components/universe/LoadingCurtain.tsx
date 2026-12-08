import { AnimatePresence, motion } from 'framer-motion';
import { CZECH_TRANSLATIONS } from '../../config/universeConfig';
import { useUniverseStore } from '../../state/useUniverseStore';

export function LoadingCurtain() {
  const isLoaded = useUniverseStore((s) => s.isLoaded);
  const progress = useUniverseStore((s) => s.loadingProgress);
  const language = useUniverseStore((s) => s.language);
  const siteTitle = useUniverseStore((s) => s.config.siteTitle);
  const tagline = useUniverseStore((s) => s.config.tagline);
  const setLoaded = useUniverseStore((s) => s.setLoaded);

  const isCz = language === 'cz';

  return (
    <AnimatePresence>
      {!isLoaded && (
        <motion.div
          key="universe-loading-curtain"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: 'easeInOut' }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6 text-center"
          style={{
            background:
              'radial-gradient(circle at 50% 38%, rgba(66, 16, 32, 0.55), rgba(8, 11, 26, 0.99) 70%)',
          }}
        >
          {/* Celestial Fairytale Emblem */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7 }}
            className="mb-6"
          >
            <svg viewBox="0 0 180 180" className="h-32 w-32 sm:h-36 sm:w-36" fill="none">
              <circle
                cx="90"
                cy="90"
                r="76"
                stroke="#d6b16b"
                strokeOpacity="0.35"
                strokeWidth="1"
                strokeDasharray="3 5"
              />
              <circle cx="90" cy="90" r="60" stroke="#c98698" strokeOpacity="0.4" strokeWidth="1" />
              {/* Crescent Moon & Botanical Blossom */}
              <path
                d="M95 44 C73 48, 59 68, 63 92 C67 116, 88 131, 112 126 C95 123, 82 108, 82 88 C82 68, 93 52, 108 45 C103 44, 99 44, 95 44 Z"
                fill="#d6b16b"
                fillOpacity="0.82"
              />
              {Array.from({ length: 8 }, (_, idx) => {
                const a = idx * 45;
                return (
                  <ellipse
                    key={idx}
                    cx="106"
                    cy="74"
                    rx="4"
                    ry="11"
                    fill="#f6eee3"
                    fillOpacity="0.82"
                    transform={`rotate(${a} 106 86)`}
                  />
                );
              })}
              <circle cx="106" cy="86" r="5" fill="#d6b16b" />
              <circle cx="48" cy="54" r="2" fill="#b8a3d8" />
              <circle cx="136" cy="122" r="2.2" fill="#e9c888" />
              <circle cx="54" cy="128" r="1.8" fill="#c98698" />
            </svg>
          </motion.div>

          <h1 className="font-display max-w-xl text-2xl italic tracking-wide text-[#f6eee3] sm:text-4xl">
            {isCz ? CZECH_TRANSLATIONS.common.siteTitle : siteTitle}
          </h1>
          <p className="mt-3 max-w-md text-sm italic leading-relaxed text-[#d6b16b]/90 sm:text-base">
            “{isCz ? CZECH_TRANSLATIONS.common.tagline : tagline}”
          </p>

          {/* Progress filament */}
          <div className="mt-8 h-1 w-64 overflow-hidden rounded-full bg-white/10">
            <motion.div
              className="h-full rounded-full"
              style={{
                background: 'linear-gradient(90deg, #c98698, #d6b16b, #b8a3d8)',
              }}
              initial={{ width: '10%' }}
              animate={{ width: `${Math.max(18, progress)}%` }}
              transition={{ duration: 0.4 }}
            />
          </div>

          <button
            type="button"
            onClick={() => setLoaded(true)}
            className="mt-6 text-xs tracking-[0.2em] uppercase text-[#f6eee3]/55 underline-offset-4 transition hover:text-[#d6b16b] hover:underline"
          >
            {isCz ? CZECH_TRANSLATIONS.common.loadingStepIn : 'Step into the starlight'}
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
