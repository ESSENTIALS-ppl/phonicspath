# PhonicsPath — Learn to Read

A production-quality Progressive Web App that teaches systematic, explicit phonics using the Abeka Handbook for Reading scope and sequence. Designed for children ages 4–8 with evidence-based visual design, animation, audio feedback, and cognitive load management.

## Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Deploy to Vercel

### Option 1: Vercel CLI

```bash
npm install -g vercel
vercel
```

### Option 2: Git Integration

1. Push this repo to GitHub
2. Connect to [vercel.com/new](https://vercel.com/new)
3. Vercel auto-detects Vite — no configuration needed
4. `vercel.json` is included for SPA routing

### Option 3: Manual Deploy

```bash
npm run build
# Upload the `dist/` folder to any static host
```

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Framework | React 18 + TypeScript | Component architecture, type safety |
| Build | Vite 5 | Fast HMR, optimized production builds |
| Styling | Tailwind CSS 3 | Utility-first, design token system |
| Animation | Framer Motion | Screen transitions, micro-interactions |
| Character Anim | Lottie (via lottie-react) | Placeholder SVG bear; swappable |
| Audio | Web Speech API + Web Audio API | Phoneme pronunciation, UI sounds |
| Haptics | Navigator.vibrate() | Tactile feedback on touch devices |
| State | Zustand | Lightweight global state |
| Storage | IndexedDB via Dexie.js | Multi-profile data persistence |
| PWA | vite-plugin-pwa | Service worker, offline, installable |
| Icons | Lucide React | Clean, accessible icons |
| Font | Lexend + OpenDyslexic | Reading fluency + accessibility |

## Project Structure

```
src/
├── main.tsx                    # App entry point
├── App.tsx                     # Root component
├── stores/
│   ├── useAppStore.ts          # Navigation, profiles, settings
│   └── useAudioStore.ts        # Audio layer management
├── db/
│   └── database.ts             # Dexie.js IndexedDB schema
├── engine/
│   ├── spacedRepetition.ts     # Ebbinghaus forgetting curve
│   └── masteryGate.ts          # Unit unlock logic
├── data/
│   ├── phonicsUnits.ts         # All unit metadata & content
│   └── audioMap.ts             # Phoneme pronunciation mapping
├── components/
│   ├── layout/
│   │   ├── AppShell.tsx        # Main layout + transitions
│   │   └── BottomNav.tsx       # Navigation bar
│   ├── screens/
│   │   ├── ProfileSelect.tsx   # Multi-child profile selection
│   │   ├── PhonicsTown.tsx     # Main hub / town map
│   │   ├── SpacedReview.tsx    # Flashcard review (Screen 1)
│   │   ├── LetterIntro.tsx     # New sound intro (Screen 2)
│   │   ├── BlendBuilder.tsx    # Word building (Screen 3)
│   │   ├── SentenceReader.tsx  # Decodable reading (Screen 4)
│   │   ├── StoryUnlock.tsx     # Story mode (Screen 5)
│   │   └── ParentDashboard.tsx # PIN-gated parent view
│   ├── shared/
│   │   ├── PhonemeTile.tsx     # Color-coded phoneme chip
│   │   ├── ElkoninBoxes.tsx    # Word mapping drag target
│   │   ├── CoReaderCharacter.tsx  # Animated bear companion
│   │   ├── ConfettiBurst.tsx   # Celebration confetti
│   │   ├── MasteryStars.tsx    # Star progress indicator
│   │   └── LockedDoor.tsx      # Unit gate with progress ring
│   └── parent/
│       ├── MasteryChart.tsx    # Horizontal bar chart
│       ├── SessionCalendar.tsx # GitHub-style heatmap
│       └── PracticeTonight.tsx # Weak items card
├── hooks/
│   ├── useHaptic.ts            # Haptic feedback
│   ├── useAudio.ts             # Audio playback
│   └── useDeviceOrientation.ts # Parallax tilt
├── styles/
│   └── globals.css             # Tailwind + custom CSS
└── assets/
    └── lottie/                 # Placeholder animation JSONs
```

## Adding Lottie Animations

The app includes 6 placeholder Lottie JSON files in `src/assets/lottie/`. Each file contains a `meta.description` field explaining what the animation should look like.

### To replace with real Lottie files:

1. Create or download Lottie animations matching the descriptions
2. Replace the JSON files in `src/assets/lottie/`
3. Update `CoReaderCharacter.tsx` to use `lottie-react` instead of the SVG bear:

```tsx
import Lottie from 'lottie-react';
import bearIdle from '@/assets/lottie/bear-idle.json';
import bearCelebrate from '@/assets/lottie/bear-celebrate.json';

// In the component:
<Lottie animationData={bearIdle} loop autoplay />
```

### Placeholder files:

| File | Animation Purpose |
|------|-------------------|
| `confetti.json` | Celebration confetti burst |
| `bear-idle.json` | Bear breathing/bobbing (idle loop) |
| `bear-celebrate.json` | Bear jumping and celebrating |
| `bear-encourage.json` | Bear giving encouragement |
| `lock-unlock.json` | Key turning, door opening sequence |
| `star-fill.json` | Star filling up with gold |

### Recommended Lottie sources:

- [LottieFiles.com](https://lottiefiles.com) — Large free library
- [IconScout](https://iconscout.com/lottie-animations) — Premium quality
- Create custom with [Haiku Animator](https://www.haikuforteams.com/) or After Effects + Bodymovin

## Adding New Units (Content)

Units 2–10 are scaffolded with metadata but need content. To populate a unit:

### 1. Edit `src/data/phonicsUnits.ts`

Find the unit constant (e.g., `UNIT_2_SHORT_E`) and populate:

```typescript
const UNIT_2_SHORT_E: UnitData = {
  // ... existing metadata stays the same
  hasContent: true,  // Change from false to true

  phonemes: [
    {
      symbol: 'ɛ',
      display: 'e',
      keyWord: 'egg',
      keyWordEmoji: '🥚',
      mouthDescription: 'Open your mouth a little...',
      type: 'vowel',
    },
    // Add consonants used in this unit's words
  ],

  words: [
    { word: 'bed', phonemes: ['b', 'e', 'd'], illustration: 'A cozy bed' },
    { word: 'red', phonemes: ['r', 'e', 'd'], illustration: 'A red circle' },
    // 4-6 words total
  ],

  sentences: [
    { text: 'The hen is red.', words: ['The', 'hen', 'is', 'red.'] },
    // 5 sentences total
  ],

  story: {
    title: 'The Red Hen',
    sentences: ['A red hen sat...', '...'],
    illustrations: ['Description of illustration...', '...'],
  },

  comprehension: {
    question: 'What color is the hen?',
    options: ['Red', 'Blue', 'Green'],
    correctIndex: 0,
  },
};
```

### 2. Content Rules (Abeka methodology)

- **Decodable only:** Every word must use ONLY phonemes taught in this or previous units
- **CVC pattern:** Start with consonant-vowel-consonant words
- **No sight words:** Except "the", "a", "is" which are pre-taught
- **6 words per unit** for the Blend Builder
- **5 sentences** for the Sentence Reader
- **3-5 sentences** for the Story

### 3. Test the unit

Start the dev server and navigate through the unit to verify all activities work with the new content.

## Replacing Placeholder Audio

The app uses the Web Speech API for all audio. To upgrade to pre-recorded audio:

### 1. Record or obtain audio files

- Record clear phoneme pronunciations (WAV or MP3)
- Name files to match the `audioMap.ts` keys: `a.mp3`, `b.mp3`, etc.
- Place in `public/audio/phonemes/`

### 2. Update `useAudio.ts`

Replace the `speak()` function calls with Howler.js audio playback:

```typescript
import { Howl } from 'howler';

const phonemeAudio = new Howl({
  src: ['/audio/phonemes/a.mp3'],
  volume: 0.9,
});

// Replace speakPhoneme:
const speakPhoneme = (phoneme: string) => {
  const sound = new Howl({ src: [`/audio/phonemes/${phoneme}.mp3`] });
  sound.play();
};
```

## Font Customization

### Lexend (default)

Lexend is loaded from Google Fonts and designed specifically for reading fluency. It's the default for all child-facing text.

### OpenDyslexic (accessibility option)

Loaded from CDN. Toggle in Parent Dashboard → Settings → Font → Dyslexic.

### Adding a custom font

1. Add the font to `index.html` (Google Fonts link or `@font-face` in `globals.css`)
2. Update `tailwind.config.ts` → `fontFamily`
3. Add a toggle in the Parent Dashboard settings

## Accessibility

- **WCAG AA compliant** — minimum 44×44px tap targets, sufficient color contrast
- **ARIA labels** on all interactive elements
- **High contrast mode** — toggle in Parent Dashboard
- **Reduced motion** — disables parallax and simplifies animations
- **OpenDyslexic font** — toggle for dyslexic readers
- **Color is never the only indicator** — always paired with shape, icon, or text
- **Screen reader compatible** — semantic HTML, logical focus order

## Spaced Repetition Algorithm

Based on the Ebbinghaus forgetting curve:

| Event | Score Change | Interval Change |
|-------|-------------|-----------------|
| Correct | +15 | Advance: 1d → 3d → 7d → 14d → 30d |
| Incorrect | -10 | Reset to 1 day |

- Score range: 0–100
- Unit unlock threshold: 80% average mastery
- Star levels: empty (0-19), quarter (20-39), half (40-59), three-quarter (60-79), full (80-100)

## Design System

### Vowel Color System

| Vowel | Color | Hex |
|-------|-------|-----|
| Short A | Warm Coral | `#FF6B6B` |
| Short E | Sky Blue | `#4A9BD9` |
| Short I | Leaf Green | `#4CAF50` |
| Short O | Sunset Orange | `#FF9800` |
| Short U | Soft Purple | `#9C6ADE` |
| Consonants | Warm Gray | `#78716C` |

### Design Principles

- **Cognitive load management**: Max 3 interactive elements per screen
- **Emotional design**: Wonder, competence, belonging
- **Shape language**: All corners ≥16px radius, pill buttons
- **Microinteractions**: Every tap has bounce + sound + optional haptic

## Parent Dashboard

- **PIN-gated** (default: 1234)
- **Overview**: Streak, total time, sounds mastered, words in memory
- **Mastery chart**: Per-phoneme horizontal bars (green/amber/red)
- **Session calendar**: GitHub-style heatmap of practice days
- **Practice tonight**: Top 3 weakest items with parent guide
- **Settings**: Audio layers, font, motion, haptic, session length

## License

Private project. All rights reserved.
