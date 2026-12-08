import { beforeEach, describe, expect, it } from 'vitest';
import {
  CHAPTER_META,
  CZECH_TRANSLATIONS,
  DEFAULT_UNIVERSE_CONFIG,
  PERSONAL_CAIRO_PRAGUE,
  PERSONAL_ENDING_REPLY,
  PERSONAL_GARDEN_DETAILS,
  PERSONAL_GARDEN_DETAILS_CZ,
  PERSONAL_INTRO_EASTER_EGG,
  PERSONAL_MUSEUM_SLOTS,
  PERSONAL_PETAL_PAYOFF,
  PERSONAL_QUIZ,
  PERSONAL_TALKING_COUNTER,
  PERSONAL_TIMELINE,
  PERSONAL_VOICE_NOTE,
} from '../src/config/universeConfig';
import { getOrderedChapters, useUniverseStore } from '../src/state/useUniverseStore';

describe('Viktorie — A Universe Made for You config & store', () => {
  beforeEach(() => {
    useUniverseStore.getState().resetConfigToDefault();
    useUniverseStore.getState().resetProgress();
  });

  it('includes all required romantic narrative content and chapters', () => {
    expect(DEFAULT_UNIVERSE_CONFIG.siteTitle).toBe('Viktorie — A Universe Made for You.');
    expect(DEFAULT_UNIVERSE_CONFIG.tagline).toBe(
      'Somewhere between a thousand stars, I found a reason to create one more.',
    );
    expect(DEFAULT_UNIVERSE_CONFIG.centralMessage).toContain('billions of people in this world');

    // Opening envelope
    expect(DEFAULT_UNIVERSE_CONFIG.opening.envelopeFrontTitle).toBe('To Viktorie.');
    expect(DEFAULT_UNIVERSE_CONFIG.opening.enterButtonText).toBe('Enter your universe ✧');

    // Garden of Little Things (5 interactive flowers + Egypt/Czech distance reference)
    expect(DEFAULT_UNIVERSE_CONFIG.garden.flowers).toHaveLength(5);
    const distanceFlower = DEFAULT_UNIVERSE_CONFIG.garden.flowers.find(
      (f) => f.id === 'flower-the-distance',
    );
    expect(distanceFlower?.hasDistanceMap).toBe(true);
    expect(distanceFlower?.distanceFrom).toContain('Egypt');
    expect(distanceFlower?.distanceTo).toContain('Czech Republic');
    expect(distanceFlower?.message[0]).toContain(
      'Different countries. Different skies. Different little worlds.',
    );

    // March 5th Constellation
    expect(DEFAULT_UNIVERSE_CONFIG.constellation.dateDisplay).toBe('05 · 03');
    expect(DEFAULT_UNIVERSE_CONFIG.constellation.revealHeadline).toBe(
      'March 5th. The world got a little more interesting that day.',
    );

    // Pick a Petal
    expect(DEFAULT_UNIVERSE_CONFIG.pickAPetal.petalLines).toHaveLength(6);
    expect(DEFAULT_UNIVERSE_CONFIG.pickAPetal.finalLine).toBe(
      'Well... I think we both know how this flower feels.',
    );

    // Memory Museum & Postcard
    expect(DEFAULT_UNIVERSE_CONFIG.museum.memories.length).toBeGreaterThanOrEqual(6);
    expect(DEFAULT_UNIVERSE_CONFIG.postcard.stampLabel).toContain('ČESKÁ REPUBLIKA');
    expect(DEFAULT_UNIVERSE_CONFIG.postcard.letterParagraphs.join(' ')).toContain(
      'genuinely glad I got to meet you',
    );

    // Final Room & Secret
    expect(DEFAULT_UNIVERSE_CONFIG.finalRoom.letterSalutation).toBe('Dear Viktorie,');
    expect(DEFAULT_UNIVERSE_CONFIG.finalRoom.bottomLine).toBe(
      'Made with love, just for Viktorie. ♡',
    );
    expect(DEFAULT_UNIVERSE_CONFIG.finalRoom.secretRevealWord).toBe('VIKTORIE');
    expect(DEFAULT_UNIVERSE_CONFIG.finalRoom.secretRevealLine).toBe(
      'Some people deserve flowers. You got an entire universe.',
    );
  });

  it('tracks garden blooms, constellation completion, and chapter navigation', () => {
    const store = useUniverseStore.getState();
    expect(store.progress.currentChapter).toBe('opening');
    expect(store.musicPlaying).toBe(false); // Never autoplays

    store.markEnvelopeOpened();
    expect(useUniverseStore.getState().progress.envelopeOpened).toBe(true);

    store.goToChapter('garden');
    store.bloomFlower('flower-little-things', 'harp-ripple');
    expect(useUniverseStore.getState().progress.bloomedFlowerIds).toContain(
      'flower-little-things',
    );

    store.goToChapter('constellation');
    const starIds = useUniverseStore.getState().config.constellation.stars.map((s) => s.id);
    for (const id of starIds) {
      store.lightStar(id);
    }
    expect(useUniverseStore.getState().progress.constellationCompleted).toBe(true);
  });

  it('supports Personalization Dashboard mutations and JSON bundle export/import', async () => {
    const store = useUniverseStore.getState();

    store.addCustomFlower({
      id: 'custom-starlight-daisy',
      title: 'Custom Flower',
      subtitle: 'Custom Botanical',
      petalColor: '#e2a3b2',
      accentColor: '#f3d189',
      glowColor: '#e2a3b2',
      bloomStyle: 'sunrise-peony',
      soundProfile: 'celesta-bloom',
      position: [2, 3],
      message: ['A custom heartfelt note.'],
      isCustom: true,
    });

    store.addCustomScene({
      id: 'prague-tea',
      title: 'Tea in Prague',
      subtitle: 'Extra chapter',
      badge: 'Extra',
      accentColor: '#d6b16b',
      prose: ['Warm tea on a quiet evening.'],
      keepsakeQuote: 'Always worth remembering.',
    });

    const ordered = getOrderedChapters(useUniverseStore.getState().config);
    expect(ordered).toContain('custom-prague-tea');
    expect(ordered[ordered.length - 1]).toBe('final-room');

    store.updateConfig((prev) => ({
      ...prev,
      finalSignature: 'Yours always, A.',
    }));

    const exported = await store.exportUniverseBundle();
    store.resetConfigToDefault();
    expect(useUniverseStore.getState().config.finalSignature).toBe('With all my affection.');

    await store.importUniverseBundle(exported);
    const restored = useUniverseStore.getState().config;
    expect(restored.finalSignature).toBe('Yours always, A.');
    expect(restored.garden.flowers.some((f) => f.id === 'custom-starlight-daisy')).toBe(true);
    expect(restored.customScenes.some((s) => s.id === 'prague-tea')).toBe(true);
  });

  it('includes additive Czech-first personalization, 7 petal payoffs, and metadata constants', () => {
    expect(useUniverseStore.getState().language).toBe('cz');
    expect(CHAPTER_META.constellation.shortLabel).toBe('March 5th');
    expect(Object.keys(PERSONAL_MUSEUM_SLOTS)).toHaveLength(6);
    expect(PERSONAL_MUSEUM_SLOTS.favoriteSong.songTitle).toBe('Into You');
    expect(PERSONAL_MUSEUM_SLOTS.favoriteSong.songArtist).toBe('Ariana Grande');
    expect(PERSONAL_MUSEUM_SLOTS.favoriteSong.spotifyTrackId).toBe('49gRYU6hBWgSH2JVixGkJq');
    expect(PERSONAL_MUSEUM_SLOTS.favoriteSong.lyricLine).toBeTruthy();
    expect(PERSONAL_MUSEUM_SLOTS.favoriteSong.personalLine).toBeTruthy();
    expect(Object.keys(PERSONAL_GARDEN_DETAILS)).toHaveLength(5);
    expect(Object.keys(PERSONAL_GARDEN_DETAILS_CZ)).toHaveLength(5);
    expect(PERSONAL_PETAL_PAYOFF.sevenThings).toHaveLength(7);
    expect(PERSONAL_PETAL_PAYOFF.sevenThingsCz).toHaveLength(7);
    expect(CZECH_TRANSLATIONS.opening.letterLines).toHaveLength(4);
    expect(Object.keys(CZECH_TRANSLATIONS.garden.flowers)).toHaveLength(5);
    expect(CZECH_TRANSLATIONS.pickAPetal.petalLines).toHaveLength(6);
    expect(CZECH_TRANSLATIONS.museum.categories['favorite-song']).toBe('Oblíbená písnička');
    expect(CZECH_TRANSLATIONS.postcard.letterParagraphs.length).toBeGreaterThanOrEqual(4);
    expect(CZECH_TRANSLATIONS.finalRoom.letterSalutation).toBe('Milá Viktorie,');
    expect(PERSONAL_TALKING_COUNTER.startDateIso).toContain('2026-11-24');
    expect(PERSONAL_TALKING_COUNTER.labelEn).toBe('days since we started talking');
    expect(PERSONAL_VOICE_NOTE.fileName).toBe('');
    expect(PERSONAL_ENDING_REPLY.whatsappUrl).toBe('https://wa.me/201128878880');
    expect(PERSONAL_ENDING_REPLY.prefilledMessage).toBe('Ahoj, právě jsem prošla celý svůj vesmír ♡');
    expect(PERSONAL_CAIRO_PRAGUE.distanceKm).toBeGreaterThan(2000);
    expect(PERSONAL_TIMELINE.items.length).toBeGreaterThanOrEqual(3);
    expect(PERSONAL_QUIZ.questions).toHaveLength(5);
    expect(PERSONAL_INTRO_EASTER_EGG.messageCz).toBeTruthy();

    const ordered = getOrderedChapters(DEFAULT_UNIVERSE_CONFIG);
    expect(ordered).toContain('distance-map');
    expect(ordered).toContain('timeline');
    expect(ordered).toContain('quiz');
    expect(ordered[ordered.length - 1]).toBe('final-room');
  });
});
