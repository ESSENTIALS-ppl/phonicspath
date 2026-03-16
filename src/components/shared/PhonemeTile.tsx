/**
 * PhonemeTile.tsx — Reusable Color-Coded Phoneme Chip
 *
 * A draggable, tappable tile representing a single phoneme.
 * Uses the vowel color system (vowels get their color,
 * consonants get warm gray).
 *
 * Features:
 * - Gentle scale bounce on tap (0.95 → 1.05 → 1.0)
 * - 3D shadow effect for depth
 * - Haptic pulse on interaction
 * - Audio pronunciation on tap
 */

import { motion } from 'framer-motion';
import { useAudio } from '@/hooks/useAudio';
import { useHaptic } from '@/hooks/useHaptic';
import { getLetterColor } from '@/data/phonicsUnits';
import { getPhonemeSpeech } from '@/data/audioMap';

interface PhonemeTileProps {
  /** The letter or phoneme to display */
  letter: string;
  /** Override color (defaults to vowel/consonant color system) */
  color?: string;
  /** Size variant */
  size?: 'sm' | 'md' | 'lg';
  /** Whether this tile is draggable */
  draggable?: boolean;
  /** Whether this tile is in a "placed" state */
  placed?: boolean;
  /** Whether this tile is disabled */
  disabled?: boolean;
  /** Whether to speak phoneme on tap */
  speakOnTap?: boolean;
  /** Custom click handler */
  onTap?: () => void;
  /** Drag start handler */
  onDragStart?: () => void;
  /** Drag end handler */
  onDragEnd?: () => void;
  /** Additional CSS classes */
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'w-12 h-12 text-lg',
  md: 'w-16 h-16 text-2xl',
  lg: 'w-20 h-20 text-4xl',
} as const;

export function PhonemeTile({
  letter,
  color,
  size = 'md',
  draggable = false,
  placed = false,
  disabled = false,
  speakOnTap = true,
  onTap,
  onDragStart,
  onDragEnd,
  className = '',
}: PhonemeTileProps) {
  const { playUI, speakPhoneme } = useAudio();
  const { vibrate } = useHaptic();

  const tileColor = color ?? getLetterColor(letter);

  const handleTap = () => {
    if (disabled) return;

    playUI('tap');
    vibrate('tap');

    if (speakOnTap) {
      speakPhoneme(getPhonemeSpeech(letter));
    }

    onTap?.();
  };

  return (
    <motion.button
      type="button"
      className={`
        phoneme-chip flex items-center justify-center
        font-bold font-display select-none
        ${SIZE_CLASSES[size]}
        ${placed ? 'opacity-50 scale-90' : ''}
        ${disabled ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
      style={{
        backgroundColor: tileColor,
        boxShadow: `0 4px 12px ${tileColor}40`,
      }}
      onClick={handleTap}
      whileTap={disabled ? undefined : { scale: 0.95 }}
      whileHover={disabled ? undefined : { scale: 1.05, y: -2 }}
      animate={placed ? { scale: 0.9, opacity: 0.5 } : { scale: 1, opacity: 1 }}
      drag={draggable && !disabled}
      dragSnapToOrigin={!placed}
      onDragStart={() => {
        if (!disabled) {
          vibrate('dragStart');
          onDragStart?.();
        }
      }}
      onDragEnd={() => {
        onDragEnd?.();
      }}
      aria-label={`Phoneme ${letter}`}
      role="button"
      tabIndex={disabled ? -1 : 0}
    >
      <span className="text-white drop-shadow-sm tracking-wide">{letter}</span>
    </motion.button>
  );
}
