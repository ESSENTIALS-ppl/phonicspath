/**
 * BottomNav.tsx — Bottom Navigation Bar
 *
 * Minimal navigation for child-facing screens.
 * Shows only when appropriate (not during activities).
 * Icon-dominant with large tap targets (44px minimum).
 */

import { motion } from 'framer-motion';
import { Home, Map, BookOpen } from 'lucide-react';
import { useAppStore, type AppScreen } from '@/stores/useAppStore';
import { useAudio } from '@/hooks/useAudio';
import { useHaptic } from '@/hooks/useHaptic';

/** Screens where the bottom nav should be visible */
const NAV_VISIBLE_SCREENS: AppScreen[] = ['phonics-town'];

interface NavItem {
  icon: typeof Home;
  label: string;
  screen: AppScreen;
}

const NAV_ITEMS: NavItem[] = [
  { icon: Map, label: 'Town', screen: 'phonics-town' },
];

export function BottomNav() {
  const { currentScreen, setScreen } = useAppStore();
  const { playUI } = useAudio();
  const { vibrate } = useHaptic();

  // Only show on appropriate screens
  if (!NAV_VISIBLE_SCREENS.includes(currentScreen)) {
    return null;
  }

  return (
    <motion.nav
      className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-lg border-t border-gray-100 safe-area-bottom z-40"
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
    >
      <div className="flex items-center justify-around px-4 py-2 max-w-lg mx-auto">
        {NAV_ITEMS.map((item) => {
          const isActive = currentScreen === item.screen;
          const Icon = item.icon;

          return (
            <motion.button
              key={item.screen}
              className={`flex flex-col items-center gap-1 px-6 py-2 rounded-child transition-colors ${
                isActive ? 'text-accent-primary' : 'text-ink-muted'
              }`}
              whileTap={{ scale: 0.9 }}
              onClick={() => {
                if (!isActive) {
                  playUI('navigate');
                  vibrate('tap');
                  setScreen(item.screen);
                }
              }}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] font-display font-medium">
                {item.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </motion.nav>
  );
}
