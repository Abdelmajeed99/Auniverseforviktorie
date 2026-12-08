import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, RefreshCw, Stamp } from 'lucide-react';
import { CZECH_TRANSLATIONS } from '../../config/universeConfig';
import { useUniverseStore } from '../../state/useUniverseStore';
import { universeAudio } from '../../audio/UniverseAudio';

export function PostcardScene() {
  const postcard = useUniverseStore((s) => s.config.postcard);
  const language = useUniverseStore((s) => s.language);
  const flipped = useUniverseStore((s) => s.progress.postcardFlipped);
  const setPostcardFlipped = useUniverseStore((s) => s.setPostcardFlipped);
  const goToNextChapter = useUniverseStore((s) => s.goToNextChapter);

  const isCz = language === 'cz';
  const cz = CZECH_TRANSLATIONS.postcard;

  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 10, ry: nx * 12 });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const handleFlip = () => {
    universeAudio.playPaperTurn();
    setPostcardFlipped(!flipped);
  };

  return (
    <div className="universe-scroll fixed inset-0 z-20 flex flex-col items-center justify-center px-4 pb-20 pt-20 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-5 text-center"
      >
        <p className="text-[11px] tracking-[0.28em] uppercase text-[#d6b16b]/85">
          {isCz ? cz.chapterBadge : 'Chapter VI · Correspondence'}
        </p>
        <h2 className="font-display mt-1 text-3xl italic text-[#f6eee3] sm:text-4xl">
          {isCz ? cz.title : postcard.title}
        </h2>
        <p className="mt-1 text-xs text-[#f6eee3]/75 sm:text-sm">
          {isCz ? cz.subtitle : postcard.subtitle}
        </p>
      </motion.div>

      {/* Interactive 3D Flippable & Mouse-Reactive Vintage Postcard */}
      <div
        className="w-full max-w-3xl"
        style={{ perspective: 1600 }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <motion.div
          animate={{
            rotateY: (flipped ? 180 : 0) + tilt.ry,
            rotateX: tilt.rx,
          }}
          transition={{
            rotateY: { type: 'spring', stiffness: 70, damping: 16 },
            rotateX: { type: 'spring', stiffness: 120, damping: 20 },
          }}
          onClick={handleFlip}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleFlip();
            }
          }}
          aria-label={isCz ? 'Interaktivní 3D pohlednice — kliknutím ji otoč' : 'Interactive 3D postcard — click to turn over'}
          className="preserve-3d relative min-h-[500px] w-full cursor-pointer sm:min-h-[455px]"
        >
          {/* FRONT SIDE — Illustrated European / Czech Republic Landscape */}
          <div className="backface-hidden fairytale-parchment absolute inset-0 overflow-hidden rounded-2xl p-3 sm:p-4">
            <div className="relative h-full w-full overflow-hidden rounded-xl border border-[#8a6532]/45 bg-gradient-to-b from-[#0b132b] via-[#2a1732] to-[#531a2f]">
              <svg
                viewBox="0 0 800 460"
                className="h-full w-full object-cover"
                preserveAspectRatio="xMidYMid slice"
              >
                <defs>
                  <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#090e24" />
                    <stop offset="55%" stopColor="#271633" />
                    <stop offset="100%" stopColor="#5e2137" />
                  </linearGradient>
                  <linearGradient id="riverGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#16142c" />
                    <stop offset="100%" stopColor="#0b0e1e" />
                  </linearGradient>
                </defs>

                <rect width="800" height="460" fill="url(#skyGrad)" />

                {/* Crescent Moon & Stars over Bohemia */}
                <circle cx="640" cy="96" r="36" fill="#fbe7ba" fillOpacity="0.88" />
                <circle cx="654" cy="88" r="32" fill="#17122a" />
                {[
                  [90, 62],
                  [165, 48],
                  [235, 92],
                  [320, 56],
                  [410, 72],
                  [490, 44],
                  [560, 88],
                  [725, 64],
                  [130, 134],
                  [280, 128],
                  [445, 118],
                ].map(([sx, sy], i) => (
                  <circle
                    key={i}
                    cx={sx}
                    cy={sy}
                    r={i % 2 === 0 ? 2 : 1.3}
                    fill="#ffeec6"
                    fillOpacity="0.85"
                  />
                ))}

                {/* Distant Prague Castle & Spires Silhouette */}
                <path
                  d="M0 305 L60 290 L110 296 L145 256 L160 218 L175 256 L195 268 L225 224 L240 165 L254 224 L272 252 L292 204 L305 152 L318 204 L348 265 L405 268 L442 230 L454 182 L466 230 L512 262 L568 238 L584 188 L600 238 L660 278 L720 264 L800 288 L800 335 L0 335 Z"
                  fill="#131024"
                />

                {/* Golden Castle & Tower Windows */}
                {[
                  [240, 238],
                  [305, 224],
                  [454, 248],
                  [584, 250],
                  [160, 266],
                ].map(([wx, wy], i) => (
                  <rect
                    key={i}
                    x={wx - 3}
                    y={wy}
                    width="6"
                    height="12"
                    rx="3"
                    fill="#f7cf7c"
                    fillOpacity="0.85"
                  />
                ))}

                {/* Charles-Bridge Inspired Stone Arches */}
                <rect x="0" y="318" width="800" height="28" fill="#1e172a" />
                {[60, 190, 320, 450, 580, 710].map((ax, i) => (
                  <path
                    key={i}
                    d={`M${ax - 44} 346 Q${ax} 312 ${ax + 44} 346 Z`}
                    fill="#0d1020"
                  />
                ))}
                {/* Bridge Warm Street Lanterns */}
                {[95, 225, 355, 485, 615, 745].map((lx, i) => (
                  <g key={`bl-${i}`}>
                    <line x1={lx} y1="305" x2={lx} y2="318" stroke="#d6b16b" strokeWidth="2" />
                    <circle cx={lx} cy="303" r="4" fill="#ffe09e" />
                    <ellipse cx={lx} cy="366" rx="10" ry="3" fill="#f7ca76" fillOpacity="0.24" />
                  </g>
                ))}

                {/* Moonlit Vltava River */}
                <rect x="0" y="346" width="800" height="114" fill="url(#riverGrad)" />
                {[0, 1, 2, 3, 4].map((r) => (
                  <ellipse
                    key={r}
                    cx={635 + (r % 2) * 8}
                    cy={364 + r * 18}
                    rx={36 - r * 4}
                    ry="2.5"
                    fill="#f9dfa4"
                    fillOpacity={0.28 - r * 0.04}
                  />
                ))}
              </svg>

              {/* Vintage Postage Stamp & Postmark Overlay */}
              <div className="absolute right-4 top-4 flex items-center gap-3">
                <div className="hidden items-center gap-1.5 rounded-full border border-[#f5dfa9]/40 bg-[#080b1a]/65 px-3 py-1 text-[10px] tracking-[0.2em] uppercase text-[#f5dfa9] sm:flex">
                  <span>{isCz ? cz.postmarkRoute : postcard.postmarkRoute}</span>
                </div>
                <div className="flex flex-col items-center rounded border-2 border-dashed border-[#f3deb3]/75 bg-[#4a1223]/90 px-2.5 py-2 text-center shadow-lg">
                  <Stamp className="h-4 w-4 text-[#e9c47c]" />
                  <span className="mt-1 text-[8px] font-semibold tracking-widest text-[#f6eee3]">
                    {postcard.stampLabel}
                  </span>
                </div>
              </div>

              {/* Front Caption Bar */}
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/80 via-black/45 to-transparent px-5 pb-4 pt-10">
                <div>
                  <p className="text-[10px] tracking-[0.28em] uppercase text-[#e4c382]">
                    {isCz ? cz.frontLocationLabel : postcard.frontLocationLabel}
                  </p>
                  <p className="font-display text-xl italic text-[#f6eee3] sm:text-2xl">
                    {isCz ? cz.frontCaption : 'Greetings across the night sky'}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d6b16b]/45 bg-[#080b1a]/80 px-3 py-1 text-[11px] text-[#fae7be]">
                  <RefreshCw className="h-3 w-3" /> {isCz ? cz.turnCard : 'Turn postcard'}
                </span>
              </div>
            </div>
          </div>

          {/* BACK SIDE — Handwritten Letter + Address Lines + Signature */}
          <div
            className="backface-hidden fairytale-parchment absolute inset-0 grid grid-cols-1 gap-5 overflow-y-auto rounded-2xl p-5 sm:grid-cols-12 sm:p-7"
            style={{ transform: 'rotateY(180deg)' }}
          >
            {/* Left Side: Handwritten Letter */}
            <div className="flex flex-col justify-between sm:col-span-7 sm:border-r sm:border-[#8a6532]/25 sm:pr-5">
              <div>
                <p className="text-[10px] tracking-[0.26em] uppercase text-[#7f5336]/80">
                  {isCz ? cz.noteHeader : 'Par Avion · Personal Note'}
                </p>
                <div className="font-hand mt-2.5 space-y-2 text-lg leading-snug text-[#2f1a1f] sm:text-[21px]">
                  {(isCz ? cz.letterParagraphs : postcard.letterParagraphs).map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                  {(isCz ? cz.psNote : postcard.psNote) && (
                    <p className="pt-1 text-base italic text-[#5c2c34]">
                      {isCz ? cz.psNote : postcard.psNote}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-3 text-right">
                <p className="font-signature text-2xl text-[#5c162d] sm:text-3xl">
                  {isCz ? cz.signature : postcard.signature}
                </p>
              </div>
            </div>

            {/* Right Side: Stamp & Addressee */}
            <div className="flex flex-col justify-between sm:col-span-5 sm:pl-2">
              <div className="flex items-start justify-between">
                <span className="rounded-full border border-[#8a6532]/35 px-2.5 py-1 text-[9px] tracking-[0.2em] uppercase text-[#7f5336]">
                  {isCz ? cz.postmarkRoute : postcard.postmarkRoute}
                </span>
                <div className="flex h-14 w-12 flex-col items-center justify-center border-2 border-dashed border-[#8a6532]/55 bg-[#421020]/90 p-1 text-center text-[#f6eee3]">
                  <span className="text-[8px] tracking-wider">05·03</span>
                  <span className="mt-0.5 text-[7px] text-[#e6c278]">
                    {isCz ? cz.airmailStamp : 'AIRMAIL'}
                  </span>
                </div>
              </div>

              <div className="my-6 space-y-3">
                {(isCz ? cz.addressLines : postcard.addressLines).map((line, i) => (
                  <div
                    key={i}
                    className="font-hand border-b border-[#8a6532]/30 pb-1 text-2xl text-[#361d22]"
                  >
                    {line}
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between text-[11px] text-[#6d4838]">
                <span>{isCz ? cz.clickFrontHint : 'Click to view front illustration'}</span>
                <RefreshCw className="h-3.5 w-3.5" />
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Controls Below Postcard */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleFlip}
          className="inline-flex items-center gap-2 rounded-full border border-[#d6b16b]/45 bg-[#080b1a]/75 px-5 py-2 text-xs text-[#fae7be] backdrop-blur-md transition hover:border-[#d6b16b]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          {flipped ? (isCz ? cz.flipBack : 'Show Postcard Front') : isCz ? cz.readBack : 'Read Back of Postcard'}
        </button>

        <button
          type="button"
          onClick={() => goToNextChapter()}
          className="inline-flex items-center gap-2 rounded-full bg-[#421020] px-6 py-2 text-xs font-medium text-[#fae8c0] ring-1 ring-[#d6b16b]/55 transition hover:bg-[#5c162d]"
        >
          {isCz ? cz.continueBtn : 'Continue to Final Room'} <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
