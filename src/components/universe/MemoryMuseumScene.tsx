import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Camera,
  HeartHandshake,
  MessageCircleHeart,
  Music,
  Quote,
  Smile,
  Sparkles,
  X,
} from 'lucide-react';
import {
  CZECH_TRANSLATIONS,
  PERSONAL_MUSEUM_SLOTS,
  type MemoryCategory,
  type MemoryFrameItem,
} from '../../config/universeConfig';
import { useUniverseStore } from '../../state/useUniverseStore';
import { loadMediaDataUrl } from '../../utils/mediaStorage';
import { universeAudio } from '../../audio/UniverseAudio';

const CATEGORY_META: Record<MemoryCategory, { label: string; icon: typeof Camera }> = {
  photo: { label: 'Photograph', icon: Camera },
  conversation: { label: 'Conversation', icon: MessageCircleHeart },
  'inside-joke': { label: 'Inside Joke', icon: Smile },
  'favorite-song': { label: 'Favorite Song', icon: Music },
  'funny-moment': { label: 'Funny Moment', icon: Sparkles },
  quote: { label: 'Words She Said', icon: Quote },
  detail: { label: 'Little Detail', icon: HeartHandshake },
};

function getLocalizedMemoryCopy(mem: MemoryFrameItem, isCz: boolean) {
  if (!isCz) {
    return {
      title: mem.title,
      dateLabel: mem.dateLabel,
      caption: mem.caption,
      handwrittenNote: mem.handwrittenNote,
      polaroidCaption: mem.polaroidCaption,
      personalLine: mem.personalLine,
    };
  }

  const slotMap: Record<
    string,
    {
      titleCz?: string;
      dateLabelCz?: string;
      captionCz?: string;
      handwrittenNoteCz?: string;
      polaroidCaptionCz?: string;
      personalLineCz?: string;
    }
  > = {
    'mem-1': PERSONAL_MUSEUM_SLOTS.chatScreenshot,
    'mem-2': PERSONAL_MUSEUM_SLOTS.insideJoke,
    'mem-3': PERSONAL_MUSEUM_SLOTS.favoriteSong,
    'mem-4': PERSONAL_MUSEUM_SLOTS.wordsSheSaid,
    'mem-5': PERSONAL_MUSEUM_SLOTS.photo,
    'mem-6': PERSONAL_MUSEUM_SLOTS.littleDetail,
  };

  const czSlot = slotMap[mem.id];
  return {
    title: czSlot?.titleCz || mem.title,
    dateLabel: czSlot?.dateLabelCz || mem.dateLabel,
    caption: czSlot?.captionCz || mem.caption,
    handwrittenNote: czSlot?.handwrittenNoteCz || mem.handwrittenNote,
    polaroidCaption: czSlot?.polaroidCaptionCz || mem.polaroidCaption,
    personalLine: czSlot?.personalLineCz || mem.personalLine,
  };
}

function VintageMotifArt({
  motif,
  accentTone,
}: {
  motif: MemoryFrameItem['illustrationMotif'];
  accentTone: MemoryFrameItem['accentTone'];
}) {
  const bgMap: Record<MemoryFrameItem['accentTone'], string> = {
    gold: 'from-[#1a1628] via-[#2c1f29] to-[#472c21]',
    rose: 'from-[#1d1122] via-[#3c1727] to-[#5b2434]',
    lavender: 'from-[#11152c] via-[#251f47] to-[#3a264d]',
    burgundy: 'from-[#1c0c15] via-[#3f1120] to-[#591a2d]',
  };

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br ${bgMap[accentTone]} p-6`}
    >
      <svg viewBox="0 0 220 160" className="h-full w-full max-w-[220px]" fill="none">
        <rect
          x="10"
          y="10"
          width="200"
          height="140"
          rx="4"
          stroke="#d6b16b"
          strokeOpacity="0.32"
          strokeDasharray="3 4"
        />
        {motif === 'stars' && (
          <>
            <path d="M50 112 Q110 42 170 96" stroke="#d6b16b" strokeOpacity="0.55" strokeDasharray="3 4" />
            <circle cx="50" cy="112" r="4.5" fill="#e6c37a" />
            <circle cx="170" cy="96" r="4.5" fill="#d89ab0" />
            <circle cx="110" cy="48" r="2.5" fill="#fff2d2" />
            <path
              d="M150 34 C140 37, 136 47, 140 56 C144 65, 155 68, 163 63 C154 61, 148 54, 148 46 C148 41, 150 37, 154 34 Z"
              fill="#d6b16b"
              fillOpacity="0.75"
            />
          </>
        )}
        {motif === 'music' && (
          <>
            <circle cx="110" cy="80" r="38" stroke="#b8a3d8" strokeOpacity="0.48" strokeWidth="1.5" />
            <circle cx="110" cy="80" r="26" stroke="#d6b16b" strokeOpacity="0.4" />
            <circle cx="110" cy="80" r="7" fill="#d6b16b" fillOpacity="0.85" />
            <path d="M126 52 L126 88 C126 93 120 96 116 94" stroke="#f6eee3" strokeWidth="2" />
          </>
        )}
        {motif === 'letter' && (
          <>
            <rect x="52" y="42" width="116" height="76" rx="4" fill="#f5e9d3" fillOpacity="0.14" stroke="#d6b16b" strokeOpacity="0.6" />
            <path d="M52 46 L110 86 L168 46" stroke="#d6b16b" strokeOpacity="0.65" />
            <circle cx="110" cy="86" r="8" fill="#c98698" fillOpacity="0.85" />
          </>
        )}
        {motif === 'train' && (
          <>
            <path d="M24 114 L196 114" stroke="#d6b16b" strokeOpacity="0.45" />
            <path
              d="M52 114 L52 78 L62 56 L72 78 L72 114 M96 114 L96 66 L110 40 L124 66 L124 114 M144 114 L144 82 L154 62 L164 82 L164 114"
              stroke="#e5c78a"
              strokeOpacity="0.65"
              strokeWidth="1.4"
              fill="#171222"
            />
            <circle cx="166" cy="40" r="9" fill="#f5deb0" fillOpacity="0.72" />
          </>
        )}
        {motif === 'laugh' && (
          <>
            {[0, 1, 2, 3, 4].map((i) => (
              <circle
                key={i}
                cx={66 + i * 22}
                cy={80 + (i % 2 === 0 ? -12 : 12)}
                r={7 + (i % 3) * 3}
                stroke="#e2a5b4"
                strokeOpacity="0.65"
                strokeWidth="1.4"
              />
            ))}
            <path d="M56 105 Q110 128 164 105" stroke="#d6b16b" strokeOpacity="0.6" strokeWidth="1.5" />
          </>
        )}
        {(motif === 'tea' || motif === 'lantern') && (
          <>
            <ellipse cx="110" cy="112" rx="42" ry="7" stroke="#d6b16b" strokeOpacity="0.55" />
            <path d="M84 82 C84 106, 136 106, 136 82 Z" fill="#f6eee3" fillOpacity="0.16" stroke="#e4c382" strokeOpacity="0.7" />
            <path d="M136 85 C148 85, 148 98, 134 98" stroke="#e4c382" strokeOpacity="0.7" />
            <path d="M102 68 Q98 58 104 50 M116 66 Q120 56 114 48" stroke="#c98698" strokeOpacity="0.65" strokeLinecap="round" />
          </>
        )}
      </svg>
    </div>
  );
}

function MemoryImageDisplay({ memory }: { memory: MemoryFrameItem }) {
  const [resolvedUrl, setResolvedUrl] = useState<string | null>(memory.imageUrl ?? null);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setImgFailed(false);
    if (memory.imageUrl) {
      setResolvedUrl(memory.imageUrl);
      return;
    }
    if (memory.imageDataId) {
      void loadMediaDataUrl(memory.imageDataId).then((url) => {
        if (active && url) setResolvedUrl(url);
      });
    } else {
      setResolvedUrl(null);
    }
    return () => {
      active = false;
    };
  }, [memory.imageDataId, memory.imageUrl]);

  if (resolvedUrl && !imgFailed) {
    return (
      <img
        src={resolvedUrl}
        alt={memory.title}
        onError={() => setImgFailed(true)}
        className="h-full w-full object-cover"
      />
    );
  }
  return <VintageMotifArt motif={memory.illustrationMotif} accentTone={memory.accentTone} />;
}

export function MemoryMuseumScene() {
  const museum = useUniverseStore((s) => s.config.museum);
  const language = useUniverseStore((s) => s.language);
  const openedIds = useUniverseStore((s) => s.progress.openedMemoryIds);
  const activeMemoryId = useUniverseStore((s) => s.activeMemoryId);
  const openMemory = useUniverseStore((s) => s.openMemory);
  const goToChapter = useUniverseStore((s) => s.goToChapter);

  const isCz = language === 'cz';
  const cz = CZECH_TRANSLATIONS.museum;

  const [filter, setFilter] = useState<'all' | MemoryCategory>('all');

  const filtered =
    filter === 'all'
      ? museum.memories
      : museum.memories.filter((m) => m.category === filter);

  const activeMemory = museum.memories.find((m) => m.id === activeMemoryId) ?? null;
  const activeCopy = activeMemory ? getLocalizedMemoryCopy(activeMemory, isCz) : null;

  const handleOpenFrame = (mem: MemoryFrameItem) => {
    universeAudio.playPaperTurn();
    openMemory(mem.id);
  };

  const getCategoryLabel = (cat: MemoryCategory) =>
    isCz ? cz.categories[cat] : CATEGORY_META[cat].label;

  return (
    <div className="universe-scroll fixed inset-0 z-20 px-4 pb-24 pt-20 sm:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <p className="text-[11px] tracking-[0.28em] uppercase text-[#d6b16b]/85">
            {isCz ? cz.chapterBadge : 'Chapter V · Curated Archive'}
          </p>
          <h2 className="font-display mt-1 text-3xl italic text-[#f6eee3] sm:text-5xl">
            {isCz ? cz.title : museum.title}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[#f6eee3]/75">
            {isCz ? cz.subtitle : museum.subtitle}
          </p>
        </motion.div>

        {/* Category Filter Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`rounded-full px-3.5 py-1.5 text-xs transition ${
              filter === 'all'
                ? 'bg-[#d6b16b]/25 text-[#fae8c0] ring-1 ring-[#d6b16b]/55'
                : 'border border-white/15 bg-[#080b1a]/60 text-[#f6eee3]/70 hover:text-[#f6eee3]'
            }`}
          >
            {isCz ? `${cz.allFrames} (${museum.memories.length})` : `All Frames (${museum.memories.length})`}
          </button>
          {(Object.keys(CATEGORY_META) as MemoryCategory[]).map((cat) => {
            const count = museum.memories.filter((m) => m.category === cat).length;
            if (count === 0) return null;
            const Icon = CATEGORY_META[cat].icon;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs transition ${
                  filter === cat
                    ? 'bg-[#d6b16b]/25 text-[#fae8c0] ring-1 ring-[#d6b16b]/55'
                    : 'border border-white/15 bg-[#080b1a]/60 text-[#f6eee3]/70 hover:text-[#f6eee3]'
                }`}
              >
                <Icon className="h-3 w-3 text-[#d6b16b]" />
                <span>{getCategoryLabel(cat)}</span>
              </button>
            );
          })}
        </div>

        {/* Gallery Wall of Antique Frames + Handwritten Side Annotations */}
        <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((mem, idx) => {
            const meta = CATEGORY_META[mem.category];
            const Icon = meta.icon;
            const copy = getLocalizedMemoryCopy(mem, isCz);
            const catLabel = getCategoryLabel(mem.category);
            const isVisited = openedIds.includes(mem.id);
            const isPhoto = mem.category === 'photo';
            const songSubtitle =
              mem.category === 'favorite-song' && mem.songTitle && mem.songArtist
                ? `${mem.songTitle} · ${mem.songArtist}`
                : copy.dateLabel;
            const tiltClass = isPhoto
              ? 'rotate-1 hover:rotate-0'
              : idx % 2 === 0
                ? 'md:-rotate-1'
                : 'md:rotate-1';

            return (
              <motion.article
                key={mem.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: Math.min(0.4, idx * 0.06) }}
                className="group flex flex-col gap-3"
              >
                {/* Framed Exhibit (Polaroid style for photos, brass museum frame for others) */}
                {isPhoto ? (
                  <button
                    type="button"
                    onClick={() => handleOpenFrame(mem)}
                    className={`relative overflow-hidden rounded-sm border border-[#dfd2bc] bg-[#fcf7ed] px-3 pt-3 pb-4 text-left shadow-[0_24px_54px_rgba(0,0,0,0.68)] transition duration-300 hover:-translate-y-1.5 ${tiltClass}`}
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#d6c6ac]">
                      <MemoryImageDisplay memory={mem} />

                      <div className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-[#080b1a]/80 px-2.5 py-1 text-[10px] tracking-wider uppercase text-[#fae8c0] backdrop-blur-sm">
                        <Icon className="h-3 w-3 text-[#d6b16b]" />
                        {catLabel}
                      </div>

                      <div className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-black/65 via-transparent to-transparent p-3 opacity-85 transition group-hover:opacity-100">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d6b16b]/45 bg-[#080b1a]/85 px-3 py-1 text-[11px] text-[#f9e7be]">
                          <BookOpen className="h-3 w-3 text-[#d6b16b]" />
                          {isVisited
                            ? isCz
                              ? cz.reopenPolaroid
                              : 'Reopen Polaroid'
                            : isCz
                              ? cz.openPolaroid
                              : 'Open Polaroid'}
                        </span>
                      </div>
                    </div>

                    {/* Handwritten Polaroid Caption on Wide Bottom Chin */}
                    <div className="mt-3 flex items-end justify-between gap-2 px-1 pt-0.5 text-[#361c22]">
                      <div className="min-w-0">
                        <p className="font-hand truncate text-2xl leading-tight">
                          {copy.polaroidCaption || copy.title}
                        </p>
                        <p className="mt-0.5 text-[10px] tracking-wider uppercase text-[#7f5336]/80">
                          {copy.dateLabel}
                        </p>
                      </div>
                      {isVisited && (
                        <span className="shrink-0 text-xs text-[#8f4c38]" title="✦">
                          ✦
                        </span>
                      )}
                    </div>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleOpenFrame(mem)}
                    className={`relative overflow-hidden rounded-xl border-4 border-[#6c4f2b] bg-[#16101b] p-2.5 text-left shadow-[0_22px_50px_rgba(0,0,0,0.65)] ring-1 ring-[#d6b16b]/45 transition duration-300 hover:-translate-y-1.5 hover:ring-[#d6b16b] ${tiltClass}`}
                  >
                    {/* Inner gold matting */}
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded border border-[#d6b16b]/35">
                      <MemoryImageDisplay memory={mem} />

                      {/* Category Badge */}
                      <div className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-[#080b1a]/80 px-2.5 py-1 text-[10px] tracking-wider uppercase text-[#fae8c0] backdrop-blur-sm">
                        <Icon className="h-3 w-3 text-[#d6b16b]" />
                        {catLabel}
                      </div>

                      {/* Open Frame Prompt on Hover */}
                      <div className="absolute inset-0 flex items-end justify-center bg-gradient-to-t from-black/75 via-transparent to-transparent p-3 opacity-85 transition group-hover:opacity-100">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d6b16b]/45 bg-[#080b1a]/85 px-3 py-1 text-[11px] text-[#f9e7be]">
                          <BookOpen className="h-3 w-3 text-[#d6b16b]" />
                          {isVisited
                            ? isCz
                              ? cz.reopenFrame
                              : 'Reopen album page'
                            : isCz
                              ? cz.openFrame
                              : 'Open album frame'}
                        </span>
                      </div>
                    </div>

                    {/* Brass museum nameplate */}
                    <div className="mt-2.5 flex items-center justify-between gap-2 px-1">
                      <div className="min-w-0">
                        <h3 className="font-display truncate text-lg italic text-[#f6eee3]">
                          {copy.title}
                        </h3>
                        <p className="truncate text-[11px] text-[#d6b16b]/75">{songSubtitle}</p>
                      </div>
                      {isVisited && (
                        <span className="shrink-0 text-xs text-[#d6b16b]" title="✦">
                          ✦
                        </span>
                      )}
                    </div>
                  </button>
                )}

                {/* Handwritten Margin Annotation beside/under frame */}
                <div className="relative mx-2 rounded-lg border border-[#d6b16b]/25 bg-[#f7edd8]/95 px-4 py-2.5 text-[#382125] shadow-md">
                  <span className="absolute -top-1.5 left-4 h-3 w-3 rounded-full bg-[#b53f52] shadow" />
                  <p className="font-hand text-xl leading-snug">{copy.handwrittenNote}</p>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Continue CTA */}
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => goToChapter('postcard')}
            className="inline-flex items-center gap-2 rounded-full border border-[#d6b16b]/55 bg-[#421020]/85 px-6 py-2.5 text-xs font-medium tracking-wider uppercase text-[#fae8c0] shadow-lg transition hover:bg-[#5b172e]"
          >
            {isCz ? cz.continueButton : 'Next: A Postcard from Far Away'}{' '}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Opened Old Photograph Album Modal */}
      <AnimatePresence>
        {activeMemory && activeCopy && (
          <motion.div
            key={activeMemory.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 backdrop-blur-md"
            onClick={() => openMemory(null)}
          >
            <motion.div
              initial={{ opacity: 0, rotateY: -22, scale: 0.94 }}
              animate={{ opacity: 1, rotateY: 0, scale: 1 }}
              exit={{ opacity: 0, rotateY: 16, scale: 0.95 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
              className="relative grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-2xl border-4 border-[#4d2f1e] bg-[#2a1714] shadow-[0_32px_90px_rgba(0,0,0,0.85)] md:grid-cols-2"
              style={{ perspective: 1200 }}
            >
              <button
                type="button"
                onClick={() => openMemory(null)}
                aria-label={isCz ? cz.closeAria : 'Close photograph album'}
                className="absolute right-3 top-3 z-20 rounded-full bg-[#080b1a]/75 p-2 text-[#f6eee3] hover:bg-[#421020]"
              >
                <X className="h-4 w-4" />
              </button>

              {/* Left Album Page: Polaroid Mount for Photos OR Brass Album Frame */}
              <div className="fairytale-parchment flex flex-col justify-center border-b border-[#8a6532]/25 p-5 sm:p-7 md:border-b-0 md:border-r">
                {activeMemory.category === 'photo' ? (
                  <div className="-rotate-1 rounded-sm border border-[#dfd2bc] bg-[#fcf8ef] px-3.5 pt-3.5 pb-6 shadow-[0_14px_34px_rgba(35,18,10,0.34)]">
                    <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#d6c6ac]">
                      <MemoryImageDisplay memory={activeMemory} />
                    </div>
                    <p className="font-hand mt-3 text-center text-2xl text-[#361c22]">
                      {activeCopy.polaroidCaption || activeCopy.title}
                    </p>
                    <p className="mt-0.5 text-center text-[10px] tracking-widest uppercase text-[#7f5336]/80">
                      {activeCopy.dateLabel}
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded border-4 border-[#fffaf0] shadow-[0_10px_28px_rgba(40,22,12,0.3)]">
                      <MemoryImageDisplay memory={activeMemory} />
                    </div>
                    <p className="font-hand mt-3 text-center text-xl text-[#4c2e28]">
                      {activeCopy.dateLabel}
                    </p>
                  </>
                )}
              </div>

              {/* Right Album Page: Story, Song Note & Handwritten Margin */}
              <div className="fairytale-parchment universe-scroll flex max-h-[70vh] flex-col justify-between p-6 sm:p-8">
                <div>
                  <p className="text-[11px] tracking-[0.22em] uppercase text-[#7f5236]">
                    {getCategoryLabel(activeMemory.category)}
                  </p>
                  <h3 className="font-display mt-1 text-2xl italic text-[#3d1320] sm:text-3xl">
                    {activeCopy.title}
                  </h3>

                  <p className="mt-4 text-sm leading-relaxed text-[#312023] sm:text-base">
                    {activeCopy.caption}
                  </p>

                  {activeMemory.category === 'favorite-song' && (
                    <div className="mt-4 space-y-3 rounded-xl border border-[#8a6532]/30 bg-[#eadbc0]/75 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#421020] text-[#f9e7be]">
                            <Music className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-[#3a1620]">
                              {activeMemory.songTitle?.trim() || 'Into You'}
                            </p>
                            {activeMemory.songArtist?.trim() ? (
                              <p className="text-[11px] text-[#6a4638]">
                                {activeMemory.songArtist}
                              </p>
                            ) : (
                              <p className="text-[11px] italic text-[#6a4638]">
                                {isCz ? cz.songReserveSub : 'Held in reserve for our soundtrack'}
                              </p>
                            )}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => universeAudio.playFlowerBloom('music-box')}
                          className="shrink-0 rounded-full border border-[#8a6532]/35 px-3 py-1 text-[11px] text-[#421020] hover:bg-[#421020]/10"
                        >
                          {isCz ? cz.chimeButton : 'Chime ♪'}
                        </button>
                      </div>

                      {activeMemory.spotifyTrackId?.trim() && (
                        <iframe
                          src={`https://open.spotify.com/embed/track/${encodeURIComponent(
                            activeMemory.spotifyTrackId.trim(),
                          )}?utm_source=generator&theme=0`}
                          width="100%"
                          height="152"
                          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                          loading="lazy"
                          className="rounded-xl border-0"
                          title={activeMemory.songTitle || 'Into You — Ariana Grande'}
                        />
                      )}

                      {(activeMemory.lyricLine?.trim() || activeCopy.personalLine?.trim()) && (
                        <div className="space-y-1 border-t border-[#8a6532]/20 pt-2.5">
                          {activeMemory.lyricLine?.trim() && (
                            <p className="font-display text-base italic text-[#421020]">
                              {activeMemory.lyricLine}
                            </p>
                          )}
                          {activeCopy.personalLine?.trim() && (
                            <p className="text-xs leading-relaxed text-[#4f2e2b]">
                              {activeCopy.personalLine}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="mt-5 border-l-2 border-[#b5485c]/55 pl-4">
                    <p className="font-hand text-2xl leading-snug text-[#4e222b]">
                      “{activeCopy.handwrittenNote}”
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex justify-end border-t border-[#8a6532]/20 pt-4">
                  <button
                    type="button"
                    onClick={() => openMemory(null)}
                    className="rounded-full bg-[#421020] px-5 py-2 text-xs text-[#fae8c0] hover:bg-[#5c162d]"
                  >
                    {isCz ? cz.closeButton : 'Close Album Page'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
