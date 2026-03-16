/**
 * PhonicsTown.tsx — Main Hub / Town Map
 *
 * Isometric-style illustrated town viewed from above.
 * Each unit is a building with unique architecture themed to its phonics content.
 *
 * States:
 * - Mastered: fully colored, subtle animation
 * - Current: gentle pulsing glow
 * - Locked: desaturated with padlock icon
 *
 * Day/night cycle based on actual time of day.
 */

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Lock, Settings } from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';
import { useAudio } from '@/hooks/useAudio';
import { useHaptic } from '@/hooks/useHaptic';
import { ALL_UNITS, getUnitVowelColor } from '@/data/phonicsUnits';
import { getAllUnitUnlockStatuses, type UnitUnlockStatus } from '@/engine/masteryGate';
import { initializeUnitMastery } from '@/db/database';
import { CoReaderCharacter } from '@/components/shared/CoReaderCharacter';
import { MasteryStars } from '@/components/shared/MasteryStars';

/* ── Building Emojis (placeholder for illustrated buildings) ─ */
const BUILDING_ICONS = ['🏠', '🏫', '📚', '🕐', '🎵', '🚂', '🧁', '🏮', '🏰', '🎆'];

/* ── Time-of-day gradient ────────────────────────────────── */
function getTimeGradient(): string {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 10) return 'from-amber-50 via-orange-50 to-sky-100'; // morning
  if (hour >= 10 && hour < 16) return 'from-sky-100 via-blue-50 to-cyan-50'; // day
  if (hour >= 16 && hour < 19) return 'from-orange-100 via-rose-100 to-purple-100'; // sunset
  return 'from-indigo-200 via-purple-200 to-slate-300'; // night
}

export function PhonicsTown() {
  const { currentProfile, setScreen, setActiveUnitId, startSession } = useAppStore();
  const { playUI } = useAudio();
  const { vibrate } = useHaptic();
  const [unitStatuses, setUnitStatuses] = useState<UnitUnlockStatus[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (!currentProfile?.id) return;
      const statuses = await getAllUnitUnlockStatuses(currentProfile.id);
      setUnitStatuses(statuses);
      setLoading(false);
    };
    load();
  }, [currentProfile?.id]);

  const handleBuildingTap = async (unitId: number, status: UnitUnlockStatus) => {
    playUI('tap');
    vibrate('tap');

    if (!status.isUnlocked) {
      // Show locked state — navigate to locked door screen
      setActiveUnitId(unitId);
      return;
    }

    const unit = ALL_UNITS.find((u) => u.id === unitId);
    if (!unit || !unit.hasContent) {
      // Scaffolded unit — show a message
      return;
    }

    // Initialize mastery items for this unit if not already done
    if (currentProfile?.id) {
      await initializeUnitMastery(
        currentProfile.id,
        unitId,
        unit.phonemes.map((p) => p.display),
        unit.words.map((w) => w.word)
      );
    }

    setActiveUnitId(unitId);
    startSession();
    setScreen('spaced-review');
  };

  const timeGradient = getTimeGradient();

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-surface-cream">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="w-12 h-12 border-4 border-accent-primary border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className={`h-full flex flex-col bg-gradient-to-b ${timeGradient}`}>
      {/* Header */}
      <div className="flex items-center justify-between px-6 pt-4 pb-2 safe-area-top">
        <div>
          <h1 className="text-display-md font-display text-ink-dark">
            Phonics Town
          </h1>
          <p className="text-sm text-ink-muted">
            Hi, {currentProfile?.name}! 🎒
          </p>
        </div>
        <motion.button
          className="w-10 h-10 rounded-full bg-white/60 flex items-center justify-center"
          whileTap={{ scale: 0.9 }}
          onClick={() => {
            playUI('tap');
            setScreen('parent-dashboard');
          }}
          aria-label="Settings"
        >
          <Settings size={20} className="text-ink-muted" />
        </motion.button>
      </div>

      {/* Town Map — scrollable grid */}
      <div className="flex-1 overflow-y-auto px-4 pb-24 scrollbar-hide">
        {/* Path connecting buildings */}
        <div className="relative max-w-md mx-auto py-4">
          {/* Vertical path line */}
          <div className="absolute left-1/2 top-0 bottom-0 w-1 bg-ink-light/20 rounded-full -translate-x-1/2" />

          {ALL_UNITS.map((unit, index) => {
            const status = unitStatuses[index] ?? {
              unitId: unit.id,
              isUnlocked: unit.id === 1,
              averageMastery: 0,
              storyUnlocked: false,
              previousUnitMastery: 0,
            };
            const isEven = index % 2 === 0;
            const themeColor = getUnitVowelColor(unit.id);
            const isCurrent = status.isUnlocked && !status.storyUnlocked;

            return (
              <motion.div
                key={unit.id}
                initial={{ opacity: 0, x: isEven ? -40 : 40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.08, duration: 0.4 }}
                className={`relative flex items-center gap-4 mb-4 ${
                  isEven ? 'flex-row' : 'flex-row-reverse'
                }`}
              >
                {/* Connector dot */}
                <div
                  className="absolute left-1/2 -translate-x-1/2 w-3 h-3 rounded-full z-10"
                  style={{
                    backgroundColor: status.isUnlocked ? themeColor : '#D6D3D1',
                  }}
                />

                {/* Building card */}
                <motion.button
                  className={`flex-1 max-w-[180px] p-4 rounded-card shadow-card transition-all ${
                    status.isUnlocked
                      ? 'bg-white'
                      : 'bg-white/50 grayscale-[60%]'
                  } ${isEven ? 'mr-auto ml-4' : 'ml-auto mr-4'}`}
                  style={
                    isCurrent
                      ? { boxShadow: `0 0 20px ${themeColor}40` }
                      : undefined
                  }
                  whileTap={status.isUnlocked ? { scale: 0.95 } : undefined}
                  whileHover={status.isUnlocked ? { scale: 1.02, y: -2 } : undefined}
                  animate={
                    isCurrent
                      ? {
                          boxShadow: [
                            `0 0 15px ${themeColor}30`,
                            `0 0 30px ${themeColor}50`,
                            `0 0 15px ${themeColor}30`,
                          ],
                        }
                      : {}
                  }
                  transition={isCurrent ? { duration: 2, repeat: Infinity } : undefined}
                  onClick={() => handleBuildingTap(unit.id, status)}
                  disabled={!unit.hasContent && status.isUnlocked}
                  aria-label={`${unit.title} — ${status.isUnlocked ? 'unlocked' : 'locked'}`}
                >
                  <div className="flex flex-col items-center gap-2">
                    {/* Building icon */}
                    <span className="text-4xl">{BUILDING_ICONS[index]}</span>

                    {/* Unit title */}
                    <span
                      className="text-sm font-display font-bold"
                      style={{ color: status.isUnlocked ? themeColor : '#A8A29E' }}
                    >
                      {unit.title}
                    </span>

                    {/* Building name */}
                    <span className="text-xs text-ink-muted text-center leading-tight">
                      {unit.buildingName}
                    </span>

                    {/* Status indicators */}
                    {status.isUnlocked ? (
                      <MasteryStars score={status.averageMastery} size={22} showScore />
                    ) : (
                      <div className="flex items-center gap-1 text-ink-light">
                        <Lock size={14} />
                        <span className="text-xs">{status.previousUnitMastery}%</span>
                      </div>
                    )}

                    {/* Content badge */}
                    {!unit.hasContent && status.isUnlocked && (
                      <span className="text-xs px-2 py-0.5 bg-surface-warm rounded-pill text-ink-muted">
                        Coming Soon
                      </span>
                    )}
                  </div>
                </motion.button>

                {/* Spacer for opposite side */}
                <div className="flex-1 max-w-[180px]" />
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Co-reader character */}
      <div className="absolute bottom-20 right-4">
        <CoReaderCharacter
          state="wave"
          size={60}
          speechBubble={
            unitStatuses.length > 0 && unitStatuses[0].averageMastery < 80
              ? 'Ready for Short A?'
              : undefined
          }
          showBubble
        />
      </div>
    </div>
  );
}
