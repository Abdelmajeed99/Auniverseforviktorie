import { motion } from 'framer-motion';
import { Compass, Flower2, ScrollText, X } from 'lucide-react';
import { COLLECTIBLE_FLOWERS, DEFAULT_GARDEN_STORY } from '../config/gardenStory';
import { GARDEN_AREAS } from '../config/gardenWorld';
import { useGameStore } from '../state/useGameStore';
import { inputState } from '../state/useInputStore';

function PressedFlowerIcon({ color, accent, petals }: { color: string; accent: string; petals: number }) {
  return (
    <svg viewBox="0 0 64 64" className="h-14 w-14 shrink-0" aria-hidden="true">
      <path d="M32 58 Q30 42 32 28" stroke="#5c7d48" strokeWidth="2.5" fill="none" />
      <path d="M32 45 Q23 41 20 35 Q27 36 32 42" fill="#6b8f55" />
      {Array.from({ length: Math.min(10, petals) }, (_, i) => {
        const deg = (i / Math.min(10, petals)) * 360;
        return (
          <ellipse
            key={i}
            cx="32"
            cy="16"
            rx="4.5"
            ry="9"
            fill={color}
            stroke="#8a6c4c"
            strokeWidth="0.4"
            transform={`rotate(${deg} 32 26)`}
          />
        );
      })}
      <circle cx="32" cy="26" r="5" fill={accent} />
    </svg>
  );
}

export function BotanicalJournalModal() {
  const activeModal = useGameStore((s) => s.activeModal);
  const journalTab = useGameStore((s) => s.journalTab);
  const openJournal = useGameStore((s) => s.openJournal);
  const closeModal = useGameStore((s) => s.closeModal);
  const collectedFlowers = useGameStore((s) => s.collectedFlowers);
  const discoveredNotes = useGameStore((s) => s.discoveredNotes);
  const discoveredHearts = useGameStore((s) => s.discoveredHearts);
  const visitedAreas = useGameStore((s) => s.visitedAreas);
  const pondTouched = useGameStore((s) => s.pondTouched);
  const butterflyFound = useGameStore((s) => s.butterflyFound);
  const requestTeleportToArea = useGameStore((s) => s.requestTeleportToArea);

  if (activeModal !== 'journal') return null;

  const playerMapX = Math.max(0.06, Math.min(0.94, (inputState.playerX + 60) / 120));
  const playerMapY = Math.max(0.06, Math.min(0.94, (inputState.playerZ + 62) / 122));

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#10140f]/75 p-4 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="leather-book w-full max-w-3xl rounded-2xl p-4 sm:p-6"
      >
        <div className="parchment-surface rounded-xl p-5 text-[#372415] sm:p-7">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#8b6a46]/25 pb-4">
            <div>
              <p className="text-[11px] tracking-widest text-[#7c5838] uppercase">
                Botanical Field Notebook
              </p>
              <h2 className="font-display text-2xl italic sm:text-3xl">
                Viktorie&apos;s Garden Journal
              </h2>
            </div>

            <button
              type="button"
              onClick={closeModal}
              className="rounded-full p-1.5 text-[#6b4c32] hover:bg-[#8c6642]/15"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Notebook Tabs */}
          <div className="mt-4 flex flex-wrap gap-2">
            {[
              { id: 'flowers' as const, label: 'Pressed Flowers', icon: Flower2 },
              { id: 'notes' as const, label: 'Notes & Discoveries', icon: ScrollText },
              { id: 'map' as const, label: 'Parchment Map', icon: Compass },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = journalTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => openJournal(tab.id)}
                  className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'bg-[#6e472b] text-[#fcf4e3]'
                      : 'border border-[#8b6a46]/30 bg-[#f7ebd1]/70 text-[#593d27] hover:bg-[#efe0c0]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab Content */}
          <div className="parchment-scroll mt-5 max-h-[58vh] overflow-y-auto pr-1">
            {journalTab === 'flowers' && (
              <div className="grid gap-3 sm:grid-cols-2">
                {COLLECTIBLE_FLOWERS.map((fl) => {
                  const found = collectedFlowers.includes(fl.id);
                  return (
                    <div
                      key={fl.id}
                      className={`flex items-center gap-3 rounded-xl border p-3.5 ${
                        found
                          ? 'border-[#8b6a46]/35 bg-[#fffaf0]/80'
                          : 'border-dashed border-[#8b6a46]/25 bg-[#e9d8b6]/40 opacity-75'
                      }`}
                    >
                      {found ? (
                        <PressedFlowerIcon
                          color={fl.color}
                          accent={fl.accentColor}
                          petals={fl.petalCount}
                        />
                      ) : (
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-dashed border-[#8b6a46]/35 text-xs text-[#7c5838]">
                          ?
                        </div>
                      )}
                      <div>
                        <p className="font-display text-lg font-semibold leading-tight">
                          {found ? fl.name : fl.isSecret ? 'Secret Blossom' : 'Undiscovered Flower'}
                        </p>
                        <p className="font-hand text-base italic text-[#6d4f34]">
                          {found ? fl.botanicalName : `Blooms in ${fl.areaId.replace('-', ' ')}`}
                        </p>
                        {found && (
                          <p className="mt-1 text-xs text-[#543a24]">{fl.note}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {journalTab === 'notes' && (
              <div className="space-y-4">
                <div>
                  <h3 className="font-display text-lg font-semibold italic">
                    Handwritten Notes ({discoveredNotes.length}/{DEFAULT_GARDEN_STORY.hiddenNotes.length})
                  </h3>
                  <div className="mt-2 space-y-2.5">
                    {DEFAULT_GARDEN_STORY.hiddenNotes.map((n) => {
                      const found = discoveredNotes.includes(n.id);
                      return (
                        <div
                          key={n.id}
                          className="rounded-xl border border-[#8b6a46]/25 bg-[#fffaf0]/65 p-3.5"
                        >
                          <div className="flex items-center justify-between text-xs text-[#7c5838]">
                            <span className="font-semibold">{n.title}</span>
                            <span>{n.locationLabel}</span>
                          </div>
                          <p className="mt-1.5 font-hand text-2xl text-[#362313]">
                            {found ? `"${n.text}"` : 'Still resting somewhere in the garden...'}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded-xl border border-[#8b6a46]/25 bg-[#fffaf0]/65 p-4 text-xs space-y-1.5">
                  <p className="font-semibold uppercase tracking-wider text-[#7c5838]">
                    Garden Moments
                  </p>
                  <p>• Carved Hearts Discovered: {discoveredHearts.length} / 2</p>
                  <p>• Pond Ripples Touched: {pondTouched ? 'Yes ♡' : 'Not yet'}</p>
                  <p>• Azure Butterfly Followed: {butterflyFound ? 'Yes ♡' : 'Not yet'}</p>
                </div>
              </div>
            )}

            {journalTab === 'map' && (
              <div className="flex flex-col items-center">
                <div className="relative aspect-[4/3] w-full max-w-lg overflow-hidden rounded-xl border border-[#8b6a46]/40 bg-[#eedcb9] p-4 shadow-inner">
                  {/* Hand-drawn SVG paths connecting all 6 areas */}
                  <svg viewBox="0 0 100 100" className="h-full w-full" preserveAspectRatio="none">
                    <path
                      d="M50 86 Q49 70 48 56 Q44 42 38 28 Q50 20 64 14"
                      fill="none"
                      stroke="#9e7f59"
                      strokeWidth="1.6"
                      strokeDasharray="2.5 2"
                    />
                    <path
                      d="M48 56 Q62 56 78 57"
                      fill="none"
                      stroke="#9e7f59"
                      strokeWidth="1.3"
                      strokeDasharray="2.5 2"
                    />
                    <path
                      d="M48 56 Q34 50 22 45"
                      fill="none"
                      stroke="#9e7f59"
                      strokeWidth="1.3"
                      strokeDasharray="2.5 2"
                    />
                    {/* Pond */}
                    <ellipse cx="22" cy="45" rx="9" ry="7" fill="#8bb4b8" fillOpacity="0.65" />
                    {/* Sunset Lake */}
                    <path d="M0 0 H100 V9 Q65 13 0 9 Z" fill="#d9955f" fillOpacity="0.55" />
                  </svg>

                  {/* Area Pins (click to walk/travel there gently) */}
                  {GARDEN_AREAS.map((area) => {
                    const visited = visitedAreas.includes(area.id);
                    return (
                      <button
                        key={area.id}
                        type="button"
                        onClick={() => requestTeleportToArea(area.center[0], area.center[1] + 2)}
                        title={`Walk to ${area.name}`}
                        style={{
                          left: `${area.mapPos[0] * 100}%`,
                          top: `${area.mapPos[1] * 100}%`,
                        }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#5e3f27]/50 bg-[#fbf2dd] px-2.5 py-1 text-[10px] font-medium text-[#3b2716] shadow transition hover:scale-105 hover:bg-[#f4dfb6]"
                      >
                        {visited ? '✿ ' : ''}
                        {area.name.replace('The ', '')}
                      </button>
                    );
                  })}

                  {/* Viktorie's Live Position Pin */}
                  <div
                    style={{
                      left: `${playerMapX * 100}%`,
                      top: `${playerMapY * 100}%`,
                    }}
                    className="absolute -translate-x-1/2 -translate-y-1/2"
                    title="You are here"
                  >
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#9b2f3d] text-[9px] text-white shadow ring-2 ring-[#fdf4e3]">
                      ♡
                    </span>
                  </div>
                </div>
                <p className="mt-2.5 text-xs italic text-[#6d4f34]">
                  Click any location on the parchment map to stroll straight there.
                </p>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
