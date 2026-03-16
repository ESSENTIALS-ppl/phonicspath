/**
 * LetterIntro.tsx — New Sound Introduction (Screen 2)
 *
 * Full-screen animated letter card with:
 * - Large letter in vowel color (96px)
 * - Key word with animated illustration
 * - "Hear It" button for phoneme pronunciation
 * - "Trace It" with finger tracing path
 * - Mouth shape description
 *
 * Duration: ~3 minutes
 */

import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, Pencil, ArrowRight, Mic } from 'lucide-react';
import { useAppStore } from '@/stores/useAppStore';
import { useAudio } from '@/hooks/useAudio';
import { useHaptic } from '@/hooks/useHaptic';
import { useDeviceOrientation } from '@/hooks/useDeviceOrientation';
import { getUnitById, getUnitVowelColor } from '@/data/phonicsUnits';
import { getPhonemeSpeech } from '@/data/audioMap';
import { CoReaderCharacter } from '@/components/shared/CoReaderCharacter';
import { ConfettiBurst } from '@/components/shared/ConfettiBurst';

type IntroStep = 'see' | 'hear' | 'trace' | 'say';

export function LetterIntro() {
  const { activeUnitId, setScreen, recordScreenComplete } = useAppStore();
  const { playUI, speakPhoneme, speakCharacter } = useAudio();
  const { vibrate } = useHaptic();
  const { x, y } = useDeviceOrientation({ maxOffset: 8 });

  const [currentPhonemeIndex, setCurrentPhonemeIndex] = useState(0);
  const [step, setStep] = useState<IntroStep>('see');
  const [isTracing, setIsTracing] = useState(false);
  const [traceComplete, setTraceComplete] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [saidIt, setSaidIt] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const unit = getUnitById(activeUnitId);
  if (!unit) return null;

  const phoneme = unit.phonemes[currentPhonemeIndex];
  if (!phoneme) {
    // All phonemes introduced — move to blend builder
    recordScreenComplete('letter-intro');
    setScreen('blend-builder');
    return null;
  }

  const vowelColor = getUnitVowelColor(activeUnitId);
  const letterColor = phoneme.type === 'vowel' ? vowelColor : '#78716C';

  const handleHearIt = () => {
    playUI('tap');
    vibrate('tap');
    speakPhoneme(getPhonemeSpeech(phoneme.display));
    setStep('hear');
  };

  const handleTraceStart = (e: React.TouchEvent | React.MouseEvent) => {
    setIsTracing(true);
    setStep('trace');
    vibrate('trace');

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
    ctx.strokeStyle = letterColor;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  };

  const handleTraceMove = (e: React.TouchEvent | React.MouseEvent) => {
    if (!isTracing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
    vibrate('trace');
  };

  const handleTraceEnd = () => {
    setIsTracing(false);
    setTraceComplete(true);
    playUI('correct');
    vibrate('correct');
    setShowConfetti(true);
    speakCharacter('Great tracing!');
    setTimeout(() => setShowConfetti(false), 2000);
  };

  const handleSayIt = () => {
    playUI('starUp');
    vibrate('tap');
    setSaidIt(true);
    setStep('say');
    speakCharacter("I heard that! You're amazing!");
  };

  const handleNext = () => {
    playUI('navigate');
    vibrate('tap');

    // Reset state for next phoneme
    setStep('see');
    setTraceComplete(false);
    setSaidIt(false);
    setIsTracing(false);

    // Clear canvas
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }

    if (currentPhonemeIndex < unit.phonemes.length - 1) {
      setCurrentPhonemeIndex((prev) => prev + 1);
    } else {
      // All phonemes done — move to blend builder
      recordScreenComplete('letter-intro');
      setScreen('blend-builder');
    }
  };

  return (
    <div className={`h-full flex flex-col ${unit.gradientClass}`}>
      <ConfettiBurst active={showConfetti} intensity="small" />

      {/* Progress indicator */}
      <div className="px-6 pt-4">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-sm text-ink-muted font-display">New Sounds</span>
          <span className="text-sm font-bold text-ink-dark">
            {currentPhonemeIndex + 1}/{Math.min(unit.phonemes.length, 3)}
          </span>
        </div>
        <div className="w-full h-2 bg-white/40 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: letterColor }}
            initial={{ width: 0 }}
            animate={{
              width: `${((currentPhonemeIndex + 1) / Math.min(unit.phonemes.length, 3)) * 100}%`,
            }}
          />
        </div>
      </div>

      {/* Main letter display */}
      <div className="flex-1 flex flex-col items-center justify-center gap-4 px-6">
        {/* Letter card with parallax */}
        <motion.div
          className="relative"
          style={{ transform: `translate(${x}px, ${y}px)` }}
        >
          <motion.div
            className="w-48 h-48 rounded-card bg-white shadow-card flex items-center justify-center relative overflow-hidden"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          >
            {/* Trace canvas overlay */}
            {step === 'trace' && (
              <canvas
                ref={canvasRef}
                width={192}
                height={192}
                className="absolute inset-0 z-10 cursor-crosshair"
                onTouchStart={handleTraceStart}
                onTouchMove={handleTraceMove}
                onTouchEnd={handleTraceEnd}
                onMouseDown={handleTraceStart}
                onMouseMove={handleTraceMove}
                onMouseUp={handleTraceEnd}
              />
            )}

            {/* Letter */}
            <motion.span
              className="font-display font-bold"
              style={{
                fontSize: '96px',
                lineHeight: 1,
                color: letterColor,
                opacity: step === 'trace' ? 0.15 : 1,
              }}
              animate={
                step === 'see'
                  ? { scale: [0.8, 1.1, 1], opacity: [0, 1, 1] }
                  : {}
              }
              transition={{ duration: 0.5 }}
            >
              {phoneme.display}
            </motion.span>
          </motion.div>

          {/* Key word badge */}
          <motion.div
            className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-white rounded-pill px-4 py-1.5 shadow-tile flex items-center gap-2"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <span className="text-lg">{phoneme.keyWordEmoji}</span>
            <span className="text-sm font-display font-semibold text-ink-dark">
              {phoneme.keyWord}
            </span>
          </motion.div>
        </motion.div>

        {/* Mouth description */}
        <motion.p
          className="text-sm text-ink-muted text-center max-w-xs mt-4 leading-relaxed"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          {phoneme.mouthDescription}
        </motion.p>

        {/* Action buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 mt-4">
          <motion.button
            className="btn-primary flex items-center gap-2"
            whileTap={{ scale: 0.95 }}
            onClick={handleHearIt}
          >
            <Volume2 size={20} />
            Hear It
          </motion.button>

          <motion.button
            className={`btn-secondary flex items-center gap-2 ${
              traceComplete ? 'ring-2 ring-success' : ''
            }`}
            whileTap={{ scale: 0.95 }}
            onClick={() => setStep('trace')}
          >
            <Pencil size={20} />
            {traceComplete ? 'Traced!' : 'Trace It'}
          </motion.button>

          <motion.button
            className={`btn-secondary flex items-center gap-2 ${
              saidIt ? 'ring-2 ring-success' : ''
            }`}
            whileTap={{ scale: 0.95 }}
            onClick={handleSayIt}
          >
            <Mic size={20} />
            {saidIt ? 'Said It!' : 'Say It'}
          </motion.button>
        </div>
      </div>

      {/* Bottom area */}
      <div className="flex items-end justify-between px-6 pb-6">
        <CoReaderCharacter state={showConfetti ? 'celebrate' : 'idle'} size={60} />

        <motion.button
          className="btn-primary flex items-center gap-2"
          whileTap={{ scale: 0.95 }}
          onClick={handleNext}
        >
          Next
          <ArrowRight size={20} />
        </motion.button>
      </div>
    </div>
  );
}
