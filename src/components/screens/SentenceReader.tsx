/**
 * SentenceReader.tsx — Decodable Sentence Reader (Screen 4)
 *
 * Clean white reading area with large, well-spaced text.
 * 5 sentences on swipeable pages with:
 * - Tap any word for pronunciation + highlight
 * - "Read to Me" karaoke-style word highlighting
 * - "My Turn" independent reading mode
 * - Picture-match comprehension question at end
 *
 * Duration: ~4 minutes
 */

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, BookOpen, ArrowRight, ArrowLeft, CheckCircle } from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';
import { useAudio } from '@/hooks/useAudio';
import { useHaptic } from '@/hooks/useHaptic';
import { getUnitById, getLetterColor, getUnitVowelColor } from '@/data/phonicsUnits';
import { CoReaderCharacter } from '@/components/shared/CoReaderCharacter';
import { ConfettiBurst } from '@/components/shared/ConfettiBurst';

type ReaderMode = 'listen' | 'independent';

export function SentenceReader() {
  const { activeUnitId, setScreen, recordScreenComplete } = useAppStore();
  const { playUI, speakWord, speakSentence } = useAudio();
  const { vibrate } = useHaptic();

  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);
  const [mode, setMode] = useState<ReaderMode>('listen');
  const [activeWordIndex, setActiveWordIndex] = useState<number | null>(null);
  const [isReading, setIsReading] = useState(false);
  const [showComprehension, setShowComprehension] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [characterState, setCharacterState] = useState<'idle' | 'celebrate' | 'read'>('read');

  const unit = getUnitById(activeUnitId);
  if (!unit || unit.sentences.length === 0) {
    recordScreenComplete('sentence-reader');
    setScreen('story-unlock');
    return null;
  }

  const currentSentence = unit.sentences[currentSentenceIndex];
  const vowelColor = getUnitVowelColor(activeUnitId);
  const isLastSentence = currentSentenceIndex >= unit.sentences.length - 1;

  const handleWordTap = (word: string, index: number) => {
    playUI('tap');
    vibrate('tap');
    setActiveWordIndex(index);
    const cleanWord = word.replace(/[^a-zA-Z]/g, '');
    speakWord(cleanWord);
    setTimeout(() => setActiveWordIndex(null), 1500);
  };

  const handleReadToMe = () => {
    playUI('tap');
    setIsReading(true);
    setMode('listen');

    speakSentence(
      currentSentence.text,
      (wordIndex) => setActiveWordIndex(wordIndex),
      () => {
        setIsReading(false);
        setActiveWordIndex(null);
      }
    );
  };

  const handleMyTurn = () => {
    playUI('tap');
    setMode('independent');
    setActiveWordIndex(null);
  };

  const handleNextSentence = () => {
    playUI('navigate');
    vibrate('tap');

    if (isLastSentence) {
      // Show comprehension question if available
      if (unit.comprehension) {
        setShowComprehension(true);
      } else {
        recordScreenComplete('sentence-reader');
        setScreen('story-unlock');
      }
    } else {
      setCurrentSentenceIndex((prev) => prev + 1);
      setMode('listen');
      setActiveWordIndex(null);
    }
  };

  const handlePrevSentence = () => {
    if (currentSentenceIndex > 0) {
      playUI('navigate');
      setCurrentSentenceIndex((prev) => prev - 1);
      setMode('listen');
      setActiveWordIndex(null);
    }
  };

  const handleComprehensionAnswer = (index: number) => {
    setSelectedAnswer(index);
    if (unit.comprehension && index === unit.comprehension.correctIndex) {
      playUI('celebrate');
      vibrate('celebrate');
      setShowConfetti(true);
      setCharacterState('celebrate');
      setTimeout(() => {
        setShowConfetti(false);
        recordScreenComplete('sentence-reader');
        setScreen('story-unlock');
      }, 2500);
    } else {
      playUI('wrong');
      vibrate('wrong');
      setSelectedAnswer(null); // Allow retry
    }
  };

  return (
    <div className="h-full flex flex-col bg-surface-cream">
      <ConfettiBurst active={showConfetti} intensity="medium" />

      {/* Header */}
      <div className="px-6 pt-4 pb-2">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <BookOpen size={18} style={{ color: vowelColor }} />
            <span className="text-sm font-display font-semibold text-ink-dark">
              Reading Time
            </span>
          </div>
          <span className="text-sm text-ink-muted">
            {showComprehension
              ? 'Question'
              : `${currentSentenceIndex + 1}/${unit.sentences.length}`}
          </span>
        </div>
        <div className="w-full h-2 bg-white/40 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: vowelColor }}
            animate={{
              width: `${
                showComprehension
                  ? 100
                  : ((currentSentenceIndex + 1) / unit.sentences.length) * 100
              }%`,
            }}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {showComprehension && unit.comprehension ? (
          /* ── Comprehension Question ─────────────── */
          <motion.div
            key="comprehension"
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            className="flex-1 flex flex-col items-center justify-center px-6 gap-6"
          >
            <div className="reading-area w-full max-w-sm text-center">
              <p className="text-body-lg font-display font-semibold text-ink-dark mb-6">
                {unit.comprehension.question}
              </p>

              <div className="flex flex-col gap-3">
                {unit.comprehension.options.map((option, i) => (
                  <motion.button
                    key={i}
                    className={`w-full px-6 py-4 rounded-child text-body-md font-display text-left transition-all ${
                      selectedAnswer === i && i === unit.comprehension!.correctIndex
                        ? 'bg-success/20 border-2 border-success text-success'
                        : 'bg-surface-warm hover:bg-surface-paper border-2 border-transparent'
                    }`}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleComprehensionAnswer(i)}
                  >
                    <span className="flex items-center gap-3">
                      <span
                        className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
                        style={{ backgroundColor: `${vowelColor}20`, color: vowelColor }}
                      >
                        {String.fromCharCode(65 + i)}
                      </span>
                      {option}
                    </span>
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        ) : (
          /* ── Sentence Display ───────────────────── */
          <motion.div
            key={`sentence-${currentSentenceIndex}`}
            initial={{ opacity: 0, x: 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -100 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="flex-1 flex flex-col items-center justify-center px-6"
          >
            {/* Reading area — book-like frame */}
            <div className="reading-area w-full max-w-sm relative">
              {/* Book frame decoration */}
              <div className="absolute -top-2 -left-2 -right-2 -bottom-2 border-2 border-ink-light/10 rounded-card -z-10" />

              {/* Sentence text with tappable words */}
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-3 justify-center min-h-[80px]">
                {currentSentence.words.map((word, i) => {
                  const isActive = activeWordIndex === i;
                  const cleanWord = word.replace(/[^a-zA-Z]/g, '');

                  return (
                    <motion.button
                      key={i}
                      className={`text-reading font-display tracking-reading px-1 py-0.5 rounded-child transition-all ${
                        isActive
                          ? 'scale-110'
                          : 'hover:bg-surface-warm'
                      }`}
                      style={
                        isActive
                          ? { backgroundColor: `${vowelColor}20`, color: vowelColor }
                          : { color: '#1C1917' }
                      }
                      whileTap={{ scale: 0.95 }}
                      animate={isActive ? { scale: 1.1 } : { scale: 1 }}
                      onClick={() => handleWordTap(word, i)}
                    >
                      {word}
                    </motion.button>
                  );
                })}
              </div>

              {/* Mode indicator */}
              <div className="mt-6 text-center">
                {mode === 'listen' ? (
                  <p className="text-xs text-ink-light">
                    Tap any word to hear it
                  </p>
                ) : (
                  <p className="text-xs text-success font-semibold flex items-center justify-center gap-1">
                    <CheckCircle size={14} />
                    Your turn — read it yourself!
                  </p>
                )}
              </div>
            </div>

            {/* Read to Me / My Turn buttons */}
            <div className="flex items-center gap-3 mt-6">
              <motion.button
                className={`btn-pill text-sm flex items-center gap-2 ${
                  mode === 'listen' ? 'bg-accent-primary text-white' : 'bg-surface-warm text-ink'
                }`}
                whileTap={{ scale: 0.95 }}
                onClick={handleReadToMe}
                disabled={isReading}
              >
                <Volume2 size={16} />
                Read to Me
              </motion.button>

              <motion.button
                className={`btn-pill text-sm flex items-center gap-2 ${
                  mode === 'independent' ? 'bg-success text-white' : 'bg-surface-warm text-ink'
                }`}
                whileTap={{ scale: 0.95 }}
                onClick={handleMyTurn}
              >
                <BookOpen size={16} />
                My Turn
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex items-end justify-between px-6 pb-6">
        <div className="flex items-center gap-2">
          {currentSentenceIndex > 0 && !showComprehension && (
            <motion.button
              className="w-10 h-10 rounded-full bg-surface-warm flex items-center justify-center"
              whileTap={{ scale: 0.9 }}
              onClick={handlePrevSentence}
              aria-label="Previous sentence"
            >
              <ArrowLeft size={20} className="text-ink-muted" />
            </motion.button>
          )}
          <CoReaderCharacter state={characterState} size={50} />
        </div>

        {!showComprehension && (
          <motion.button
            className="btn-primary flex items-center gap-2"
            whileTap={{ scale: 0.95 }}
            onClick={handleNextSentence}
          >
            {isLastSentence ? 'Check' : 'Next'}
            <ArrowRight size={20} />
          </motion.button>
        )}
      </div>
    </div>
  );
}
