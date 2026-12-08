import { useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Compass, Flower2, Heart, Mail, Pause, Sparkles } from 'lucide-react';
import { COLLECTIBLE_FLOWERS, DEFAULT_GARDEN_STORY } from '../config/gardenStory';
import { GARDEN_AREAS } from '../config/gardenWorld';
import { useGameStore } from '../state/useGameStore';
import { audioManager } from '../audio/AudioManager';

/**
 * Illustrated 2D Storybook Garden Mode (Section 13 Fallback):
 * Ensures Viktorie can explore every area, discover every note, play the petal-by-petal
 * "He Loves Me..." Daisy game, read the Personal Letter & Garden Book, and send the
 * 14-day secret letter even on devices where WebGL is unavailable or disabled.
 */
export function FallbackGarden2D() {
  const currentArea = useGameStore((s) => s.currentArea);
  const setCurrentArea = useGameStore((s) => s.setCurrentArea);
  const openNoteModal = useGameStore((s) => s.openNoteModal);
  const openMessageModal = useGameStore((s) => s.openMessageModal);
  const openPersonalLetter = useGameStore((s) => s.openPersonalLetter);
  const openGardenBook = useGameStore((s) => s.openGardenBook);
  const openMailboxModal = useGameStore((s) => s.openMailboxModal);
  const openJournal = useGameStore((s) => s.openJournal);
  const collectFlower = useGameStore((s) => s.collectFlower);
  const collectedFlowers = useGameStore((s) => s.collectedFlowers);
  const discoverHeart = useGameStore((s) => s.discoverHeart);
  const triggerWishingTree = useGameStore((s) => s.triggerWishingTree);
  const triggerFountainWish = useGameStore((s) => s.triggerFountainWish);
  const triggerPondTouch = useGameStore((s) => s.triggerPondTouch);
  const triggerComplimentFlower = useGameStore((s) => s.triggerComplimentFlower);
  const triggerComfortCorner = useGameStore((s) => s.triggerComfortCorner);
  const triggerSpecialButterfly = useGameStore((s) => s.triggerSpecialButterfly);
  const togglePause = useGameStore((s) => s.togglePause);
  const setPhase = useGameStore((s) => s.setPhase);
  const incrementDaisyCompleted = useGameStore((s) => s.incrementDaisyCompleted);

  const [daisyOpen, setDaisyOpen] = useState(false);
  const [petalsLeft, setPetalsLeft] = useState(12);
  const [daisyStepText, setDaisyStepText] = useState<string | null>(null);
  const [daisyRebloomed, setDaisyRebloomed] = useState(false);
  const [complimentIdx, setComplimentIdx] = useState(0);

  const area = GARDEN_AREAS.find((a) => a.id === currentArea) ?? GARDEN_AREAS[0];
  const areaFlowers = COLLECTIBLE_FLOWERS.filter((f) => f.areaId === currentArea);

  const pluckFallbackPetal = () => {
    audioManager.unlockAndStart();
    if (petalsLeft <= 0) return;
    const next = petalsLeft - 1;
    const lovesMe = (12 - next) % 2 === 1;
    audioManager.playPetalPluck(lovesMe);
    setPetalsLeft(next);
    setDaisyStepText(lovesMe ? 'He loves me...' : 'He loves me not...');
    if (next === 0) {
      window.setTimeout(() => {
        audioManager.playMagicBloom();
        setDaisyRebloomed(true);
        incrementDaisyCompleted();
      }, 950);
    }
  };

  return (
    <div className="fixed inset-0 z-10 overflow-y-auto bg-gradient-to-b from-[#233222] via-[#2c3b27] to-[#231d19] p-4 text-[#f5ebd6] sm:p-8">
      <div className="mx-auto max-w-4xl space-y-6 pb-16">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] tracking-widest text-[#d7be8f] uppercase">
              Storybook Mode · {area.name}
            </p>
            <h1 className="font-display text-3xl italic text-[#fbf0d9]">
              A Garden Only for Viktorie
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => openJournal('flowers')}
              className="wood-plaque flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs"
            >
              <BookOpen className="h-4 w-4 text-[#e2bc7d]" /> Journal ({collectedFlowers.length}/
              {COLLECTIBLE_FLOWERS.length})
            </button>
            <button
              type="button"
              onClick={togglePause}
              className="wood-plaque flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs"
            >
              <Pause className="h-4 w-4 text-[#e2bc7d]" /> Menu
            </button>
          </div>
        </div>

        {/* Area Switcher */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-6">
          {GARDEN_AREAS.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => {
                audioManager.unlockAndStart();
                setCurrentArea(a.id);
              }}
              className={`rounded-xl border px-3 py-2.5 text-left text-xs transition ${
                currentArea === a.id
                  ? 'border-[#e6c486] bg-[#58412b] text-[#fdf4e2]'
                  : 'border-[#c4a678]/25 bg-[#1e271c]/70 text-[#d8c9a8] hover:bg-[#2f3b2b]'
              }`}
            >
              <Compass className="mb-1 h-3.5 w-3.5 text-[#e2bc7d]" />
              <div className="font-display text-sm italic leading-tight">
                {a.name.replace('The ', '')}
              </div>
            </button>
          ))}
        </div>

        {/* Area Storybook Card */}
        <motion.div
          key={area.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="parchment-surface rounded-2xl p-6 text-[#382515] sm:p-8"
        >
          <h2 className="font-display text-3xl italic">{area.name}</h2>
          <p className="mt-1 text-sm text-[#6b4d33]">{area.subtitle}</p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {currentArea === 'entrance' && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    openMessageModal({
                      badge: "Viktorie's Garden",
                      title: 'Welcome Sign & Oak Plaque',
                      lines: [
                        ...DEFAULT_GARDEN_STORY.opening.noteLines,
                        DEFAULT_GARDEN_STORY.entrance.plaqueText,
                      ],
                    })
                  }
                  className="rounded-xl border border-[#8b6a46]/30 bg-[#fffaf0]/80 p-4 text-left hover:bg-[#f8ebd0]"
                >
                  <p className="font-display text-lg font-semibold">Read Welcome Plaque</p>
                  <p className="text-xs text-[#6d4f34]">Carved beside the stone gate</p>
                </button>
                <button
                  type="button"
                  onClick={() => triggerFountainWish()}
                  className="rounded-xl border border-[#8b6a46]/30 bg-[#fffaf0]/80 p-4 text-left hover:bg-[#f8ebd0]"
                >
                  <p className="font-display text-lg font-semibold">Toss Coin into Fountain</p>
                  <p className="text-xs text-[#6d4f34]">Make a quiet wish</p>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    discoverHeart('heart-entrance', DEFAULT_GARDEN_STORY.entrance.hiddenHeartText)
                  }
                  className="rounded-xl border border-[#8b6a46]/30 bg-[#fffaf0]/80 p-4 text-left hover:bg-[#f8ebd0]"
                >
                  <p className="font-display text-lg font-semibold">Inspect Carved Heart ♡</p>
                  <p className="text-xs text-[#6d4f34]">Tucked near the archway</p>
                </button>
                <button
                  type="button"
                  onClick={() => openNoteModal('note-1')}
                  className="rounded-xl border border-[#8b6a46]/30 bg-[#fffaf0]/80 p-4 text-left hover:bg-[#f8ebd0]"
                >
                  <p className="font-display text-lg font-semibold">Hidden Note #1</p>
                  <p className="text-xs text-[#6d4f34]">Note Under the Archway</p>
                </button>
              </>
            )}

            {currentArea === 'meadow' && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setDaisyOpen(true);
                    setPetalsLeft(12);
                    setDaisyStepText(null);
                    setDaisyRebloomed(false);
                  }}
                  className="wax-seal-btn rounded-xl p-4 text-left text-[#fdf6eb]"
                >
                  <p className="font-display text-xl font-semibold">
                    Play &ldquo;He Loves Me, He Loves Me Not&rdquo; ✿
                  </p>
                  <p className="text-xs text-[#fae5d4]">The glowing Special Daisy</p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerComplimentFlower(complimentIdx);
                    setComplimentIdx((i) => i + 1);
                  }}
                  className="rounded-xl border border-[#8b6a46]/30 bg-[#fffaf0]/80 p-4 text-left hover:bg-[#f8ebd0]"
                >
                  <p className="font-display text-lg font-semibold">Touch Compliment Flower</p>
                  <p className="text-xs text-[#6d4f34]">Blush rose blossom</p>
                </button>
                <button
                  type="button"
                  onClick={() => triggerSpecialButterfly()}
                  className="rounded-xl border border-[#8b6a46]/30 bg-[#fffaf0]/80 p-4 text-left hover:bg-[#f8ebd0]"
                >
                  <p className="font-display text-lg font-semibold">Follow the Azure Butterfly</p>
                  <p className="text-xs text-[#6d4f34]">Leads to a secret message</p>
                </button>
                <button
                  type="button"
                  onClick={() => openNoteModal('note-2')}
                  className="rounded-xl border border-[#8b6a46]/30 bg-[#fffaf0]/80 p-4 text-left hover:bg-[#f8ebd0]"
                >
                  <p className="font-display text-lg font-semibold">Hidden Note #2</p>
                  <p className="text-xs text-[#6d4f34]">Sunlit Meadow Basket</p>
                </button>
              </>
            )}

            {currentArea === 'wishing-tree' && (
              <>
                <button
                  type="button"
                  onClick={() => triggerWishingTree()}
                  className="rounded-xl border border-[#8b6a46]/30 bg-[#fffaf0]/80 p-4 text-left hover:bg-[#f8ebd0]"
                >
                  <p className="font-display text-lg font-semibold">Touch the Ancient Wishing Tree</p>
                  <p className="text-xs text-[#6d4f34]">&ldquo;Everyone deserves a little wish.&rdquo;</p>
                </button>
                <button
                  type="button"
                  onClick={() => openGardenBook()}
                  className="rounded-xl border border-[#8b6a46]/30 bg-[#fffaf0]/80 p-4 text-left hover:bg-[#f8ebd0]"
                >
                  <p className="font-display text-lg font-semibold">Open the Personal Garden Book</p>
                  <p className="text-xs text-[#6d4f34]">Resting on the wooden bench</p>
                </button>
                <button
                  type="button"
                  onClick={() => triggerComfortCorner()}
                  className="rounded-xl border border-[#8b6a46]/30 bg-[#fffaf0]/80 p-4 text-left hover:bg-[#f8ebd0]"
                >
                  <p className="font-display text-lg font-semibold">Visit Comfort Corner</p>
                  <p className="text-xs text-[#6d4f34]">&ldquo;Having a difficult day?&rdquo;</p>
                </button>
                <button
                  type="button"
                  onClick={() => openNoteModal('note-3')}
                  className="rounded-xl border border-[#8b6a46]/30 bg-[#fffaf0]/80 p-4 text-left hover:bg-[#f8ebd0]"
                >
                  <p className="font-display text-lg font-semibold">Hidden Note #3</p>
                  <p className="text-xs text-[#6d4f34]">Pinned on an Ancient Oak</p>
                </button>
              </>
            )}

            {currentArea === 'pond' && (
              <>
                <button
                  type="button"
                  onClick={() => triggerPondTouch(-25, -5.8)}
                  className="rounded-xl border border-[#8b6a46]/30 bg-[#fffaf0]/80 p-4 text-left hover:bg-[#f8ebd0]"
                >
                  <p className="font-display text-lg font-semibold">Touch the Pond Water</p>
                  <p className="text-xs text-[#6d4f34]">Create gentle ripples</p>
                </button>
                <button
                  type="button"
                  onClick={() => openNoteModal('note-4')}
                  className="rounded-xl border border-[#8b6a46]/30 bg-[#fffaf0]/80 p-4 text-left hover:bg-[#f8ebd0]"
                >
                  <p className="font-display text-lg font-semibold">Hidden Note #4</p>
                  <p className="text-xs text-[#6d4f34]">Resting Beside Still Water</p>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    discoverHeart('heart-secret', DEFAULT_GARDEN_STORY.difficultHiddenHeartText)
                  }
                  className="rounded-xl border border-[#8b6a46]/30 bg-[#fffaf0]/80 p-4 text-left hover:bg-[#f8ebd0]"
                >
                  <p className="font-display text-lg font-semibold">Search Behind the Mossy Rocks ♡</p>
                  <p className="text-xs text-[#6d4f34]">A hidden heart waits nearby</p>
                </button>
              </>
            )}

            {currentArea === 'letterbox' && (
              <>
                <button
                  type="button"
                  onClick={() => openMailboxModal()}
                  className="wax-seal-btn rounded-xl p-4 text-left text-[#fdf6eb]"
                >
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    <p className="font-display text-xl font-semibold">Open the Secret Letterbox</p>
                  </div>
                  <p className="text-xs text-[#fae5d4]">Send a 14-day encrypted letter</p>
                </button>
                <button
                  type="button"
                  onClick={() => openPersonalLetter()}
                  className="rounded-xl border border-[#8b6a46]/30 bg-[#fffaf0]/80 p-4 text-left hover:bg-[#f8ebd0]"
                >
                  <p className="font-display text-lg font-semibold">Read Letter on the Wooden Desk</p>
                  <p className="text-xs text-[#6d4f34]">A personal letter waiting for Viktorie</p>
                </button>
                <button
                  type="button"
                  onClick={() => openNoteModal('note-5')}
                  className="rounded-xl border border-[#8b6a46]/30 bg-[#fffaf0]/80 p-4 text-left hover:bg-[#f8ebd0]"
                >
                  <p className="font-display text-lg font-semibold">Hidden Note #5</p>
                  <p className="text-xs text-[#6d4f34]">Tucked Beneath the Pergola</p>
                </button>
              </>
            )}

            {currentArea === 'sunset' && (
              <button
                type="button"
                onClick={() => setPhase('ending')}
                className="wax-seal-btn sm:col-span-2 rounded-xl p-5 text-left text-[#fdf6eb]"
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5" />
                  <p className="font-display text-2xl font-semibold">
                    Sit on the Sunset Overlook Bench
                  </p>
                </div>
                <p className="mt-1 text-xs text-[#fae5d4]">
                  Watch golden hour settle across the lake &amp; experience the final sequence
                </p>
              </button>
            )}

            {/* Area Collectible Flowers */}
            {areaFlowers.map((fl) => {
              const collected = collectedFlowers.includes(fl.id);
              return (
                <button
                  key={fl.id}
                  type="button"
                  disabled={collected}
                  onClick={() => collectFlower(fl.id, fl.name)}
                  className="flex items-center gap-3 rounded-xl border border-[#8b6a46]/30 bg-[#fffaf0]/75 p-4 text-left disabled:opacity-60 hover:bg-[#f8ebd0]"
                >
                  <Flower2 className="h-5 w-5 text-[#8c3240]" />
                  <div>
                    <p className="font-display text-base font-semibold">
                      {collected ? `${fl.name} (Pressed ✓)` : `Collect ${fl.name}`}
                    </p>
                    <p className="text-xs text-[#6d4f34]">{fl.botanicalName}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Interactive 2D Daisy Sub-panel */}
        {daisyOpen && (
          <div className="parchment-surface rounded-2xl p-6 text-center text-[#3b2716]">
            <h3 className="font-display text-2xl italic">He Loves Me, He Loves Me Not</h3>
            {!daisyRebloomed ? (
              <div className="mt-4 flex flex-col items-center gap-4">
                <svg viewBox="0 0 120 120" className="h-36 w-36">
                  {Array.from({ length: 12 }, (_, i) => {
                    const visible = i < petalsLeft;
                    return visible ? (
                      <ellipse
                        key={i}
                        cx="60"
                        cy="26"
                        rx="7"
                        ry="20"
                        fill="#fffdf8"
                        stroke="#c7b597"
                        transform={`rotate(${i * 30} 60 60)`}
                      />
                    ) : null;
                  })}
                  <circle cx="60" cy="60" r="14" fill="#f0c14b" />
                </svg>
                {daisyStepText && <p className="font-hand text-3xl">{daisyStepText}</p>}
                <button
                  type="button"
                  onClick={pluckFallbackPetal}
                  className="wax-seal-btn rounded-full px-6 py-2.5 text-sm text-[#fdf6eb]"
                >
                  Pluck Petal ({petalsLeft} remaining)
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-2">
                <Heart className="mx-auto h-7 w-7 text-[#8e2f3d]" />
                <p className="font-display text-xl italic">Well, Viktorie... I think we both know the answer.</p>
                <p className="font-hand text-4xl font-bold text-[#8c2d3a]">HE LOVES YOU, VIKTORIE. ♡</p>
                <p className="font-display text-lg italic">Always.</p>
                <button
                  type="button"
                  onClick={() => {
                    setPetalsLeft(12);
                    setDaisyStepText(null);
                    setDaisyRebloomed(false);
                  }}
                  className="mt-3 rounded-full border border-[#8b6a46]/40 px-4 py-1.5 text-xs"
                >
                  Play Again
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
