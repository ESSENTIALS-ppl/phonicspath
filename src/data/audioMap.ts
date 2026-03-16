/**
 * audioMap.ts — Phoneme-to-Audio Mapping
 *
 * Maps each phoneme symbol to its pronunciation text for
 * the Web Speech API. In production, these would map to
 * pre-recorded audio files for higher quality.
 *
 * The speech text is optimized for clear phoneme pronunciation
 * when processed by text-to-speech engines.
 */

/* ── Phoneme Pronunciation Map ───────────────────────────── */

/**
 * Maps phoneme display characters to the text that should be
 * spoken by the Web Speech API for clear pronunciation.
 *
 * Keys are the display letters (what the child sees).
 * Values are optimized pronunciation strings.
 */
export const PHONEME_SPEECH_MAP: Record<string, string> = {
  /* Short vowels */
  a: 'aah',      // short a as in "apple"
  e: 'eh',       // short e as in "egg"
  i: 'ih',       // short i as in "igloo"
  o: 'ah',       // short o as in "octopus"
  u: 'uh',       // short u as in "umbrella"

  /* Consonants */
  b: 'buh',
  c: 'kuh',
  d: 'duh',
  f: 'fff',
  g: 'guh',
  h: 'huh',
  j: 'juh',
  k: 'kuh',
  l: 'lll',
  m: 'mmm',
  n: 'nnn',
  p: 'puh',
  q: 'kwuh',
  r: 'rrr',
  s: 'sss',
  t: 'tuh',
  v: 'vvv',
  w: 'wuh',
  x: 'ks',
  y: 'yuh',
  z: 'zzz',

  /* Blends (Unit 6+) */
  bl: 'bluh',
  br: 'bruh',
  cl: 'kluh',
  cr: 'kruh',
  dr: 'druh',
  fl: 'fluh',
  fr: 'fruh',
  gl: 'gluh',
  gr: 'gruh',
  pl: 'pluh',
  pr: 'pruh',
  sc: 'skuh',
  sk: 'skuh',
  sl: 'sluh',
  sm: 'smuh',
  sn: 'snuh',
  sp: 'spuh',
  st: 'stuh',
  sw: 'swuh',
  tr: 'truh',
  tw: 'twuh',

  /* Special sounds (Unit 10) */
  sh: 'shh',
  ch: 'chuh',
  th: 'thh',
  wh: 'wuh',
  ph: 'fff',
  ck: 'kuh',
  ng: 'nng',
};

/**
 * Character voice lines for the co-reader companion.
 * Organized by context for easy lookup.
 */
export const CHARACTER_VOICE_LINES = {
  greeting: [
    "Hi there! Ready to read?",
    "Welcome back! Let's learn!",
    "I'm so happy to see you!",
  ],
  correct: [
    "Great job!",
    "You got it!",
    "Amazing!",
    "Wonderful!",
    "That's right!",
    "You're a star!",
  ],
  incorrect: [
    "Let's try again!",
    "Almost! Try once more.",
    "You're so close!",
    "That's okay! Let's try again.",
  ],
  encourage: [
    "You can do it!",
    "I believe in you!",
    "Keep going!",
    "You're doing great!",
  ],
  celebrate: [
    "You're a reader!",
    "Hooray! You did it!",
    "That was awesome!",
    "I'm so proud of you!",
  ],
  storyIntro: [
    "Let's read a story together!",
    "Story time! Are you ready?",
    "I love stories! Let's begin.",
  ],
} as const;

/**
 * Get a random voice line from a category.
 */
export function getRandomVoiceLine(
  category: keyof typeof CHARACTER_VOICE_LINES
): string {
  const lines = CHARACTER_VOICE_LINES[category];
  return lines[Math.floor(Math.random() * lines.length)];
}

/**
 * Get the speech text for a phoneme.
 * Falls back to the character itself if not in the map.
 */
export function getPhonemeSpeech(phoneme: string): string {
  return PHONEME_SPEECH_MAP[phoneme.toLowerCase()] ?? phoneme;
}
