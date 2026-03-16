/**
 * useHaptic.ts — Haptic Feedback Hook
 *
 * Provides tactile confirmation on correct answers and
 * letter tracing using the Navigator.vibrate() API.
 * Falls back gracefully on unsupported browsers.
 *
 * Research: Multisensory interaction (visual + auditory + kinesthetic)
 * produces significantly higher learning gains in touchscreen-based
 * learning (PMC, 2024).
 */

import { useCallback } from 'react';
import { useAppStore } from '@/stores/useAppStore';

/** Vibration patterns (duration in ms) */
const PATTERNS = {
  /** Quick tap confirmation — 50ms pulse */
  tap: [50],
  /** Correct answer — short double pulse */
  correct: [50, 50, 100],
  /** Wrong answer — very gentle single pulse */
  wrong: [30],
  /** Letter trace segment complete — tiny pulse */
  trace: [20],
  /** Achievement / unlock — celebratory pattern */
  celebrate: [50, 50, 50, 50, 100, 50, 200],
  /** Drag start — subtle feedback */
  dragStart: [15],
  /** Drop / snap into place */
  drop: [40, 30, 60],
} as const;

type HapticPattern = keyof typeof PATTERNS;

/**
 * Hook providing haptic feedback functions.
 *
 * Usage:
 * ```tsx
 * const { vibrate } = useHaptic();
 * vibrate('correct'); // Double pulse on correct answer
 * vibrate('tap');     // Quick tap confirmation
 * ```
 */
export function useHaptic() {
  const hapticEnabled = useAppStore((s) => s.settings.hapticEnabled);

  const vibrate = useCallback(
    (pattern: HapticPattern) => {
      if (!hapticEnabled) return;

      // Check browser support
      if (typeof navigator === 'undefined' || !navigator.vibrate) return;

      try {
        navigator.vibrate(PATTERNS[pattern]);
      } catch {
        // Silently fail — haptic is a nice-to-have enhancement
      }
    },
    [hapticEnabled]
  );

  const cancel = useCallback(() => {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try {
        navigator.vibrate(0);
      } catch {
        // Silently fail
      }
    }
  }, []);

  return { vibrate, cancel };
}
