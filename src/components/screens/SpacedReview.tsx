/**
 * SpacedReview.tsx — Spaced Review Flashcard Screen (Screen 1)
 *
 * Animated flashcard carousel showing words due for review.
 * Child taps card to hear word, then taps correct phoneme tile.
 * Uses spaced repetition engine to prioritize weakest items.
 *
 * Duration: ~3 minutes
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, SkipForward } from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';
import { useAudio } from '@/hooks/useAudio';
import { useHaptic } from '@/hooks/useHaptic';
import { getDueReviewItems, type MasteryItem } from '@/db/database';
import {
  recordCorrectAnswer,
  recordIncorrectAnswer,
} from '@/engine/spacedRepetition';
import { PhonemeTile } from '@/components/shared/PhonemeTile';
import { MasteryStars } from '@/components/shared/MasteryStars';
import { ConfettiBurst } from '@/components/shared/ConfettiBurst';
import { CoReaderCharacter } from '@/components/shared/CoReaderCharacter';
import { getLetterColor } from '@/data/phonicsUnits';

export function SpacedReview() {
  const { currentProfile, setScreen, recordItemReview, recordSkip, recordScreenComplete } = useAppStore();
  const { playUI, speakWord } = useAudio();
  const { vibrate } = useHaptic();

  const [dueItems, setDueItems] = useState<MasteryItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);
  const [characterState, setCharacterState] = useState<'idle' | 'celebrate' | 'encourage'>('idle');
  const [characterSpeech, setCharacterSpeech] = useState<string | undefined>(undefined);
  const [answered, setAnswered] = useState(false);
  const [skippedCount, setSkippedCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Generate wrong options for the current item
  const [options, setOptions] = useState<string[]>([]);

  useEffect(() => {
    const load = async () => {
      if (!currentProfile?.id) return;
      const items = await getDueReviewItems(currentProfile.id, 6);
      setDueItems(items);
      setLoading(false);

      if (items.length === 0) {
        // No items due — skip to next screen
        setCharacterSpeech("Nothing to review! Let's learn something new!");
        setTimeout(() => {
          recordScreenComplete('spaced-review');
          setScreen('letter-intro');
        }, 2000);
      }
    };
    load();
  }, [currentProfile?.id]);

  // Generate options when current item changes
  useEffect(() => {
    if (dueItems.length === 0 || currentIndex >= dueItems.length) return;
    const item = dueItems[currentIndex];
    const word = item.value;

    // Build phoneme options: correct letters + distractors
    const correctLetters = word.split('');
    const allLetters = 'abcdefghijklmnopqrstuvwxyz'.split('');
    const distractors = allLetters
      .filter((l) => !correctLetters.includes(l))
      .sort(() => Math.random() - 0.5)
      .slice(0, 4 - correctLetters.length);

    const shuffled = [...new Set([...correctLetters, ...distractors])]
      .sort(() => Math.random() - 0.5)
      .slice(0, 4);

    setOptions(shuffled);
    setAnswered(false);
  }, [currentIndex, dueItems]);

  const currentItem = dueItems[currentIndex];

  const handleCorrect = useCallback(async () => {
    if (!currentItem || answered) return;
    setAnswered(true);

    playUI('correct');
    vibrate('correct');
    setShowConfetti(true);
    setCharacterState('celebrate');
    setCharacterSpeech('Great job!');
    recordItemReview(true);

    const updated = await recordCorrectAnswer(currentItem);
    setDueItems((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));

    setTimeout(() => {
      setShowConfetti(false);
      setCharacterState('idle');
      setCharacterSpeech(undefined);
      advanceOrFinish();
    }, 1500);
  }, [currentItem, answered]);

  const handleIncorrect = useCallback(async () => {
    if (!currentItem || answered) return;
    setAnswered(true);

    playUI('wrong');
    vibrate('wrong');
    setCharacterState('encourage');
    setCharacterSpeech("Let's try again!");
    recordItemReview(false);

    await recordIncorrectAnswer(currentItem);

    setTimeout(() => {
      setCharacterState('idle');
      setCharacterSpeech(undefined);
      setAnswered(false); // Allow retry
    }, 1500);
  }, [currentItem, answered]);

  const handleSkip = () => {
    playUI('tap');
    recordSkip();
    setSkippedCount((p) => p + 1);
    if (skippedCount >= 2) {
      // After 3 skips, move on
      advanceOrFinish();
    } else {
      advanceOrFinish();
    }
  };

  const advanceOrFinish = () => {
    if (currentIndex < dueItems.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      // Spaced review complete — advance to next screen
      recordScreenComplete('spaced-review');
      setScreen('letter-intro');
    }
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-gradient-sunrise">
        <motion.p
          className="text-body-lg text-ink-muted font-display"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          Loading review...
        </motion.p>
      </div>
    );
  }

  if (dueItems.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-gradient-sunrise p-8">
        <CoReaderCharacter state="celebrate" size={100} speechBubble={characterSpeech} showBubble />
        <motion.p
          className="text-body-lg text-ink text-center mt-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          All caught up! Moving to today's lesson...
        </motion.p>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gradient-sunrise">
      <ConfettiBurst active={showConfetti} intensity="small" />

      {/* Progress bar */}
      <div className="px-6 pt-4">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-sm text-ink-muted font-display">Review</span>
          <span className="text-sm font-bold text-ink-dark">
            {currentIndex + 1}/{dueItems.length}
          </span>
        </div>
        <div className="w-full h-2 bg-white/40 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-accent-primary rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${((currentIndex + 1) / dueItems.length) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Main content area */}
      <div className="flex-1 flex flex-col items-center justify-center gap-6 px-6">
        <AnimatePresence mode="wait">
          {currentItem && (
            <motion.div
              key={currentItem.id}
              initial={{ x: 100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -100, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="w-full max-w-sm"
            >
              {/* Flashcard */}
              <motion.div
                className="bg-white rounded-card shadow-card p-8 text-center mb-6"
                whileTap={{ scale: 0.98 }}
                onClick={() => speakWord(currentItem.value)}
              >
                <p className="text-phoneme-md font-display font-bold tracking-wide">
                  {currentItem.value.split('').map((letter, i) => (
                    <span key={i} style={{ color: getLetterColor(letter) }}>
                      {letter}
                    </span>
                  ))}
                </p>
                <p className="text-sm text-ink-muted mt-3">Tap to hear</p>
                <MasteryStars score={currentItem.score} size={24} showScore className="justify-center mt-3" />
              </motion.div>

              {/* Phoneme options */}
              <div className="grid grid-cols-4 gap-3">
                {options.map((letter) => {
                  const isCorrect = currentItem.value.includes(letter);
                  return (
                    <PhonemeTile
                      key={letter}
                      letter={letter}
                      size="md"
                      speakOnTap={false}
                      onTap={() => {
                        if (isCorrect) {
                          handleCorrect();
                        } else {
                          handleIncorrect();
                        }
                      }}
                      disabled={answered}
                    />
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom area with character and skip */}
      <div className="flex items-end justify-between px-6 pb-6">
        <CoReaderCharacter
          state={characterState}
          size={60}
          speechBubble={characterSpeech}
          showBubble
        />
        <motion.button
          className="flex items-center gap-2 px-4 py-2 text-sm text-ink-muted font-display rounded-pill hover:bg-white/30 transition-colors"
          whileTap={{ scale: 0.95 }}
          onClick={handleSkip}
        >
          <SkipForward size={16} />
          Skip
        </motion.button>
      </div>
    </div>
  );
}
