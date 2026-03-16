/**
 * StoryUnlock.tsx — Decodable Story Screen (Screen 5)
 *
 * Only accessible when unit mastery ≥ 80%.
 * Shows a locked state with progress ring when below threshold.
 *
 * When unlocked:
 * - 3-5 sentence decodable story with illustrations
 * - Tap-to-read on each word
 * - Co-reader character with expressions
 * - Celebration sequence on completion
 *
 * Duration: ~3 minutes
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, BookOpen, RotateCcw, Home } from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';
import { useAudio } from '@/hooks/useAudio';
import { useHaptic } from '@/hooks/useHaptic';
import { getUnitById, getUnitVowelColor } from '@/data/phonicsUnits';
import { getUnitAverageMastery } from '@/db/database';
import { MASTERY_UNLOCK_THRESHOLD } from '@/engine/spacedRepetition';
import { LockedDoor } from '@/components/shared/LockedDoor';
import { CoReaderCharacter } from '@/components/shared/CoReaderCharacter';
import { ConfettiBurst } from '@/components/shared/ConfettiBurst';

export function StoryUnlock() {
  const {
    activeUnitId,
    currentProfile,
    setScreen,
    endSession,
    recordScreenComplete,
  } = useAppStore();
  const { playUI, speakWord, speakSentence } = useAudio();
  const { vibrate } = useHaptic();

  const [mastery, setMastery] = useState(0);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [activeWordIndex, setActiveWordIndex] = useState<number | null>(null);
  const [storyComplete, setStoryComplete] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);

  const unit = getUnitById(activeUnitId);
  const vowelColor = getUnitVowelColor(activeUnitId);

  useEffect(() => {
    const check = async () => {
      if (!currentProfile?.id) return;
      const avg = await getUnitAverageMastery(currentProfile.id, activeUnitId);
      setMastery(avg);
      setIsUnlocked(avg >= MASTERY_UNLOCK_THRESHOLD);
      setLoading(false);
    };
    check();
  }, [currentProfile?.id, activeUnitId]);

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

  if (!unit) return null;

  // Locked state
  if (!isUnlocked) {
    return (
      <div className="h-full bg-surface-cream">
        <LockedDoor
          unitTitle={`${unit.title} Story`}
          buildingName={unit.story?.title ?? unit.buildingName}
          previousUnitMastery={mastery}
          themeColor={vowelColor}
          onBack={() => setScreen('phonics-town')}
        />
      </div>
    );
  }

  const story = unit.story;
  if (!story) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-surface-cream p-8">
        <CoReaderCharacter state="think" size={100} speechBubble="Story coming soon!" showBubble />
        <motion.button
          className="btn-primary mt-8"
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            endSession();
            setScreen('phonics-town');
          }}
        >
          Back to Town
        </motion.button>
      </div>
    );
  }

  const currentSentence = story.sentences[currentPage];
  const words = currentSentence?.split(' ') ?? [];
  const isLastPage = currentPage >= story.sentences.length - 1;

  const handleWordTap = (word: string, index: number) => {
    playUI('tap');
    vibrate('tap');
    setActiveWordIndex(index);
    const cleanWord = word.replace(/[^a-zA-Z]/g, '');
    speakWord(cleanWord);
    setTimeout(() => setActiveWordIndex(null), 1500);
  };

  const handleNextPage = () => {
    playUI('navigate');
    vibrate('tap');

    if (isLastPage) {
      // Story complete — celebration!
      setStoryComplete(true);
      setShowConfetti(true);
      setShowCelebration(true);
      playUI('celebrate');
      vibrate('celebrate');
      recordScreenComplete('story-unlock');
    } else {
      setCurrentPage((prev) => prev + 1);
      setActiveWordIndex(null);
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 0) {
      playUI('navigate');
      setCurrentPage((prev) => prev - 1);
      setActiveWordIndex(null);
    }
  };

  const handleDone = () => {
    playUI('navigate');
    endSession();
    setScreen('phonics-town');
  };

  const handleReadAgain = () => {
    playUI('tap');
    setCurrentPage(0);
    setStoryComplete(false);
    setShowCelebration(false);
    setShowConfetti(false);
  };

  // Celebration screen
  if (showCelebration) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-surface-cream p-8">
        <ConfettiBurst active={showConfetti} intensity="large" onComplete={() => setShowConfetti(false)} />

        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          className="text-center"
        >
          <motion.div
            className="text-7xl mb-4"
            animate={{ y: [0, -20, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            ⭐
          </motion.div>
          <h1 className="text-display-lg font-display text-ink-dark mb-2">
            You're a Reader!
          </h1>
          <p className="text-body-lg text-ink-muted mb-2">
            You finished "{story.title}"
          </p>
        </motion.div>

        <CoReaderCharacter state="celebrate" size={100} speechBubble="I'm so proud of you!" showBubble autoSpeak />

        <div className="flex items-center gap-4 mt-8">
          <motion.button
            className="btn-secondary flex items-center gap-2"
            whileTap={{ scale: 0.95 }}
            onClick={handleReadAgain}
          >
            <RotateCcw size={18} />
            Read Again
          </motion.button>
          <motion.button
            className="btn-primary flex items-center gap-2"
            whileTap={{ scale: 0.95 }}
            onClick={handleDone}
          >
            <Home size={18} />
            Done
          </motion.button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-surface-cream">
      {/* Story header */}
      <div className="px-6 pt-4 pb-2">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <BookOpen size={18} style={{ color: vowelColor }} />
            <span className="text-sm font-display font-bold text-ink-dark">
              {story.title}
            </span>
          </div>
          <span className="text-sm text-ink-muted">
            {currentPage + 1}/{story.sentences.length}
          </span>
        </div>
        <div className="w-full h-2 bg-white/40 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: vowelColor }}
            animate={{
              width: `${((currentPage + 1) / story.sentences.length) * 100}%`,
            }}
          />
        </div>
      </div>

      {/* Story page */}
      <div className="flex-1 flex flex-col items-center justify-center px-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, x: 80 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -80 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="w-full max-w-sm"
          >
            {/* Illustration description */}
            <div
              className="w-full h-40 rounded-card mb-6 flex items-center justify-center text-center p-6"
              style={{ backgroundColor: `${vowelColor}15` }}
            >
              <p className="text-sm text-ink-muted font-display italic">
                {story.illustrations[currentPage]}
              </p>
            </div>

            {/* Story text */}
            <div className="reading-area">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-3">
                {words.map((word, i) => {
                  const isActive = activeWordIndex === i;
                  return (
                    <motion.button
                      key={i}
                      className={`text-reading font-display tracking-reading px-1 py-0.5 rounded-child transition-all ${
                        isActive ? '' : 'hover:bg-surface-warm'
                      }`}
                      style={
                        isActive
                          ? { backgroundColor: `${vowelColor}20`, color: vowelColor }
                          : { color: '#1C1917' }
                      }
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleWordTap(word, i)}
                    >
                      {word}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <div className="flex items-end justify-between px-6 pb-6">
        <div className="flex items-center gap-2">
          {currentPage > 0 && (
            <motion.button
              className="w-10 h-10 rounded-full bg-surface-warm flex items-center justify-center"
              whileTap={{ scale: 0.9 }}
              onClick={handlePrevPage}
              aria-label="Previous page"
            >
              <ArrowLeft size={20} className="text-ink-muted" />
            </motion.button>
          )}
          <CoReaderCharacter state="read" size={50} />
        </div>

        <motion.button
          className="btn-primary flex items-center gap-2"
          whileTap={{ scale: 0.95 }}
          onClick={handleNextPage}
        >
          {isLastPage ? 'Finish!' : 'Next'}
          <ArrowRight size={20} />
        </motion.button>
      </div>
    </div>
  );
}
