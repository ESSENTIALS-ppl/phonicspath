/**
 * useAppStore.ts — Global Application State (Zustand)
 *
 * Manages:
 * - Current active profile
 * - Navigation state (current screen, unit)
 * - Session tracking
 * - UI preferences (font, reduced motion, high contrast)
 */

import { create } from 'zustand';
import type { Profile } from '@/db/database';

/* ── Types ───────────────────────────────────────────────── */

export type AppScreen =
  | 'profile-select'
  | 'phonics-town'
  | 'spaced-review'
  | 'letter-intro'
  | 'blend-builder'
  | 'sentence-reader'
  | 'story-unlock'
  | 'parent-dashboard';

export interface SessionProgress {
  startedAt: number;
  screensCompleted: AppScreen[];
  itemsReviewed: number;
  correctAnswers: number;
  skippedItems: number;
}

export interface AppSettings {
  fontMode: 'lexend' | 'dyslexic';
  reducedMotion: boolean;
  highContrast: boolean;
  hapticEnabled: boolean;
  sessionLengthMinutes: 10 | 15 | 20;
  dailyReminder: boolean;
  parentPin: string;
}

interface AppState {
  /* Profile */
  currentProfile: Profile | null;
  setCurrentProfile: (profile: Profile | null) => void;

  /* Navigation */
  currentScreen: AppScreen;
  setScreen: (screen: AppScreen) => void;
  previousScreen: AppScreen | null;

  /* Current unit context */
  activeUnitId: number;
  setActiveUnitId: (id: number) => void;

  /* Session tracking */
  session: SessionProgress | null;
  startSession: () => void;
  endSession: () => void;
  recordScreenComplete: (screen: AppScreen) => void;
  recordItemReview: (correct: boolean) => void;
  recordSkip: () => void;

  /* Settings */
  settings: AppSettings;
  updateSettings: (updates: Partial<AppSettings>) => void;

  /* Parent dashboard */
  isParentMode: boolean;
  enterParentMode: () => void;
  exitParentMode: () => void;
}

/* ── Default Settings ────────────────────────────────────── */

const DEFAULT_SETTINGS: AppSettings = {
  fontMode: 'lexend',
  reducedMotion: false,
  highContrast: false,
  hapticEnabled: true,
  sessionLengthMinutes: 15,
  dailyReminder: false,
  parentPin: '1234', // Default PIN
};

/* ── Store ───────────────────────────────────────────────── */

export const useAppStore = create<AppState>((set, get) => ({
  /* Profile */
  currentProfile: null,
  setCurrentProfile: (profile) => set({ currentProfile: profile }),

  /* Navigation */
  currentScreen: 'profile-select',
  previousScreen: null,
  setScreen: (screen) =>
    set((state) => ({
      currentScreen: screen,
      previousScreen: state.currentScreen,
    })),

  /* Unit context */
  activeUnitId: 1,
  setActiveUnitId: (id) => set({ activeUnitId: id }),

  /* Session tracking */
  session: null,

  startSession: () =>
    set({
      session: {
        startedAt: Date.now(),
        screensCompleted: [],
        itemsReviewed: 0,
        correctAnswers: 0,
        skippedItems: 0,
      },
    }),

  endSession: () => set({ session: null }),

  recordScreenComplete: (screen) =>
    set((state) => ({
      session: state.session
        ? {
            ...state.session,
            screensCompleted: [...state.session.screensCompleted, screen],
          }
        : null,
    })),

  recordItemReview: (correct) =>
    set((state) => ({
      session: state.session
        ? {
            ...state.session,
            itemsReviewed: state.session.itemsReviewed + 1,
            correctAnswers: state.session.correctAnswers + (correct ? 1 : 0),
          }
        : null,
    })),

  recordSkip: () =>
    set((state) => ({
      session: state.session
        ? {
            ...state.session,
            skippedItems: state.session.skippedItems + 1,
          }
        : null,
    })),

  /* Settings */
  settings: DEFAULT_SETTINGS,
  updateSettings: (updates) =>
    set((state) => ({
      settings: { ...state.settings, ...updates },
    })),

  /* Parent mode */
  isParentMode: false,
  enterParentMode: () => set({ isParentMode: true }),
  exitParentMode: () => set({ isParentMode: false }),
}));
