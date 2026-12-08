import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Edit3,
  Feather,
  Heart,
  RotateCcw,
  Save,
  Sparkles,
  Waves,
  X,
} from 'lucide-react';
import { DEFAULT_GARDEN_STORY, type GardenBookPage } from '../config/gardenStory';
import { useGameStore } from '../state/useGameStore';

export function NoteAndMessageModals() {
  const activeModal = useGameStore((s) => s.activeModal);
  const activeNoteId = useGameStore((s) => s.activeNoteId);
  const messagePayload = useGameStore((s) => s.messagePayload);
  const closeModal = useGameStore((s) => s.closeModal);
  const getStoryContent = useGameStore((s) => s.getStoryContent);
  const updateCustomPersonalLetter = useGameStore((s) => s.updateCustomPersonalLetter);
  const updateCustomGardenBook = useGameStore((s) => s.updateCustomGardenBook);
  const resetCustomizations = useGameStore((s) => s.resetCustomizations);

  const story = getStoryContent();

  // Personal letter editing state
  const [editingLetter, setEditingLetter] = useState(false);
  const [letterDraftSalutation, setLetterDraftSalutation] = useState(story.personalLetter.salutation);
  const [letterDraftBody, setLetterDraftBody] = useState(story.personalLetter.paragraphs.join('\n\n'));
  const [letterDraftClosing, setLetterDraftClosing] = useState(story.personalLetter.closing);

  // Garden Book state
  const [bookPageIdx, setBookPageIdx] = useState(0);
  const [editingBook, setEditingBook] = useState(false);
  const [bookTitleDraft, setBookTitleDraft] = useState(story.gardenBook.title);
  const [bookPagesDraft, setBookPagesDraft] = useState<GardenBookPage[]>(story.gardenBook.pages);

  useEffect(() => {
    if (activeModal === 'personal-letter') {
      const current = getStoryContent().personalLetter;
      setLetterDraftSalutation(current.salutation);
      setLetterDraftBody(current.paragraphs.join('\n\n'));
      setLetterDraftClosing(current.closing);
      setEditingLetter(false);
    } else if (activeModal === 'garden-book') {
      const current = getStoryContent().gardenBook;
      setBookTitleDraft(current.title);
      setBookPagesDraft(current.pages);
      setBookPageIdx(0);
      setEditingBook(false);
    }
  }, [activeModal, getStoryContent]);

  if (
    activeModal !== 'note' &&
    activeModal !== 'message' &&
    activeModal !== 'personal-letter' &&
    activeModal !== 'garden-book'
  ) {
    return null;
  }

  // 1. Handwritten Note Modal
  if (activeModal === 'note' && activeNoteId) {
    const note = DEFAULT_GARDEN_STORY.hiddenNotes.find((n) => n.id === activeNoteId);
    if (!note) return null;

    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#121610]/70 p-4 backdrop-blur-[2px]">
        <motion.div
          initial={{ opacity: 0, y: 18, rotate: -1 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          className="parchment-surface relative w-full max-w-lg rounded-2xl p-8 text-[#3b2716]"
        >
          <button
            type="button"
            onClick={closeModal}
            aria-label="Close note"
            className="absolute right-4 top-4 rounded-full p-1.5 text-[#6b4c32] transition hover:bg-[#8c6642]/15"
          >
            <X className="h-5 w-5" />
          </button>

          <p className="text-[11px] font-semibold tracking-widest text-[#7e5a3b] uppercase">
            {note.locationLabel} · Handwritten Note
          </p>
          <h2 className="mt-1 font-display text-2xl italic text-[#422a17]">{note.title}</h2>

          <div className="my-5 border-y border-[#8b6a46]/25 py-5">
            <p className="font-hand text-3xl leading-snug text-[#2e1e10]">&ldquo;{note.text}&rdquo;</p>
          </div>

          <div className="flex items-center justify-between">
            <span className="font-hand text-2xl text-[#823842]">— {note.signature}</span>
            <button
              type="button"
              onClick={closeModal}
              className="wax-seal-btn rounded-full px-5 py-2 text-xs font-medium text-[#fdf6eb]"
            >
              Keep in Journal
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  // 2. Generic Discovery Message Modal (Tree, Fountain, Pond, Hearts, Compliments, Comfort, Butterfly)
  if (activeModal === 'message' && messagePayload) {
    const Icon =
      messagePayload.accent === 'water'
        ? Waves
        : messagePayload.accent === 'heart'
          ? Heart
          : Sparkles;

    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#121610]/65 p-4 backdrop-blur-[2px]">
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          className="parchment-surface relative w-full max-w-lg rounded-2xl p-8 text-center text-[#3a2616]"
        >
          <button
            type="button"
            onClick={closeModal}
            aria-label="Close message"
            className="absolute right-4 top-4 rounded-full p-1.5 text-[#6b4c32] transition hover:bg-[#8c6642]/15"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-[#8c3643]/15 text-[#8c3643]">
            <Icon className="h-5 w-5" />
          </div>
          <p className="text-[11px] font-semibold tracking-widest text-[#7b583a] uppercase">
            {messagePayload.badge}
          </p>
          <h2 className="mt-1 font-display text-2xl italic text-[#422a17]">
            {messagePayload.title}
          </h2>

          <div className="mt-4 space-y-2.5 text-[#362212]">
            {messagePayload.lines.map((line, i) => (
              <p key={i} className="font-hand text-3xl leading-snug">
                {line}
              </p>
            ))}
          </div>

          {messagePayload.signature && (
            <p className="mt-4 text-xs italic text-[#7a5b3e]">{messagePayload.signature}</p>
          )}

          <button
            type="button"
            onClick={closeModal}
            className="wax-seal-btn mt-6 rounded-full px-7 py-2.5 text-xs font-medium text-[#fdf6eb]"
          >
            Continue
          </button>
        </motion.div>
      </div>
    );
  }

  // 3. Personal Letter From Me (Section 8 — animated unfolding, editable)
  if (activeModal === 'personal-letter') {
    const saveLetterEdits = () => {
      const paragraphs = letterDraftBody
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean);
      updateCustomPersonalLetter({
        title: story.personalLetter.title,
        salutation: letterDraftSalutation.trim() || 'Dear Viktorie,',
        paragraphs: paragraphs.length ? paragraphs : story.personalLetter.paragraphs,
        closing: letterDraftClosing.trim() || 'With lots of love. ♡',
      });
      setEditingLetter(false);
    };

    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#10140f]/75 p-4 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scaleY: 0.35, y: 24 }}
          animate={{ opacity: 1, scaleY: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="parchment-surface parchment-scroll relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-8 text-[#362415] sm:p-10"
        >
          <div className="flex items-start justify-between gap-4 border-b border-[#8b6a46]/25 pb-4">
            <div className="flex items-center gap-2.5">
              <Feather className="h-5 w-5 text-[#7f4634]" />
              <div>
                <p className="text-[11px] tracking-widest text-[#7b583a] uppercase">
                  From the Wooden Desk
                </p>
                <h2 className="font-display text-2xl italic">{story.personalLetter.title}</h2>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditingLetter((e) => !e)}
                title="Customize this letter"
                className="flex items-center gap-1 rounded-full border border-[#8b6a46]/35 px-3 py-1 text-xs text-[#5d4129] transition hover:bg-[#8b6a46]/10"
              >
                <Edit3 className="h-3.5 w-3.5" />
                {editingLetter ? 'Cancel Edit' : 'Edit Letter'}
              </button>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-full p-1.5 text-[#6b4c32] hover:bg-[#8c6642]/15"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {editingLetter ? (
            <div className="mt-5 space-y-4">
              <div>
                <label className="text-xs font-medium text-[#6b4c32]">Salutation</label>
                <input
                  type="text"
                  value={letterDraftSalutation}
                  onChange={(e) => setLetterDraftSalutation(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#8b6a46]/35 bg-[#fffaf0]/80 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#6b4c32]">
                  Letter Paragraphs (separate paragraphs with an empty line)
                </label>
                <textarea
                  rows={8}
                  value={letterDraftBody}
                  onChange={(e) => setLetterDraftBody(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#8b6a46]/35 bg-[#fffaf0]/80 px-3 py-2 text-sm leading-relaxed"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[#6b4c32]">Closing</label>
                <input
                  type="text"
                  value={letterDraftClosing}
                  onChange={(e) => setLetterDraftClosing(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#8b6a46]/35 bg-[#fffaf0]/80 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => {
                    resetCustomizations();
                    setEditingLetter(false);
                  }}
                  className="flex items-center gap-1 text-xs text-[#7c5838] underline"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Restore Original
                </button>
                <button
                  type="button"
                  onClick={saveLetterEdits}
                  className="wax-seal-btn flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-medium text-[#fdf6eb]"
                >
                  <Save className="h-3.5 w-3.5" /> Save Personalized Letter
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              <p className="font-hand text-3xl text-[#452b18]">{story.personalLetter.salutation}</p>
              {story.personalLetter.paragraphs.map((para, i) => (
                <p key={i} className="font-serif text-base leading-relaxed text-[#3c2818]">
                  {para}
                </p>
              ))}
              <p className="pt-3 font-hand text-3xl text-[#842e3b]">
                {story.personalLetter.closing}
              </p>
            </div>
          )}
        </motion.div>
      </div>
    );
  }

  // 4. Personal Garden Book (Section 6 — readable & editable)
  const pages = story.gardenBook.pages;
  const currentPage = pages[Math.min(bookPageIdx, pages.length - 1)] ?? pages[0];

  const saveBookEdits = () => {
    updateCustomGardenBook(
      bookTitleDraft.trim() || story.gardenBook.title,
      bookPagesDraft.filter((p) => p.heading.trim() || p.body.trim()),
    );
    setEditingBook(false);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#10140f]/75 p-4 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="leather-book relative w-full max-w-2xl rounded-2xl p-5 sm:p-7"
      >
        <div className="parchment-surface rounded-xl p-6 text-[#382516] sm:p-8">
          <div className="flex items-start justify-between gap-3 border-b border-[#8b6a46]/25 pb-3">
            <div>
              <p className="text-[11px] tracking-widest text-[#7c5838] uppercase">
                The Bench Garden Book
              </p>
              <h2 className="font-display text-2xl italic">{story.gardenBook.title}</h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditingBook((v) => !v)}
                className="flex items-center gap-1 rounded-full border border-[#8b6a46]/35 px-3 py-1 text-xs text-[#5d4129]"
              >
                <Edit3 className="h-3.5 w-3.5" />
                {editingBook ? 'Done' : 'Edit Pages'}
              </button>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-full p-1 text-[#6b4c32] hover:bg-[#8c6642]/15"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {editingBook ? (
            <div className="parchment-scroll mt-4 max-h-[55vh] space-y-4 overflow-y-auto pr-1">
              <div>
                <label className="text-xs font-medium text-[#6b4c32]">Book Title</label>
                <input
                  type="text"
                  value={bookTitleDraft}
                  onChange={(e) => setBookTitleDraft(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#8b6a46]/35 bg-[#fffaf0] px-3 py-2 text-sm"
                />
              </div>
              {bookPagesDraft.map((pg, idx) => (
                <div key={idx} className="rounded-xl border border-[#8b6a46]/25 bg-[#fffaf0]/60 p-3">
                  <input
                    type="text"
                    value={pg.heading}
                    onChange={(e) => {
                      const next = [...bookPagesDraft];
                      next[idx] = { ...next[idx], heading: e.target.value };
                      setBookPagesDraft(next);
                    }}
                    placeholder="Page Heading"
                    className="w-full rounded border border-[#8b6a46]/25 bg-white/80 px-2.5 py-1.5 text-sm font-medium"
                  />
                  <textarea
                    rows={3}
                    value={pg.body}
                    onChange={(e) => {
                      const next = [...bookPagesDraft];
                      next[idx] = { ...next[idx], body: e.target.value };
                      setBookPagesDraft(next);
                    }}
                    className="mt-2 w-full rounded border border-[#8b6a46]/25 bg-white/80 px-2.5 py-1.5 text-sm"
                  />
                </div>
              ))}
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() =>
                    setBookPagesDraft((prev) => [
                      ...prev,
                      { heading: 'New Thought', body: 'Another note for Viktorie...' },
                    ])
                  }
                  className="text-xs font-medium text-[#7c5838] underline"
                >
                  + Add Page
                </button>
                <button
                  type="button"
                  onClick={saveBookEdits}
                  className="wax-seal-btn rounded-full px-5 py-2 text-xs text-[#fdf6eb]"
                >
                  Save Book
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-5">
              <div className="min-h-[160px] py-2">
                <h3 className="font-hand text-3xl text-[#7a313c]">{currentPage.heading}</h3>
                <p className="mt-3 font-serif text-base leading-relaxed text-[#3a2616]">
                  {currentPage.body}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#8b6a46]/20 pt-4 text-xs text-[#6b4c32]">
                <button
                  type="button"
                  disabled={bookPageIdx === 0}
                  onClick={() => setBookPageIdx((i) => Math.max(0, i - 1))}
                  className="flex items-center gap-1 rounded-full px-3 py-1.5 disabled:opacity-35 hover:bg-[#8b6a46]/10"
                >
                  <ChevronLeft className="h-4 w-4" /> Previous Page
                </button>
                <span>
                  Page {bookPageIdx + 1} of {pages.length}
                </span>
                <button
                  type="button"
                  disabled={bookPageIdx >= pages.length - 1}
                  onClick={() => setBookPageIdx((i) => Math.min(pages.length - 1, i + 1))}
                  className="flex items-center gap-1 rounded-full px-3 py-1.5 disabled:opacity-35 hover:bg-[#8b6a46]/10"
                >
                  Next Page <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
