/**
 * ElkoninBoxes.tsx — Word Mapping Drag Target
 *
 * Elkonin boxes (sound boxes) are a visual tool for phonemic
 * awareness. Each box represents one phoneme in a word.
 * Children drag phoneme chips onto the boxes to build words.
 *
 * Features:
 * - Dashed border boxes that "fill" when a phoneme is placed
 * - Snap animation when phoneme drops into box
 * - Glowing line connecting placed phoneme to the letter above
 * - Haptic pulse on successful drop
 */

import { motion, AnimatePresence } from 'framer-motion';
import { getLetterColor } from '@/data/phonicsUnits';

interface ElkoninBoxesProps {
  /** Target word to map */
  word: string;
  /** Phoneme breakdown of the word */
  phonemes: string[];
  /** Which boxes have been filled (array of placed phoneme strings, null if empty) */
  filledBoxes: (string | null)[];
  /** Show the printed word above the boxes */
  showWord?: boolean;
  /** Callback when a box is tapped (for placing the currently selected phoneme) */
  onBoxTap?: (index: number) => void;
  /** Size variant */
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_MAP = {
  sm: { box: 'w-14 h-14', text: 'text-xl', wordText: 'text-2xl', gap: 'gap-2' },
  md: { box: 'w-16 h-16', text: 'text-2xl', wordText: 'text-3xl', gap: 'gap-3' },
  lg: { box: 'w-20 h-20', text: 'text-3xl', wordText: 'text-4xl', gap: 'gap-4' },
};

export function ElkoninBoxes({
  word,
  phonemes,
  filledBoxes,
  showWord = true,
  onBoxTap,
  size = 'md',
}: ElkoninBoxesProps) {
  const sizeConfig = SIZE_MAP[size];

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Printed word display */}
      {showWord && (
        <div className={`font-display font-bold ${sizeConfig.wordText} tracking-wide`}>
          {word.split('').map((letter, i) => (
            <motion.span
              key={i}
              style={{ color: getLetterColor(letter) }}
              animate={
                filledBoxes[i]
                  ? { scale: [1, 1.1, 1], transition: { duration: 0.3 } }
                  : {}
              }
            >
              {letter}
            </motion.span>
          ))}
        </div>
      )}

      {/* Elkonin boxes row */}
      <div className={`flex items-center ${sizeConfig.gap}`}>
        {phonemes.map((phoneme, index) => {
          const isFilled = filledBoxes[index] !== null;
          const letterColor = getLetterColor(phoneme);

          return (
            <motion.button
              key={index}
              type="button"
              className={`
                ${sizeConfig.box} rounded-child
                flex items-center justify-center
                font-display font-bold ${sizeConfig.text}
                transition-all duration-200
                ${
                  isFilled
                    ? 'border-2 border-solid bg-opacity-10'
                    : 'border-2 border-dashed border-ink-light hover:border-ink-muted'
                }
              `}
              style={
                isFilled
                  ? {
                      borderColor: letterColor,
                      backgroundColor: `${letterColor}15`,
                      color: letterColor,
                    }
                  : undefined
              }
              onClick={() => onBoxTap?.(index)}
              whileTap={{ scale: 0.95 }}
              whileHover={!isFilled ? { scale: 1.05, borderColor: letterColor } : undefined}
              animate={
                isFilled
                  ? {
                      scale: [1, 1.1, 1],
                      transition: { duration: 0.3, ease: 'easeOut' },
                    }
                  : {}
              }
              aria-label={
                isFilled
                  ? `Box ${index + 1}: ${filledBoxes[index]}`
                  : `Empty box ${index + 1}`
              }
            >
              <AnimatePresence mode="wait">
                {isFilled ? (
                  <motion.span
                    key="filled"
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0, rotate: 180 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    className="drop-shadow-sm"
                  >
                    {filledBoxes[index]}
                  </motion.span>
                ) : (
                  <motion.span
                    key="empty"
                    className="text-ink-light text-sm"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.4 }}
                  >
                    {index + 1}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </div>

      {/* Connection lines (decorative) */}
      {showWord && filledBoxes.some(Boolean) && (
        <div className="h-1 w-full max-w-xs flex items-center justify-center">
          <motion.div
            className="h-0.5 rounded-full"
            style={{
              background: `linear-gradient(90deg, ${phonemes.map(p => getLetterColor(p)).join(', ')})`,
            }}
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: '100%', opacity: 0.3 }}
            transition={{ duration: 0.5 }}
          />
        </div>
      )}
    </div>
  );
}
