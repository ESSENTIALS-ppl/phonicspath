/**
 * BlendBuilder.tsx — Word Building Activity (Screen 3)
 *
 * Split screen: phoneme tile tray at bottom, word-building zone at top.
 * Child taps phoneme tiles to fill Elkonin boxes and build words.
 *
 * Features:
 * - Color-coded phoneme chips with 3D shadow
 * - Snap animation with click sound + haptic pulse
 * - Word illustration appears on completion
 * - 6 words per unit, 2-attempt tolerance before hint
 *
 * Duration: ~4 minutes
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, RotateCcw, Lightbulb } from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';
import { useAudio } from '@/hooks/useAudio';
import { useHaptic } from '@/hooks/useHaptic';
import { getUnitById, getUnitVowelColor, getLetterColor } from '@/data/phonicsUnits';
import { getOrCreateMasteryItem } from '@/db/database';
import { recordCorrectAnswer, recordIncorrectAnswer } from '@/engine/spacedRepetition';
import { ElkoninBoxes } from '@/components/shared/ElkoninBoxes';
import { PhonemeTile } from '@/components/shared/PhonemeTile';
import { CoReaderCharacter } from '@/components/shared/CoReaderCharacter';
import { ConfettiBurst } from '@/components/shared/ConfettiBurst';

export function BlendBuilder() {
  const { activeUnitId, currentProfile, setScreen, recordItemReview, recordScreenComplete } = useAppStore();
  const { playUI, speakWord } = useAudio();
  const { vibrate } = useHaptic();

  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [filledBoxes, setFilledBoxes] = useState<(string | null)[]>([]);
  const [currentBoxIndex, setCurrentBoxIndex] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [wordComplete, setWordComplete] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [completedWords, setCompletedWords] = useState<Set<string>>(new Set());
  const [characterState, setCharacterState] = useState<'idle' | 'celebrate' | 'encourage'>('idle');
  const [characterSpeech, setCharacterSpeech] = useState<string | undefined>(undefined);

  const unit = getUnitById(activeUnitId);
  if (!unit || unit.words.length === 0) {
    recordScreenComplete('blend-builder');
    setScreen('sentence-reader');
    return null;
  }

  const currentWord = unit.words[currentWordIndex];
  const vowelColor = getUnitVowelColor(activeUnitId);

  // Initialize filled boxes for current word
  useEffect(() => {
    if (currentWord) {
      setFilledBoxes(new Array(currentWord.phonemes.length).fill(null));
      setCurrentBoxIndex(0);
      setAttempts(0);
      setShowHint(false);
      setWordComplete(false);
    }
  }, [currentWordIndex]);

  // Available tiles — all letters from current word + some distractors
  const availableTiles = (() => {
    if (!currentWord) return [];
    const wordLetters = currentWord.phonemes;
    const distractors = ['d', 'g', 'h', 'l', 'p', 'r']
      .filter((l) => !wordLetters.includes(l))
      .slice(0, 3);
    const all = [...wordLetters, ...distractors];
    return all.sort(() => Math.random() - 0.5);
  })();

  const handleTileTap = useCallback(
    async (letter: string) => {
      if (wordComplete || !currentWord) return;

      const nextEmptyIndex = filledBoxes.findIndex((b) => b === null);
      if (nextEmptyIndex === -1) return;

      const expectedLetter = currentWord.phonemes[nextEmptyIndex];
      const isCorrect = letter === expectedLetter;

      if (isCorrect) {
        playUI('drop');
        vibrate('drop');

        const newFilled = [...filledBoxes];
        newFilled[nextEmptyIndex] = letter;
        setFilledBoxes(newFilled);
        setCurrentBoxIndex(nextEmptyIndex + 1);

        // Check if word is complete
        if (newFilled.every((b) => b !== null)) {
          setWordComplete(true);
          setShowConfetti(true);
          setCharacterState('celebrate');
          setCharacterSpeech('Great job!');
          playUI('celebrate');
          vibrate('celebrate');
          speakWord(currentWord.word);

          // Record mastery
          if (currentProfile?.id) {
            const item = await getOrCreateMasteryItem(
              currentProfile.id,
              'word',
              currentWord.word,
              activeUnitId
            );
            await recordCorrectAnswer(item);
          }
          recordItemReview(true);
          setCompletedWords((prev) => new Set(prev).add(currentWord.word));

          setTimeout(() => {
            setShowConfetti(false);
            setCharacterState('idle');
            setCharacterSpeech(undefined);
          }, 2000);
        }
      } else {
        playUI('wrong');
        vibrate('wrong');
        setAttempts((prev) => prev + 1);
        setCharacterState('encourage');
        setCharacterSpeech("Let's try again!");
        recordItemReview(false);

        if (currentProfile?.id) {
          const item = await getOrCreateMasteryItem(
            currentProfile.id,
            'word',
            currentWord.word,
            activeUnitId
          );
          await recordIncorrectAnswer(item);
        }

        // Show hint after 2 failed attempts
        if (attempts >= 1) {
          setShowHint(true);
        }

        setTimeout(() => {
          setCharacterState('idle');
          setCharacterSpeech(undefined);
        }, 1500);
      }
    },
    [filledBoxes, currentWord, wordComplete, attempts, currentProfile?.id, activeUnitId]
  );

  const handleReset = () => {
    playUI('tap');
    if (currentWord) {
      setFilledBoxes(new Array(currentWord.phonemes.length).fill(null));
      setCurrentBoxIndex(0);
    }
  };

  const handleNextWord = () => {
    playUI('navigate');
    vibrate('tap');

    if (currentWordIndex < unit.words.length - 1) {
      setCurrentWordIndex((prev) => prev + 1);
    } else {
      // All words done — move to sentence reader
      recordScreenComplete('blend-builder');
      setScreen('sentence-reader');
    }
  };

  if (!currentWord) return null;

  return (
    <div className="h-full flex flex-col bg-craft-paper">
      <ConfettiBurst active={showConfetti} intensity="small" />

      {/* Header with progress */}
      <div className="px-6 pt-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-ink-muted font-display">Build Words</span>
          <span className="text-sm font-bold text-ink-dark">
            {currentWordIndex + 1}/{unit.words.length}
          </span>
        </div>
        <div className="w-full h-2 bg-white/40 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: vowelColor }}
            animate={{
              width: `${((currentWordIndex + 1) / unit.words.length) * 100}%`,
            }}
          />
        </div>

        {/* Word grid showing progress */}
        <div className="flex flex-wrap gap-2 mt-3">
          {unit.words.map((w, i) => (
            <span
              key={w.word}
              className={`text-xs px-2 py-1 rounded-pill font-display ${
                completedWords.has(w.word)
                  ? 'bg-success/20 text-success font-bold'
                  : i === currentWordIndex
                  ? 'bg-white text-ink-dark font-bold shadow-tile'
                  : 'bg-white/30 text-ink-light'
              }`}
            >
              {completedWords.has(w.word) ? w.word : '???'}
            </span>
          ))}
        </div>
      </div>

      {/* Word building area */}
      <div className="flex-1 flex flex-col items-center justify-center gap-8 px-6">
        {/* Target word prompt */}
        <motion.button
          className="bg-white rounded-card px-6 py-3 shadow-card"
          whileTap={{ scale: 0.98 }}
          onClick={() => speakWord(currentWord.word)}
        >
          <span className="text-sm text-ink-muted">Tap to hear: </span>
          <span className="text-body-lg font-display font-bold" style={{ color: vowelColor }}>
            🔊 {wordComplete ? currentWord.word : '???'}
          </span>
        </motion.button>

        {/* Elkonin boxes */}
        <ElkoninBoxes
          word={currentWord.word}
          phonemes={currentWord.phonemes}
          filledBoxes={filledBoxes}
          showWord={wordComplete}
          size="lg"
        />

        {/* Hint display */}
        <AnimatePresence>
          {showHint && !wordComplete && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-2 px-4 py-2 bg-warning/20 rounded-pill"
            >
              <Lightbulb size={16} className="text-warning" />
              <span className="text-sm text-ink font-display">
                Next letter: <strong style={{ color: getLetterColor(currentWord.phonemes[currentBoxIndex] ?? 'a') }}>
                  {currentWord.phonemes[currentBoxIndex]}
                </strong>
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Word illustration on completion */}
        <AnimatePresence>
          {wordComplete && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center"
            >
              <p className="text-sm text-ink-muted font-display">
                {currentWord.illustration}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Phoneme tile tray */}
      <div className="px-6 pb-4">
        <div className="flex flex-wrap items-center justify-center gap-3 mb-4">
          {availableTiles.map((letter, i) => (
            <PhonemeTile
              key={`${letter}-${i}`}
              letter={letter}
              size="md"
              speakOnTap={false}
              onTap={() => handleTileTap(letter)}
              disabled={wordComplete}
            />
          ))}
        </div>

        {/* Action buttons */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <motion.button
              className="flex items-center gap-1 px-3 py-2 text-sm text-ink-muted rounded-pill hover:bg-white/30"
              whileTap={{ scale: 0.95 }}
              onClick={handleReset}
              aria-label="Reset"
            >
              <RotateCcw size={16} />
              Reset
            </motion.button>

            <CoReaderCharacter state={characterState} size={50} speechBubble={characterSpeech} showBubble />
          </div>

          {wordComplete && (
            <motion.button
              className="btn-primary flex items-center gap-2"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleNextWord}
            >
              Next
              <ArrowRight size={20} />
            </motion.button>
          )}
        </div>
      </div>
    </div>
  );
}
