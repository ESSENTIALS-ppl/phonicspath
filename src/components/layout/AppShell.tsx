/**
 * AppShell.tsx — Main App Layout
 *
 * Wraps all screens with:
 * - Transition animations between screens
 * - Font mode application (Lexend / OpenDyslexic)
 * - Reduced motion class
 * - High contrast mode class
 * - Bottom navigation bar
 * - Safe area insets
 */

import { AnimatePresence, motion } from 'framer-motion';
import { useAppStore } from '@/stores/useAppStore';
import { ProfileSelect } from '@/components/screens/ProfileSelect';
import { PhonicsTown } from '@/components/screens/PhonicsTown';
import { SpacedReview } from '@/components/screens/SpacedReview';
import { LetterIntro } from '@/components/screens/LetterIntro';
import { BlendBuilder } from '@/components/screens/BlendBuilder';
import { SentenceReader } from '@/components/screens/SentenceReader';
import { StoryUnlock } from '@/components/screens/StoryUnlock';
import { ParentDashboard } from '@/components/screens/ParentDashboard';
import { BottomNav } from '@/components/layout/BottomNav';
import type { AppScreen } from '@/stores/useAppStore';

/** Map screen names to components */
const SCREEN_COMPONENTS: Record<AppScreen, React.ComponentType> = {
  'profile-select': ProfileSelect,
  'phonics-town': PhonicsTown,
  'spaced-review': SpacedReview,
  'letter-intro': LetterIntro,
  'blend-builder': BlendBuilder,
  'sentence-reader': SentenceReader,
  'story-unlock': StoryUnlock,
  'parent-dashboard': ParentDashboard,
};

/** Slide direction based on screen order */
const SCREEN_ORDER: AppScreen[] = [
  'profile-select',
  'phonics-town',
  'spaced-review',
  'letter-intro',
  'blend-builder',
  'sentence-reader',
  'story-unlock',
  'parent-dashboard',
];

function getSlideDirection(from: AppScreen | null, to: AppScreen): number {
  if (!from) return 0;
  const fromIndex = SCREEN_ORDER.indexOf(from);
  const toIndex = SCREEN_ORDER.indexOf(to);
  return toIndex >= fromIndex ? 1 : -1;
}

export function AppShell() {
  const { currentScreen, previousScreen, settings } = useAppStore();

  const ScreenComponent = SCREEN_COMPONENTS[currentScreen];
  const direction = getSlideDirection(previousScreen, currentScreen);

  // Build root class list for accessibility modes
  const rootClasses = [
    settings.fontMode === 'dyslexic' ? 'font-dyslexic' : '',
    settings.reducedMotion ? 'reduced-motion' : '',
    settings.highContrast ? 'high-contrast' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={`h-full overflow-hidden ${rootClasses}`}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={currentScreen}
          className="h-full"
          initial={{
            x: settings.reducedMotion ? 0 : direction * 100,
            opacity: 0,
          }}
          animate={{ x: 0, opacity: 1 }}
          exit={{
            x: settings.reducedMotion ? 0 : direction * -100,
            opacity: 0,
          }}
          transition={{
            type: 'spring',
            stiffness: 350,
            damping: 35,
            mass: 0.8,
          }}
        >
          <ScreenComponent />
        </motion.div>
      </AnimatePresence>

      <BottomNav />
    </div>
  );
}
