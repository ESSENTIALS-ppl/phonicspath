/**
 * LockedDoor.tsx — Unit Gate with Progress Ring
 *
 * Displayed when a unit is locked. Shows:
 * - Beautiful illustrated door with glowing lock
 * - Circular progress ring showing mastery percentage
 * - The mastery needed to unlock
 * - Animated unlock sequence when threshold is met
 *
 * Research: Visual gating with clear progress indicators
 * maintains motivation while preventing frustration from
 * encountering content beyond the child's current level.
 */

import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Sparkles } from 'lucide-react';

interface LockedDoorProps {
  /** Unit title */
  unitTitle: string;
  /** Building name */
  buildingName: string;
  /** Current mastery percentage of the PREVIOUS unit */
  previousUnitMastery: number;
  /** Required mastery to unlock (default 80) */
  requiredMastery?: number;
  /** Unit theme color */
  themeColor: string;
  /** Whether the unlock animation should play */
  isUnlocking?: boolean;
  /** Callback when unlock animation completes */
  onUnlockComplete?: () => void;
  /** Callback for back button */
  onBack?: () => void;
}

function ProgressRing({
  progress,
  size = 120,
  strokeWidth = 8,
  color,
}: {
  progress: number;
  size?: number;
  strokeWidth?: number;
  color: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - progress / 100);

  return (
    <svg width={size} height={size} className="-rotate-90">
      {/* Background ring */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="#E7E5E4"
        strokeWidth={strokeWidth}
      />
      {/* Progress ring */}
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
      />
    </svg>
  );
}

export function LockedDoor({
  unitTitle,
  buildingName,
  previousUnitMastery,
  requiredMastery = 80,
  themeColor,
  isUnlocking = false,
  onUnlockComplete,
  onBack,
}: LockedDoorProps) {
  return (
    <motion.div
      className="flex flex-col items-center justify-center min-h-full p-8 gap-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <AnimatePresence mode="wait">
        {isUnlocking ? (
          /* ── Unlock Animation ─────────────────────── */
          <motion.div
            key="unlocking"
            className="flex flex-col items-center gap-6"
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            exit={{ scale: 1.5, opacity: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            onAnimationComplete={onUnlockComplete}
          >
            <motion.div
              animate={{
                rotate: [0, -10, 10, -5, 5, 0],
                scale: [1, 1.1, 1.2, 1.3, 1.2, 1],
              }}
              transition={{ duration: 1.5 }}
            >
              <Sparkles size={80} color={themeColor} />
            </motion.div>
            <motion.h2
              className="text-display-md font-display text-ink-dark text-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              {buildingName} Unlocked!
            </motion.h2>
          </motion.div>
        ) : (
          /* ── Locked State ─────────────────────────── */
          <motion.div
            key="locked"
            className="flex flex-col items-center gap-6"
          >
            {/* Door illustration */}
            <div className="relative">
              {/* Progress ring */}
              <ProgressRing
                progress={previousUnitMastery}
                size={140}
                strokeWidth={8}
                color={themeColor}
              />

              {/* Lock icon centered in ring */}
              <div className="absolute inset-0 flex items-center justify-center">
                <motion.div
                  animate={{
                    scale: [1, 1.05, 1],
                  }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                  className="w-16 h-16 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: `${themeColor}20` }}
                >
                  <Lock
                    size={32}
                    style={{ color: themeColor }}
                  />
                </motion.div>
              </div>
            </div>

            {/* Mastery info */}
            <div className="text-center space-y-2">
              <h2 className="text-display-md font-display text-ink-dark">
                {unitTitle}
              </h2>
              <p className="text-body-md text-ink-muted">
                {buildingName}
              </p>
            </div>

            {/* Progress text */}
            <div className="bg-surface-warm rounded-card px-6 py-4 text-center shadow-card">
              <p className="text-body-md text-ink">
                Complete the previous unit to unlock!
              </p>
              <div className="flex items-center justify-center gap-2 mt-2">
                <span
                  className="text-display-md font-display"
                  style={{ color: themeColor }}
                >
                  {previousUnitMastery}%
                </span>
                <span className="text-body-md text-ink-muted">
                  / {requiredMastery}% needed
                </span>
              </div>
            </div>

            {/* Back button */}
            {onBack && (
              <motion.button
                className="btn-secondary mt-4"
                onClick={onBack}
                whileTap={{ scale: 0.95 }}
              >
                Go Back
              </motion.button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
