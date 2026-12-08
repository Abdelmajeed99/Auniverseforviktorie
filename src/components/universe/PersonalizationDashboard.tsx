import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Download,
  Eye,
  Feather,
  Flower2,
  ImagePlus,
  Layers,
  Music,
  Palette,
  Plus,
  RotateCcw,
  Sparkles,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  FONT_PAIRINGS,
  THEME_PRESETS,
  type FlowerBloomStyle,
  type FlowerSoundProfile,
  type FontPairingId,
  type MemoryCategory,
  type MusicThemePreset,
} from '../../config/universeConfig';
import { useUniverseStore } from '../../state/useUniverseStore';
import {
  compressImageFile,
  readAudioFileAsDataUrl,
  saveMediaDataUrl,
} from '../../utils/mediaStorage';
import { universeAudio } from '../../audio/UniverseAudio';

type DashboardTab =
  | 'letters'
  | 'garden'
  | 'sky-petals'
  | 'museum'
  | 'scenes'
  | 'music'
  | 'style';

const TABS: Array<{ id: DashboardTab; label: string; icon: typeof Feather }> = [
  { id: 'letters', label: 'Letters & Signatures', icon: BookOpen },
  { id: 'garden', label: 'Garden Flowers', icon: Flower2 },
  { id: 'sky-petals', label: 'Sky & Petals', icon: Star },
  { id: 'museum', label: 'Memory Museum', icon: ImagePlus },
  { id: 'scenes', label: 'Custom Scenes', icon: Layers },
  { id: 'music', label: 'Music & Audio', icon: Music },
  { id: 'style', label: 'Colors & Fonts', icon: Palette },
];

export function PersonalizationDashboard() {
  const creatorOpen = useUniverseStore((s) => s.creatorOpen);
  const setCreatorOpen = useUniverseStore((s) => s.setCreatorOpen);
  const config = useUniverseStore((s) => s.config);
  const updateConfig = useUniverseStore((s) => s.updateConfig);
  const addCustomFlower = useUniverseStore((s) => s.addCustomFlower);
  const removeFlower = useUniverseStore((s) => s.removeFlower);
  const addConstellationStar = useUniverseStore((s) => s.addConstellationStar);
  const removeConstellationStar = useUniverseStore((s) => s.removeConstellationStar);
  const addMemory = useUniverseStore((s) => s.addMemory);
  const updateMemory = useUniverseStore((s) => s.updateMemory);
  const removeMemory = useUniverseStore((s) => s.removeMemory);
  const addCustomScene = useUniverseStore((s) => s.addCustomScene);
  const updateCustomScene = useUniverseStore((s) => s.updateCustomScene);
  const removeCustomScene = useUniverseStore((s) => s.removeCustomScene);
  const resetConfigToDefault = useUniverseStore((s) => s.resetConfigToDefault);
  const resetProgress = useUniverseStore((s) => s.resetProgress);
  const exportUniverseBundle = useUniverseStore((s) => s.exportUniverseBundle);
  const importUniverseBundle = useUniverseStore((s) => s.importUniverseBundle);
  const goToChapter = useUniverseStore((s) => s.goToChapter);
  const setMusicPlaying = useUniverseStore((s) => s.setMusicPlaying);

  const [tab, setTab] = useState<DashboardTab>('letters');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  if (!creatorOpen) return null;

  const notify = (msg: string) => {
    setStatusNotice(msg);
    window.setTimeout(() => {
      setStatusNotice((prev) => (prev === msg ? null : prev));
    }, 3600);
  };

  const handleUploadMemoryImage = async (memoryId: string, file: File | undefined) => {
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      const dataId = `img-${memoryId}-${Date.now()}`;
      await saveMediaDataUrl(dataId, compressed);
      updateMemory(memoryId, { imageDataId: dataId, imageUrl: undefined });
      notify('Photograph saved cleanly into the Memory Museum.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Image upload failed.');
    }
  };

  const handleUploadSceneImage = async (sceneId: string, file: File | undefined) => {
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      const dataId = `scene-${sceneId}-${Date.now()}`;
      await saveMediaDataUrl(dataId, compressed);
      updateCustomScene(sceneId, { imageDataId: dataId, imageUrl: undefined });
      notify('Scene illustration uploaded.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Image upload failed.');
    }
  };

  const handleUploadCustomAudio = async (file: File | undefined) => {
    if (!file) return;
    try {
      const dataUrl = await readAudioFileAsDataUrl(file);
      const audioId = `audio-${Date.now()}`;
      await saveMediaDataUrl(audioId, dataUrl);
      updateConfig((prev) => ({
        ...prev,
        audio: {
          ...prev.audio,
          themePreset: 'custom',
          customAudioDataId: audioId,
          customAudioName: file.name,
        },
      }));
      await universeAudio.setAudioConfig({
        themePreset: 'custom',
        customAudioDataId: audioId,
        customAudioUrl: config.audio.customAudioUrl,
        ambientRainLevel: config.audio.ambientRainLevel,
      });
      universeAudio.setMusicEnabled(true);
      setMusicPlaying(true);
      notify(`Custom soundtrack "${file.name}" saved & playing.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Audio upload failed.');
    }
  };

  const handleExport = async () => {
    try {
      const json = await exportUniverseBundle();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'viktorie-universe-backup.json';
      a.click();
      URL.revokeObjectURL(url);
      notify('Exported complete universe bundle (.json).');
    } catch {
      notify('Could not export universe bundle.');
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      await importUniverseBundle(text);
      notify('Imported universe customization successfully.');
    } catch {
      notify('Invalid universe JSON file.');
    }
    e.target.value = '';
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-6"
      >
        <div className="velvet-panel flex h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl text-[#f6eee3]">
          {/* Studio Top Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d6b16b]/25 px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#d6b16b]/20 text-[#d6b16b]">
                <Feather className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-display text-2xl italic text-[#fae7be]">
                  Personalization Studio
                </h2>
                <p className="text-xs text-[#f6eee3]/70">
                  Private creator mode — edits save automatically in your browser. Tip: press{' '}
                  <kbd className="rounded bg-white/10 px-1.5 py-0.5 text-[10px]">Ctrl+Shift+V</kbd>{' '}
                  or add <code className="text-[#d6b16b]">?creator=1</code> anytime.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {statusNotice && (
                <span className="rounded-full bg-[#d6b16b]/20 px-3 py-1 text-xs text-[#fae7be]">
                  {statusNotice}
                </span>
              )}

              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-xs hover:border-[#d6b16b]/55"
              >
                <Download className="h-3.5 w-3.5 text-[#d6b16b]" />
                Export JSON
              </button>

              <button
                type="button"
                onClick={() => importInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-xs hover:border-[#d6b16b]/55"
              >
                <Upload className="h-3.5 w-3.5 text-[#d6b16b]" />
                Import JSON
              </button>
              <input
                ref={importInputRef}
                type="file"
                accept="application/json"
                className="hidden"
                onChange={handleImportFile}
              />

              <button
                type="button"
                onClick={() => setCreatorOpen(false)}
                className="inline-flex items-center gap-1 rounded-full bg-[#421020] px-4 py-1.5 text-xs font-medium text-[#fae7be] ring-1 ring-[#d6b16b]/50 hover:bg-[#5c162d]"
              >
                <Eye className="h-3.5 w-3.5" />
                Return to Universe
              </button>
              <button
                type="button"
                onClick={() => setCreatorOpen(false)}
                aria-label="Close personalization dashboard"
                className="rounded-full p-1.5 text-[#f6eee3]/70 hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Main Body: Sidebar Tabs + Scrollable Form Area */}
          <div className="flex min-h-0 flex-1 flex-col md:flex-row">
            {/* Sidebar Navigation */}
            <aside className="flex shrink-0 gap-1 overflow-x-auto border-b border-[#d6b16b]/20 p-3 md:w-56 md:flex-col md:border-b-0 md:border-r">
              {TABS.map((t) => {
                const Icon = t.icon;
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs transition ${
                      active
                        ? 'bg-[#d6b16b]/20 font-medium text-[#fae8be] ring-1 ring-[#d6b16b]/45'
                        : 'text-[#f6eee3]/70 hover:bg-white/5 hover:text-[#f6eee3]'
                    }`}
                  >
                    <Icon className="h-4 w-4 text-[#d6b16b]" />
                    <span>{t.label}</span>
                  </button>
                );
              })}

              <div className="mt-auto hidden space-y-2 border-t border-white/10 pt-3 md:block">
                <label className="flex cursor-pointer items-center justify-between gap-2 rounded-lg bg-white/5 px-3 py-2 text-[11px] text-[#f6eee3]/85">
                  <span>Hide Customize button from guest view</span>
                  <input
                    type="checkbox"
                    checked={config.hideCreatorButton}
                    onChange={(e) =>
                      updateConfig((p) => ({ ...p, hideCreatorButton: e.target.checked }))
                    }
                    className="accent-[#d6b16b]"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => {
                    resetProgress();
                    notify('Exploration progress reset to the Opening Envelope.');
                  }}
                  className="flex w-full items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-left text-[11px] text-[#f6eee3]/75 hover:bg-white/5"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset Visitor Progress
                </button>

                <button
                  type="button"
                  onClick={() => {
                    resetConfigToDefault();
                    notify('Restored default fairytale text & theme.');
                  }}
                  className="flex w-full items-center gap-2 rounded-lg border border-[#c98698]/25 px-3 py-2 text-left text-[11px] text-[#e7a8b8] hover:bg-[#421020]/40"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Restore Default Content
                </button>
              </div>
            </aside>

            {/* Tab Panels */}
            <div className="universe-scroll flex-1 space-y-6 p-5 sm:p-7">
              {tab === 'letters' && (
                <div className="space-y-6">
                  <section className="rounded-xl border border-white/10 bg-white/5 p-5">
                    <h3 className="font-display text-xl italic text-[#fae7be]">
                      Identity, Tagline & Signatures
                    </h3>
                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <label className="block text-xs">
                        <span className="text-[#f6eee3]/70">Website Title</span>
                        <input
                          type="text"
                          value={config.siteTitle}
                          onChange={(e) =>
                            updateConfig((p) => ({ ...p, siteTitle: e.target.value }))
                          }
                          className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-2 text-sm text-[#f6eee3]"
                        />
                      </label>
                      <label className="block text-xs">
                        <span className="text-[#f6eee3]/70">Recipient Name</span>
                        <input
                          type="text"
                          value={config.recipientName}
                          onChange={(e) =>
                            updateConfig((p) => ({ ...p, recipientName: e.target.value }))
                          }
                          className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-2 text-sm text-[#f6eee3]"
                        />
                      </label>
                      <label className="block text-xs">
                        <span className="text-[#f6eee3]/70">Final Letter Signature</span>
                        <input
                          type="text"
                          value={config.finalSignature}
                          onChange={(e) =>
                            updateConfig((p) => ({ ...p, finalSignature: e.target.value }))
                          }
                          className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-2 text-sm text-[#f6eee3]"
                        />
                      </label>
                      <label className="block text-xs">
                        <span className="text-[#f6eee3]/70">Postcard Signature</span>
                        <input
                          type="text"
                          value={config.postcard.signature}
                          onChange={(e) =>
                            updateConfig((p) => ({
                              ...p,
                              postcard: { ...p.postcard, signature: e.target.value },
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-2 text-sm text-[#f6eee3]"
                        />
                      </label>
                      <label className="block text-xs sm:col-span-2">
                        <span className="text-[#f6eee3]/70">Tagline</span>
                        <input
                          type="text"
                          value={config.tagline}
                          onChange={(e) => updateConfig((p) => ({ ...p, tagline: e.target.value }))}
                          className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-2 text-sm text-[#f6eee3]"
                        />
                      </label>
                      <label className="block text-xs sm:col-span-2">
                        <span className="text-[#f6eee3]/70">Central Universe Message</span>
                        <textarea
                          rows={2}
                          value={config.centralMessage}
                          onChange={(e) =>
                            updateConfig((p) => ({ ...p, centralMessage: e.target.value }))
                          }
                          className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-2 text-sm text-[#f6eee3]"
                        />
                      </label>
                      <label className="block text-xs sm:col-span-2">
                        <span className="text-[#f6eee3]/70">Bottom Keepsake Line</span>
                        <input
                          type="text"
                          value={config.footerKeepsake}
                          onChange={(e) =>
                            updateConfig((p) => ({ ...p, footerKeepsake: e.target.value }))
                          }
                          className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-2 text-sm text-[#f6eee3]"
                        />
                      </label>
                    </div>
                  </section>

                  <section className="rounded-xl border border-white/10 bg-white/5 p-5">
                    <h3 className="font-display text-xl italic text-[#fae7be]">
                      Opening Envelope & Welcome Letter
                    </h3>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <label className="block text-xs">
                        <span className="text-[#f6eee3]/70">Envelope Title</span>
                        <input
                          type="text"
                          value={config.opening.envelopeFrontTitle}
                          onChange={(e) =>
                            updateConfig((p) => ({
                              ...p,
                              opening: { ...p.opening, envelopeFrontTitle: e.target.value },
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-2 text-sm"
                        />
                      </label>
                      <label className="block text-xs">
                        <span className="text-[#f6eee3]/70">Envelope Subtitle</span>
                        <input
                          type="text"
                          value={config.opening.envelopeFrontSubtitle}
                          onChange={(e) =>
                            updateConfig((p) => ({
                              ...p,
                              opening: { ...p.opening, envelopeFrontSubtitle: e.target.value },
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-2 text-sm"
                        />
                      </label>
                      <label className="block text-xs sm:col-span-2">
                        <span className="text-[#f6eee3]/70">
                          Opening Handwritten Lines (one line per paragraph)
                        </span>
                        <textarea
                          rows={4}
                          value={config.opening.letterLines.join('\n')}
                          onChange={(e) =>
                            updateConfig((p) => ({
                              ...p,
                              opening: {
                                ...p.opening,
                                letterLines: e.target.value.split('\n').filter(Boolean),
                              },
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-2 text-sm"
                        />
                      </label>
                    </div>
                  </section>

                  <section className="rounded-xl border border-white/10 bg-white/5 p-5">
                    <h3 className="font-display text-xl italic text-[#fae7be]">
                      Postcard from Far Away
                    </h3>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <label className="block text-xs">
                        <span className="text-[#f6eee3]/70">Postmark Route</span>
                        <input
                          type="text"
                          value={config.postcard.postmarkRoute}
                          onChange={(e) =>
                            updateConfig((p) => ({
                              ...p,
                              postcard: { ...p.postcard, postmarkRoute: e.target.value },
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-2 text-sm"
                        />
                      </label>
                      <label className="block text-xs">
                        <span className="text-[#f6eee3]/70">Stamp Label</span>
                        <input
                          type="text"
                          value={config.postcard.stampLabel}
                          onChange={(e) =>
                            updateConfig((p) => ({
                              ...p,
                              postcard: { ...p.postcard, stampLabel: e.target.value },
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-2 text-sm"
                        />
                      </label>
                      <label className="block text-xs sm:col-span-2">
                        <span className="text-[#f6eee3]/70">
                          Postcard Letter Paragraphs (blank line or newline separates paragraphs)
                        </span>
                        <textarea
                          rows={5}
                          value={config.postcard.letterParagraphs.join('\n\n')}
                          onChange={(e) =>
                            updateConfig((p) => ({
                              ...p,
                              postcard: {
                                ...p.postcard,
                                letterParagraphs: e.target.value
                                  .split(/\n{2,}/)
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              },
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-2 text-sm"
                        />
                      </label>
                    </div>
                  </section>

                  <section className="rounded-xl border border-white/10 bg-white/5 p-5">
                    <h3 className="font-display text-xl italic text-[#fae7be]">
                      Final Room Book & Secret Finale
                    </h3>
                    <div className="mt-3 space-y-3">
                      <label className="block text-xs">
                        <span className="text-[#f6eee3]/70">Salutation</span>
                        <input
                          type="text"
                          value={config.finalRoom.letterSalutation}
                          onChange={(e) =>
                            updateConfig((p) => ({
                              ...p,
                              finalRoom: { ...p.finalRoom, letterSalutation: e.target.value },
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-2 text-sm"
                        />
                      </label>
                      <label className="block text-xs">
                        <span className="text-[#f6eee3]/70">
                          Final Letter Paragraphs (separate paragraphs with a blank line)
                        </span>
                        <textarea
                          rows={8}
                          value={config.finalRoom.letterParagraphs.join('\n\n')}
                          onChange={(e) =>
                            updateConfig((p) => ({
                              ...p,
                              finalRoom: {
                                ...p.finalRoom,
                                letterParagraphs: e.target.value
                                  .split(/\n{2,}/)
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              },
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-2 text-sm"
                        />
                      </label>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <label className="block text-xs">
                          <span className="text-[#f6eee3]/70">Secret Word Formed by 3D Flowers</span>
                          <input
                            type="text"
                            value={config.finalRoom.secretRevealWord}
                            onChange={(e) =>
                              updateConfig((p) => ({
                                ...p,
                                finalRoom: { ...p.finalRoom, secretRevealWord: e.target.value },
                              }))
                            }
                            className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-2 text-sm"
                          />
                        </label>
                        <label className="block text-xs">
                          <span className="text-[#f6eee3]/70">Secret Reveal Caption</span>
                          <input
                            type="text"
                            value={config.finalRoom.secretRevealLine}
                            onChange={(e) =>
                              updateConfig((p) => ({
                                ...p,
                                finalRoom: { ...p.finalRoom, secretRevealLine: e.target.value },
                              }))
                            }
                            className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-2 text-sm"
                          />
                        </label>
                      </div>
                    </div>
                  </section>
                </div>
              )}

              {tab === 'garden' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display text-2xl italic text-[#fae7be]">
                        Flowers in The Garden of Little Things
                      </h3>
                      <p className="text-xs text-[#f6eee3]/70">
                        Edit the 5 core flowers or plant custom 3D flowers anywhere in the courtyard.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const count = config.garden.flowers.length;
                        const angle = (count - 4) * 1.1;
                        addCustomFlower({
                          id: `custom-flower-${Date.now()}`,
                          title: `Custom Blossom ${count + 1}`,
                          subtitle: 'Rosa Noctis · Custom Gift',
                          petalColor: '#d98ca0',
                          accentColor: '#f0cf8b',
                          glowColor: '#ebb1c0',
                          bloomStyle: 'sunrise-peony',
                          soundProfile: 'celesta-bloom',
                          position: [
                            Number((Math.sin(angle) * 6.4).toFixed(1)),
                            Number((Math.cos(angle) * 4.5 - 2).toFixed(1)),
                          ],
                          message: [
                            'A little flower planted especially for something I remembered about you.',
                          ],
                          isCustom: true,
                        });
                        notify('Added a new custom 3D flower to the garden.');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#421020] px-4 py-2 text-xs text-[#fae7be] ring-1 ring-[#d6b16b]/55 hover:bg-[#5c162d]"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Custom Flower
                    </button>
                  </div>

                  {config.garden.flowers.map((flower, idx) => (
                    <div
                      key={flower.id}
                      className="space-y-3 rounded-xl border border-white/10 bg-white/5 p-5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-lg italic text-[#fae7be]">
                          {idx + 1}. {flower.title}
                        </span>
                        {config.garden.flowers.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeFlower(flower.id)}
                            className="inline-flex items-center gap-1 rounded-full border border-[#c98698]/30 px-2.5 py-1 text-[11px] text-[#e7a8b8] hover:bg-[#421020]/50"
                          >
                            <Trash2 className="h-3 w-3" /> Remove
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <label className="text-xs">
                          <span className="text-[#f6eee3]/70">Title</span>
                          <input
                            type="text"
                            value={flower.title}
                            onChange={(e) =>
                              updateConfig((p) => ({
                                ...p,
                                garden: {
                                  ...p.garden,
                                  flowers: p.garden.flowers.map((f) =>
                                    f.id === flower.id ? { ...f, title: e.target.value } : f,
                                  ),
                                },
                              }))
                            }
                            className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-1.5 text-sm"
                          />
                        </label>
                        <label className="text-xs">
                          <span className="text-[#f6eee3]/70">Botanical Subtitle</span>
                          <input
                            type="text"
                            value={flower.subtitle}
                            onChange={(e) =>
                              updateConfig((p) => ({
                                ...p,
                                garden: {
                                  ...p.garden,
                                  flowers: p.garden.flowers.map((f) =>
                                    f.id === flower.id ? { ...f, subtitle: e.target.value } : f,
                                  ),
                                },
                              }))
                            }
                            className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-1.5 text-sm"
                          />
                        </label>
                        <label className="text-xs">
                          <span className="text-[#f6eee3]/70">Petal Color</span>
                          <div className="mt-1 flex items-center gap-2">
                            <input
                              type="color"
                              value={flower.petalColor}
                              onChange={(e) =>
                                updateConfig((p) => ({
                                  ...p,
                                  garden: {
                                    ...p.garden,
                                    flowers: p.garden.flowers.map((f) =>
                                      f.id === flower.id
                                        ? {
                                            ...f,
                                            petalColor: e.target.value,
                                            glowColor: e.target.value,
                                          }
                                        : f,
                                    ),
                                  },
                                }))
                              }
                              className="h-8 w-12 cursor-pointer rounded border border-white/15 bg-transparent"
                            />
                            <select
                              value={flower.bloomStyle}
                              onChange={(e) =>
                                updateConfig((p) => ({
                                  ...p,
                                  garden: {
                                    ...p.garden,
                                    flowers: p.garden.flowers.map((f) =>
                                      f.id === flower.id
                                        ? { ...f, bloomStyle: e.target.value as FlowerBloomStyle }
                                        : f,
                                    ),
                                  },
                                }))
                              }
                              className="flex-1 rounded-lg border border-white/15 bg-[#080b1a]/80 px-2 py-1.5 text-xs"
                            >
                              <option value="spiral-rose">Spiral Rose</option>
                              <option value="sunrise-peony">Sunrise Peony</option>
                              <option value="whimsical-iris">Whimsical Iris</option>
                              <option value="celestial-lotus">Celestial Lotus</option>
                              <option value="moonlight-lily">Moonlight Lily</option>
                            </select>
                          </div>
                        </label>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <label className="text-xs">
                          <span className="text-[#f6eee3]/70">Sound Chime</span>
                          <select
                            value={flower.soundProfile}
                            onChange={(e) =>
                              updateConfig((p) => ({
                                ...p,
                                garden: {
                                  ...p.garden,
                                  flowers: p.garden.flowers.map((f) =>
                                    f.id === flower.id
                                      ? {
                                          ...f,
                                          soundProfile: e.target.value as FlowerSoundProfile,
                                        }
                                      : f,
                                  ),
                                },
                              }))
                            }
                            className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-2 py-1.5 text-xs"
                          >
                            <option value="harp-ripple">Harp Ripple</option>
                            <option value="celesta-bloom">Celesta Bloom</option>
                            <option value="music-box">Music Box Sparkle</option>
                            <option value="distance-chime">Distance Chime</option>
                            <option value="crystal-wish">Crystal Wish</option>
                          </select>
                        </label>
                        <label className="text-xs">
                          <span className="text-[#f6eee3]/70">Position X (-9 to 9)</span>
                          <input
                            type="number"
                            step="0.5"
                            min="-9"
                            max="9"
                            value={flower.position[0]}
                            onChange={(e) =>
                              updateConfig((p) => ({
                                ...p,
                                garden: {
                                  ...p.garden,
                                  flowers: p.garden.flowers.map((f) =>
                                    f.id === flower.id
                                      ? {
                                          ...f,
                                          position: [Number(e.target.value), f.position[1]],
                                        }
                                      : f,
                                  ),
                                },
                              }))
                            }
                            className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-1.5 text-xs"
                          />
                        </label>
                        <label className="text-xs">
                          <span className="text-[#f6eee3]/70">Position Z (-9 to 7)</span>
                          <input
                            type="number"
                            step="0.5"
                            min="-9"
                            max="7"
                            value={flower.position[1]}
                            onChange={(e) =>
                              updateConfig((p) => ({
                                ...p,
                                garden: {
                                  ...p.garden,
                                  flowers: p.garden.flowers.map((f) =>
                                    f.id === flower.id
                                      ? {
                                          ...f,
                                          position: [f.position[0], Number(e.target.value)],
                                        }
                                      : f,
                                  ),
                                },
                              }))
                            }
                            className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-1.5 text-xs"
                          />
                        </label>
                      </div>

                      <label className="block text-xs">
                        <span className="text-[#f6eee3]/70">Flower Message Paragraphs</span>
                        <textarea
                          rows={3}
                          value={flower.message.join('\n\n')}
                          onChange={(e) =>
                            updateConfig((p) => ({
                              ...p,
                              garden: {
                                ...p.garden,
                                flowers: p.garden.flowers.map((f) =>
                                  f.id === flower.id
                                    ? {
                                        ...f,
                                        message: e.target.value
                                          .split(/\n{2,}/)
                                          .map((x) => x.trim())
                                          .filter(Boolean),
                                      }
                                    : f,
                                ),
                              },
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-2 text-sm"
                        />
                      </label>
                    </div>
                  ))}
                </div>
              )}

              {tab === 'sky-petals' && (
                <div className="space-y-6">
                  <section className="space-y-3 rounded-xl border border-white/10 bg-white/5 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-xl italic text-[#fae7be]">
                        March 5th Constellation Stars
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          addConstellationStar({
                            id: `star-${Date.now()}`,
                            label: `Star ${config.constellation.stars.length + 1}`,
                            message: 'A star for another small wonder about you.',
                            x: Number(((Math.random() - 0.5) * 1.4).toFixed(2)),
                            y: Number(((Math.random() - 0.5) * 1.2).toFixed(2)),
                            z: 0.05,
                            size: 1.0,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-full border border-[#d6b16b]/45 px-3 py-1 text-xs text-[#fae7be]"
                      >
                        <Plus className="h-3 w-3" /> Add Star
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <label className="text-xs">
                        <span className="text-[#f6eee3]/70">Date Display</span>
                        <input
                          type="text"
                          value={config.constellation.dateDisplay}
                          onChange={(e) =>
                            updateConfig((p) => ({
                              ...p,
                              constellation: { ...p.constellation, dateDisplay: e.target.value },
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-1.5 text-sm"
                        />
                      </label>
                      <label className="text-xs">
                        <span className="text-[#f6eee3]/70">Constellation Reveal Headline</span>
                        <input
                          type="text"
                          value={config.constellation.revealHeadline}
                          onChange={(e) =>
                            updateConfig((p) => ({
                              ...p,
                              constellation: { ...p.constellation, revealHeadline: e.target.value },
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-1.5 text-sm"
                        />
                      </label>
                    </div>

                    <div className="space-y-2 pt-2">
                      {config.constellation.stars.map((star, i) => (
                        <div key={star.id} className="flex flex-wrap items-center gap-2">
                          <span className="w-6 text-xs text-[#d6b16b]">{i + 1}.</span>
                          <input
                            type="text"
                            value={star.label}
                            onChange={(e) =>
                              updateConfig((p) => ({
                                ...p,
                                constellation: {
                                  ...p.constellation,
                                  stars: p.constellation.stars.map((s) =>
                                    s.id === star.id ? { ...s, label: e.target.value } : s,
                                  ),
                                },
                              }))
                            }
                            className="w-40 rounded-lg border border-white/15 bg-[#080b1a]/80 px-2.5 py-1.5 text-xs"
                          />
                          <input
                            type="text"
                            value={star.message}
                            onChange={(e) =>
                              updateConfig((p) => ({
                                ...p,
                                constellation: {
                                  ...p.constellation,
                                  stars: p.constellation.stars.map((s) =>
                                    s.id === star.id ? { ...s, message: e.target.value } : s,
                                  ),
                                },
                              }))
                            }
                            className="min-w-[200px] flex-1 rounded-lg border border-white/15 bg-[#080b1a]/80 px-2.5 py-1.5 text-xs"
                          />
                          {config.constellation.stars.length > 3 && (
                            <button
                              type="button"
                              onClick={() => removeConstellationStar(star.id)}
                              className="p-1 text-[#e7a8b8] hover:text-white"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="space-y-3 rounded-xl border border-white/10 bg-white/5 p-5">
                    <h3 className="font-display text-xl italic text-[#fae7be]">
                      Pick a Petal Messages
                    </h3>
                    <label className="block text-xs">
                      <span className="text-[#f6eee3]/70">
                        Petal Lines (one line per petal before the final petal)
                      </span>
                      <textarea
                        rows={6}
                        value={config.pickAPetal.petalLines.join('\n')}
                        onChange={(e) =>
                          updateConfig((p) => ({
                            ...p,
                            pickAPetal: {
                              ...p.pickAPetal,
                              petalLines: e.target.value.split('\n').filter(Boolean),
                            },
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-2 text-sm"
                      />
                    </label>
                    <label className="block text-xs">
                      <span className="text-[#f6eee3]/70">Final Petal Line</span>
                      <input
                        type="text"
                        value={config.pickAPetal.finalLine}
                        onChange={(e) =>
                          updateConfig((p) => ({
                            ...p,
                            pickAPetal: { ...p.pickAPetal, finalLine: e.target.value },
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-2 text-sm"
                      />
                    </label>
                  </section>
                </div>
              )}

              {tab === 'museum' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display text-2xl italic text-[#fae7be]">
                        The Little Memory Museum
                      </h3>
                      <p className="text-xs text-[#f6eee3]/70">
                        Upload photos, conversation screenshots, inside jokes, favorite songs, and handwritten notes.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        addMemory({
                          id: `mem-${Date.now()}`,
                          category: 'photo',
                          title: 'A New Keepsake',
                          dateLabel: 'Pinned Today',
                          caption: 'Write the story behind this moment here.',
                          handwrittenNote: 'A handwritten margin note...',
                          accentTone: 'gold',
                          illustrationMotif: 'lantern',
                        });
                        notify('Added a new frame to the Memory Museum.');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#421020] px-4 py-2 text-xs text-[#fae7be] ring-1 ring-[#d6b16b]/55 hover:bg-[#5c162d]"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add Memory Frame
                    </button>
                  </div>

                  {config.museum.memories.map((mem) => (
                    <div
                      key={mem.id}
                      className="space-y-3 rounded-xl border border-white/10 bg-white/5 p-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-display text-lg italic text-[#fae7be]">
                          {mem.title}
                        </span>
                        <div className="flex items-center gap-2">
                          <label className="cursor-pointer rounded-full border border-[#d6b16b]/45 bg-[#080b1a]/70 px-3 py-1 text-xs text-[#fae7be] hover:bg-[#421020]/60">
                            <span className="inline-flex items-center gap-1.5">
                              <ImagePlus className="h-3.5 w-3.5 text-[#d6b16b]" />
                              {mem.imageDataId || mem.imageUrl ? 'Replace Photo' : 'Upload Photo / Screenshot'}
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handleUploadMemoryImage(mem.id, e.target.files?.[0])}
                            />
                          </label>
                          {config.museum.memories.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeMemory(mem.id)}
                              className="rounded-full border border-[#c98698]/30 p-1.5 text-[#e7a8b8] hover:bg-[#421020]/50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <label className="text-xs">
                          <span className="text-[#f6eee3]/70">Category</span>
                          <select
                            value={mem.category}
                            onChange={(e) =>
                              updateMemory(mem.id, { category: e.target.value as MemoryCategory })
                            }
                            className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-2.5 py-1.5 text-xs"
                          >
                            <option value="photo">Photograph</option>
                            <option value="conversation">Conversation Screenshot</option>
                            <option value="inside-joke">Inside Joke</option>
                            <option value="favorite-song">Favorite Song</option>
                            <option value="funny-moment">Funny Moment</option>
                            <option value="quote">Something She Said</option>
                            <option value="detail">Little Detail</option>
                          </select>
                        </label>
                        <label className="text-xs">
                          <span className="text-[#f6eee3]/70">Frame Title</span>
                          <input
                            type="text"
                            value={mem.title}
                            onChange={(e) => updateMemory(mem.id, { title: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-1.5 text-xs"
                          />
                        </label>
                        <label className="text-xs">
                          <span className="text-[#f6eee3]/70">Date / Place Label</span>
                          <input
                            type="text"
                            value={mem.dateLabel}
                            onChange={(e) => updateMemory(mem.id, { dateLabel: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-1.5 text-xs"
                          />
                        </label>
                      </div>

                      {mem.category === 'favorite-song' && (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <label className="text-xs">
                            <span className="text-[#f6eee3]/70">Song Title</span>
                            <input
                              type="text"
                              value={mem.songTitle || ''}
                              onChange={(e) => updateMemory(mem.id, { songTitle: e.target.value })}
                              className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-1.5 text-xs"
                            />
                          </label>
                          <label className="text-xs">
                            <span className="text-[#f6eee3]/70">Artist</span>
                            <input
                              type="text"
                              value={mem.songArtist || ''}
                              onChange={(e) => updateMemory(mem.id, { songArtist: e.target.value })}
                              className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-1.5 text-xs"
                            />
                          </label>
                        </div>
                      )}

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <label className="text-xs">
                          <span className="text-[#f6eee3]/70">Album Story / Caption</span>
                          <textarea
                            rows={2}
                            value={mem.caption}
                            onChange={(e) => updateMemory(mem.id, { caption: e.target.value })}
                            className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-1.5 text-xs"
                          />
                        </label>
                        <label className="text-xs">
                          <span className="text-[#f6eee3]/70">Handwritten Margin Annotation</span>
                          <textarea
                            rows={2}
                            value={mem.handwrittenNote}
                            onChange={(e) =>
                              updateMemory(mem.id, { handwrittenNote: e.target.value })
                            }
                            className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-1.5 text-xs"
                          />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {tab === 'scenes' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display text-2xl italic text-[#fae7be]">
                        Add Custom Chapters / Scenes
                      </h3>
                      <p className="text-xs text-[#f6eee3]/70">
                        Create additional fairytale rooms that appear automatically in the navigation compass before the Final Room.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const newId = `scene-${Date.now()}`;
                        addCustomScene({
                          id: newId,
                          title: 'Midnight Tea & Conversations',
                          subtitle: 'An extra chapter made just because.',
                          badge: 'Extra Chapter',
                          accentColor: '#d6b16b',
                          prose: [
                            'Sometimes one story isn’t nearly enough—so here is one more quiet room dedicated to you.',
                          ],
                          keepsakeQuote: 'Every small memory with you stays bright.',
                        });
                        notify('Added a new custom scene to the universe!');
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#421020] px-4 py-2 text-xs text-[#fae7be] ring-1 ring-[#d6b16b]/55 hover:bg-[#5c162d]"
                    >
                      <Plus className="h-3.5 w-3.5" /> Add New Scene
                    </button>
                  </div>

                  {config.customScenes.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-white/15 p-8 text-center text-sm text-[#f6eee3]/60">
                      No custom scenes yet. Click “Add New Scene” to weave an extra chapter into Viktorie’s universe.
                    </div>
                  ) : (
                    config.customScenes.map((scene) => (
                      <div
                        key={scene.id}
                        className="space-y-3 rounded-xl border border-white/10 bg-white/5 p-5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-display text-lg italic text-[#fae7be]">
                            {scene.title}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                goToChapter(`custom-${scene.id}`);
                                setCreatorOpen(false);
                              }}
                              className="rounded-full border border-[#d6b16b]/45 px-3 py-1 text-xs text-[#fae7be] hover:bg-[#d6b16b]/20"
                            >
                              Visit Scene
                            </button>
                            <label className="cursor-pointer rounded-full border border-white/15 px-3 py-1 text-xs hover:border-[#d6b16b]">
                              Upload Photo
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={(e) =>
                                  handleUploadSceneImage(scene.id, e.target.files?.[0])
                                }
                              />
                            </label>
                            <button
                              type="button"
                              onClick={() => removeCustomScene(scene.id)}
                              className="p-1.5 text-[#e7a8b8] hover:text-white"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                          <label className="text-xs">
                            <span className="text-[#f6eee3]/70">Scene Title</span>
                            <input
                              type="text"
                              value={scene.title}
                              onChange={(e) => updateCustomScene(scene.id, { title: e.target.value })}
                              className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-1.5 text-xs"
                            />
                          </label>
                          <label className="text-xs">
                            <span className="text-[#f6eee3]/70">Subtitle</span>
                            <input
                              type="text"
                              value={scene.subtitle}
                              onChange={(e) =>
                                updateCustomScene(scene.id, { subtitle: e.target.value })
                              }
                              className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-1.5 text-xs"
                            />
                          </label>
                          <label className="text-xs">
                            <span className="text-[#f6eee3]/70">Accent Color</span>
                            <input
                              type="color"
                              value={scene.accentColor}
                              onChange={(e) =>
                                updateCustomScene(scene.id, { accentColor: e.target.value })
                              }
                              className="mt-1 block h-8 w-full cursor-pointer rounded border border-white/15 bg-transparent"
                            />
                          </label>
                        </div>

                        <label className="block text-xs">
                          <span className="text-[#f6eee3]/70">Scene Prose / Letter</span>
                          <textarea
                            rows={3}
                            value={scene.prose.join('\n\n')}
                            onChange={(e) =>
                              updateCustomScene(scene.id, {
                                prose: e.target.value
                                  .split(/\n{2,}/)
                                  .map((x) => x.trim())
                                  .filter(Boolean),
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-2 text-xs"
                          />
                        </label>

                        <label className="block text-xs">
                          <span className="text-[#f6eee3]/70">Interactive Keepsake Quote</span>
                          <input
                            type="text"
                            value={scene.keepsakeQuote}
                            onChange={(e) =>
                              updateCustomScene(scene.id, { keepsakeQuote: e.target.value })
                            }
                            className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-1.5 text-xs"
                          />
                        </label>
                      </div>
                    ))
                  )}
                </div>
              )}

              {tab === 'music' && (
                <div className="space-y-5">
                  <h3 className="font-display text-2xl italic text-[#fae7be]">
                    Music & Atmospheric Sound Design
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {(
                      [
                        {
                          id: 'midnight-nocturne',
                          name: 'Midnight Nocturne (Felt Piano & Strings)',
                          desc: 'Warm romantic piano arpeggios layered over soft orchestral strings & night chimes.',
                        },
                        {
                          id: 'prague-rain',
                          name: 'Prague Rain & Evening Piano',
                          desc: 'Gentle midnight drizzle paired with delicate felt piano chords.',
                        },
                        {
                          id: 'starlight-box',
                          name: 'Starlight Celesta Music Box',
                          desc: 'Crystalline fairytale bells & ethereal harmonic chimes.',
                        },
                        {
                          id: 'custom',
                          name: 'Custom Uploaded Track / URL',
                          desc: config.audio.customAudioName
                            ? `Loaded: ${config.audio.customAudioName}`
                            : 'Upload your own MP3/WAV or paste an audio URL below.',
                        },
                      ] as Array<{ id: MusicThemePreset; name: string; desc: string }>
                    ).map((opt) => {
                      const active = config.audio.themePreset === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={async () => {
                            updateConfig((p) => ({
                              ...p,
                              audio: { ...p.audio, themePreset: opt.id },
                            }));
                            await universeAudio.setAudioConfig({
                              themePreset: opt.id,
                              customAudioDataId: config.audio.customAudioDataId,
                              customAudioUrl: config.audio.customAudioUrl,
                              ambientRainLevel: config.audio.ambientRainLevel,
                            });
                            universeAudio.setMusicEnabled(true);
                            setMusicPlaying(true);
                            notify(`Switched soundtrack to "${opt.name}".`);
                          }}
                          className={`rounded-xl border p-4 text-left transition ${
                            active
                              ? 'border-[#d6b16b] bg-[#d6b16b]/15'
                              : 'border-white/10 bg-white/5 hover:border-white/25'
                          }`}
                        >
                          <p className="font-display text-lg italic text-[#fae7be]">{opt.name}</p>
                          <p className="mt-1 text-xs text-[#f6eee3]/70">{opt.desc}</p>
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-4 rounded-xl border border-white/10 bg-white/5 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-[#fae7be]">
                          Upload a Custom Audio File (MP3 / WAV / OGG)
                        </p>
                        <p className="text-xs text-[#f6eee3]/65">
                          Saved locally inside IndexedDB so it plays smoothly without editing source code.
                        </p>
                      </div>
                      <label className="cursor-pointer rounded-full bg-[#421020] px-4 py-2 text-xs text-[#fae7be] ring-1 ring-[#d6b16b]/55 hover:bg-[#5c162d]">
                        Choose Audio File
                        <input
                          type="file"
                          accept="audio/*"
                          className="hidden"
                          onChange={(e) => handleUploadCustomAudio(e.target.files?.[0])}
                        />
                      </label>
                    </div>

                    <label className="block text-xs">
                      <span className="text-[#f6eee3]/70">Or Audio Stream URL (.mp3 / .ogg)</span>
                      <input
                        type="url"
                        placeholder="https://..."
                        value={config.audio.customAudioUrl || ''}
                        onChange={(e) =>
                          updateConfig((p) => ({
                            ...p,
                            audio: { ...p.audio, customAudioUrl: e.target.value },
                          }))
                        }
                        className="mt-1 w-full rounded-lg border border-white/15 bg-[#080b1a]/80 px-3 py-2 text-xs"
                      />
                    </label>

                    <label className="block text-xs">
                      <span className="text-[#f6eee3]/70">
                        Nighttime Breeze / Rain Level ({Math.round(config.audio.ambientRainLevel * 100)}%)
                      </span>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.05"
                        value={config.audio.ambientRainLevel}
                        onChange={(e) =>
                          updateConfig((p) => ({
                            ...p,
                            audio: { ...p.audio, ambientRainLevel: Number(e.target.value) },
                          }))
                        }
                        className="mt-2 w-full accent-[#d6b16b]"
                      />
                    </label>
                  </div>
                </div>
              )}

              {tab === 'style' && (
                <div className="space-y-6">
                  <section className="space-y-3">
                    <h3 className="font-display text-2xl italic text-[#fae7be]">
                      Fairytale Color Palettes
                    </h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {Object.values(THEME_PRESETS).map((preset) => {
                        const active = config.theme.presetId === preset.palette.presetId;
                        return (
                          <button
                            key={preset.palette.presetId}
                            type="button"
                            onClick={() =>
                              updateConfig((p) => ({
                                ...p,
                                theme: { ...p.theme, ...preset.palette },
                              }))
                            }
                            className={`flex items-center justify-between rounded-xl border p-4 text-left transition ${
                              active
                                ? 'border-[#d6b16b] bg-[#d6b16b]/15'
                                : 'border-white/10 bg-white/5 hover:border-white/25'
                            }`}
                          >
                            <span className="font-display text-lg italic text-[#fae7be]">
                              {preset.name}
                            </span>
                            <div className="flex gap-1.5">
                              {[
                                preset.palette.midnight,
                                preset.palette.burgundy,
                                preset.palette.gold,
                                preset.palette.rose,
                                preset.palette.lavender,
                              ].map((c, idx) => (
                                <span
                                  key={idx}
                                  className="h-4 w-4 rounded-full border border-white/20"
                                  style={{ backgroundColor: c }}
                                />
                              ))}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  <section className="rounded-xl border border-white/10 bg-white/5 p-5">
                    <h4 className="font-display text-xl italic text-[#fae7be]">
                      Fine-Tune Palette Colors
                    </h4>
                    <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                      {(
                        [
                          ['midnight', 'Midnight Sky'],
                          ['burgundy', 'Deep Burgundy'],
                          ['gold', 'Antique Gold'],
                          ['rose', 'Dusty Rose'],
                          ['lavender', 'Soft Lavender'],
                          ['cream', 'Parchment Cream'],
                        ] as const
                      ).map(([key, label]) => (
                        <label key={key} className="flex items-center gap-3 text-xs">
                          <input
                            type="color"
                            value={config.theme[key]}
                            onChange={(e) =>
                              updateConfig((p) => ({
                                ...p,
                                theme: { ...p.theme, presetId: 'custom', [key]: e.target.value },
                              }))
                            }
                            className="h-9 w-12 cursor-pointer rounded border border-white/15 bg-transparent"
                          />
                          <span>{label}</span>
                        </label>
                      ))}
                    </div>
                  </section>

                  <section className="rounded-xl border border-white/10 bg-white/5 p-5">
                    <h4 className="font-display text-xl italic text-[#fae7be]">
                      Typography Pairing
                    </h4>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {(Object.keys(FONT_PAIRINGS) as FontPairingId[]).map((fpId) => {
                        const fp = FONT_PAIRINGS[fpId];
                        const active = config.theme.fontPairing === fpId;
                        return (
                          <button
                            key={fpId}
                            type="button"
                            onClick={() =>
                              updateConfig((p) => ({
                                ...p,
                                theme: { ...p.theme, fontPairing: fpId },
                              }))
                            }
                            className={`rounded-xl border p-3.5 text-left transition ${
                              active
                                ? 'border-[#d6b16b] bg-[#d6b16b]/15'
                                : 'border-white/10 bg-[#080b1a]/60 hover:border-white/25'
                            }`}
                          >
                            <p
                              className="text-lg italic text-[#fae7be]"
                              style={{ fontFamily: fp.display }}
                            >
                              Viktorie
                            </p>
                            <p className="mt-1 text-[11px] text-[#f6eee3]/75">{fp.label}</p>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Footer Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-5 py-3 md:hidden">
            <button
              type="button"
              onClick={() => {
                resetProgress();
                notify('Visitor progress reset.');
              }}
              className="text-xs text-[#f6eee3]/75"
            >
              Reset Progress
            </button>
            <button
              type="button"
              onClick={() => {
                resetConfigToDefault();
                notify('Restored defaults.');
              }}
              className="inline-flex items-center gap-1 text-xs text-[#e7a8b8]"
            >
              <Sparkles className="h-3 w-3" /> Restore Defaults
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
