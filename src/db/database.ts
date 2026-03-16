/**
 * database.ts — Dexie.js IndexedDB Schema
 * 
 * All app data persists locally in IndexedDB via Dexie.js.
 * Each child profile is fully isolated by profileId.
 * Supports structured queries, larger storage than localStorage,
 * and multi-profile isolation.
 */

import Dexie, { type EntityTable } from 'dexie';

/* ── Type Definitions ────────────────────────────────────── */

/** Animal avatar options for child profiles */
export type AnimalAvatar = 'bear' | 'frog' | 'fox' | 'owl' | 'bunny' | 'penguin' | 'lion' | 'cat';

/** Child profile stored in IndexedDB */
export interface Profile {
  id?: number;
  name: string;
  avatar: AnimalAvatar;
  createdAt: number;
  lastSessionAt: number;
  currentUnitId: number;
  totalSessions: number;
  totalTimeMinutes: number;
  streakCount: number;
  lastStreakDate: string; // ISO date string YYYY-MM-DD
}

/** Mastery record for each phoneme or word per profile */
export interface MasteryItem {
  id?: number;
  profileId: number;
  /** 'phoneme' or 'word' */
  type: 'phoneme' | 'word';
  /** The phoneme symbol (e.g., 'æ') or word (e.g., 'cat') */
  value: string;
  /** Unit this item belongs to */
  unitId: number;
  /** Mastery score 0–100 */
  score: number;
  /** Timestamp of last review */
  lastReviewed: number;
  /** Current spaced repetition interval in days */
  interval: number;
  /** Consecutive correct answers */
  streak: number;
  /** Total times reviewed */
  totalReviews: number;
  /** Total correct answers */
  totalCorrect: number;
}

/** Record of each practice session */
export interface SessionRecord {
  id?: number;
  profileId: number;
  date: string; // ISO date string YYYY-MM-DD
  startedAt: number;
  endedAt: number;
  durationMinutes: number;
  unitId: number;
  /** Screens completed in this session */
  screensCompleted: string[];
  /** Number of items reviewed */
  itemsReviewed: number;
  /** Number of correct answers */
  correctAnswers: number;
  /** Number of items skipped */
  skippedItems: number;
}

/** App-level settings (not per-profile) */
export interface AppSettings {
  id?: number;
  key: string;
  value: string;
}

/* ── Database Class ──────────────────────────────────────── */

class PhonicsPathDB extends Dexie {
  profiles!: EntityTable<Profile, 'id'>;
  masteryItems!: EntityTable<MasteryItem, 'id'>;
  sessionRecords!: EntityTable<SessionRecord, 'id'>;
  appSettings!: EntityTable<AppSettings, 'id'>;

  constructor() {
    super('PhonicsPathDB');

    /**
     * Schema version 1 — Initial schema
     * Index patterns:
     * - ++ = auto-increment primary key
     * - & = unique index
     * - [a+b] = compound index
     */
    this.version(1).stores({
      profiles: '++id, name, createdAt',
      masteryItems: '++id, profileId, [profileId+type], [profileId+unitId], [profileId+value], [profileId+type+unitId]',
      sessionRecords: '++id, profileId, date, [profileId+date], [profileId+unitId]',
      appSettings: '++id, &key',
    });
  }
}

/** Singleton database instance */
export const db = new PhonicsPathDB();

/* ── Helper Functions ────────────────────────────────────── */

/**
 * Get or create a mastery item for a specific phoneme/word.
 * Initializes with score 0 if not found.
 */
export async function getOrCreateMasteryItem(
  profileId: number,
  type: 'phoneme' | 'word',
  value: string,
  unitId: number
): Promise<MasteryItem> {
  const existing = await db.masteryItems
    .where({ profileId, value })
    .first();

  if (existing) return existing;

  const newItem: MasteryItem = {
    profileId,
    type,
    value,
    unitId,
    score: 0,
    lastReviewed: 0,
    interval: 1,
    streak: 0,
    totalReviews: 0,
    totalCorrect: 0,
  };

  const id = await db.masteryItems.add(newItem);
  return { ...newItem, id };
}

/**
 * Initialize all mastery items for a unit.
 * Called when a child first enters a unit.
 */
export async function initializeUnitMastery(
  profileId: number,
  unitId: number,
  phonemes: string[],
  words: string[]
): Promise<void> {
  const existingItems = await db.masteryItems
    .where({ profileId })
    .filter(item => item.unitId === unitId)
    .toArray();

  const existingValues = new Set(existingItems.map(i => i.value));

  const newItems: Omit<MasteryItem, 'id'>[] = [];

  for (const phoneme of phonemes) {
    if (!existingValues.has(phoneme)) {
      newItems.push({
        profileId,
        type: 'phoneme',
        value: phoneme,
        unitId,
        score: 0,
        lastReviewed: 0,
        interval: 1,
        streak: 0,
        totalReviews: 0,
        totalCorrect: 0,
      });
    }
  }

  for (const word of words) {
    if (!existingValues.has(word)) {
      newItems.push({
        profileId,
        type: 'word',
        value: word,
        unitId,
        score: 0,
        lastReviewed: 0,
        interval: 1,
        streak: 0,
        totalReviews: 0,
        totalCorrect: 0,
      });
    }
  }

  if (newItems.length > 0) {
    await db.masteryItems.bulkAdd(newItems);
  }
}

/**
 * Get items due for spaced review.
 * Returns items where the interval has elapsed since last review,
 * sorted by lowest mastery first (most urgent).
 */
export async function getDueReviewItems(
  profileId: number,
  limit: number = 10
): Promise<MasteryItem[]> {
  const now = Date.now();
  const allItems = await db.masteryItems
    .where({ profileId })
    .toArray();

  return allItems
    .filter(item => {
      if (item.score >= 100) return false; // Fully mastered
      if (item.lastReviewed === 0) return item.score > 0; // Never reviewed but initialized
      const daysSinceReview = (now - item.lastReviewed) / (1000 * 60 * 60 * 24);
      return daysSinceReview >= item.interval || item.score < 80;
    })
    .sort((a, b) => a.score - b.score)
    .slice(0, limit);
}

/**
 * Get all mastery items for a profile, optionally filtered by unit.
 */
export async function getProfileMastery(
  profileId: number,
  unitId?: number
): Promise<MasteryItem[]> {
  if (unitId !== undefined) {
    return db.masteryItems
      .where({ profileId })
      .filter(item => item.unitId === unitId)
      .toArray();
  }
  return db.masteryItems.where({ profileId }).toArray();
}

/**
 * Get average mastery score for a unit.
 */
export async function getUnitAverageMastery(
  profileId: number,
  unitId: number
): Promise<number> {
  const items = await db.masteryItems
    .where({ profileId })
    .filter(item => item.unitId === unitId)
    .toArray();

  if (items.length === 0) return 0;
  const total = items.reduce((sum, item) => sum + item.score, 0);
  return Math.round(total / items.length);
}

/**
 * Record a completed session.
 */
export async function recordSession(
  session: Omit<SessionRecord, 'id'>
): Promise<number> {
  return db.sessionRecords.add(session) as Promise<number>;
}

/**
 * Get session history for a profile within a date range.
 */
export async function getSessionHistory(
  profileId: number,
  startDate?: string,
  endDate?: string
): Promise<SessionRecord[]> {
  let query = db.sessionRecords.where({ profileId });

  const sessions = await query.toArray();

  if (startDate || endDate) {
    return sessions.filter(s => {
      if (startDate && s.date < startDate) return false;
      if (endDate && s.date > endDate) return false;
      return true;
    });
  }

  return sessions;
}

/**
 * Get or set an app setting.
 */
export async function getSetting(key: string): Promise<string | null> {
  const setting = await db.appSettings.where({ key }).first();
  return setting?.value ?? null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  const existing = await db.appSettings.where({ key }).first();
  if (existing?.id) {
    await db.appSettings.update(existing.id, { value });
  } else {
    await db.appSettings.add({ key, value });
  }
}

/**
 * Delete a profile and all associated data.
 */
export async function deleteProfile(profileId: number): Promise<void> {
  await db.transaction('rw', [db.profiles, db.masteryItems, db.sessionRecords], async () => {
    await db.profiles.delete(profileId);
    await db.masteryItems.where({ profileId }).delete();
    await db.sessionRecords.where({ profileId }).delete();
  });
}
