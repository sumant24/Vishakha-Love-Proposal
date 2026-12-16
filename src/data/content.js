/**
 * Central content & personalisation file.
 * Edit every personal line, date, photo caption, ukhana, and optional webhook here
 * without touching any UI component.
 */

const BASE = import.meta.env.BASE_URL || '/';
const assetUrl = (path) => `${BASE}${path.replace(/^\/+/, '')}`;

export const SITE_CONFIG = {
  // Together since 22nd November 2026
  firstMetDate: '2026-11-22T00:00:00',

  // Optional backend URL for YES / Share Moment emails when hosting static UI on GitHub Pages.
  // Leave empty ('') when deployed on Vercel (same-origin '/api/share-moment' works automatically).
  // If hosting UI on GitHub Pages, set this to your Vercel API URL (e.g. 'https://your-app.vercel.app/api/share-moment')
  // or a Formspree endpoint (e.g. 'https://formspree.io/f/your_form_id').
  shareMomentEndpoint: '',

  // Optional Formspree / webhook URL to notify you the moment she clicks YES
  // Example: 'https://formspree.io/f/your_form_id'
  yesNotificationWebhook: '',

  // Her cutout sticker assets (transparent WebP + OG preview)
  stickers: {
    full: assetUrl('images/vishu-sticker.webp'),
    small: assetUrl('images/vishu-sticker-sm.webp'),
    og: assetUrl('images/vishu-og.png'),
  },

  // Audio configuration:
  // 1. Place your real recordings in `love-proposal/public/audio/`:
  //    - `story-instrumental.mp3` (soft Marathi/Bollywood flute or piano instrumental, e.g. Yad Lagla / Mala Ved Lagale instrumental)
  //    - `celebration-song.mp3` (emotional swelling chorus/vocal track for the YES climax)
  //    - `voice-note.mp3` (optional personal voice note for the final card)
  // 2. If any MP3 is missing or fails to load, the built-in Bollywood Bansuri + Guitar + Strings synth plays automatically.
  // 3. Tip: append `?audio=synth` to the URL to A/B compare the built-in synth against your MP3s on phone speakers & earphones.
  audio: {
    preferRecordedFiles: true,
    storyTrack: assetUrl('audio/story-instrumental.mp3'),
    celebrationTrack: assetUrl('audio/celebration-song.mp3'),
    voiceNote: assetUrl('audio/voice-note.mp3'),
    storyBpm: 72,
    celebrationBpm: 84,
  },
};

export const GATE_CONTENT = {
  badge: 'Making something sweet for you...',
  heading: 'Something sweet is waiting for my Ukadicha Modak 💌',
  marathiTease: 'माझा उकडीचा मोदक — तुझ्यासाठी एक खास सरप्राइज 💖',
  cta: 'Tap to open 💌',
  hint: 'Turn your sound on 🔊 (and switch off silent mode on iPhone) for the full experience',
};

export const HERO_CONTENT = {
  greetingPrefix: 'Hey',
  petName: 'My Ukadicha Modak',
  petNameMarathi: 'माझा उकडीचा मोदक',
  subtitle: 'I put a little piece of my heart into every scroll below...',
  easterEggPrompt: 'Psst... tap the floating heart 💕',
  easterEggMessage:
    'Secret note: Soft on the outside, sweetest inside—every time my phone lights up with your name, my whole day gets brighter. ✨',
  scrollCue: 'Scroll down gently',
};

export const CONSTELLATION_STORY = {
  tag: 'Written in Soft Pink Skies',
  marathiLine: 'तू माझं सगळं आहेस ✨',
  lines: [
    'Before you, days were just hours passing by.',
    'Then you walked in with that smile,',
    'and suddenly the quietest moments felt like magic.',
    'Every laugh, every little text, every glance...',
    'made me fall for you without even trying.',
  ],
};

export const COUNTER_CONTENT = {
  heading: 'Every Second With You Matters',
  subtext: 'Counting every moment together since 22nd November 2026 💕',
  sinceLabel: 'Together since 22 November 2026',
  stats: [
    { label: 'Heartbeats thinking of you', value: '∞', note: 'Every single sunrise since Nov 22' },
    { label: 'Favourite smile', value: 'Yours', note: 'Always & effortlessly' },
    { label: 'Chances of saying no today', value: '0%', note: '(Try catching the button 😉)' },
  ],
};

export const ACROSTIC_ITEMS = [
  {
    letter: 'V',
    word: 'Vibrant',
    line: 'The way your energy lights up every room before you even say a word.',
    marathi: 'तुझं हसणं म्हणजे सळसळता आनंद',
  },
  {
    letter: 'I',
    word: 'Irreplaceable',
    line: 'No one else makes ordinary conversations feel like my favourite part of the day.',
    marathi: 'तुझ्यासारखं कोणीच नाही',
  },
  {
    letter: 'S',
    word: 'Sweetness',
    line: 'Your kindness in the smallest things—remembering details, caring deeply, being pure gold.',
    marathi: 'गोडवा तुझ्या प्रत्येक शब्दात',
  },
  {
    letter: 'H',
    word: 'Home',
    line: 'Talking to you feels like taking a deep breath after a long day. Instant peace.',
    marathi: 'तुझ्यासोबत मन शांत होतं',
  },
  {
    letter: 'A',
    word: 'Adorable',
    line: 'Even when you try to look serious, two seconds later you smile and I lose completely.',
    marathi: 'तुझा प्रत्येक अंदाज निराळा',
  },
  {
    letter: 'K',
    word: 'Kindred',
    line: 'How effortlessly we laugh at the exact same silly jokes and understand each other.',
    marathi: 'न बोलताही समजणारं नातं',
  },
  {
    letter: 'H',
    word: 'Heartfelt',
    line: 'Nothing about you is pretend. Your warmth is real, rare, and deeply comforting.',
    marathi: 'मनापासून जपणारी तू',
  },
  {
    letter: 'A',
    word: 'Always',
    line: 'All I know is that every plan for tomorrow feels brighter when I picture you in it.',
    marathi: 'आज, उद्या आणि कायमची साथ 💖',
  },
];

export const LOVE_LETTER_CONTENT = {
  eyebrow: 'A Little Note For You',
  marathiHeading: 'माझ्या मनातलं काहीतरी...',
  salutation: 'My dearest Ukadicha Modak,',
  paragraphs: [
    'I tried finding the coolest, smoothest way to tell you how I feel. Truth is, around you, I forget every rehearsed line anyway.',
    'You make me smile at my phone like an idiot, look forward to every little update about your day, and care in a way I never saw coming.',
    'So instead of keeping it inside any longer, I built this little corner of the internet just to ask you one honest question...',
  ],
  signOff: 'With all my heart,',
};

export const MINI_GAME_CONTENT = {
  heading: 'Catch 10 Steamed Modaks 💕',
  subtext: 'Tap the drifting pink modaks (or catch them in the plate) to unlock the big question!',
  targetCount: 10,
  milestones: {
    0: 'Tap the floating modaks! 🌸',
    3: 'Ooh, sweet catch! Keep going ✨',
    6: 'More than halfway there, Modak! 💖',
    9: 'Just ONE last modak left! 🥹',
    10: 'All 10 caught! Ready for the real question... 💌',
  },
};

export const PROPOSAL_CONTENT = {
  badge: 'The Real Question',
  question: 'Will you date me, My Ukadicha Modak? 💖',
  subline: 'No pressure... except the universe is kind of rooting for us ✨',
  yesLabel: 'YES! 💕',
  stickerReactions: [
    'Hmm? 👀',
    'But I’m your modak 🥺',
    'Modak can’t say no 😋',
    'Just tap YES already 💕',
    'I am watching you 😉',
    'You know it’s YES 💖',
  ],
  noCaptions: [
    'No',
    'But I’m your modak 🥺',
    'Modak can’t say no 😋',
    'Think again 😜',
    'Pleaseee 💕',
    'Last chance 😏',
    'Nice try 😂',
    'Still clicking No? 😘',
  ],
};

export const CELEBRATION_CONTENT = {
  petAck: 'Thank you, my Ukadicha Modak 💖',
  headline: 'She Said YES! 💖',
  marathiSub: 'माझा उकडीचा मोदक — आणि माझं जगच बदललं ✨',
  lines: [
    'From the first moment I met you, my days became brighter and my heart became a little happier.',
    'You are my favourite person, my calm, and my happiest smile.',
    "I don't have a perfect speech, Vishakha, but I have a completely sincere heart.",
    "Thank you for saying YES. You've just made me the happiest person in the world. 💖",
  ],
  closingLine: 'Forever your Ukadicha Modak 💖',
};

export const UKHANA_LIST = [
  {
    id: 1,
    line1: 'उकडीचा मोदक, तुपाची धार,',
    line2: 'विशाखाचं नाव घेतो, तिच्यावरच माझं प्रेम अपार.',
    meaning: 'Like a warm ukadicha modak with pure ghee, I speak Vishakha’s name—my love for her is boundless.',
  },
  {
    id: 2,
    line1: 'गोड गोड मोदकात सारण प्रेमाचं,',
    line2: 'विशाखाचं नाव घेतो, वचन देतो साथीचं.',
    meaning: 'Inside the sweetest modak is a filling of love; I take Vishakha’s name and promise to stay by her side.',
  },
  {
    id: 3,
    line1: 'चांदण्यांच्या रात्री, चंद्राची साथ,',
    line2: 'विशाखाचं नाव घेतो, देतो आयुष्यभर हातात हात.',
    meaning: 'Under starry nights with the moon beside us, I take Vishakha’s name and hold her hand forever.',
  },
  {
    id: 4,
    line1: 'सात जन्माच्या गाठी बांधल्या देवाने,',
    line2: 'विशाखाचं नाव घेतो मी मोठ्या प्रेमाने.',
    meaning: 'With knots tied across lifetimes, I speak Vishakha’s name with all my love.',
  },
  {
    id: 5,
    line1: 'गुलाबाच्या फुलाला काट्याचं कोंदण,',
    line2: 'विशाखाचं नाव घेतो, तिला माझं सारं जीवन अर्पण.',
    meaning: 'Like a rose protected in its frame, I speak Vishakha’s name and dedicate my heart to her.',
  },
  {
    id: 6,
    line1: 'संसाराच्या वेलीवर फुललं प्रेमाचं फूल,',
    line2: 'विशाखाच्या येण्याने पडली माझ्या आयुष्याला सुंदर भूल.',
    meaning: 'A flower of love bloomed on life’s vine; with Vishakha’s arrival, my life is beautifully enchanted.',
  },
];

export const DATE_PLANNER_CONTENT = {
  heading: 'Our First Official Date? 🍽️',
  subtext: 'Pick your vibe and send me a screenshot on WhatsApp!',
  vibes: [
    { id: 'coffee', label: 'Coffee & Long Walk ☕', detail: 'Cozy talks + zero rush' },
    { id: 'dinner', label: 'Candlelight Dinner 🕯️', detail: 'Good food & dressed-up us' },
    { id: 'drive', label: 'Sunset Drive 🌅', detail: 'Your playlist on full volume' },
    { id: 'icecream', label: 'Ice Cream & Stargazing 🍦', detail: 'Sweet & spontaneous' },
  ],
  times: ['This Weekend Evening', 'Tonight / Tomorrow ✨', 'Whenever You Say 💕'],
};

