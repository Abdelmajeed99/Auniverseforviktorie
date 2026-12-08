import { motion } from 'framer-motion';
import { useGameStore } from '../state/useGameStore';

export function LoadingScreen() {
  const phase = useGameStore((s) => s.phase);
  const progress = useGameStore((s) => s.loadingProgress);
  const setFallback2DMode = useGameStore((s) => s.setFallback2DMode);
  const setPhase = useGameStore((s) => s.setPhase);

  if (phase !== 'loading') return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#182217] px-6 text-[#f4ead5]">
      {/* Soft radial botanical ambiance */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(124, 152, 92, 0.16), rgba(24, 34, 23, 0.96) 72%)',
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="relative z-10 flex max-w-md flex-col items-center text-center"
      >
        {/* Botanical Illustration SVG Crest */}
        <svg
          viewBox="0 0 180 140"
          className="mb-6 h-32 w-44 text-[#e9d5aa]"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M35 96 C55 72, 72 62, 90 62 C108 62, 125 72, 145 96"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeOpacity="0.55"
          />
          <path
            d="M90 118 L90 54"
            stroke="#8bb174"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M90 92 C76 86, 66 76, 63 66 C74 68, 84 77, 90 88 Z"
            fill="#6c9258"
            fillOpacity="0.8"
          />
          <path
            d="M90 84 C104 78, 114 68, 117 58 C106 60, 96 69, 90 80 Z"
            fill="#7da466"
            fillOpacity="0.85"
          />
          {/* Daisy Petals */}
          {Array.from({ length: 12 }, (_, idx) => {
            const angle = idx * 30;
            return (
              <ellipse
                key={idx}
                cx="90"
                cy="31"
                rx="5.5"
                ry="16"
                fill="#fbf6ea"
                fillOpacity="0.92"
                transform={`rotate(${angle} 90 48)`}
              />
            );
          })}
          <circle cx="90" cy="48" r="8.5" fill="#eab94f" />
          <circle cx="90" cy="48" r="5" fill="#d99a2e" fillOpacity="0.45" />
          {/* Delicate corner flourishes */}
          <circle cx="42" cy="44" r="2.2" fill="#e8a6b2" />
          <circle cx="138" cy="44" r="2.2" fill="#b49fd3" />
        </svg>

        <p className="font-display text-2xl italic tracking-wide text-[#f6ebd3] sm:text-3xl">
          Preparing a little world for Viktorie...
        </p>
        <p className="mt-2 text-sm text-[#cbbda0]/80">
          Planting wildflowers, tuning the breeze, and lighting the garden lanterns
        </p>

        {/* Botanical Progress Line */}
        <div className="mt-7 h-1.5 w-64 overflow-hidden rounded-full bg-[#2e3b2b]">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-[#87a86e] via-[#d9ba7b] to-[#e9a8b4]"
            initial={{ width: '12%' }}
            animate={{ width: `${Math.max(20, progress)}%` }}
            transition={{ ease: 'easeOut', duration: 0.45 }}
          />
        </div>

        <button
          type="button"
          onClick={() => {
            setFallback2DMode(true);
            setPhase('opening');
          }}
          className="mt-8 text-xs tracking-wider text-[#cbbda0]/65 underline underline-offset-4 transition hover:text-[#f4ead5]"
        >
          Open Illustrated Storybook Mode (Low-Hardware Fallback)
        </button>
      </motion.div>
    </div>
  );
}
