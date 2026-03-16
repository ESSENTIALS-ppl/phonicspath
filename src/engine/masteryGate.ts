/**
 * masteryGate.ts — Unit Unlock Logic
 *
 * Controls the gating mechanism that ensures children only
 * advance to new phonics content when they've achieved
 * sufficient mastery of previous material.
 *
 * UNLOCK RULES:
 * 1. Unit 1 is always unlocked (starting unit)
 * 2. Each subsequent unit requires 80% average mastery
 *    across ALL items in the previous unit
 * 3. Story within a unit requires 80% average mastery
 *    of that unit's items
 *
 * This follows the Abeka principle of systematic, sequential
 * instruction — no skipping ahead without demonstrated mastery.
 */

import { getUnitAverageMastery, getProfileMastery } from '@/db/database';
import { MASTERY_UNLOCK_THRESHOLD } from './spacedRepetition';

/* ── Types ───────────────────────────────────────────────── */

export interface UnitUnlockStatus {
  unitId: number;
  isUnlocked: boolean;
  /** Average mastery of the unit (0–100) */
  averageMastery: number;
  /** Whether story mode is accessible */
  storyUnlocked: boolean;
  /** Previous unit's average mastery (determines if this unit is unlocked) */
  previousUnitMastery: number;
}

/* ── Core Functions ──────────────────────────────────────── */

/**
 * Check if a specific unit is unlocked for a profile.
 *
 * Logic:
 * - Unit 1 is always unlocked
 * - Unit N is unlocked when Unit N-1 has ≥80% average mastery
 * - Returns both the unlock status and the progress percentage
 */
export async function checkUnitUnlock(
  profileId: number,
  unitId: number
): Promise<UnitUnlockStatus> {
  // Unit 1 is always accessible
  if (unitId === 1) {
    const currentMastery = await getUnitAverageMastery(profileId, 1);
    return {
      unitId: 1,
      isUnlocked: true,
      averageMastery: currentMastery,
      storyUnlocked: currentMastery >= MASTERY_UNLOCK_THRESHOLD,
      previousUnitMastery: 100, // No previous unit
    };
  }

  // Check the previous unit's mastery
  const previousUnitId = unitId - 1;
  const previousMastery = await getUnitAverageMastery(profileId, previousUnitId);
  const isUnlocked = previousMastery >= MASTERY_UNLOCK_THRESHOLD;

  // Get current unit's mastery (even if locked, for display)
  const currentMastery = await getUnitAverageMastery(profileId, unitId);

  return {
    unitId,
    isUnlocked,
    averageMastery: currentMastery,
    storyUnlocked: currentMastery >= MASTERY_UNLOCK_THRESHOLD,
    previousUnitMastery: previousMastery,
  };
}

/**
 * Get unlock status for ALL units for a profile.
 * Used to render the Phonics Town map with correct states.
 */
export async function getAllUnitUnlockStatuses(
  profileId: number,
  totalUnits: number = 10
): Promise<UnitUnlockStatus[]> {
  const statuses: UnitUnlockStatus[] = [];

  for (let unitId = 1; unitId <= totalUnits; unitId++) {
    const status = await checkUnitUnlock(profileId, unitId);
    statuses.push(status);
  }

  return statuses;
}

/**
 * Check if the story for a unit is unlocked.
 * Story unlocks when the unit's own mastery reaches the threshold.
 */
export async function isStoryUnlocked(
  profileId: number,
  unitId: number
): Promise<boolean> {
  const mastery = await getUnitAverageMastery(profileId, unitId);
  return mastery >= MASTERY_UNLOCK_THRESHOLD;
}

/**
 * Get the current (most advanced unlocked) unit for a profile.
 * Returns the highest unit number that is unlocked.
 */
export async function getCurrentUnit(
  profileId: number,
  totalUnits: number = 10
): Promise<number> {
  for (let unitId = totalUnits; unitId >= 1; unitId--) {
    const status = await checkUnitUnlock(profileId, unitId);
    if (status.isUnlocked) return unitId;
  }
  return 1; // Default to unit 1
}

/**
 * Get total sounds/words mastered across all units.
 * Used for parent dashboard stats.
 */
export async function getTotalMasteredCount(
  profileId: number
): Promise<{ sounds: number; words: number }> {
  const allItems = await getProfileMastery(profileId);
  const mastered = allItems.filter(item => item.score >= MASTERY_UNLOCK_THRESHOLD);

  return {
    sounds: mastered.filter(i => i.type === 'phoneme').length,
    words: mastered.filter(i => i.type === 'word').length,
  };
}

/**
 * Get the weakest items across all units for a profile.
 * Used for the "Practice These Tonight" feature in the parent dashboard.
 */
export async function getWeakestItems(
  profileId: number,
  limit: number = 3
): Promise<{ value: string; type: 'phoneme' | 'word'; score: number; unitId: number }[]> {
  const allItems = await getProfileMastery(profileId);

  // Only include items that have been introduced (score > 0 or reviewed)
  const introduced = allItems.filter(
    item => item.totalReviews > 0 || item.score > 0
  );

  return introduced
    .sort((a, b) => a.score - b.score)
    .slice(0, limit)
    .map(item => ({
      value: item.value,
      type: item.type,
      score: item.score,
      unitId: item.unitId,
    }));
}
