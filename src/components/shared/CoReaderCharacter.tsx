/**
 * CoReaderCharacter.tsx — Animated Bear Companion
 *
 * The co-reader character is a friendly bear that accompanies
 * the child throughout their learning journey. It provides
 * emotional support through expressions and voice lines.
 *
 * States:
 * - idle: Gentle breathing animation
 * - celebrate: Jumping and waving
 * - encourage: Warm smile with thumbs up
 * - think: Finger on chin, looking thoughtful
 * - wave: Waving hello
 * - read: Holding a book
 *
 * In production, these would be Lottie animations.
 * Currently rendered as an expressive SVG bear.
 */

import { motion, AnimatePresence } from 'framer-motion';
import { useAudio } from '@/hooks/useAudio';
import { getRandomVoiceLine } from '@/data/audioMap';

type CharacterState = 'idle' | 'celebrate' | 'encourage' | 'think' | 'wave' | 'read';

interface CoReaderCharacterProps {
  /** Current emotional state */
  state?: CharacterState;
  /** Size in pixels */
  size?: number;
  /** Optional speech bubble text */
  speechBubble?: string;
  /** Whether to auto-speak the speech bubble */
  autoSpeak?: boolean;
  /** Whether to show the speech bubble */
  showBubble?: boolean;
  /** Additional CSS classes */
  className?: string;
}

const STATE_ANIMATIONS: Record<CharacterState, any> = {
  idle: {
    y: [0, -4, 0],
    transition: { duration: 3, repeat: Infinity, ease: 'easeInOut' },
  },
  celebrate: {
    y: [0, -16, 0],
    rotate: [0, -5, 5, 0],
    transition: { duration: 0.6, repeat: 2, ease: 'easeOut' },
  },
  encourage: {
    scale: [1, 1.05, 1],
    transition: { duration: 1.5, repeat: Infinity, ease: 'easeInOut' },
  },
  think: {
    rotate: [-3, 3, -3],
    transition: { duration: 2, repeat: Infinity, ease: 'easeInOut' },
  },
  wave: {
    rotate: [0, 10, -10, 10, 0],
    transition: { duration: 1, ease: 'easeInOut' },
  },
  read: {
    y: [0, -2, 0],
    transition: { duration: 4, repeat: Infinity, ease: 'easeInOut' },
  },
};

/** SVG Bear character */
function BearSVG({ state, size }: { state: CharacterState; size: number }) {
  const eyeState = state === 'celebrate' ? 'happy' : state === 'think' ? 'look-up' : 'normal';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Friendly bear companion"
    >
      {/* Ears */}
      <circle cx="30" cy="25" r="18" fill="#C4956A" />
      <circle cx="30" cy="25" r="11" fill="#E8C5A0" />
      <circle cx="90" cy="25" r="18" fill="#C4956A" />
      <circle cx="90" cy="25" r="11" fill="#E8C5A0" />

      {/* Head */}
      <circle cx="60" cy="55" r="38" fill="#D4A574" />

      {/* Face patch */}
      <ellipse cx="60" cy="65" rx="24" ry="20" fill="#E8C5A0" />

      {/* Eyes */}
      {eyeState === 'happy' ? (
        <>
          {/* Happy closed eyes — crescents */}
          <path d="M42 48 Q47 43 52 48" stroke="#5D4037" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M68 48 Q73 43 78 48" stroke="#5D4037" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </>
      ) : eyeState === 'look-up' ? (
        <>
          {/* Looking up eyes */}
          <circle cx="47" cy="47" r="5" fill="#5D4037" />
          <circle cx="73" cy="47" r="5" fill="#5D4037" />
          <circle cx="48" cy="45" r="2" fill="white" />
          <circle cx="74" cy="45" r="2" fill="white" />
        </>
      ) : (
        <>
          {/* Normal eyes */}
          <circle cx="47" cy="50" r="5" fill="#5D4037" />
          <circle cx="73" cy="50" r="5" fill="#5D4037" />
          <circle cx="49" cy="48" r="2" fill="white" />
          <circle cx="75" cy="48" r="2" fill="white" />
        </>
      )}

      {/* Nose */}
      <ellipse cx="60" cy="60" rx="6" ry="4" fill="#5D4037" />
      <ellipse cx="61" cy="59" rx="2" ry="1.5" fill="#8D6E63" />

      {/* Mouth */}
      {state === 'celebrate' ? (
        <path d="M50 68 Q60 78 70 68" stroke="#5D4037" strokeWidth="2" fill="none" strokeLinecap="round" />
      ) : (
        <path d="M52 67 Q60 73 68 67" stroke="#5D4037" strokeWidth="2" fill="none" strokeLinecap="round" />
      )}

      {/* Cheek blush */}
      <circle cx="37" cy="60" r="5" fill="#FFAB91" opacity="0.4" />
      <circle cx="83" cy="60" r="5" fill="#FFAB91" opacity="0.4" />

      {/* Body */}
      <ellipse cx="60" cy="100" rx="30" ry="22" fill="#D4A574" />
      <ellipse cx="60" cy="102" rx="18" ry="14" fill="#E8C5A0" />

      {/* Arms */}
      {state === 'celebrate' ? (
        <>
          <ellipse cx="25" cy="88" rx="10" ry="8" fill="#C4956A" transform="rotate(-30 25 88)" />
          <ellipse cx="95" cy="88" rx="10" ry="8" fill="#C4956A" transform="rotate(30 95 88)" />
        </>
      ) : state === 'wave' ? (
        <>
          <ellipse cx="28" cy="95" rx="10" ry="8" fill="#C4956A" transform="rotate(-10 28 95)" />
          <ellipse cx="95" cy="82" rx="10" ry="8" fill="#C4956A" transform="rotate(45 95 82)" />
        </>
      ) : (
        <>
          <ellipse cx="28" cy="98" rx="10" ry="8" fill="#C4956A" transform="rotate(-10 28 98)" />
          <ellipse cx="92" cy="98" rx="10" ry="8" fill="#C4956A" transform="rotate(10 92 98)" />
        </>
      )}
    </svg>
  );
}

export function CoReaderCharacter({
  state = 'idle',
  size = 80,
  speechBubble,
  autoSpeak = false,
  showBubble = true,
  className = '',
}: CoReaderCharacterProps) {
  const { speakCharacter } = useAudio();

  // Auto-speak when speech bubble changes
  const handleAutoSpeak = () => {
    if (autoSpeak && speechBubble) {
      speakCharacter(speechBubble);
    }
  };

  return (
    <div className={`flex flex-col items-center ${className}`}>
      {/* Speech bubble */}
      <AnimatePresence>
        {showBubble && speechBubble && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.8 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="relative mb-2 px-4 py-2 bg-white rounded-card shadow-card max-w-[200px]"
            onAnimationComplete={handleAutoSpeak}
          >
            <p className="text-sm font-display text-ink-dark text-center">
              {speechBubble}
            </p>
            {/* Speech bubble tail */}
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white rotate-45 rounded-sm" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Character */}
      <motion.div
        animate={STATE_ANIMATIONS[state]}
        className="relative"
      >
        <BearSVG state={state} size={size} />
      </motion.div>
    </div>
  );
}
