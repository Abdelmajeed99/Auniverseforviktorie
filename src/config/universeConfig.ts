import {
  PERSONAL_CAIRO_PRAGUE,
  PERSONAL_ENDING_REPLY,
  PERSONAL_GARDEN_DETAILS,
  PERSONAL_GARDEN_DETAILS_CZ,
  PERSONAL_INTRO_EASTER_EGG,
  PERSONAL_MUSEUM_SLOTS,
  PERSONAL_PETAL_PAYOFF,
  PERSONAL_POSTCARD_DETAILS,
  PERSONAL_QUIZ,
  PERSONAL_TALKING_COUNTER,
  PERSONAL_TIMELINE,
  PERSONAL_VOICE_NOTE,
  CZECH_TRANSLATIONS,
  type PersonalDetailTag,
} from './personalConstants';

export {
  PERSONAL_CAIRO_PRAGUE,
  PERSONAL_ENDING_REPLY,
  PERSONAL_GARDEN_DETAILS,
  PERSONAL_GARDEN_DETAILS_CZ,
  PERSONAL_INTRO_EASTER_EGG,
  PERSONAL_MUSEUM_SLOTS,
  PERSONAL_PETAL_PAYOFF,
  PERSONAL_POSTCARD_DETAILS,
  PERSONAL_QUIZ,
  PERSONAL_TALKING_COUNTER,
  PERSONAL_TIMELINE,
  PERSONAL_VOICE_NOTE,
  CZECH_TRANSLATIONS,
  type PersonalDetailTag,
};

export type BuiltInChapterId =
  | 'opening'
  | 'garden'
  | 'constellation'
  | 'pick-a-petal'
  | 'museum'
  | 'postcard'
  | 'distance-map'
  | 'timeline'
  | 'quiz'
  | 'final-room';

export type ChapterId = BuiltInChapterId | `custom-${string}`;

export type FlowerBloomStyle =
  | 'spiral-rose'
  | 'sunrise-peony'
  | 'whimsical-iris'
  | 'celestial-lotus'
  | 'moonlight-lily';

export type FlowerSoundProfile =
  | 'harp-ripple'
  | 'celesta-bloom'
  | 'music-box'
  | 'distance-chime'
  | 'crystal-wish';

export type MemoryCategory =
  | 'photo'
  | 'conversation'
  | 'inside-joke'
  | 'favorite-song'
  | 'funny-moment'
  | 'quote'
  | 'detail';

export type MusicThemePreset = 'midnight-nocturne' | 'prague-rain' | 'starlight-box' | 'custom';

export type FontPairingId = 'fairytale-serif' | 'editorial-romance' | 'antique-storybook';

export interface ThemePalette {
  presetId: string;
  midnight: string;
  burgundy: string;
  gold: string;
  rose: string;
  lavender: string;
  cream: string;
  fontPairing: FontPairingId;
}

export interface GardenFlowerItem {
  id: string;
  title: string;
  subtitle: string;
  petalColor: string;
  accentColor: string;
  glowColor: string;
  bloomStyle: FlowerBloomStyle;
  soundProfile: FlowerSoundProfile;
  position: [number, number]; // [x, z] in the 3D garden
  message: string[];
  personalDetails?: PersonalDetailTag[];
  hasDistanceMap?: boolean;
  distanceFrom?: string;
  distanceTo?: string;
  isCustom?: boolean;
}

export interface ConstellationStarItem {
  id: string;
  label: string;
  message: string;
  x: number; // normalized [-1..1] in constellation plane
  y: number; // normalized [-1..1] in constellation plane
  z: number;
  size: number;
}

export interface MemoryFrameItem {
  id: string;
  category: MemoryCategory;
  title: string;
  dateLabel: string;
  caption: string;
  handwrittenNote: string;
  imageDataId?: string; // stored in IndexedDB or data URL fallback
  imageUrl?: string;
  songTitle?: string;
  songArtist?: string;
  spotifyTrackId?: string;
  lyricLine?: string;
  personalLine?: string;
  polaroidCaption?: string;
  accentTone: 'gold' | 'rose' | 'lavender' | 'burgundy';
  illustrationMotif: 'tea' | 'stars' | 'letter' | 'music' | 'train' | 'laugh' | 'lantern';
}

export interface CustomSceneItem {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  accentColor: string;
  prose: string[];
  keepsakeQuote: string;
  imageDataId?: string;
  imageUrl?: string;
}

export interface UniverseConfig {
  version: number;
  siteTitle: string;
  tagline: string;
  centralMessage: string;
  recipientName: string;
  birthDateDisplay: string;
  finalSignature: string;
  footerKeepsake: string;
  hideCreatorButton: boolean;

  theme: ThemePalette;

  audio: {
    themePreset: MusicThemePreset;
    customAudioDataId?: string;
    customAudioName?: string;
    customAudioUrl?: string;
    ambientRainLevel: number; // 0..1
  };

  opening: {
    sceneTitle: string;
    envelopeFrontTitle: string;
    envelopeFrontSubtitle: string;
    letterLines: string[];
    enterButtonText: string;
  };

  garden: {
    title: string;
    subtitle: string;
    guideHint: string;
    flowers: GardenFlowerItem[];
  };

  constellation: {
    title: string;
    dateDisplay: string;
    subtitle: string;
    revealHeadline: string;
    stars: ConstellationStarItem[];
  };

  pickAPetal: {
    title: string;
    subtitle: string;
    petalLines: string[];
    finalLine: string;
    replayLabel: string;
  };

  museum: {
    title: string;
    subtitle: string;
    memories: MemoryFrameItem[];
  };

  postcard: {
    title: string;
    subtitle: string;
    frontLocationLabel: string;
    stampLabel: string;
    postmarkRoute: string;
    addressLines: string[];
    letterParagraphs: string[];
    psNote?: string;
    signature: string;
  };

  finalRoom: {
    title: string;
    subtitle: string;
    bookCoverTitle: string;
    bookCoverSubtitle: string;
    letterSalutation: string;
    letterParagraphs: string[];
    letterClosing: string;
    bottomLine: string;
    secretButtonLabel: string;
    secretRevealWord: string;
    secretRevealLine: string;
  };

  customScenes: CustomSceneItem[];
}

export const THEME_PRESETS: Record<
  string,
  { name: string; palette: Omit<ThemePalette, 'fontPairing'> }
> = {
  'midnight-fairytale': {
    name: 'Midnight Fairytale (Default)',
    palette: {
      presetId: 'midnight-fairytale',
      midnight: '#080b1a',
      burgundy: '#421020',
      gold: '#d6b16b',
      rose: '#c98698',
      lavender: '#b8a3d8',
      cream: '#f6eee3',
    },
  },
  'bohemian-velvet': {
    name: 'Bohemian Velvet & Claret',
    palette: {
      presetId: 'bohemian-velvet',
      midnight: '#120914',
      burgundy: '#591225',
      gold: '#e0b973',
      rose: '#d88d9c',
      lavender: '#c6a7d9',
      cream: '#fbf2e6',
    },
  },
  'prague-starlight': {
    name: 'Prague Starlight & Lavender',
    palette: {
      presetId: 'prague-starlight',
      midnight: '#071022',
      burgundy: '#34162c',
      gold: '#dfc388',
      rose: '#d094a8',
      lavender: '#c2b4ea',
      cream: '#f4efe8',
    },
  },
  'candlelit-library': {
    name: 'Candlelit Old Library',
    palette: {
      presetId: 'candlelit-library',
      midnight: '#110d12',
      burgundy: '#4d191e',
      gold: '#e3be74',
      rose: '#c88084',
      lavender: '#ab94be',
      cream: '#f7ebd8',
    },
  },
};

export const FONT_PAIRINGS: Record<
  FontPairingId,
  { label: string; display: string; serif: string; hand: string; signature: string }
> = {
  'fairytale-serif': {
    label: 'Cormorant & Lora (Classic Fairytale)',
    display: "'Cormorant Garamond', Georgia, serif",
    serif: "'Lora', Georgia, serif",
    hand: "'Caveat', cursive",
    signature: "'Alex Brush', 'Caveat', cursive",
  },
  'editorial-romance': {
    label: 'Playfair & Crimson (Romantic Editorial)',
    display: "'Playfair Display', Georgia, serif",
    serif: "'Crimson Pro', Georgia, serif",
    hand: "'Caveat', cursive",
    signature: "'Alex Brush', 'Caveat', cursive",
  },
  'antique-storybook': {
    label: 'Cinzel & Cormorant (Old Storybook)',
    display: "'Cinzel', 'Cormorant Garamond', serif",
    serif: "'Cormorant Garamond', Georgia, serif",
    hand: "'Caveat', cursive",
    signature: "'Alex Brush', 'Caveat', cursive",
  },
};

export const CHAPTER_META: Record<
  BuiltInChapterId,
  { number: string; label: string; shortLabel: string }
> = {
  opening: { number: 'I', label: 'The Envelope', shortLabel: 'Opening' },
  garden: { number: 'II', label: 'Garden of Little Things', shortLabel: 'Garden' },
  constellation: { number: 'III', label: 'March 5th Sky', shortLabel: 'March 5th' },
  'pick-a-petal': { number: 'IV', label: 'Pick a Petal', shortLabel: 'Petals' },
  museum: { number: 'V', label: 'Memory Museum', shortLabel: 'Museum' },
  postcard: { number: 'VI', label: 'Postcard from Afar', shortLabel: 'Postcard' },
  'distance-map': { number: 'VII', label: 'Cairo to Prague', shortLabel: 'Cairo ↔ Prague' },
  timeline: { number: 'VIII', label: 'Our Story So Far', shortLabel: 'Timeline' },
  quiz: { number: 'IX', label: 'How Well Do You Know Us?', shortLabel: 'Quiz' },
  'final-room': { number: 'X', label: 'Just One More Thing', shortLabel: 'The Book' },
};

export const DEFAULT_UNIVERSE_CONFIG: UniverseConfig = {
  version: 4,
  siteTitle: 'Viktorie — A Universe Made for You.',
  tagline: 'Somewhere between a thousand stars, I found a reason to create one more.',
  centralMessage:
    'There are billions of people in this world, but somehow, in the middle of all that noise, I found someone who made my world feel a little different. And this little universe? I made it for you.',
  recipientName: 'Viktorie',
  birthDateDisplay: 'March 5th',
  finalSignature: 'With all my affection.',
  footerKeepsake: 'Made with love, just for Viktorie. ♡',
  hideCreatorButton: false,

  theme: {
    ...THEME_PRESETS['midnight-fairytale'].palette,
    fontPairing: 'fairytale-serif',
  },

  audio: {
    themePreset: 'midnight-nocturne',
    ambientRainLevel: 0.35,
  },

  opening: {
    sceneTitle: 'A World That Was Waiting for You',
    envelopeFrontTitle: 'To Viktorie.',
    envelopeFrontSubtitle: "A little something from someone who thinks you're rather extraordinary.",
    letterLines: [
      'Before you continue, I should probably tell you something.',
      "I didn't build this because I know how to explain everything I feel.",
      "I built it because sometimes words aren't quite enough.",
      'So, welcome to your little universe, Viktorie.',
    ],
    enterButtonText: 'Enter your universe ✧',
  },

  garden: {
    title: 'The Garden of Little Things',
    subtitle: 'Wander beneath the lantern-lit blossoms. Each flower keeps a thought meant only for you.',
    guideHint: 'Click any glowing flower, drag to look around, or click the stone path to wander closer.',
    flowers: [
      {
        id: 'flower-little-things',
        title: 'Flower I — The Little Things',
        subtitle: 'Rosa Rubiginosa · Velvet Burgundy Rose',
        petalColor: '#8d243b',
        accentColor: '#e4b878',
        glowColor: '#d96c84',
        bloomStyle: 'spiral-rose',
        soundProfile: 'harp-ripple',
        position: [-5.6, 2.2],
        message: [
          'Most days are built out of ordinary hours—until one small moment quietly changes the temperature of the whole afternoon.',
          "A brief reply when things were noisy. A passing thought you bothered to share. A tiny detail you didn't realize you gave away.",
          'You probably never think twice about those little moments. Yet somehow, they have a habit of making an ordinary day feel effortlessly brighter.',
        ],
        personalDetails: PERSONAL_GARDEN_DETAILS['flower-little-things'],
      },
      {
        id: 'flower-her-smile',
        title: 'Flower II — Her Smile',
        subtitle: 'Paeonia Lactiflora · Dusty Rose Peony',
        petalColor: '#d98ca0',
        accentColor: '#f6d8b8',
        glowColor: '#ebb1c0',
        bloomStyle: 'sunrise-peony',
        soundProfile: 'celesta-bloom',
        position: [5.4, 1.8],
        message: [
          'Some people carry warmth the way evening lanterns carry light—not loudly, just steadily enough that everything near them looks gentler.',
          'There is something disarmingly real about the way happiness shows up around you. Nothing forced, nothing rehearsed.',
          'Knowing a small smile crossed your face, even for five seconds, feels like more than enough reason to have made all of this.',
        ],
        personalDetails: PERSONAL_GARDEN_DETAILS['flower-her-smile'],
      },
      {
        id: 'flower-her-personality',
        title: 'Flower III — Her Personality',
        subtitle: 'Iris Bohemica · Lavender Star Iris',
        petalColor: '#9e84cf',
        accentColor: '#f0cf8b',
        glowColor: '#cbb7ef',
        bloomStyle: 'whimsical-iris',
        soundProfile: 'music-box',
        position: [-4.2, -5.2],
        message: [
          "There's a specific kind of charm in someone who is completely, unapologetically herself—your humor, your quick thoughts, your small quirks, the rhythm of how you tell a story.",
          "It isn't any single dramatic trait. It's the rare combination of softness and spark, wit and genuine kindness, all living in the same person.",
          "Don't ever edit the little pieces of who you are. They're the very best parts.",
        ],
        personalDetails: PERSONAL_GARDEN_DETAILS['flower-her-personality'],
      },
      {
        id: 'flower-the-distance',
        title: 'Flower IV — The Distance',
        subtitle: 'Nelumbo Noctis · Midnight Compass Lotus',
        petalColor: '#365694',
        accentColor: '#e8c47a',
        glowColor: '#9ab9f5',
        bloomStyle: 'celestial-lotus',
        soundProfile: 'distance-chime',
        position: [4.8, -5.4],
        hasDistanceMap: true,
        distanceFrom: 'Cairo · Egypt',
        distanceTo: 'Czech Republic',
        message: [
          'Different countries. Different skies. Different little worlds. And yet, somehow, our paths crossed.',
          'Somewhere beneath ancient desert stars and somewhere beneath Bohemian spires, two completely separate timelines decided to lean toward one another.',
          'Geography measures miles—never how naturally two people can understand each other.',
        ],
        personalDetails: PERSONAL_GARDEN_DETAILS['flower-the-distance'],
      },
      {
        id: 'flower-the-wish',
        title: 'Flower V — The Wish',
        subtitle: 'Lilium Lunaris · Cream & Gold Moonlily',
        petalColor: '#f5ead6',
        accentColor: '#e2b869',
        glowColor: '#fbe5ad',
        bloomStyle: 'moonlight-lily',
        soundProfile: 'crystal-wish',
        position: [0, -8.8],
        message: [
          'I hope life gives you a thousand reasons to smile. And I hope you never forget how much you deserve to be happy.',
          'Not just on special days, and not only when the sky is clear—but in quiet mornings, unexpected adventures, and every gentle chapter still waiting for you.',
        ],
        personalDetails: PERSONAL_GARDEN_DETAILS['flower-the-wish'],
      },
    ],
  },

  constellation: {
    title: 'The March 5th Constellation',
    dateDisplay: '05 · 03',
    subtitle: 'Touch each star in the night sky to wake what belongs to March 5th.',
    revealHeadline: 'March 5th. The world got a little more interesting that day.',
    stars: [
      {
        id: 'star-1',
        label: 'Star I · Essence',
        message: 'A star for every little thing that makes you Viktorie.',
        x: 0.0,
        y: 0.68,
        z: 0.05,
        size: 1.25,
      },
      {
        id: 'star-2',
        label: 'Star II · Laughter',
        message: 'A star for the laughs.',
        x: 0.62,
        y: 0.34,
        z: -0.05,
        size: 1.05,
      },
      {
        id: 'star-3',
        label: 'Star III · Conversations',
        message: 'A star for the unexpected conversations.',
        x: 0.48,
        y: -0.45,
        z: 0.08,
        size: 1.1,
      },
      {
        id: 'star-4',
        label: 'Star IV · Tomorrow',
        message: 'A star for all the beautiful things waiting for you.',
        x: -0.48,
        y: -0.45,
        z: 0.04,
        size: 1.15,
      },
      {
        id: 'star-5',
        label: 'Star V · Warmth',
        message: 'A star for the quiet warmth you leave behind without even trying.',
        x: -0.62,
        y: 0.34,
        z: -0.04,
        size: 1.05,
      },
      {
        id: 'star-6',
        label: 'Star VI · Distance',
        message: 'A star for two different skies sharing the same moonlight.',
        x: -0.22,
        y: 0.02,
        z: 0.14,
        size: 0.95,
      },
      {
        id: 'star-7',
        label: 'Star VII · Heart',
        message: 'A star for March 5th—the quiet beginning of someone wonderful.',
        x: 0.22,
        y: 0.02,
        z: 0.14,
        size: 1.0,
      },
    ],
  },

  pickAPetal: {
    title: 'Pick a Petal',
    subtitle: 'A quiet little flower waiting in the moonlight. Pull one petal at a time.',
    petalLines: [
      'He thinks about you.',
      'He hopes you had a good day.',
      'He likes hearing you laugh.',
      'He wishes he could make you smile right now.',
      "He thinks you're pretty amazing.",
      'He made this entire website instead of sleeping.',
    ],
    finalLine: 'Well... I think we both know how this flower feels.',
    replayLabel: 'Let the petals bloom once more',
  },

  museum: {
    title: 'The Little Memory Museum',
    subtitle: 'A small, private gallery of things worth keeping. Open any frame like an old photograph album.',
    memories: [
      {
        id: 'mem-1',
        category: 'conversation',
        title: PERSONAL_MUSEUM_SLOTS.chatScreenshot.title,
        dateLabel: PERSONAL_MUSEUM_SLOTS.chatScreenshot.dateLabel,
        imageUrl: PERSONAL_MUSEUM_SLOTS.chatScreenshot.imageUrl || undefined,
        caption: PERSONAL_MUSEUM_SLOTS.chatScreenshot.caption,
        handwrittenNote: PERSONAL_MUSEUM_SLOTS.chatScreenshot.handwrittenNote,
        accentTone: 'gold',
        illustrationMotif: 'stars',
      },
      {
        id: 'mem-2',
        category: 'inside-joke',
        title: PERSONAL_MUSEUM_SLOTS.insideJoke.title,
        dateLabel: PERSONAL_MUSEUM_SLOTS.insideJoke.dateLabel,
        imageUrl: PERSONAL_MUSEUM_SLOTS.insideJoke.imageUrl || undefined,
        caption: PERSONAL_MUSEUM_SLOTS.insideJoke.caption,
        handwrittenNote: PERSONAL_MUSEUM_SLOTS.insideJoke.handwrittenNote,
        accentTone: 'rose',
        illustrationMotif: 'laugh',
      },
      {
        id: 'mem-3',
        category: 'favorite-song',
        title: PERSONAL_MUSEUM_SLOTS.favoriteSong.title,
        dateLabel: PERSONAL_MUSEUM_SLOTS.favoriteSong.dateLabel,
        imageUrl: PERSONAL_MUSEUM_SLOTS.favoriteSong.imageUrl || undefined,
        caption: PERSONAL_MUSEUM_SLOTS.favoriteSong.caption,
        handwrittenNote: PERSONAL_MUSEUM_SLOTS.favoriteSong.handwrittenNote,
        songTitle: PERSONAL_MUSEUM_SLOTS.favoriteSong.songTitle,
        songArtist: PERSONAL_MUSEUM_SLOTS.favoriteSong.songArtist,
        spotifyTrackId: PERSONAL_MUSEUM_SLOTS.favoriteSong.spotifyTrackId || undefined,
        lyricLine: PERSONAL_MUSEUM_SLOTS.favoriteSong.lyricLine,
        personalLine: PERSONAL_MUSEUM_SLOTS.favoriteSong.personalLine,
        accentTone: 'lavender',
        illustrationMotif: 'music',
      },
      {
        id: 'mem-4',
        category: 'quote',
        title: PERSONAL_MUSEUM_SLOTS.wordsSheSaid.title,
        dateLabel: PERSONAL_MUSEUM_SLOTS.wordsSheSaid.dateLabel,
        imageUrl: PERSONAL_MUSEUM_SLOTS.wordsSheSaid.imageUrl || undefined,
        caption: PERSONAL_MUSEUM_SLOTS.wordsSheSaid.caption,
        handwrittenNote: PERSONAL_MUSEUM_SLOTS.wordsSheSaid.handwrittenNote,
        accentTone: 'burgundy',
        illustrationMotif: 'letter',
      },
      {
        id: 'mem-5',
        category: 'photo',
        title: PERSONAL_MUSEUM_SLOTS.photo.title,
        dateLabel: PERSONAL_MUSEUM_SLOTS.photo.dateLabel,
        imageUrl: PERSONAL_MUSEUM_SLOTS.photo.imageUrl || undefined,
        polaroidCaption: PERSONAL_MUSEUM_SLOTS.photo.polaroidCaption,
        caption: PERSONAL_MUSEUM_SLOTS.photo.caption,
        handwrittenNote: PERSONAL_MUSEUM_SLOTS.photo.handwrittenNote,
        accentTone: 'gold',
        illustrationMotif: 'train',
      },
      {
        id: 'mem-6',
        category: 'detail',
        title: PERSONAL_MUSEUM_SLOTS.littleDetail.title,
        dateLabel: PERSONAL_MUSEUM_SLOTS.littleDetail.dateLabel,
        imageUrl: PERSONAL_MUSEUM_SLOTS.littleDetail.imageUrl || undefined,
        caption: PERSONAL_MUSEUM_SLOTS.littleDetail.caption,
        handwrittenNote: PERSONAL_MUSEUM_SLOTS.littleDetail.handwrittenNote,
        accentTone: 'rose',
        illustrationMotif: 'tea',
      },
    ],
  },

  postcard: {
    title: 'A Postcard from Far Away',
    subtitle: 'Sent across miles and time zones—turn the card over to read the back.',
    frontLocationLabel: 'BOHEMIA · UNDER THE SAME MOON',
    stampLabel: 'ČESKÁ REPUBLIKA · 05·03',
    postmarkRoute: 'CAIRO ✈ PRAGUE',
    addressLines: [
      'Mlle. Viktorie',
      'Czech Republic',
      PERSONAL_POSTCARD_DETAILS.placeMentioned,
    ],
    letterParagraphs: [
      "There's something beautiful about meeting someone who lives an entirely different life, under an entirely different sky, and somehow finding yourself wanting to know more about their little world.",
      "I don't know what the future holds, and I don't want to pretend I do.",
      "But I'm genuinely glad I got to meet you.",
      'And if nothing else, I hope this little corner of the internet makes you smile.',
    ],
    psNote: PERSONAL_POSTCARD_DETAILS.littlePsLine,
    signature: 'From someone across the map',
  },

  finalRoom: {
    title: 'Just One More Thing',
    subtitle: 'Inside the glass conservatory of floating blossoms, a single book waits on the velvet pedestal.',
    bookCoverTitle: 'For Viktorie',
    bookCoverSubtitle: 'A Final Page',
    letterSalutation: 'Dear Viktorie,',
    letterParagraphs: [
      "I could have sent you a message. I could have written a paragraph, bought you flowers, or simply told you that you're special to me.",
      'But I wanted to make something.',
      'Something that you could explore, something that might make you laugh, something that might make you smile, even if only for a little while.',
      "I don't know exactly what tomorrow looks like, and I don't expect you to have all the answers either.",
      'I just know that meeting you has been something I genuinely appreciate.',
      "You don't owe me anything for this. Not an answer, not a promise, not even a particular feeling.",
      "I just wanted you to know that someone, somewhere, thinks you're quite extraordinary.",
      'And that someone wanted to make a little universe just for you.',
      'Happy almost-everything, Viktorie.',
    ],
    letterClosing: 'With all my affection.',
    bottomLine: 'Made with love, just for Viktorie. ♡',
    secretButtonLabel: 'One last secret...',
    secretRevealWord: 'VIKTORIE',
    secretRevealLine: 'Some people deserve flowers. You got an entire universe.',
  },

  customScenes: [],
};
