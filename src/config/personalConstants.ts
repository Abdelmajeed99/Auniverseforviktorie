// ============================================================================
// EDITABLE PERSONAL CONSTANTS FOR VIKTORIE
// Everything personal lives in this single file (deployed in code, not localStorage).
// Search for "TODO" to fill in your own photos, dates, Spotify track ID, and audio file.
// ============================================================================

export interface PersonalDetailTag {
  label: string;
  value: string;
}

export interface TimelineMilestoneItem {
  id: string;
  category: 'first-message' | 'first-game' | 'first-joke' | 'custom';
  // TODO: Fill in the exact date (e.g., "November 24, 2026" and Czech optional dateCz)
  date: string;
  dateCz?: string;
  titleEn: string;
  titleCz: string;
  storyEn: string;
  storyCz: string;
}

export interface QuizQuestionItem {
  id: string;
  questionEn: string;
  questionCz: string;
  optionsEn: string[];
  optionsCz: string[];
  // 0-based index of the correct option
  correctIndex: number;
  reactionEn: string;
  reactionCz: string;
}

// ----------------------------------------------------------------------------
// 1. MEMORY MUSEUM SLOTS (6 frames)
// ----------------------------------------------------------------------------
export const PERSONAL_MUSEUM_SLOTS = {
  chatScreenshot: {
    title: 'When a Quick Hello Forgot to End',
    titleCz: 'Když obyčejné ahoj zapomnělo skončit',
    dateLabel: 'Late Evening · Cairo ↔ Czech Republic',
    dateLabelCz: 'Pozdní večer · Káhira ↔ Česko',
    // TODO: Drop chat screenshot into public/memories/chat.jpg and set '/memories/chat.jpg'
    imageUrl: '',
    caption:
      'You meant to reply for two minutes, and I meant to sleep an hour earlier—and somehow neither of us wanted to be the one to close the chat.',
    captionCz:
      'Chtěla jsi odpovědět jen na dvě minutky a já chtěl jít o hodinu dřív spát — a nějak se ani jednomu z nás nechtělo chat zavřít.',
    handwrittenNote: 'One of those late-night chats I still smile scrolling back to.',
    handwrittenNoteCz: 'Jeden z těch nočních rozhovorů, ke kterým se pořád rád s úsměvem vracím.',
  },
  insideJoke: {
    title: 'Our Unexplained Inside Joke',
    titleCz: 'Náš nevysvětlitelný soukromý vtip',
    dateLabel: 'Exhibit II · Only Makes Sense to Us',
    dateLabelCz: 'Exponát II · Dává smysl jen nám dvěma',
    // TODO: Optionally add an image in public/memories/joke.jpg and set '/memories/joke.jpg'
    imageUrl: '',
    // TODO: Replace caption & handwrittenNote with your real inside joke
    caption:
      'Nobody else would understand why a single random phrase can still make us laugh on the spot—and that is exactly why it belongs inside a frame.',
    captionCz:
      'Nikdo jiný by nepochopil, proč nás jediná náhodná věta dokáže hned rozesmát — a přesně proto patří do rámu.',
    handwrittenNote: 'Still one of my favorite jokes to bring up out of nowhere.',
    handwrittenNoteCz: 'Pořád jeden z mých nejoblíbenějších vtipů, který vytáhnu zničehonic.',
  },
  favoriteSong: {
    title: 'Our Song Across the Miles',
    titleCz: 'Naše písnička přes všechny kilometry',
    dateLabel: 'Nighttime Listening · Repeat',
    dateLabelCz: 'Noční poslech · Naopak dokola',
    imageUrl: '',
    // TODO: Edit songTitle, songArtist, spotifyTrackId (from open.spotify.com/track/TRACK_ID), lyricLine, personalLine
    songTitle: 'Into You',
    songArtist: 'Ariana Grande',
    spotifyTrackId: '49gRYU6hBWgSH2JVixGkJq',
    lyricLine: '“I’m so into you, I can barely breathe.”',
    personalLine:
      'Whenever this plays late at night, the whole room instantly softens and feels like you.',
    personalLineCz:
      'Kdykoliv tahle písnička hraje pozdě večer, celý pokoj se ztiší a hned mi připomene tebe.',
    caption:
      'Some melodies stop belonging to a playlist and start belonging to one specific person.',
    captionCz:
      'Některé melodie přestanou patřit jen do playlistu a začnou patřit jednomu konkrétnímu člověku.',
    handwrittenNote: 'Saved here for every quiet evening across the miles.',
    handwrittenNoteCz: 'Uloženo tady pro každý tichý večer přes celou mapu.',
  },
  wordsSheSaid: {
    title: 'Words You Said Offhandedly',
    titleCz: 'Slova, která jsi jen tak pronesla',
    dateLabel: 'Preserved Word for Word',
    dateLabelCz: 'Uchováno slovo od slova',
    imageUrl: '',
    // TODO: Put a real quote or sweet thing Viktorie said verbatim
    caption:
      'You dropped it into conversation like it was nothing special at all—meanwhile I remembered every word of it long after we said goodnight.',
    captionCz:
      'Pravděpodobně jsi to jen tak prohodila v rozhovoru — a já si každé slovo pamatoval ještě dlouho potom, co jsme si popřáli dobrou noc.',
    handwrittenNote: '“You somehow make ordinary evenings feel worth looking forward to.”',
    handwrittenNoteCz: '„Nějak dokážeš zařídit, že se i na obyčejné večery těším.“',
  },
  photo: {
    title: 'A Photograph Worth Keeping',
    titleCz: 'Fotografie, která stojí za uchování',
    dateLabel: 'Czech Republic · Sunlight & Lanterns',
    dateLabelCz: 'Česká republika · Slunce a lucerny',
    // TODO: Drop a real photo into public/memories/photo.jpg and set '/memories/photo.jpg'
    imageUrl: '',
    // TODO: Write a short Polaroid caption in your own words
    polaroidCaption: 'A moment worth keeping forever ♡',
    polaroidCaptionCz: 'Chvíle, která stojí za to navždy uchovat ♡',
    caption:
      'Kept as a Polaroid in a warm frame—a snapshot from your world that I could look at ten times and still notice something new to appreciate.',
    captionCz:
      'Uchováno jako polaroid v teplém rámečku — okamžik z tvého světa, na který bych se mohl dívat desetkrát a pokaždé na něm najdu něco nového.',
    handwrittenNote: 'My favorite kind of frame: simple, honest, and completely you.',
    handwrittenNoteCz: 'Můj nejmilejší druh vzpomínky: jednoduchá, opravdová a úplně tvoje.',
  },
  littleDetail: {
    title: 'Small Things Remembered',
    titleCz: 'Maličkosti, které si pamatuji',
    dateLabel: 'Curator’s Quiet Notes',
    dateLabelCz: 'Tiché poznámky kurátora',
    imageUrl: '',
    // TODO: Add another tiny personal detail she told you
    caption:
      'Your birthday on March 5th. How your Czech days have their own quiet rhythm. The subtle things you share without realizing someone is truly listening.',
    captionCz:
      'Tvé narozeniny 5. března. Jak mají tvé české dny svůj vlastní klidný rytmus. Drobnosti, které řekneš jen tak, aniž bys tušila, že někdo opravdu poslouchá.',
    handwrittenNote: 'Remembering your little details was never work—it just happened naturally.',
    handwrittenNoteCz: 'Pamatovat si tvoje maličkosti nikdy nebyla snaha — šlo to úplně samo.',
  },
};

// ----------------------------------------------------------------------------
// 2. GARDEN FLOWER PERSONAL DETAILS & POSTCARD
// ----------------------------------------------------------------------------
export const PERSONAL_GARDEN_DETAILS: Record<string, PersonalDetailTag[]> = {
  'flower-little-things': [
    // TODO: Replace with a real tiny detail or Czech word she likes
    { label: 'Czech word I keep', value: 'Maličkosti (the little things)' },
    { label: 'Favorite detail', value: 'Your small everyday updates & quiet rituals' },
  ],
  'flower-her-smile': [
    // TODO: Replace with something she enjoys
    { label: 'Something you love', value: 'Warm mornings, cozy drinks & soft music' },
    { label: 'Czech touch', value: 'Úsměv — the kind that lingers' },
  ],
  'flower-her-personality': [
    // TODO: Replace with a quirk or trait you adore
    { label: 'One of your sparks', value: 'Your playful humor & honest voice' },
    { label: 'Little quirk', value: 'How effortlessly you notice small things' },
  ],
  'flower-the-distance': [
    // TODO: Replace with a specific city or place she mentioned
    { label: 'A place you mentioned', value: 'Prague & your favorite quiet corners in Bohemia' },
    { label: 'Across the map', value: 'Cairo skies looking toward Czech stars' },
  ],
  'flower-the-wish': [
    // TODO: Customize your personal wish
    { label: 'My small Czech wish', value: 'Štěstí — gentle days & bright mornings' },
    { label: 'Always worth keeping', value: 'Every dream you have quietly tucked away' },
  ],
};

export const PERSONAL_GARDEN_DETAILS_CZ: Record<string, PersonalDetailTag[]> = {
  'flower-little-things': [
    { label: 'České slovo, které si schovávám', value: 'Maličkosti — ty tvoje drobnosti' },
    { label: 'Nejmilejší detail', value: 'Tvoje malé každodenní zprávy a klidné rituály' },
  ],
  'flower-her-smile': [
    { label: 'Něco, co máš ráda', value: 'Klidná rána, teplý hrnek a jemná hudba' },
    { label: 'Český dotek', value: 'Úsměv — přesně ten, který zůstane v hlavě' },
  ],
  'flower-her-personality': [
    { label: 'Jedna z tvých jisker', value: 'Tvůj hravý humor a upřímný hlas' },
    { label: 'Drobný zvyk', value: 'Jak lehce si všímáš věcí, které ostatní minou' },
  ],
  'flower-the-distance': [
    { label: 'Místo, o kterém jsi mluvila', value: 'Praha a tvoje oblíbená tichá místa v Čechách' },
    { label: 'Přes mapu', value: 'Káhirské nebe hledící směrem k českým hvězdám' },
  ],
  'flower-the-wish': [
    { label: 'Moje malé české přání', value: 'Štěstí — klidné dny a jasná rána' },
    { label: 'Vždy hodné uchování', value: 'Každý sen, který si potichu nosíš v sobě' },
  ],
};

export const PERSONAL_POSTCARD_DETAILS = {
  // TODO: Customize place she mentioned and P.S. line
  placeMentioned: 'Beneath the northern evening stars · Bohemia',
  placeMentionedCz: 'Pod severními večerními hvězdami · Čechy',
  czechGreetingTag: 'S láskou z druhé strany mapy',
  littlePsLine: 'P.S. Still thinking about that corner of the Czech Republic you told me about.',
};

// ----------------------------------------------------------------------------
// 3. PICK A PETAL (7 THINGS ABOUT HER + SURPRISE)
// ----------------------------------------------------------------------------
export const PERSONAL_PETAL_PAYOFF = {
  // TODO: Edit these 7 short messages in EN & CZ (7th is the surprise)
  sevenThings: [
    '1. How your humor turns ordinary minutes into my favorite part of the day.',
    '2. The quiet warmth in how you notice small details everyone else misses.',
    '3. How honestly and effortlessly you stay completely yourself.',
    '4. The sound of your laugh — especially when something catches you off guard.',
    '5. Your softness and thoughtfulness, even on noisy or tiring days.',
    '6. The calm comfort that comes just from talking with you late at night.',
    '7. Surprise: every single petal was already yours — and you are cherished far more than seven lines can say. ♡',
  ],
  sevenThingsCz: [
    '1. Jak tvůj humor promění úplně obyčejné minuty v nejlepší část dne.',
    '2. Tichá vřelost v tom, jak si všímáš maličkostí, které ostatní přehlédnou.',
    '3. Jak upřímně a přirozeně zůstáváš pořád úplně sama sebou.',
    '4. Tvůj smích — hlavně když tě něco nečekaně zaskočí.',
    '5. Tvoje jemnost a pozornost, i když je kolem rušný nebo dlouhý den.',
    '6. Klidný pocit bezpečí, který přijde jen z toho, že si spolu v noci píšeme.',
    '7. Překvapení: každý z těch sedmi lístků už dávno patřil tobě — a znamenáš mnohem víc, než se vejde do sedmi vět. ♡',
  ],
  autoAdvanceDelaySeconds: 5,
};

// ----------------------------------------------------------------------------
// 4. CAIRO TO PRAGUE ANIMATED MAP PAGE
// ----------------------------------------------------------------------------
export const PERSONAL_CAIRO_PRAGUE = {
  distanceKm: 2638,
  badgeEn: 'Between Two Skies',
  badgeCz: 'Mezi dvěma nebesy',
  titleEn: 'Cairo to Prague',
  titleCz: 'Z Káhiry do Prahy',
  // TODO: Customize the sweet line underneath the animated map
  sweetLineEn:
    'Two thousand six hundred thirty-eight kilometers of sky, yet somehow you feel closer than the room next door.',
  sweetLineCz:
    'Dva tisíce šest set třicet osm kilometrů oblohy, a přesto mi připadáš blíž než cokoliv kolem.',
};

// ----------------------------------------------------------------------------
// 5. TIMELINE PAGE ("Our story so far")
// ----------------------------------------------------------------------------
export const PERSONAL_TIMELINE = {
  badgeEn: 'Our Story So Far',
  badgeCz: 'Náš příběh zatím',
  titleEn: 'Little Moments Along the Way',
  titleCz: 'Malé chvíle po cestě',
  subtitleEn: 'A few chapters that quietly turned into my favorite memories.',
  subtitleCz: 'Pár kapitol, které se potichu staly mými nejmilejšími vzpomínkami.',
  items: [
    {
      id: 'tl-first-message',
      category: 'first-message',
      // TODO: Fill in the exact date of your first message
      date: 'November 24, 2026',
      dateCz: '24. listopadu 2026',
      titleEn: 'First Message',
      titleCz: 'První zpráva',
      storyEn:
        'Just a simple hello across two completely different worlds—neither of us knowing how glad I would be that we started talking.',
      storyCz:
        'Jen obyčejné ahoj přes dva úplně odlišné světy — ani jeden z nás tehdy netušil, jak moc rád budu, že jsme si začali psát.',
    },
    {
      id: 'tl-first-game',
      category: 'first-game',
      // TODO: Fill in the date of your first game together
      date: '',
      dateCz: '',
      titleEn: 'First Game Together',
      titleCz: 'První společná hra',
      storyEn:
        'Somewhere between playful competition and laughing through the screen, ordinary evening hours suddenly flew by way too fast.',
      storyCz:
        'Někde mezi hravým soupeřením a smíchem přes obrazovku utekl obyčejný večer mnohem rychleji, než měl.',
    },
    {
      id: 'tl-first-joke',
      category: 'first-joke',
      // TODO: Fill in the date of your first inside joke
      date: '',
      dateCz: '',
      titleEn: 'First Inside Joke',
      titleCz: 'První společný vtip',
      storyEn:
        'The moment we stopped talking like strangers and accidentally built a tiny private language only the two of us understand.',
      storyCz:
        'Chvíle, kdy jsme si přestali psát jako cizí lidé a omylem jsme si vytvořili malý tajný jazyk, kterému rozumíme jen my dva.',
    },
  ] as TimelineMilestoneItem[],
};

// ----------------------------------------------------------------------------
// 6. QUIZ ("How well do you know us?")
// ----------------------------------------------------------------------------
export const PERSONAL_QUIZ = {
  badgeEn: 'A Playful Little Quiz',
  badgeCz: 'Malý hravý kvíz',
  titleEn: 'How Well Do You Know Us?',
  titleCz: 'Jak dobře nás znáš?',
  subtitleEn: 'Five tiny questions—no wrong answers that could ever change how special you are.',
  subtitleCz: 'Pět malých otázek — a žádná odpověď nikdy nezmění, jak moc jsi výjimečná.',
  // TODO: Customize these 5 playful questions & answers for the two of you
  questions: [
    {
      id: 'q1',
      questionEn: 'When did we first start talking?',
      questionCz: 'Kdy jsme si poprvé začali psát?',
      optionsEn: ['November 24th', 'New Year’s Eve', 'April Fool’s Day'],
      optionsCz: ['24. listopadu', 'Na Silvestra', 'Prvního apríla'],
      correctIndex: 0,
      reactionEn: 'Easy one—some dates just stay pinned in memory.',
      reactionCz: 'Lehká otázka — některá data prostě zůstanou v paměti.',
    },
    {
      id: 'q2',
      questionEn: 'How far apart are Cairo and Prague on the map?',
      questionCz: 'Jak daleko od sebe leží Káhira a Praha?',
      optionsEn: ['About 450 km', 'About 2,638 km', 'Across the moon'],
      optionsCz: ['Asi 450 km', 'Asi 2 638 km', 'Přes Měsíc'],
      correctIndex: 1,
      reactionEn: '2,638 km of sky—and still worth every single kilometer.',
      reactionCz: '2 638 km oblohy — a pořád to stojí za každý jeden kilometr.',
    },
    {
      id: 'q3',
      questionEn: 'Which birthday belongs to someone extraordinary?',
      questionCz: 'Které narozeniny patří někomu naprosto výjimečnému?',
      optionsEn: ['March 5th', 'August 19th', 'October 31st'],
      optionsCz: ['5. března', '19. srpna', '31. října'],
      correctIndex: 0,
      reactionEn: 'March 5th—the constellation right above us.',
      reactionCz: '5. března — přesně to souhvězdí nad námi.',
    },
    {
      id: 'q4',
      questionEn: 'What usually happens when one of us says "just two minutes" in chat?',
      questionCz: 'Co se většinou stane, když jeden z nás napíše „jen dvě minutky“?',
      optionsEn: [
        'We immediately go to sleep',
        'It quietly turns into an hour',
        'The Wi-Fi vanishes',
      ],
      optionsCz: [
        'Okamžitě jdeme spát',
        'Potichu se z toho stane hodina',
        'Vypadne Wi-Fi',
      ],
      correctIndex: 1,
      reactionEn: 'Time has never once cooperated with our goodnights.',
      reactionCz: 'Čas s naším loučením ještě ani jednou nespolupracoval.',
    },
    {
      id: 'q5',
      questionEn: 'Why did someone stay up building an entire little universe?',
      questionCz: 'Proč někdo zůstal vzhůru a postavil celý malý vesmír?',
      optionsEn: [
        'He ran out of sleepy thoughts',
        'To see Viktorie smile even once',
        'Both of the above',
      ],
      optionsCz: [
        'Došly mu ospalé myšlenky',
        'Aby vykouzlil Viktorii aspoň jeden úsměv',
        'Obojí dohromady',
      ],
      correctIndex: 2,
      reactionEn: 'Honestly, seeing you smile was the whole point from day one.',
      reactionCz: 'Upřímně, vidět tvůj úsměv byl celý smysl už od prvního dne.',
    },
  ] as QuizQuestionItem[],
  resultHeadlineEn: 'Whatever the score, you already know my favorite part: you.',
  resultHeadlineCz: 'Ať je skóre jakékoliv, tu nejdůležitější část už znáš: tebe.',
  resultNoteEn:
    'Whether you got five out of five or laughed your way through them, I’m just glad we have a story worth quizzing about.',
  resultNoteCz:
    'Ať jsi trefila pět z pěti nebo ses u toho jen usmála, jsem rád, že máme příběh, o kterém se dá udělat kvíz.',
};

// ----------------------------------------------------------------------------
// 7. VOICE NOTE (Final Chapter)
// ----------------------------------------------------------------------------
export const PERSONAL_VOICE_NOTE = {
  // TODO: Drop your audio file into public/audio/ (e.g., voice-note.m4a) and set fileName: 'voice-note.m4a'
  // Leave '' to keep the audio player gracefully hidden until your file is ready.
  fileName: '',
  labelEn: 'A Wax-Sealed Voice Letter for You',
  labelCz: 'Zapečetěný hlasový vzkaz pro tebe',
};

// ----------------------------------------------------------------------------
// 8. LIVE CONSTELLATION COUNTER (Started November 24, 2026)
// ----------------------------------------------------------------------------
export const PERSONAL_TALKING_COUNTER = {
  // TODO: Adjust time-of-day if you want exact hour precision (ISO format)
  startDateIso: '2026-11-24T00:00:00',
  labelEn: 'days since we started talking',
  labelCz: 'dní od chvíle, co jsme si začali psát',
};

// ----------------------------------------------------------------------------
// 9. ENDING SOFT REPLY & END SCREEN
// ----------------------------------------------------------------------------
export const PERSONAL_ENDING_REPLY = {
  whatsappUrl: 'https://wa.me/201128878880',
  prefilledMessage: 'Ahoj, právě jsem prošla celý svůj vesmír ♡',
  replyButtonCz: 'Napsat přes WhatsApp ♡',
  replyButtonEn: 'Send a WhatsApp reply ♡',
  endBadgeCz: 'Konec · Vytvořeno pro Viktorii',
  endBadgeEn: 'The End · Made for Viktorie',
  endMessageCz: 'Děkuji, že jsi tímhle malým světem prošla. Doufám, že ti zůstal tichý úsměv.',
  endMessageEn: 'Thank you for wandering through this little world. I hope it left you with a quiet smile.',
};

// ----------------------------------------------------------------------------
// 10. INTRO WAX SEAL 3-TAP EASTER EGG
// ----------------------------------------------------------------------------
export const PERSONAL_INTRO_EASTER_EGG = {
  badgeCz: 'Tajná pečeť nalezena ✦',
  badgeEn: 'Secret Wax Seal Found ✦',
  titleCz: 'Malé tajemství na samém začátku',
  titleEn: 'A Little Secret Before You Begin',
  messageCz:
    'Kdo ťukne na zlatou pečeť třikrát, najde ještě jednu větu navíc: i kdybys viděla jen tuhle stránku a nic víc, už teď jsem moc rád, že tu jsi, Viki. ♡',
  messageEn:
    "Whoever taps the golden seal three times unlocks one extra truth: even if you only ever saw this first page, I'm already so glad you're here, Viki. ♡",
};

// ----------------------------------------------------------------------------
// 11. FULL CZECH DICTIONARY FOR EVERY CHAPTER & UI CHROME
// ----------------------------------------------------------------------------
export const CZECH_TRANSLATIONS = {
  common: {
    siteTitle: 'Viktorie — Vesmír stvořený pro tebe.',
    tagline: 'Mezi tisícovkou hvězd jsem našel důvod vytvořit ještě jednu.',
    birthDateDisplay: '5. března',
    centralMessage:
      'Na světě jsou miliardy lidí, ale nějak, uprostřed všeho toho hluku, jsem potkal někoho, díky komu můj svět působí trochu jinak. A tenhle malý vesmír? Ten jsem vytvořil pro tebe.',
    loadingStepIn: 'Vstoupit do svitu hvězd',
  },
  nav: {
    chaptersTitle: 'Kapitoly',
    musicOn: 'Hudba zap.',
    musicOff: 'Hudba vyp.',
    sfxOn: 'Zvuky zap.',
    sfxOff: 'Zvuky vyp.',
    qualityCinematic: 'Filmová',
    qualityBalanced: 'Vyvážená',
    qualityLabel: 'Kvalita',
    previous: 'Předchozí',
    nextChapter: 'Další kapitola',
    customShortFallback: 'Kapitola',
    customFullFallback: 'Přidaná kapitola',
    chapters: {
      opening: { label: 'Obálka', shortLabel: 'Úvod' },
      garden: { label: 'Zahrada maličkostí', shortLabel: 'Zahrada' },
      constellation: { label: 'Obloha 5. března', shortLabel: '5. března' },
      'pick-a-petal': { label: 'Utrhni lístek', shortLabel: 'Lístky' },
      museum: { label: 'Muzeum vzpomínek', shortLabel: 'Muzeum' },
      postcard: { label: 'Pohlednice z daleka', shortLabel: 'Pohlednice' },
      'distance-map': { label: 'Z Káhiry do Prahy', shortLabel: 'Káhira ↔ Praha' },
      timeline: { label: 'Náš příběh zatím', shortLabel: 'Příběh' },
      quiz: { label: 'Jak dobře nás znáš?', shortLabel: 'Kvíz' },
      'final-room': { label: 'Ještě jedna maličkost', shortLabel: 'Kniha' },
    },
  },
  opening: {
    chapterBadge: 'Kapitola I · Otevření',
    sceneTitle: 'Svět, který na tebe čekal',
    envelopeFrontTitle: 'Pro Viktorii.',
    envelopeFrontSubtitle: 'Malé překvapení od někoho, kdo si myslí, že jsi docela výjimečná.',
    breakSealButton: 'Rozlomit zlatou pečeť',
    waxSealTitle: 'Zlatá vosková pečeť',
    letterLines: [
      'Než budeš pokračovat, měl bych ti asi něco říct.',
      'Nevytvořil jsem tohle místo proto, že bych uměl popsat všechno, co cítím.',
      'Vytvořil jsem ho proto, že samotná slova někdy nestačí.',
      'Tak vítej ve svém malém vesmíru, Viktorie.',
    ],
    enterButtonText: 'Vstoupit do svého vesmíru ✧',
    enterQuietlyButton: 'Vstoupit tiše bez hudby',
    resealButton: 'Znovu zapečetit obálku',
    closeModalAria: 'Zavřít tajný vzkaz',
  },
  garden: {
    chapterBadgePrefix: 'Kapitola II',
    bloomedWord: 'Rozkvetlo',
    ofWord: 'z',
    flowersWord: 'květin',
    title: 'Zahrada maličkostí',
    guideHint:
      'Klikni na kteroukoli zářící květinu, tažením se rozhlédni nebo klikni na kamennou cestu a dojdi blíž.',
    distanceFrom: 'Káhira · Egypt',
    distanceTo: 'Česká republika',
    hearChime: 'Přehrát tón květu',
    keepWandering: 'Procházet se dál',
    nextFlower: 'Další květina',
    closeAria: 'Zavřít vzkaz květiny',
    allBloomedHint: 'Každý květ v zahradě se pro tebe otevřel.',
    defaultHint: 'Kliknutím na louku se projdi, tažením se rozhlédni nebo klepni na květinu.',
    lookUpCta: 'Vzhlédnout k obloze 5. března',
    flowers: {
      'flower-little-things': {
        title: 'Květina I — Maličkosti',
        shortTitle: 'Maličkosti',
        subtitle: 'Rosa Rubiginosa · Sametová vínová růže',
        message: [
          'Většina dní se skládá z úplně obyčejných hodin — dokud jedna malá chvíle potichu nezmění náladu celého odpoledne.',
          'Krátká odpověď, když bylo kolem rušno. Letmá myšlenka, o kterou ses podělila. Drobný detail, který sis ani neuvědomila.',
          'Nejspíš nad takovými maličkostmi vůbec nepřemýšlíš. Přesto mají ve zvyku udělat z obyčejného dne něco o dost světlejšího.',
        ],
      },
      'flower-her-smile': {
        title: 'Květina II — Tvůj úsměv',
        shortTitle: 'Tvůj úsměv',
        subtitle: 'Paeonia Lactiflora · Pudrová pivoňka',
        message: [
          'Někteří lidé v sobě nosí vřelost stejně, jako večerní lucerny nesou světlo — ne hlasitě, jen dost vytrvale na to, aby všechno kolem vypadalo laskavěji.',
          'Na tom, jak se kolem tebe objevuje radost, je něco odzbrojujícím způsobem opravdového. Nic hraného, nic naučeného.',
          'Vědět, že ti přes tvář přeběhl aspoň malý úsměv, třeba jen na pět vteřin, bohatě stačí jako důvod tohle všechno postavit.',
        ],
      },
      'flower-her-personality': {
        title: 'Květina III — Tvoje osobnost',
        shortTitle: 'Tvoje osobnost',
        subtitle: 'Iris Bohemica · Levandulový hvězdný kosatec',
        message: [
          'Je zvláštní kouzlo v někom, kdo je bez jakýchkoli příkras úplně sám sebou — tvůj humor, pohotové myšlenky, malé zvyky, i způsob, jakým vyprávíš příběh.',
          'Není to žádná jediná dramatická vlastnost. Je to vzácné spojení jemnosti a jiskry, důvtipu a skutečné laskavosti v jednom člověku.',
          'Nikdy neupravuj ty drobné kousky toho, kým jsi. Právě ony jsou na tobě to nejhezčí.',
        ],
      },
      'flower-the-distance': {
        title: 'Květina IV — Dálka mezi námi',
        shortTitle: 'Dálka mezi námi',
        subtitle: 'Nelumbo Noctis · Půlnoční lotos kompasu',
        message: [
          'Jiné země. Jiné nebe. Dva docela jiné světy. A přesto se naše cesty nějak protnuly.',
          'Někde pod dávnými pouštními hvězdami a někde pod českými věžemi se dvě úplně oddělené časové osy rozhodly přiblížit jedna k druhé.',
          'Zeměpis měří kilometry — ale nikdy to, jak přirozeně si dva lidé dokážou rozumět.',
        ],
      },
      'flower-the-wish': {
        title: 'Květina V — Přání',
        shortTitle: 'Přání',
        subtitle: 'Lilium Lunaris · Krémová a zlatá měsíční lilie',
        message: [
          'Přeji ti, aby ti život dal tisíc důvodů k úsměvu. A abys nikdy nezapomněla, jak moc si zasloužíš být šťastná.',
          'Nejen ve výjimečné dny a ne jen tehdy, když je obloha bez mráčku — ale i v tichých ránech, nečekaných dobrodružstvích a v každé další kapitole, která na tebe teprve čeká.',
        ],
      },
    } as Record<string, { title: string; shortTitle: string; subtitle: string; message: string[] }>,
  },
  constellation: {
    chapterBadge: 'Kapitola III · Věnování noční obloze',
    title: 'Souhvězdí 5. března',
    awakenedTemplate: (lit: number, total: number) => `Rozsvíceno ${lit} z ${total} hvězd`,
    subtitle: 'Dotkni se každé hvězdy na noční obloze a probuď, co patří 5. březnu.',
    connectedBadge: 'Souhvězdí propojeno',
    revealHeadline: '5. března. Ten den začal být svět o trochu zajímavější.',
    continueButton: 'Pokračovat k trhání lístků',
    connectRemaining: 'Propojit všechny zbývající hvězdy ✧',
    emptyHint: 'Klikni na kteroukoli zářící hvězdu na noční obloze a odhal její vzkaz.',
    stars: {
      'star-1': {
        label: 'Hvězda I · Podstata',
        message: 'Hvězda za každou maličkost, která z tebe dělá Viktorii.',
      },
      'star-2': {
        label: 'Hvězda II · Smích',
        message: 'Hvězda za každý tvůj smích.',
      },
      'star-3': {
        label: 'Hvězda III · Rozhovory',
        message: 'Hvězda za všechny nečekané rozhovory.',
      },
      'star-4': {
        label: 'Hvězda IV · Zítřky',
        message: 'Hvězda za všechno krásné, co na tebe teprve čeká.',
      },
      'star-5': {
        label: 'Hvězda V · Vřelost',
        message: 'Hvězda za tichou vřelost, kterou kolem sebe zanecháváš aniž by ses o ni snažila.',
      },
      'star-6': {
        label: 'Hvězda VI · Dálka',
        message: 'Hvězda pro dvě různá nebe pod stejným měsíčním světlem.',
      },
      'star-7': {
        label: 'Hvězda VII · Srdce',
        message: 'Hvězda pro 5. březen — tichý začátek někoho úžasného.',
      },
    } as Record<string, { label: string; message: string }>,
  },
  pickAPetal: {
    chapterBadge: 'Kapitola IV · Malá tichá hra',
    title: 'Utrhni lístek',
    subtitle: 'Tichá květinka čeká v měsíčním svitu. Utrhni jeden okvětní lístek po druhém.',
    remainingLabel: (remaining: number) =>
      remaining > 0
        ? `Zbývá ${remaining} ${remaining === 1 ? 'okvětní lístek' : remaining <= 4 ? 'okvětní lístky' : 'okvětních lístků'}`
        : 'Všechny okvětní lístky tiše dopadly',
    finalBadge: '7. lístek · Poslední překvapení',
    autoAdvance: (sec: number) =>
      `Jemně tě provádím do Muzea vzpomínek za ${sec} s...`,
    stayButton: 'Ještě chvilku zůstat',
    visitMuseumButton: 'Navštívit Muzeum vzpomínek',
    replayLabel: 'Nechat lístky znovu vykvést',
    petalCounter: (current: number, total: number) => `Lístek ${current} z ${total}`,
    emptyPrompt: 'Klikni přímo na okvětní lístek na květině — nebo utrhni jeden dole.',
    pickButton: 'Utrhnout lístek',
    petalLines: [
      'Myslí na tebe.',
      'Doufá, že jsi měla hezký den.',
      'Rád slyší, když se směješ.',
      'Přeje si, aby ti právě teď vykouzlil úsměv.',
      'Myslí si, že jsi docela úžasná.',
      'Postavil celý tenhle web místo toho, aby spal.',
    ],
    finalLine: 'No... myslím, že oba víme, co si tahle květina myslí.',
  },
  museum: {
    chapterBadge: 'Kapitola V · Soukromý archiv',
    title: 'Malé muzeum vzpomínek',
    subtitle: 'Malá soukromá galerie věcí, které stojí za to uchovat. Otevři kterýkoli rám jako staré fotoalbum.',
    allFrames: 'Všechny rámy',
    openPolaroid: 'Otevřít polaroid',
    reopenPolaroid: 'Znovu otevřít polaroid',
    openFrame: 'Otevřít stránku vzpomínky',
    reopenFrame: 'Znovu otevřít stránku',
    continueButton: 'Další: Pohlednice z daleka',
    closeAria: 'Zavřít fotoalbum',
    closeButton: 'Zavřít stránku alba',
    songReserveSub: 'Uloženo pro náš soundtrack',
    chimeButton: 'Zvonkohra ♪',
    categories: {
      photo: 'Fotografie',
      conversation: 'Rozhovor',
      'inside-joke': 'Náš vtip',
      'favorite-song': 'Oblíbená písnička',
      'funny-moment': 'Vtipná chvíle',
      quote: 'Slova, která jsi řekla',
      detail: 'Maličkost',
    },
  },
  postcard: {
    chapterBadge: 'Kapitola VI · Dopis z daleka',
    title: 'Pohlednice z daleka',
    subtitle: 'Posláno přes míle a časová pásma — otoč pohlednici, ať si přečteš zadní stranu.',
    frontLocationLabel: 'ČECHY · POD STEJNÝM MĚSÍCEM',
    postmarkRoute: 'KÁHIRA ✈ PRAHA',
    airmailStamp: 'LETECKY',
    addressLines: ['Slečna Viktorie', 'Česká republika', 'Pod severními večerními hvězdami · Čechy'],
    frontCaption: 'Pozdravy pod noční oblohou',
    turnCard: 'Otočit pohlednici',
    flipBack: 'Zobrazit přední stranu',
    readBack: 'Přečíst zadní stranu',
    continueBtn: 'Pokračovat dál',
    noteHeader: 'Letecky · Osobní vzkaz',
    clickFrontHint: 'Klikni pro zobrazení přední ilustrace',
    letterParagraphs: [
      'Je něco krásného na tom poznat někoho, kdo žije úplně jiný život, pod úplně jinou oblohou, a přesto mít chuť poznávat jeho malý svět čím dál víc.',
      'Nevím, co přinese budoucnost, a nechci si hrát na to, že to vím.',
      'Ale jsem upřímně rád, že jsem tě poznal.',
      'A když nic jiného, tak doufám, že ti tenhle malý kousek internetu vykouzlí úsměv na tváři.',
    ],
    psNote: 'P.S. Pořád myslím na to místo v Česku, o kterém jsi mi vyprávěla.',
    signature: 'Od někoho z druhé strany mapy',
  },
  finalRoom: {
    chapterBadge: 'Poslední kapitola · Svatyně pod sklem',
    title: 'Ještě jedna maličkost',
    subtitle:
      'Uvnitř skleněného skleníku plného vznášejících se květů čeká na sametovém podstavci jediná kniha.',
    bookCoverTitle: 'Pro Viktorii',
    bookCoverSubtitle: 'Poslední stránka',
    openPrompt: 'Klikni na starožitnou knihu na podstavci — nebo ji otevři tady.',
    openButton: 'Otevřít starožitnou knihu',
    letterSalutation: 'Milá Viktorie,',
    letterParagraphs: [
      'Mohl jsem ti jen poslat zprávu. Mohl jsem napsat odstavec, koupit ti květiny nebo ti prostě říct, že jsi pro mě výjimečná.',
      'Ale chtěl jsem něco vytvořit.',
      'Něco, co můžeš prozkoumat, něco, co tě třeba rozesměje, něco, co ti vykouzlí úsměv, i kdyby jen na malou chvilku.',
      'Nevím přesně, jak bude vypadat zítřek, a nečekám, že bys měla všechny odpovědi.',
      'Vím jen to, že poznat tě je něco, čeho si upřímně vážím.',
      'Nic mi za to nedlužíš. Žádnou odpověď, žádný slib, ani žádný konkrétní pocit.',
      'Chtěl jsem jen, abys věděla, že si někdo někde myslí, že jsi docela výjimečná.',
      'A že ten někdo chtěl vytvořit malý vesmír jen pro tebe.',
      'Všechno nejlepší skoro ke všemu, Viktorie.',
    ],
    letterClosing: 'Se vší náklonností.',
    bottomLine: 'Vytvořeno s láskou, jen pro Viktorii. ♡',
    playOurSongButton: 'Přehrát naši písničku',
    secretButtonLabel: 'Ještě jedno tajemství...',
    secretRevealLine: 'Někteří lidé si zaslouží květiny. Ty jsi dostala celý vesmír.',
    rereadButton: 'Přečíst si dopis znovu',
    returnOpeningButton: 'Zpět na začátek',
  },
  customScene: {
    addedChapterBadge: 'Přidaná kapitola',
    revealKeepsake: 'Odhalit vzpomínku kapitoly',
    continueJourney: 'Pokračovat dál',
  },
};
