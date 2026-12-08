import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, MessageCircleHeart, Mic, Music, Pause, Play, RotateCcw, Sparkles, X } from 'lucide-react';
import {
  CZECH_TRANSLATIONS,
  PERSONAL_ENDING_REPLY,
  PERSONAL_MUSEUM_SLOTS,
  PERSONAL_VOICE_NOTE,
} from '../../config/universeConfig';
import { useUniverseStore } from '../../state/useUniverseStore';
import { universeAudio } from '../../audio/UniverseAudio';

function formatAudioClock(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function WaxSealedVoiceLetter({ isCz }: { isCz: boolean }) {
  const setMusicPlaying = useUniverseStore((s) => s.setMusicPlaying);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [loadError, setLoadError] = useState(false);

  const hasAudio = PERSONAL_VOICE_NOTE.fileName.trim().length > 0;
  const audioSrc = hasAudio
    ? `/audio/${PERSONAL_VOICE_NOTE.fileName.trim().replace(/^\/+/, '')}`
    : '';

  useEffect(() => {
    const el = audioRef.current;
    return () => {
      el?.pause();
    };
  }, []);

  if (!hasAudio || loadError) {
    return null;
  }

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
      setPlaying(false);
    } else {
      universeAudio.setMusicEnabled(false);
      setMusicPlaying(false);
      void el
        .play()
        .then(() => setPlaying(true))
        .catch(() => setLoadError(true));
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = Number(e.target.value);
    setCurrentTime(next);
    if (audioRef.current) {
      audioRef.current.currentTime = next;
    }
  };

  return (
    <div className="mt-4 rounded-xl border border-[#8a6532]/35 bg-[#ecdec3]/85 px-4 py-3 text-left shadow-inner">
      <audio
        ref={audioRef}
        src={audioSrc}
        preload="metadata"
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onEnded={() => {
          setPlaying(false);
          setCurrentTime(0);
        }}
        onError={() => setLoadError(true)}
      />

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={
            playing
              ? isCz
                ? 'Pozastavit hlasový vzkaz'
                : 'Pause voice letter'
              : isCz
                ? 'Přehrát hlasový vzkaz'
                : 'Play voice letter'
          }
          className="gold-wax-seal flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#2c1908] transition hover:scale-105"
        >
          {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 translate-x-0.5" />}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="font-hand flex items-center gap-1.5 truncate text-xl text-[#3f1422]">
              <Mic className="h-3.5 w-3.5 shrink-0 text-[#8a4534]" />
              <span>{isCz ? PERSONAL_VOICE_NOTE.labelCz : PERSONAL_VOICE_NOTE.labelEn}</span>
            </p>
            <span className="shrink-0 font-mono text-[10px] text-[#6a4638]">
              {formatAudioClock(currentTime)} / {formatAudioClock(duration)}
            </span>
          </div>

          <input
            type="range"
            min={0}
            max={duration || 1}
            step={0.1}
            value={currentTime}
            onChange={handleSeek}
            aria-label={isCz ? 'Průběh hlasového vzkazu' : 'Voice letter progress'}
            className="mt-1.5 h-1.5 w-full cursor-pointer accent-[#5e172d]"
          />
        </div>
      </div>
    </div>
  );
}

export function FinalRoomOverlay() {
  const finalRoom = useUniverseStore((s) => s.config.finalRoom);
  const museumMemories = useUniverseStore((s) => s.config.museum.memories);
  const language = useUniverseStore((s) => s.language);
  const finalSignature = useUniverseStore((s) => s.config.finalSignature);
  const footerKeepsake = useUniverseStore((s) => s.config.footerKeepsake);
  const centralMessage = useUniverseStore((s) => s.config.centralMessage);
  const setMusicPlaying = useUniverseStore((s) => s.setMusicPlaying);

  const [songEmbedOpen, setSongEmbedOpen] = useState(false);
  const [songPlayNonce, setSongPlayNonce] = useState(0);
  const songContainerRef = useRef<HTMLDivElement | null>(null);

  const isCz = language === 'cz';
  const cz = CZECH_TRANSLATIONS.finalRoom;
  const songMemory = museumMemories.find((m) => m.category === 'favorite-song');
  const favoriteSongDefaults = PERSONAL_MUSEUM_SLOTS.favoriteSong;

  const spotifyTrackId = (
    songMemory?.spotifyTrackId ||
    favoriteSongDefaults.spotifyTrackId ||
    ''
  ).trim();
  const hasSpotifyTrack = spotifyTrackId.length > 0;
  const resolvedSongTitle = (songMemory?.songTitle || favoriteSongDefaults.songTitle).trim();
  const resolvedSongArtist = (songMemory?.songArtist || favoriteSongDefaults.songArtist).trim();
  const resolvedLyricLine = (songMemory?.lyricLine || favoriteSongDefaults.lyricLine).trim();
  const resolvedPersonalLine = (
    isCz
      ? favoriteSongDefaults.personalLineCz || favoriteSongDefaults.personalLine
      : songMemory?.personalLine || favoriteSongDefaults.personalLine
  ).trim();

  const finalBookOpened = useUniverseStore((s) => s.progress.finalBookOpened);
  const secretRevealed = useUniverseStore((s) => s.progress.secretRevealed);
  const setFinalBookOpened = useUniverseStore((s) => s.setFinalBookOpened);
  const setSecretRevealed = useUniverseStore((s) => s.setSecretRevealed);
  const goToChapter = useUniverseStore((s) => s.goToChapter);

  const handleOpenBook = () => {
    universeAudio.playEnvelopeOpen();
    setFinalBookOpened(true);
  };

  const handleTriggerSecret = () => {
    universeAudio.playSecretFinale();
    setSecretRevealed(true);
  };

  const handlePlayOurSong = () => {
    universeAudio.setMusicEnabled(false);
    setMusicPlaying(false);
    setSongEmbedOpen(true);
    setSongPlayNonce((n) => n + 1);
    window.setTimeout(() => {
      songContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 80);
  };

  const replyHref = `${PERSONAL_ENDING_REPLY.whatsappUrl}?text=${encodeURIComponent(
    PERSONAL_ENDING_REPLY.prefilledMessage,
  )}`;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between px-4 pb-16 pt-16 sm:px-6 sm:pt-20">
      {/* Top Header (hidden during Secret Reveal so the floral name owns the starry dome) */}
      <div className="text-center">
        {!secretRevealed && (
          <>
            <p className="text-[11px] tracking-[0.28em] uppercase text-[#d6b16b]/85">
              {isCz ? cz.chapterBadge : 'Final Chapter · Sanctuary Under Glass'}
            </p>
            <h2 className="font-display mt-1 text-2xl italic text-[#f6eee3] drop-shadow-[0_4px_16px_rgba(0,0,0,0.85)] sm:text-4xl">
              “{isCz ? cz.title : finalRoom.title}”
            </h2>
            {!finalBookOpened && (
              <p className="mx-auto mt-1 max-w-lg text-xs text-[#f6eee3]/80 sm:text-sm">
                {isCz ? cz.subtitle : finalRoom.subtitle}
              </p>
            )}
          </>
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex flex-col items-center justify-end">
        <AnimatePresence mode="wait">
          {secretRevealed ? (
            <motion.div
              key="secret-revealed-banner"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, delay: 0.25 }}
              className="velvet-panel pointer-events-auto w-full max-w-xl rounded-2xl px-6 py-5 text-center"
            >
              <p className="text-[10px] tracking-[0.28em] uppercase text-[#d6b16b]/85">
                {isCz ? PERSONAL_ENDING_REPLY.endBadgeCz : PERSONAL_ENDING_REPLY.endBadgeEn}
              </p>
              <p className="font-display mt-1 text-2xl italic leading-snug text-[#fae8c0] sm:text-3xl">
                “{isCz ? cz.secretRevealLine : finalRoom.secretRevealLine}”
              </p>
              <p className="mt-2 text-xs italic leading-relaxed text-[#f6eee3]/90 sm:text-sm">
                {isCz ? PERSONAL_ENDING_REPLY.endMessageCz : PERSONAL_ENDING_REPLY.endMessageEn}
              </p>
              <p className="mt-1.5 text-[11px] italic text-[#d5c7eb]/75">
                {isCz ? CZECH_TRANSLATIONS.common.centralMessage : centralMessage}
              </p>
              <p className="mt-2.5 text-xs tracking-widest text-[#e6c278]">
                {isCz ? cz.bottomLine : footerKeepsake}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                <a
                  href={replyHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#d6b16b]/55 bg-[#421020] px-4 py-1.5 text-xs font-medium text-[#fae8c0] transition hover:bg-[#5c162d]"
                >
                  <MessageCircleHeart className="h-3.5 w-3.5 text-[#f4d48c]" />
                  {isCz ? PERSONAL_ENDING_REPLY.replyButtonCz : PERSONAL_ENDING_REPLY.replyButtonEn}
                </a>
                <button
                  type="button"
                  onClick={() => setSecretRevealed(false)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#d6b16b]/45 bg-white/5 px-4 py-1.5 text-xs text-[#f6eee3] hover:bg-white/10"
                >
                  <BookOpen className="h-3.5 w-3.5 text-[#d6b16b]" />
                  {isCz ? cz.rereadButton : 'Re-read the final letter'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSecretRevealed(false);
                    goToChapter('opening');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 py-1.5 text-xs text-[#f6eee3]/85 hover:border-[#d6b16b]/55"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {isCz ? cz.returnOpeningButton : 'Return to Opening'}
                </button>
              </div>
            </motion.div>
          ) : finalBookOpened ? (
            <motion.div
              key="final-book-letter"
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.5 }}
              className="fairytale-parchment pointer-events-auto flex max-h-[73vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl px-6 py-5 sm:px-9 sm:py-6"
            >
              <div className="mb-3 shrink-0 text-center">
                <p className="text-[10px] tracking-[0.3em] uppercase text-[#7f5336]/85">
                  {isCz ? cz.bookCoverTitle : finalRoom.bookCoverTitle} ·{' '}
                  {isCz ? cz.bookCoverSubtitle : finalRoom.bookCoverSubtitle}
                </p>
                <div className="mx-auto mt-1.5 h-px w-24 bg-[#8a6532]/35" />
              </div>

              <div className="universe-scroll min-h-0 flex-1 pr-2">
                <p className="font-display text-2xl italic text-[#3f1422] sm:text-3xl">
                  {isCz ? cz.letterSalutation : finalRoom.letterSalutation}
                </p>

                <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#2d1b1e] sm:text-[15px]">
                  {(isCz ? cz.letterParagraphs : finalRoom.letterParagraphs).map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>

                <div className="mt-4 text-right">
                  <p className="font-signature text-2xl text-[#5a152c] sm:text-3xl">
                    {isCz ? cz.letterClosing : finalSignature || finalRoom.letterClosing}
                  </p>
                </div>

                <WaxSealedVoiceLetter isCz={isCz} />

                {hasSpotifyTrack && songEmbedOpen && (
                  <div
                    ref={songContainerRef}
                    className="relative mt-4 rounded-xl border border-[#8a6532]/40 bg-[#120d19] p-3.5 text-left text-[#f6eee3] shadow-lg"
                  >
                    <button
                      type="button"
                      onClick={() => setSongEmbedOpen(false)}
                      aria-label={isCz ? 'Zavřít přehrávač písničky' : 'Close song player'}
                      className="absolute right-2.5 top-2.5 rounded-full p-1 text-[#f6eee3]/70 hover:bg-white/10"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>

                    <div className="mb-2.5 flex items-center gap-2 pr-6">
                      <Music className="h-3.5 w-3.5 shrink-0 text-[#d6b16b]" />
                      <p className="text-xs font-medium text-[#fae7be]">
                        {resolvedSongTitle || 'Into You'}
                        {resolvedSongArtist ? ` — ${resolvedSongArtist}` : ''}
                      </p>
                    </div>

                    <iframe
                      key={`spotify-final-${songPlayNonce}`}
                      src={`https://open.spotify.com/embed/track/${encodeURIComponent(
                        spotifyTrackId,
                      )}?utm_source=generator&theme=0&autoplay=1`}
                      width="100%"
                      height="152"
                      allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                      className="rounded-lg border-0"
                      title={`${resolvedSongTitle || 'Into You'} — ${resolvedSongArtist || 'Ariana Grande'}`}
                    />

                    {(resolvedLyricLine || resolvedPersonalLine) && (
                      <div className="mt-2.5 space-y-1 border-t border-white/10 pt-2">
                        {resolvedLyricLine && (
                          <p className="font-display text-sm italic text-[#fae7be]">
                            {resolvedLyricLine}
                          </p>
                        )}
                        {resolvedPersonalLine && (
                          <p className="text-[11px] leading-relaxed text-[#f6eee3]/80">
                            {resolvedPersonalLine}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="mt-4 shrink-0 border-t border-[#8a6532]/25 pt-3.5 text-center">
                <p className="font-display text-base italic text-[#5e343c]">
                  {isCz ? cz.bottomLine : footerKeepsake}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5">
                  {hasSpotifyTrack && (
                    <button
                      type="button"
                      onClick={handlePlayOurSong}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#8a6532]/45 bg-[#ede0c6] px-4 py-2 text-xs font-medium text-[#421020] transition hover:bg-[#e5d2af]"
                    >
                      <Music className="h-3.5 w-3.5 text-[#5b172e]" />
                      {isCz ? cz.playOurSongButton : 'Play our song'}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleTriggerSecret}
                    className="inline-flex items-center gap-2 rounded-full border border-[#d6b16b]/65 bg-gradient-to-r from-[#3a0d1b] via-[#57152a] to-[#3a0d1b] px-6 py-2 text-xs font-medium tracking-[0.16em] uppercase text-[#fae8bf] shadow-[0_0_26px_rgba(214,177,107,0.3)] transition hover:scale-[1.04] hover:shadow-[0_0_34px_rgba(214,177,107,0.5)]"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#f4d48c]" />
                    {isCz ? cz.secretButtonLabel : finalRoom.secretButtonLabel}
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="closed-book-prompt"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="velvet-panel pointer-events-auto flex flex-col items-center rounded-2xl px-6 py-5 text-center"
            >
              <p className="font-display text-xl italic text-[#fae7be]">
                {isCz ? cz.bookCoverTitle : finalRoom.bookCoverTitle} —{' '}
                {isCz ? cz.bookCoverSubtitle : finalRoom.bookCoverSubtitle}
              </p>
              <p className="mt-1 text-xs text-[#f6eee3]/75">
                {isCz ? cz.openPrompt : 'Click the antique book on the pedestal—or open it here.'}
              </p>
              <button
                type="button"
                onClick={handleOpenBook}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#421020] px-6 py-2.5 text-xs font-medium tracking-wider uppercase text-[#fae8c0] ring-1 ring-[#d6b16b]/55 transition hover:bg-[#5b172d]"
              >
                <BookOpen className="h-3.5 w-3.5 text-[#d6b16b]" />
                {isCz ? cz.openButton : 'Open the Antique Book'}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
