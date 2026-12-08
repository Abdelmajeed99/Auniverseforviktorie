export interface HiddenNoteConfig {
  id: string;
  title: string;
  locationLabel: string;
  text: string;
  signature: string;
  position: [number, number]; // [x, z]
  placementStyle: 'tree-pin' | 'stone-niche' | 'flower-basket' | 'pergola-post' | 'pond-stone';
}

export interface CollectibleFlowerConfig {
  id: string;
  name: string;
  botanicalName: string;
  areaId: AreaId;
  color: string;
  accentColor: string;
  petalCount: number;
  note: string;
  isSecret?: boolean;
  position: [number, number];
}

export type AreaId =
  | 'entrance'
  | 'meadow'
  | 'wishing-tree'
  | 'pond'
  | 'letterbox'
  | 'sunset';

export interface GardenBookPage {
  heading: string;
  body: string;
}

export interface GardenStoryContent {
  centralMessage: string;
  opening: {
    signTitle: string;
    noteLines: string[];
    gatePrompt: string;
  };
  entrance: {
    plaqueText: string;
    hiddenHeartText: string;
  };
  wishingTree: {
    signText: string;
    wishes: string[];
  };
  pond: {
    promptText: string;
    discoveredMessage: string;
  };
  mailbox: {
    signText: string;
    promptTitle: string;
    placeholder: string;
    submitLabel: string;
    confirmationLines: string[];
  };
  personalLetter: {
    title: string;
    salutation: string;
    paragraphs: string[];
    closing: string;
  };
  gardenBook: {
    title: string;
    pages: GardenBookPage[];
  };
  daisyGame: {
    lovesMeText: string;
    lovesMeNotText: string;
    finalLeadIn: string[];
    finalHeadline: string;
    finalSubline: string;
  };
  hiddenNotes: HiddenNoteConfig[];
  specialButterflyMessage: string;
  complimentFlowerLines: string[];
  comfortCorner: {
    signText: string;
    messageLines: string[];
  };
  fountainWishes: string[];
  difficultHiddenHeartText: string;
  endingCinematic: {
    lines: string[];
    finalHeadline: string;
    finalSubline: string;
  };
}

/**
 * All narrative text, personal letters, notes, and affectionate lines live here.
 * Edit this file (or customize in-game via the Garden Book / Personal Letter author drawer)
 * to personalize every detail for Viktorie.
 */
export const DEFAULT_GARDEN_STORY: GardenStoryContent = {
  centralMessage: 'HE LOVES YOU, VIKTORIE. ♡',

  opening: {
    signTitle: "Viktorie's Garden",
    noteLines: [
      'Well, hello there, pretty girl.',
      'I made you a little place. I hope you like it.',
    ],
    gatePrompt: 'Shall we?',
  },

  entrance: {
    plaqueText: 'Made with love, just for Viktorie.',
    hiddenHeartText: "Psst... someone thinks you're pretty special. ♡",
  },

  wishingTree: {
    signText: 'Everyone deserves a little wish.',
    wishes: [
      'If I could wish one thing for you, it would be that life gives you as many reasons to smile as you give others.',
      'May every morning bring you gentle sunlight, warm tea, and something small to look forward to, Viki.',
      'I wish you quiet confidence on loud days, soft landings when you feel tired, and laughter that lingers.',
      'Wherever your footsteps take you next, I hope you always know how deeply you are appreciated.',
    ],
  },

  pond: {
    promptText: 'Touch the water',
    discoveredMessage: 'Even the quietest moments can be beautiful.',
  },

  mailbox: {
    signText: 'A little letter from you?',
    promptTitle: "Is there something you'd like to tell me, Viki?",
    placeholder: 'Write whatever is on your mind... ♡',
    submitLabel: 'Send your little letter 💌',
    confirmationLines: [
      'Your little letter has been delivered.',
      "I'll have to wait two weeks to read it. ♡",
    ],
  },

  personalLetter: {
    title: 'A Letter Waiting on the Desk',
    salutation: 'Dear Viktorie,',
    paragraphs: [
      'I wanted to make something a little different for you.',
      'Something you could explore, something that might make you smile, and something that reminds you how special you are.',
      "I don't know how many flowers exist in this world, but I think every single one of them deserves to be in this garden.",
      'I hope this little place brings you a bit of happiness whenever you visit it.',
      'And if you ever wonder what the answer is when you pick a flower...',
      'Well, you already know.',
    ],
    closing: 'With lots of love. ♡',
  },

  gardenBook: {
    title: 'A little book of things I hope you never forget.',
    pages: [
      {
        heading: 'On Ordinary Days',
        body: 'You bring warmth into rooms just by walking into them. Even on days you feel quiet or unsure, your kindness leaves a soft mark on everyone around you.',
      },
      {
        heading: 'A Small Reminder, Viki',
        body: 'You are never a burden, you are never "too much," and you do not have to earn rest or affection. You are appreciated simply for being you.',
      },
      {
        heading: 'When You Doubt Yourself',
        body: 'Look at how far you have already walked. You have a rare way of caring deeply and noticing small beauties most people rush right past.',
      },
      {
        heading: 'Always True',
        body: 'No matter the season, no matter how busy the world feels outside this gate — there is someone in your corner cheering for your happiness.',
      },
    ],
  },

  daisyGame: {
    lovesMeText: 'He loves me...',
    lovesMeNotText: 'He loves me not...',
    finalLeadIn: ['Well, Viktorie...', 'I think we both know the answer.'],
    finalHeadline: 'HE LOVES YOU. ♡',
    finalSubline: 'Always.',
  },

  hiddenNotes: [
    {
      id: 'note-1',
      title: 'Note Under the Archway',
      locationLabel: 'Entrance Garden',
      text: "Some people make an ordinary day feel a little less ordinary. You're one of them.",
      signature: 'For Viki',
      position: [-6.5, 34.5],
      placementStyle: 'stone-niche',
    },
    {
      id: 'note-2',
      title: 'Note by the Sunlit Meadow',
      locationLabel: 'Flower Meadow',
      text: 'I hope something makes you smile today. If not, consider this your little attempt.',
      signature: 'Always',
      position: [11.5, 11.5],
      placementStyle: 'flower-basket',
    },
    {
      id: 'note-3',
      title: 'Pinned on an Ancient Oak',
      locationLabel: 'Wishing Tree Grove',
      text: 'Fun fact: this garden has an unreasonable number of flowers. Still not enough.',
      signature: 'With a smile',
      position: [24.5, 2.5],
      placementStyle: 'tree-pin',
    },
    {
      id: 'note-4',
      title: 'Resting Beside Still Water',
      locationLabel: 'The Little Pond',
      text: 'Viktorie, if you ever feel like the world is a little too much, remember to take a breath. You deserve peaceful days too.',
      signature: 'Take it slow',
      position: [-27.5, -15.5],
      placementStyle: 'pond-stone',
    },
    {
      id: 'note-5',
      title: 'Tucked Beneath the Pergola',
      locationLabel: 'Cottage Glade',
      text: 'Someone somewhere is probably smiling just because they remembered you.',
      signature: '♡',
      position: [2.5, -24.5],
      placementStyle: 'pergola-post',
    },
  ],

  specialButterflyMessage: 'Some little things are worth following. ♡',

  complimentFlowerLines: [
    'Your smile deserves its own constellation.',
    "You're prettier than this entire garden. And that's saying something.",
    'Somehow, flowers have competition.',
  ],

  comfortCorner: {
    signText: 'Having a difficult day?',
    messageLines: [
      'Hey, Viktorie. Take a breath.',
      "You don't need to have everything figured out today.",
      'Be gentle with yourself. You deserve that.',
    ],
  },

  fountainWishes: [
    'May today bring you one unexpected moment that makes your eyes light up.',
    'Here is to warm sunshine on your face and zero worries on your shoulders.',
    'May every sweet wish you quietly keep in your heart find its way to you.',
    'A little wish just for Viki: peaceful sleep tonight and a gentle morning tomorrow.',
  ],

  difficultHiddenHeartText:
    "Okay, you found it.\nI guess you're good at finding little things.\nHere's one more: you're loved. ♡",

  endingCinematic: {
    lines: [
      'Thank you for visiting my little garden, Viktorie.',
      'I hope it made you smile, even if just a little.',
      'Every flower here has a little story...',
      'And somehow, they all lead to the same answer.',
    ],
    finalHeadline: 'HE LOVES YOU, VIKTORIE. ♡',
    finalSubline: 'Always.',
  },
};

export const COLLECTIBLE_FLOWERS: CollectibleFlowerConfig[] = [
  {
    id: 'flower-blush-rose',
    name: 'Garden Blush Rose',
    botanicalName: 'Rosa viktoriana',
    areaId: 'entrance',
    color: '#e8a5b2',
    accentColor: '#f6d5dc',
    petalCount: 8,
    note: 'Soft velvet petals grown right beside the welcome stone arch.',
    position: [7.2, 42.5],
  },
  {
    id: 'flower-meadow-daisy',
    name: 'Sunlit Meadow Daisy',
    botanicalName: 'Bellis perennis aurea',
    areaId: 'meadow',
    color: '#fcfaf2',
    accentColor: '#f2c14e',
    petalCount: 12,
    note: 'Picked from the heart of the wildflower breeze.',
    position: [-12.5, 9.0],
  },
  {
    id: 'flower-golden-tulip',
    name: 'Apricot Country Tulip',
    botanicalName: 'Tulipa suaveolens',
    areaId: 'meadow',
    color: '#efb37f',
    accentColor: '#f8dfc1',
    petalCount: 6,
    note: 'Warm like late afternoon light over European hills.',
    position: [8.4, -3.5],
  },
  {
    id: 'flower-wild-lavender',
    name: 'French Countryside Lavender',
    botanicalName: 'Lavandula angustifolia',
    areaId: 'wishing-tree',
    color: '#9c89b8',
    accentColor: '#c3b5d9',
    petalCount: 7,
    note: 'Calm, fragrant, and tucked beneath the Wishing Tree shade.',
    position: [37.5, 16.0],
  },
  {
    id: 'flower-water-lily',
    name: 'Still Pond Water Lily',
    botanicalName: 'Nymphaea alba',
    areaId: 'pond',
    color: '#f7ece8',
    accentColor: '#e8b4bc',
    petalCount: 10,
    note: 'Resting quietly beside the stone edge of the pond.',
    position: [-20.5, -2.5],
  },
  {
    id: 'flower-cottage-forgetmenot',
    name: 'Cottage Forget-Me-Not',
    botanicalName: 'Myosotis sylvatica',
    areaId: 'letterbox',
    color: '#93b7d8',
    accentColor: '#f4d57b',
    petalCount: 5,
    note: 'Growing gently beside the vintage wooden mailbox.',
    position: [-16.8, -25.2],
  },
  {
    id: 'flower-secret-moonflower',
    name: 'Secret Starlight Moonflower',
    botanicalName: 'Ipomoea alba',
    areaId: 'pond',
    color: '#f5f2ff',
    accentColor: '#d9d0f2',
    petalCount: 6,
    note: 'A rare secret blossom hidden behind the western mossy boulders.',
    isSecret: true,
    position: [-46.5, -18.5],
  },
  {
    id: 'flower-secret-sunset-camellia',
    name: 'Golden Hour Camellia',
    botanicalName: 'Camellia japonica viki',
    areaId: 'sunset',
    color: '#e49273',
    accentColor: '#fad7aa',
    petalCount: 9,
    note: 'A rare hidden blossom blooming just below the sunset terrace.',
    isSecret: true,
    position: [28.0, -40.5],
  },
];
