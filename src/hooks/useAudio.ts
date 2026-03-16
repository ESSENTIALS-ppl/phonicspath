/**
 * useAudio.ts — Audio Playback Hook
 *
 * Manages layered audio playback using the Web Speech API
 * for phoneme pronunciation and character voice lines.
 *
 * Audio layers:
 * 1. Ambient — Background music (loops, auto-reduces during phoneme audio)
 * 2. Phoneme — Clear phoneme/word pronunciations
 * 3. UI — Feedback tones (synthesized pentatonic scale)
 * 4. Character — Co-reader voice lines
 */

import { useCallback, useRef } from 'react';
import { useAudioStore } from '@/stores/useAudioStore';

/* ── Pentatonic scale for UI sounds ──────────────────────── */
/* C major pentatonic so all tones harmonize regardless of order */
const PENTATONIC_FREQS = [523.25, 587.33, 659.25, 783.99, 880.0]; // C5, D5, E5, G5, A5

/* ── Audio Context singleton ─────────────────────────────── */
let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

/* ── Tone synthesis ──────────────────────────────────────── */

function playTone(frequency: number, duration: number, volume: number, type: OscillatorType = 'sine') {
  try {
    const ctx = getAudioContext();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);

    // Soft attack and release to avoid clicks
    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(volume * 0.3, ctx.currentTime + 0.02);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + duration);
  } catch {
    // Silently fail
  }
}

/* ── UI Sound Effects ────────────────────────────────────── */

const UI_SOUNDS = {
  /** Soft pop for tap feedback */
  tap: (volume: number) => {
    playTone(PENTATONIC_FREQS[0], 0.1, volume, 'sine');
  },

  /** Warm chime for correct answer — ascending two notes */
  correct: (volume: number) => {
    playTone(PENTATONIC_FREQS[2], 0.15, volume, 'sine');
    setTimeout(() => playTone(PENTATONIC_FREQS[4], 0.3, volume, 'sine'), 100);
  },

  /** Gentle low tone for wrong answer — single soft note */
  wrong: (volume: number) => {
    playTone(330, 0.2, volume * 0.5, 'sine');
  },

  /** Satisfying click for drop/snap */
  drop: (volume: number) => {
    playTone(PENTATONIC_FREQS[3], 0.08, volume, 'triangle');
  },

  /** Whoosh for drag — quick frequency sweep */
  whoosh: (volume: number) => {
    try {
      const ctx = getAudioContext();
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(400, ctx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.15);

      gainNode.gain.setValueAtTime(volume * 0.15, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);
      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + 0.15);
    } catch {
      // Silently fail
    }
  },

  /** Celebration fanfare — ascending arpeggio */
  celebrate: (volume: number) => {
    PENTATONIC_FREQS.forEach((freq, i) => {
      setTimeout(() => playTone(freq, 0.3, volume, 'sine'), i * 80);
    });
  },

  /** Star level up — shimmery ascending */
  starUp: (volume: number) => {
    playTone(PENTATONIC_FREQS[0], 0.2, volume, 'sine');
    setTimeout(() => playTone(PENTATONIC_FREQS[2], 0.2, volume, 'sine'), 120);
    setTimeout(() => playTone(PENTATONIC_FREQS[4], 0.4, volume, 'sine'), 240);
  },

  /** Navigation transition — subtle sweep */
  navigate: (volume: number) => {
    playTone(PENTATONIC_FREQS[1], 0.1, volume * 0.4, 'sine');
  },
} as const;

type UISoundName = keyof typeof UI_SOUNDS;

/* ── Speech Synthesis ────────────────────────────────────── */

function speak(
  text: string,
  options: {
    rate?: number;
    pitch?: number;
    volume?: number;
    onEnd?: () => void;
  } = {}
): SpeechSynthesisUtterance | null {
  if (typeof window === 'undefined' || !window.speechSynthesis) return null;

  // Cancel any current speech
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = options.rate ?? 0.85; // Slightly slow for children
  utterance.pitch = options.pitch ?? 1.1; // Slightly higher for friendly feel
  utterance.volume = options.volume ?? 0.9;
  utterance.lang = 'en-US';

  if (options.onEnd) {
    utterance.onend = options.onEnd;
  }

  // Try to select a clear, friendly voice
  const voices = window.speechSynthesis.getVoices();
  const preferred = voices.find(
    (v) => v.lang === 'en-US' && (v.name.includes('Samantha') || v.name.includes('Google'))
  );
  if (preferred) utterance.voice = preferred;

  window.speechSynthesis.speak(utterance);
  return utterance;
}

/* ── Hook ────────────────────────────────────────────────── */

export function useAudio() {
  const { getEffectiveVolume } = useAudioStore();
  const currentSpeech = useRef<SpeechSynthesisUtterance | null>(null);

  /** Play a UI sound effect */
  const playUI = useCallback(
    (sound: UISoundName) => {
      const volume = getEffectiveVolume('ui');
      if (volume <= 0) return;
      UI_SOUNDS[sound](volume);
    },
    [getEffectiveVolume]
  );

  /** Speak a phoneme clearly */
  const speakPhoneme = useCallback(
    (phoneme: string, onEnd?: () => void) => {
      const volume = getEffectiveVolume('phoneme');
      if (volume <= 0) return;
      currentSpeech.current = speak(phoneme, {
        rate: 0.7,
        pitch: 1.0,
        volume,
        onEnd,
      });
    },
    [getEffectiveVolume]
  );

  /** Speak a word clearly */
  const speakWord = useCallback(
    (word: string, onEnd?: () => void) => {
      const volume = getEffectiveVolume('phoneme');
      if (volume <= 0) return;
      currentSpeech.current = speak(word, {
        rate: 0.8,
        pitch: 1.0,
        volume,
        onEnd,
      });
    },
    [getEffectiveVolume]
  );

  /** Speak a sentence with optional word-by-word callback */
  const speakSentence = useCallback(
    (sentence: string, onWordBoundary?: (wordIndex: number) => void, onEnd?: () => void) => {
      const volume = getEffectiveVolume('phoneme');
      if (volume <= 0) return;

      const utterance = speak(sentence, {
        rate: 0.75,
        pitch: 1.05,
        volume,
        onEnd,
      });

      if (utterance && onWordBoundary) {
        let wordIndex = 0;
        utterance.onboundary = (event) => {
          if (event.name === 'word') {
            onWordBoundary(wordIndex);
            wordIndex++;
          }
        };
      }
    },
    [getEffectiveVolume]
  );

  /** Character voice line */
  const speakCharacter = useCallback(
    (line: string, onEnd?: () => void) => {
      const volume = getEffectiveVolume('character');
      if (volume <= 0) return;
      currentSpeech.current = speak(line, {
        rate: 0.9,
        pitch: 1.2,
        volume,
        onEnd,
      });
    },
    [getEffectiveVolume]
  );

  /** Stop all speech */
  const stopSpeech = useCallback(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  }, []);

  return {
    playUI,
    speakPhoneme,
    speakWord,
    speakSentence,
    speakCharacter,
    stopSpeech,
  };
}
