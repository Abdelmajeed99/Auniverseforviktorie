import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Compass, Flower2, Sparkles, Volume2, X } from 'lucide-react';
import {
  CZECH_TRANSLATIONS,
  PERSONAL_GARDEN_DETAILS_CZ,
} from '../../config/universeConfig';
import { useUniverseStore } from '../../state/useUniverseStore';
import { universeAudio } from '../../audio/UniverseAudio';

function DistanceSkyIllustration({
  fromLabel,
  toLabel,
}: {
  fromLabel: string;
  toLabel: string;
}) {
  return (
    <div className="my-3 overflow-hidden rounded-xl border border-[#8a6532]/30 bg-gradient-to-b from-[#0b1128] via-[#17183b] to-[#341326] p-3 text-[#f6eee3] shadow-inner">
      <svg viewBox="0 0 420 124" className="h-22 w-full" fill="none">
        {/* Background stars */}
        {[
          [35, 22],
          [88, 16],
          [148, 34],
          [210, 14],
          [268, 28],
          [332, 18],
          [384, 30],
          [185, 58],
          [242, 52],
        ].map(([x, y], idx) => (
          <circle
            key={idx}
            cx={x}
            cy={y}
            r={idx % 2 === 0 ? 1.6 : 1.1}
            fill="#f7e3b5"
            fillOpacity="0.8"
          />
        ))}

        {/* Subtle Pyramid / Crescent Horizon on Left (Egypt) */}
        <path
          d="M28 106 L52 72 L76 106 Z"
          fill="#261a2d"
          stroke="#d6b16b"
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        <path
          d="M66 106 L84 82 L102 106 Z"
          fill="#1d1424"
          stroke="#d6b16b"
          strokeOpacity="0.35"
          strokeWidth="1"
        />
        <path
          d="M36 44 C30 46, 27 52, 29 58 C31 64, 38 66, 44 63 C38 62, 34 57, 34 52 C34 48, 36 46, 39 44 Z"
          fill="#e7c37c"
          fillOpacity="0.85"
        />

        {/* Subtle Bohemian Spires Silhouette on Right (Czech Republic) */}
        <path
          d="M322 106 L322 84 L329 66 L336 84 L336 106 M344 106 L344 78 L352 56 L360 78 L360 106 M368 106 L368 86 L376 70 L384 86 L384 106"
          stroke="#d6b16b"
          strokeOpacity="0.48"
          strokeWidth="1.2"
          fill="#1b1830"
        />

        {/* Glowing Golden Connecting Arc */}
        <path
          d="M64 88 Q210 10 352 74"
          stroke="#d6b16b"
          strokeWidth="1.6"
          strokeDasharray="4 4"
          strokeOpacity="0.85"
        />

        {/* Animated Star Sparkle Traveling Along Path */}
        <circle cx="64" cy="88" r="4" fill="#e8c47a" />
        <circle cx="352" cy="74" r="4" fill="#d89ab0" />
        <circle cx="208" cy="40" r="3" fill="#fff3d1">
          <animateMotion dur="4.2s" repeatCount="indefinite" path="M64 88 Q210 10 352 74" />
        </circle>

        {/* Labels */}
        <text
          x="64"
          y="121"
          textAnchor="middle"
          fill="#e8c47a"
          fontSize="10"
          fontFamily="Lora, Georgia, serif"
        >
          {fromLabel}
        </text>
        <text
          x="352"
          y="121"
          textAnchor="middle"
          fill="#e2b6c4"
          fontSize="10"
          fontFamily="Lora, Georgia, serif"
        >
          {toLabel}
        </text>
      </svg>
    </div>
  );
}

export function GardenOverlay() {
  const garden = useUniverseStore((s) => s.config.garden);
  const language = useUniverseStore((s) => s.language);
  const bloomedIds = useUniverseStore((s) => s.progress.bloomedFlowerIds);
  const activeFlowerId = useUniverseStore((s) => s.activeFlowerId);
  const selectFlower = useUniverseStore((s) => s.selectFlower);
  const bloomFlower = useUniverseStore((s) => s.bloomFlower);
  const setGardenTargetPos = useUniverseStore((s) => s.setGardenTargetPos);
  const goToChapter = useUniverseStore((s) => s.goToChapter);

  const isCz = language === 'cz';
  const cz = CZECH_TRANSLATIONS.garden;

  const activeFlower = garden.flowers.find((f) => f.id === activeFlowerId) ?? null;
  const activeFlowerCz = activeFlower ? cz.flowers[activeFlower.id] : undefined;
  const activeDetails = activeFlower
    ? isCz && PERSONAL_GARDEN_DETAILS_CZ[activeFlower.id]
      ? PERSONAL_GARDEN_DETAILS_CZ[activeFlower.id]
      : activeFlower.personalDetails
    : undefined;

  const bloomedCount = garden.flowers.filter((f) => bloomedIds.includes(f.id)).length;
  const allBloomed = bloomedCount >= garden.flowers.length;

  const handleBookmarkClick = (flowerId: string) => {
    const f = garden.flowers.find((x) => x.id === flowerId);
    if (!f) return;
    universeAudio.playFlowerBloom(f.soundProfile);
    bloomFlower(f.id, f.soundProfile);
    setGardenTargetPos([f.position[0], f.position[1]]);
  };

  const handleNextFlower = () => {
    if (!activeFlower) return;
    const idx = garden.flowers.findIndex((f) => f.id === activeFlower.id);
    const next = garden.flowers[(idx + 1) % garden.flowers.length];
    if (next) handleBookmarkClick(next.id);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between px-4 pb-16 pt-16 sm:px-6 sm:pt-20">
      {/* Top Garden Header & Flower Bookmarks */}
      <div className="flex flex-col items-center gap-3">
        <div className="text-center">
          <p className="text-[11px] tracking-[0.26em] uppercase text-[#d6b16b]/85">
            {isCz
              ? `${cz.chapterBadgePrefix} · ${cz.bloomedWord} ${bloomedCount} ${cz.ofWord} ${garden.flowers.length} ${cz.flowersWord}`
              : `Chapter II · ${bloomedCount} of ${garden.flowers.length} Flowers Bloomed`}
          </p>
          <h2 className="font-display mt-0.5 text-2xl italic text-[#f6eee3] drop-shadow-[0_4px_16px_rgba(0,0,0,0.85)] sm:text-4xl">
            {isCz ? cz.title : garden.title}
          </h2>
          <p className="mt-1 hidden max-w-lg text-xs text-[#f6eee3]/75 sm:block">
            {isCz ? cz.guideHint : garden.guideHint}
          </p>
        </div>

        {/* Clickable Flower Guide Ribbon (horizontal scroll on narrow phones, wrapped pill on wider screens) */}
        <div className="pointer-events-auto flex max-w-[calc(100vw-1.5rem)] flex-nowrap items-center gap-1.5 overflow-x-auto rounded-2xl border border-[#d6b16b]/20 bg-[#080b1a]/75 px-2.5 py-1.5 backdrop-blur-md sm:max-w-full sm:flex-wrap sm:justify-center sm:rounded-full sm:px-3">
          {garden.flowers.map((flower, i) => {
            const isBloomed = bloomedIds.includes(flower.id);
            const isActive = activeFlowerId === flower.id;
            const czFlower = cz.flowers[flower.id];
            const chipTitle =
              isCz && czFlower
                ? czFlower.shortTitle
                : flower.title.replace(/^Flower [IVX]+\s*[—-]\s*/, '');
            return (
              <button
                key={flower.id}
                type="button"
                onClick={() => handleBookmarkClick(flower.id)}
                className={`flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs transition ${
                  isActive
                    ? 'bg-[#d6b16b]/25 text-[#fae8be] ring-1 ring-[#d6b16b]/65'
                    : isBloomed
                      ? 'bg-white/10 text-[#f6eee3]'
                      : 'text-[#f6eee3]/70 hover:bg-white/5 hover:text-[#f6eee3]'
                }`}
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{
                    backgroundColor: isBloomed ? flower.petalColor : '#7a738a',
                    boxShadow: isBloomed ? `0 0 8px ${flower.glowColor}` : 'none',
                  }}
                />
                <span className="max-w-[125px] truncate">
                  {i + 1}. {chipTitle}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Flower Message Folio */}
      <div className="flex flex-col items-center gap-3">
        <AnimatePresence>
          {activeFlower && (
            <motion.div
              key={activeFlower.id}
              initial={{ opacity: 0, y: 22, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.97 }}
              transition={{ duration: 0.35 }}
              className="fairytale-parchment pointer-events-auto relative flex max-h-[65vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl p-5 sm:p-6"
            >
              <button
                type="button"
                onClick={() => selectFlower(null)}
                aria-label={isCz ? cz.closeAria : 'Close flower message'}
                className="absolute right-4 top-4 rounded-full p-1.5 text-[#5c3a32]/70 transition hover:bg-[#8a6532]/15 hover:text-[#2b1a1d]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="universe-scroll min-h-0 flex-1 pr-1">
                <div className="flex items-center gap-2 text-xs tracking-[0.2em] uppercase text-[#7f5336]">
                  <Flower2 className="h-3.5 w-3.5" style={{ color: activeFlower.petalColor }} />
                  <span>
                    {isCz && activeFlowerCz ? activeFlowerCz.subtitle : activeFlower.subtitle}
                  </span>
                </div>

                <h3 className="font-display mt-1 text-2xl italic text-[#381421] sm:text-3xl">
                  {isCz && activeFlowerCz ? activeFlowerCz.title : activeFlower.title}
                </h3>

                {activeFlower.hasDistanceMap && (
                  <DistanceSkyIllustration
                    fromLabel={isCz ? cz.distanceFrom : activeFlower.distanceFrom || 'Egypt'}
                    toLabel={isCz ? cz.distanceTo : activeFlower.distanceTo || 'Czech Republic'}
                  />
                )}

                <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#322023] sm:text-[15px]">
                  {(isCz && activeFlowerCz ? activeFlowerCz.message : activeFlower.message).map(
                    (para, idx) => (
                      <p key={idx}>{para}</p>
                    ),
                  )}
                </div>

                {activeDetails && activeDetails.length > 0 && (
                  <div className="mt-4 grid gap-2 border-t border-[#8a6532]/20 pt-3 sm:grid-cols-2">
                    {activeDetails.map((detail, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-[#8a6532]/25 bg-[#ede0c6]/70 px-3 py-2"
                      >
                        <p className="text-[10px] font-semibold tracking-wider uppercase text-[#7f5336]">
                          {detail.label}
                        </p>
                        <p className="font-hand mt-0.5 text-lg leading-snug text-[#3d1621]">
                          {detail.value}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-4 flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[#8a6532]/25 pt-3">
                <button
                  type="button"
                  onClick={() => universeAudio.playFlowerBloom(activeFlower.soundProfile)}
                  className="inline-flex items-center gap-1.5 text-xs text-[#6f4830] hover:text-[#421020]"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  {isCz ? cz.hearChime : 'Hear blossom chime'}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => selectFlower(null)}
                    className="min-h-[36px] rounded-full border border-[#8a6532]/30 px-4 py-1.5 text-xs text-[#4b2d22] hover:bg-[#8a6532]/10"
                  >
                    {isCz ? cz.keepWandering : 'Keep wandering'}
                  </button>
                  <button
                    type="button"
                    onClick={handleNextFlower}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-[#421020] px-4 py-1.5 text-xs text-[#fae8c0] hover:bg-[#58162c]"
                  >
                    {isCz ? cz.nextFlower : 'Next flower'} <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hint or Chapter Complete CTA */}
        {!activeFlower && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="pointer-events-auto flex flex-wrap items-center justify-center gap-3 rounded-full border border-[#d6b16b]/25 bg-[#080b1a]/75 px-4 py-2 text-xs text-[#f6eee3]/80 backdrop-blur-md"
          >
            <Compass className="h-3.5 w-3.5 text-[#d6b16b]" />
            <span>
              {allBloomed
                ? isCz
                  ? cz.allBloomedHint
                  : 'Every blossom in the garden has opened for you.'
                : isCz
                  ? cz.defaultHint
                  : 'Click the meadow to wander, drag to look around, or tap a flower to bloom.'}
            </span>
            {allBloomed && (
              <button
                type="button"
                onClick={() => goToChapter('constellation')}
                className="inline-flex items-center gap-1 rounded-full bg-[#d6b16b]/25 px-3 py-1 text-xs font-medium text-[#fae7be] ring-1 ring-[#d6b16b]/60 hover:bg-[#d6b16b]/40"
              >
                <Sparkles className="h-3 w-3" /> {isCz ? cz.lookUpCta : 'Look up at March 5th Sky'}
              </button>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
