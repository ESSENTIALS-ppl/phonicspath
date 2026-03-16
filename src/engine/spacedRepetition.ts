/**
 * spacedRepetition.ts — Ebbinghaus Forgetting Curve Engine
 *
 * Implements a spaced repetition algorithm based on the Ebbinghaus
 * forgetting curve research. Each phoneme and word has a mastery
 * object tracking score, review intervals, and streaks.
 *
 * SCORING:
 *   - Correct answer: +15 points
 *   - Incorrect answer: -10 points
 *   - Score clamped to [0, 100]
 *
 * INTERVAL PROGRESSION (on correct answer):
 *   1 day → 3 days → 7 days → 14 days → 30 days
 *   On incorrect: resets to 1 day
 *
 * MASTERY THRESHOLDS:
 *   - 0–19:   empty star (just started)
 *   - 20–39:  quarter star
 *   - 40–59:  half star
 *   - 60–79:  three-quarter star
 *   - 80–100: full gold star (mastered!)
 *
 * Items below 80 mastery auto-queue for next session review.
 * Unit unlock requires 80% average mastery across all items.
 */

import { db, type MasteryItem } from '@/db/database';

/* ── Constants ───────────────────────────────────────────── */

/** Points awarded for a correct answer */
const CORRECT_POINTS = 15;

/** Points deducted for an incorrect answer */
const INCORRECT_PENALTY = 10;

/** Minimum mastery score */
const MIN_SCORE = 0;

/** Maximum mastery score */
const MAX_SCORE = 100;

/** Mastery threshold for unit unlock */
export const MASTERY_UNLOCK_THRESHOLD = 80;

/**
 * Interval progression in days.
 * Each correct answer advances to the next interval.
 * An incorrect answer resets to interval[0].
 */
const INTERVAL_PROGRESSION = [1, 3, 7, 14, 30];

/* ── Star Level Mapping ──────────────────────────────────── */

export type StarLevel = 'empty' | 'quarter' | 'half' | 'three-quarter' | 'full';

/**
 * Convert a mastery score (0–100) to a star level for visual display.
 * Based on research showing that granular progress indicators
 * improve motivation in young learners.
 */
export function getStarLevel(score: number): StarLevel {
  if (score >= 80) return 'full';
  if (score >= 60) return 'three-quarter';
  if (score >= 40) return 'half';
  if (score >= 20) return 'quarter';
  return 'empty';
}

/**
 * Get the fill percentage (0–1) for a star indicator.
 * Used for animated star fill effects.
 */
export function getStarFillPercent(score: number): number {
  return Math.min(1, Math.max(0, score / 100));
}

/* ── Core Algorithm ──────────────────────────────────────── */

/**
 * Get the next interval after a correct answer.
 * Finds the current interval in the progression and advances one step.
 */
function getNextInterval(currentInterval: number): number {
  const currentIndex = INTERVAL_PROGRESSION.findIndex(i => i >= currentInterval);

  // If not found or at the end, return the maximum interval
  if (currentIndex === -1 || currentIndex >= INTERVAL_PROGRESSION.length - 1) {
    return INTERVAL_PROGRESSION[INTERVAL_PROGRESSION.length - 1];
  }

  // Advance to next interval
  return INTERVAL_PROGRESSION[currentIndex + 1];
}

/**
 * Process a correct answer for a mastery item.
 *
 * Effects:
 * 1. Score increases by CORRECT_POINTS (capped at MAX_SCORE)
 * 2. Streak increments by 1
 * 3. Interval advances to next level in progression
 * 4. lastReviewed updates to current timestamp
 * 5. Total reviews and correct count increment
 *
 * Returns the updated mastery item (also persisted to IndexedDB).
 */
export async function recordCorrectAnswer(item: MasteryItem): Promise<MasteryItem> {
  const now = Date.now();
  const previousStarLevel = getStarLevel(item.score);

  const updated: MasteryItem = {
    ...item,
    score: Math.min(MAX_SCORE, item.score + CORRECT_POINTS),
    lastReviewed: now,
    interval: getNextInterval(item.interval),
    streak: item.streak + 1,
    totalReviews: item.totalReviews + 1,
    totalCorrect: item.totalCorrect + 1,
  };

  // Persist to IndexedDB
  if (updated.id) {
    await db.masteryItems.update(updated.id, {
      score: updated.score,
      lastReviewed: updated.lastReviewed,
      interval: updated.interval,
      streak: updated.streak,
      totalReviews: updated.totalReviews,
      totalCorrect: updated.totalCorrect,
    });
  }

  // Return updated item with metadata about star level change
  const newStarLevel = getStarLevel(updated.score);
  (updated as any)._starLevelChanged = previousStarLevel !== newStarLevel;
  (updated as any)._previousStarLevel = previousStarLevel;
  (updated as any)._newStarLevel = newStarLevel;

  return updated;
}

/**
 * Process an incorrect answer for a mastery item.
 *
 * Effects:
 * 1. Score decreases by INCORRECT_PENALTY (floored at MIN_SCORE)
 * 2. Streak resets to 0
 * 3. Interval resets to 1 day (first level in progression)
 * 4. lastReviewed updates to current timestamp
 * 5. Total reviews increments (but not correct count)
 *
 * Returns the updated mastery item (also persisted to IndexedDB).
 */
export async function recordIncorrectAnswer(item: MasteryItem): Promise<MasteryItem> {
  const now = Date.now();

  const updated: MasteryItem = {
    ...item,
    score: Math.max(MIN_SCORE, item.score - INCORRECT_PENALTY),
    lastReviewed: now,
    interval: INTERVAL_PROGRESSION[0], // Reset to 1 day
    streak: 0,
    totalReviews: item.totalReviews + 1,
  };

  // Persist to IndexedDB
  if (updated.id) {
    await db.masteryItems.update(updated.id, {
      score: updated.score,
      lastReviewed: updated.lastReviewed,
      interval: updated.interval,
      streak: updated.streak,
      totalReviews: updated.totalReviews,
    });
  }

  return updated;
}

/**
 * Check if an item is due for review.
 *
 * An item is due when:
 * 1. It has been reviewed at least once AND the interval has elapsed
 * 2. OR its score is below the mastery threshold (80)
 * 3. AND it's not already at max score (100)
 */
export function isItemDueForReview(item: MasteryItem): boolean {
  // Fully mastered items don't need review
  if (item.score >= MAX_SCORE) return false;

  // Never reviewed but has been introduced
  if (item.lastReviewed === 0 && item.score === 0) return false;

  // Below mastery threshold — always due
  if (item.score < MASTERY_UNLOCK_THRESHOLD) return true;

  // Check if interval has elapsed
  const now = Date.now();
  const daysSinceReview = (now - item.lastReviewed) / (1000 * 60 * 60 * 24);
  return daysSinceReview >= item.interval;
}

/**
 * Sort items by review urgency.
 * Most urgent (lowest score, longest overdue) first.
 */
export function sortByUrgency(items: MasteryItem[]): MasteryItem[] {
  const now = Date.now();

  return [...items].sort((a, b) => {
    // Primary sort: lowest score first
    if (a.score !== b.score) return a.score - b.score;

    // Secondary sort: most overdue first
    const aDays = a.lastReviewed === 0 ? Infinity : (now - a.lastReviewed) / (1000 * 60 * 60 * 24);
    const bDays = b.lastReviewed === 0 ? Infinity : (now - b.lastReviewed) / (1000 * 60 * 60 * 24);
    return bDays - aDays;
  });
}

/**
 * Calculate overall mastery statistics for a profile.
 */
export function calculateMasteryStats(items: MasteryItem[]) {
  if (items.length === 0) {
    return {
      totalItems: 0,
      averageScore: 0,
      masteredCount: 0,
      inProgressCount: 0,
      notStartedCount: 0,
      longestStreak: 0,
    };
  }

  const masteredCount = items.filter(i => i.score >= MASTERY_UNLOCK_THRESHOLD).length;
  const inProgressCount = items.filter(i => i.score > 0 && i.score < MASTERY_UNLOCK_THRESHOLD).length;
  const notStartedCount = items.filter(i => i.score === 0 && i.lastReviewed === 0).length;
  const averageScore = Math.round(items.reduce((sum, i) => sum + i.score, 0) / items.length);
  const longestStreak = Math.max(0, ...items.map(i => i.streak));

  return {
    totalItems: items.length,
    averageScore,
    masteredCount,
    inProgressCount,
    notStartedCount,
    longestStreak,
  };
}
