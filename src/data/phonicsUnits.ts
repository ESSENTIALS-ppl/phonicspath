/**
 * phonicsUnits.ts — All Unit Metadata & Content
 *
 * Follows the Abeka Handbook for Reading scope & sequence:
 * Six Easy Steps:
 *   1. Short vowels
 *   2. Consonants
 *   3. Blends
 *   4. One-vowel words
 *   5. Long vowels
 *   6. Special phonics sounds
 *
 * UNIT 1 (Short A) is fully populated with complete content.
 * Units 2–10 are scaffolded with metadata and empty content arrays
 * ready to be populated.
 */

/* ── Types ───────────────────────────────────────────────── */

export interface PhonemeData {
  /** The phoneme symbol (IPA or simplified) */
  symbol: string;
  /** Display text for the phoneme */
  display: string;
  /** Key word that demonstrates this phoneme */
  keyWord: string;
  /** Emoji/icon representing the key word */
  keyWordEmoji: string;
  /** Description for mouth position */
  mouthDescription: string;
  /** Type: vowel or consonant */
  type: 'vowel' | 'consonant';
}

export interface WordData {
  /** The word itself */
  word: string;
  /** Phoneme breakdown for Elkonin boxes */
  phonemes: string[];
  /** Simple illustration description */
  illustration: string;
}

export interface SentenceData {
  text: string;
  /** Words in the sentence (for tap-to-read) */
  words: string[];
}

export interface StoryData {
  title: string;
  sentences: string[];
  /** Description of illustration for each sentence */
  illustrations: string[];
}

export interface ComprehensionQuestion {
  question: string;
  options: string[];
  correctIndex: number;
}

export interface UnitData {
  id: number;
  /** Display title */
  title: string;
  /** Short description */
  description: string;
  /** Vowel color key or theme color key */
  colorKey: string;
  /** Tailwind color class for the unit */
  colorClass: string;
  /** Gradient CSS class */
  gradientClass: string;
  /** Building name on Phonics Town */
  buildingName: string;
  /** Building description */
  buildingDescription: string;
  /** Is this unit fully populated with content? */
  hasContent: boolean;
  /** Phonemes taught in this unit */
  phonemes: PhonemeData[];
  /** Words for Blend Builder */
  words: WordData[];
  /** Decodable sentences */
  sentences: SentenceData[];
  /** Decodable story */
  story: StoryData | null;
  /** Comprehension question */
  comprehension: ComprehensionQuestion | null;
}

/* ── Unit 1: Short A (Complete) ──────────────────────────── */

const UNIT_1_SHORT_A: UnitData = {
  id: 1,
  title: 'Short A',
  description: 'Learn the short a sound, like in "cat" and "mat"',
  colorKey: 'vowel-a',
  colorClass: 'text-vowel-a',
  gradientClass: 'bg-gradient-vowel-a',
  buildingName: 'Apple Cottage',
  buildingDescription: 'A cozy cottage with warm coral accents and a friendly red door',
  hasContent: true,

  phonemes: [
    {
      symbol: 'æ',
      display: 'a',
      keyWord: 'apple',
      keyWordEmoji: '🍎',
      mouthDescription: 'Open your mouth wide and push your tongue down. Say "aaa" like when the doctor looks in your mouth!',
      type: 'vowel',
    },
    {
      symbol: 'k',
      display: 'c',
      keyWord: 'cat',
      keyWordEmoji: '🐱',
      mouthDescription: 'Touch the back of your tongue to the roof of your mouth and let go quickly. "kuh!"',
      type: 'consonant',
    },
    {
      symbol: 't',
      display: 't',
      keyWord: 'top',
      keyWordEmoji: '🔝',
      mouthDescription: 'Touch the tip of your tongue behind your top teeth and let go. "tuh!"',
      type: 'consonant',
    },
    {
      symbol: 'm',
      display: 'm',
      keyWord: 'moon',
      keyWordEmoji: '🌙',
      mouthDescription: 'Press your lips together and hum. "mmm!"',
      type: 'consonant',
    },
    {
      symbol: 's',
      display: 's',
      keyWord: 'sun',
      keyWordEmoji: '☀️',
      mouthDescription: 'Put your teeth together and blow air through. Like a snake! "sss!"',
      type: 'consonant',
    },
    {
      symbol: 'b',
      display: 'b',
      keyWord: 'ball',
      keyWordEmoji: '⚽',
      mouthDescription: 'Press your lips together, then pop them open! "buh!"',
      type: 'consonant',
    },
    {
      symbol: 'n',
      display: 'n',
      keyWord: 'nest',
      keyWordEmoji: '🪺',
      mouthDescription: 'Touch your tongue behind your top teeth and hum through your nose. "nnn!"',
      type: 'consonant',
    },
    {
      symbol: 'f',
      display: 'f',
      keyWord: 'fish',
      keyWordEmoji: '🐟',
      mouthDescription: 'Bite your bottom lip gently and blow air. "fff!"',
      type: 'consonant',
    },
    {
      symbol: 'r',
      display: 'r',
      keyWord: 'red',
      keyWordEmoji: '🔴',
      mouthDescription: 'Curl the tip of your tongue up without touching anything. "rrr!"',
      type: 'consonant',
    },
    {
      symbol: 'p',
      display: 'p',
      keyWord: 'pig',
      keyWordEmoji: '🐷',
      mouthDescription: 'Press your lips together and puff air out. "puh!"',
      type: 'consonant',
    },
  ],

  words: [
    { word: 'cat', phonemes: ['c', 'a', 't'], illustration: 'A friendly orange cat sitting' },
    { word: 'mat', phonemes: ['m', 'a', 't'], illustration: 'A colorful floor mat' },
    { word: 'sat', phonemes: ['s', 'a', 't'], illustration: 'A child sitting down' },
    { word: 'bat', phonemes: ['b', 'a', 't'], illustration: 'A cute brown bat with wings' },
    { word: 'can', phonemes: ['c', 'a', 'n'], illustration: 'A tin can' },
    { word: 'fan', phonemes: ['f', 'a', 'n'], illustration: 'A spinning fan' },
  ],

  sentences: [
    { text: 'The cat sat.', words: ['The', 'cat', 'sat.'] },
    { text: 'A fat cat sat on a mat.', words: ['A', 'fat', 'cat', 'sat', 'on', 'a', 'mat.'] },
    { text: 'The man ran fast.', words: ['The', 'man', 'ran', 'fast.'] },
    { text: 'Can the cat nap?', words: ['Can', 'the', 'cat', 'nap?'] },
    { text: 'A bat and a rat sat.', words: ['A', 'bat', 'and', 'a', 'rat', 'sat.'] },
  ],

  story: {
    title: 'The Fat Cat',
    sentences: [
      'A fat cat sat on a mat.',
      'The cat can nap.',
      'A rat ran past the cat.',
      'The fat cat ran fast!',
    ],
    illustrations: [
      'A plump orange cat lounging on a colorful woven mat in a cozy room',
      'The cat curled up sleeping peacefully, little z letters floating above',
      'A small gray rat scurrying past while the cat opens one eye',
      'The cat leaping off the mat, chasing with a playful expression',
    ],
  },

  comprehension: {
    question: 'What did the cat sit on?',
    options: ['A mat', 'A bat', 'A can'],
    correctIndex: 0,
  },
};

/* ── Units 2–10: Scaffolded ──────────────────────────────── */

const UNIT_2_SHORT_E: UnitData = {
  id: 2,
  title: 'Short E',
  description: 'Learn the short e sound, like in "red" and "bed"',
  colorKey: 'vowel-e',
  colorClass: 'text-vowel-e',
  gradientClass: 'bg-gradient-vowel-e',
  buildingName: 'Echo Schoolhouse',
  buildingDescription: 'A charming blue schoolhouse with a bell tower',
  hasContent: false,
  phonemes: [
    {
      symbol: 'ɛ',
      display: 'e',
      keyWord: 'egg',
      keyWordEmoji: '🥚',
      mouthDescription: 'Open your mouth a little and smile slightly. "eh!"',
      type: 'vowel',
    },
  ],
  words: [],
  sentences: [],
  story: null,
  comprehension: null,
};

const UNIT_3_SHORT_I: UnitData = {
  id: 3,
  title: 'Short I',
  description: 'Learn the short i sound, like in "pig" and "big"',
  colorKey: 'vowel-i',
  colorClass: 'text-vowel-i',
  gradientClass: 'bg-gradient-vowel-i',
  buildingName: 'Ivy Library',
  buildingDescription: 'A cozy green library covered in climbing ivy',
  hasContent: false,
  phonemes: [
    {
      symbol: 'ɪ',
      display: 'i',
      keyWord: 'igloo',
      keyWordEmoji: '🏠',
      mouthDescription: 'Smile a tiny bit and say a short "ih!"',
      type: 'vowel',
    },
  ],
  words: [],
  sentences: [],
  story: null,
  comprehension: null,
};

const UNIT_4_SHORT_O: UnitData = {
  id: 4,
  title: 'Short O',
  description: 'Learn the short o sound, like in "hot" and "top"',
  colorKey: 'vowel-o',
  colorClass: 'text-vowel-o',
  gradientClass: 'bg-gradient-vowel-o',
  buildingName: 'Orange Clock Tower',
  buildingDescription: 'A tall orange clock tower with a friendly face clock',
  hasContent: false,
  phonemes: [
    {
      symbol: 'ɒ',
      display: 'o',
      keyWord: 'octopus',
      keyWordEmoji: '🐙',
      mouthDescription: 'Make your mouth round like a circle. "ah!"',
      type: 'vowel',
    },
  ],
  words: [],
  sentences: [],
  story: null,
  comprehension: null,
};

const UNIT_5_SHORT_U: UnitData = {
  id: 5,
  title: 'Short U',
  description: 'Learn the short u sound, like in "fun" and "sun"',
  colorKey: 'vowel-u',
  colorClass: 'text-vowel-u',
  gradientClass: 'bg-gradient-vowel-u',
  buildingName: 'Ukulele Music Shop',
  buildingDescription: 'A whimsical purple music shop with notes floating above',
  hasContent: false,
  phonemes: [
    {
      symbol: 'ʌ',
      display: 'u',
      keyWord: 'umbrella',
      keyWordEmoji: '☂️',
      mouthDescription: 'Relax your mouth and say "uh!" like you\'re thinking.',
      type: 'vowel',
    },
  ],
  words: [],
  sentences: [],
  story: null,
  comprehension: null,
};

const UNIT_6_BLENDS: UnitData = {
  id: 6,
  title: 'Consonant Blends',
  description: 'Learn to blend two consonants together: bl, cl, fl, gr, tr',
  colorKey: 'unit-6',
  colorClass: 'text-unit-6',
  gradientClass: 'bg-gradient-vowel-a',
  buildingName: 'Blend Train Station',
  buildingDescription: 'A teal-colored train station where sounds come together',
  hasContent: false,
  phonemes: [],
  words: [],
  sentences: [],
  story: null,
  comprehension: null,
};

const UNIT_7_ONE_VOWEL: UnitData = {
  id: 7,
  title: 'One-Vowel Words',
  description: 'Read longer words with one vowel sound',
  colorKey: 'unit-7',
  colorClass: 'text-unit-7',
  gradientClass: 'bg-gradient-vowel-o',
  buildingName: 'Golden Bakery',
  buildingDescription: 'A warm golden bakery with delicious smells wafting out',
  hasContent: false,
  phonemes: [],
  words: [],
  sentences: [],
  story: null,
  comprehension: null,
};

const UNIT_8_LONG_A: UnitData = {
  id: 8,
  title: 'Long A',
  description: 'Learn the long a sound: a_e, ay, ai',
  colorKey: 'unit-8',
  colorClass: 'text-unit-8',
  gradientClass: 'bg-gradient-vowel-a',
  buildingName: 'Lighthouse Landing',
  buildingDescription: 'A bright coral lighthouse shining its beam across the harbor',
  hasContent: false,
  phonemes: [],
  words: [],
  sentences: [],
  story: null,
  comprehension: null,
};

const UNIT_9_LONG_VOWELS: UnitData = {
  id: 9,
  title: 'Long Vowels',
  description: 'Master long e, i, o, and u sounds',
  colorKey: 'unit-9',
  colorClass: 'text-unit-9',
  gradientClass: 'bg-gradient-vowel-u',
  buildingName: 'Rainbow Castle',
  buildingDescription: 'A grand castle with rainbow-colored turrets reaching toward the sky',
  hasContent: false,
  phonemes: [],
  words: [],
  sentences: [],
  story: null,
  comprehension: null,
};

const UNIT_10_SPECIAL: UnitData = {
  id: 10,
  title: 'Special Sounds',
  description: 'Discover special phonics: sh, ch, th, wh, and more',
  colorKey: 'unit-10',
  colorClass: 'text-unit-10',
  gradientClass: 'bg-gradient-vowel-a',
  buildingName: 'Fireworks Pavilion',
  buildingDescription: 'A spectacular pavilion where colorful fireworks celebrate reading mastery',
  hasContent: false,
  phonemes: [],
  words: [],
  sentences: [],
  story: null,
  comprehension: null,
};

/* ── Exports ─────────────────────────────────────────────── */

export const ALL_UNITS: UnitData[] = [
  UNIT_1_SHORT_A,
  UNIT_2_SHORT_E,
  UNIT_3_SHORT_I,
  UNIT_4_SHORT_O,
  UNIT_5_SHORT_U,
  UNIT_6_BLENDS,
  UNIT_7_ONE_VOWEL,
  UNIT_8_LONG_A,
  UNIT_9_LONG_VOWELS,
  UNIT_10_SPECIAL,
];

export function getUnitById(id: number): UnitData | undefined {
  return ALL_UNITS.find((u) => u.id === id);
}

/**
 * Get the color for a phoneme based on its type.
 * Vowels get their unit's vowel color, consonants get neutral gray.
 */
export function getPhonemeColor(phoneme: PhonemeData): string {
  if (phoneme.type === 'vowel') {
    return '#FF6B6B'; // Default to short-a color; override per unit
  }
  return '#78716C'; // Consonant warm gray
}

/**
 * Get the unit-specific vowel color.
 */
export function getUnitVowelColor(unitId: number): string {
  const colors: Record<number, string> = {
    1: '#FF6B6B', // Short A — warm coral
    2: '#4A9BD9', // Short E — sky blue
    3: '#4CAF50', // Short I — leaf green
    4: '#FF9800', // Short O — sunset orange
    5: '#9C6ADE', // Short U — soft purple
    6: '#26A69A', // Blends — teal
    7: '#FFB74D', // One-Vowel — warm gold
    8: '#FF8A80', // Long A — bright coral
    9: '#7C4DFF', // Long Vowels — purple
    10: '#FF6E40', // Special Sounds — orange-red
  };
  return colors[unitId] ?? '#FF6B6B';
}

/**
 * Get the letter color for display in activities.
 * Uses vowel color system for vowels, consonant gray for consonants.
 */
export function getLetterColor(letter: string): string {
  const vowelMap: Record<string, string> = {
    a: '#FF6B6B',
    e: '#4A9BD9',
    i: '#4CAF50',
    o: '#FF9800',
    u: '#9C6ADE',
  };
  return vowelMap[letter.toLowerCase()] ?? '#78716C';
}
