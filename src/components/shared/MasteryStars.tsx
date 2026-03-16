/**
 * MasteryStars.tsx — Animated Star Fill Indicator
 *
 * Visual mastery indicator that fills progressively:
 * - empty (0-19): outline star, no fill
 * - quarter (20-39): 25% filled
 * - half (40-59): 50% filled
 * - three-quarter (60-79): 75% filled
 * - full (80-100): fully filled gold star with animation
 *
 * Animated fill-up when mastery increases.
 */

import { motion } from 'framer-motion';
import { getStarLevel, getStarFillPercent, type StarLevel } from '@/engine/spacedRepetition';

interface MasteryStarsProps {
  /** Mastery score 0–100 */
  score: number;
  /** Size of the star in pixels */
  size?: number;
  /** Whether to show the score number */
  showScore?: boolean;
  /** Whether to animate changes */
  animated?: boolean;
  /** Additional CSS classes */
  className?: string;
}

function StarSVG({
  fillPercent,
  size,
  level,
}: {
  fillPercent: number;
  size: number;
  level: StarLevel;
}) {
  const clipId = `star-clip-${Math.random().toString(36).slice(2)}`;
  const isFullyMastered = level === 'full';

  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      animate={
        isFullyMastered
          ? {
              scale: [1, 1.15, 1],
              transition: { duration: 0.6, ease: 'easeOut' },
            }
          : {}
      }
    >
      <defs>
        {/* Clip path for partial fill — fills from bottom to top */}
        <clipPath id={clipId}>
          <rect
            x="0"
            y={24 * (1 - fillPercent)}
            width="24"
            height={24 * fillPercent}
          />
        </clipPath>
      </defs>

      {/* Background star (empty) */}
      <path
        d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"
        fill="#E7E5E4"
        stroke="#D6D3D1"
        strokeWidth="0.5"
      />

      {/* Filled star (gold) — clipped to fill percentage */}
      <path
        d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"
        fill="#FFD700"
        clipPath={`url(#${clipId})`}
      />

      {/* Star outline for definition */}
      <path
        d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"
        fill="none"
        stroke={isFullyMastered ? '#DAA520' : '#D6D3D1'}
        strokeWidth="0.75"
        strokeLinejoin="round"
      />

      {/* Sparkle effect for fully mastered */}
      {isFullyMastered && (
        <>
          <motion.circle
            cx="19"
            cy="5"
            r="1.5"
            fill="#FFD700"
            animate={{
              scale: [0, 1, 0],
              opacity: [0, 1, 0],
            }}
            transition={{ duration: 1.5, repeat: Infinity, delay: 0 }}
          />
          <motion.circle
            cx="5"
            cy="4"
            r="1"
            fill="#FFD700"
            animate={{
              scale: [0, 1, 0],
              opacity: [0, 1, 0],
            }}
            transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
          />
        </>
      )}
    </motion.svg>
  );
}

export function MasteryStars({
  score,
  size = 28,
  showScore = false,
  animated = true,
  className = '',
}: MasteryStarsProps) {
  const level = getStarLevel(score);
  const fillPercent = getStarFillPercent(score);

  return (
    <motion.div
      className={`flex items-center gap-1.5 ${className}`}
      initial={animated ? { scale: 0.8, opacity: 0 } : undefined}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      <StarSVG fillPercent={fillPercent} size={size} level={level} />

      {showScore && (
        <span
          className="text-sm font-display font-semibold"
          style={{
            color: level === 'full' ? '#DAA520' : level === 'empty' ? '#A8A29E' : '#78716C',
          }}
        >
          {score}%
        </span>
      )}
    </motion.div>
  );
}

/**
 * Compact row of multiple mastery stars for word lists.
 */
export function MasteryStarRow({
  scores,
  size = 20,
}: {
  scores: number[];
  size?: number;
}) {
  return (
    <div className="flex items-center gap-0.5">
      {scores.map((score, i) => (
        <MasteryStars key={i} score={score} size={size} />
      ))}
    </div>
  );
}
