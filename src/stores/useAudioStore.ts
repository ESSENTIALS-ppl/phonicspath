/**
 * useAudioStore.ts — Audio Layer Management (Zustand)
 *
 * Manages 4 independent audio layers:
 * 1. Ambient — Background music (per zone)
 * 2. Phoneme — Clear phoneme pronunciations
 * 3. UI — Feedback tones (tap, correct, incorrect)
 * 4. Character — Co-reader voice lines
 *
 * Each layer has independent volume and mute controls.
 * Master volume affects all layers proportionally.
 */

import { create } from 'zustand';

/* ── Types ───────────────────────────────────────────────── */

export type AudioLayer = 'ambient' | 'phoneme' | 'ui' | 'character';

interface AudioLayerState {
  volume: number; // 0–1
  muted: boolean;
}

interface AudioState {
  /* Master volume */
  masterVolume: number;
  setMasterVolume: (volume: number) => void;

  /* Per-layer state */
  layers: Record<AudioLayer, AudioLayerState>;
  setLayerVolume: (layer: AudioLayer, volume: number) => void;
  toggleLayerMute: (layer: AudioLayer) => void;
  setLayerMuted: (layer: AudioLayer, muted: boolean) => void;

  /* Computed effective volume for a layer */
  getEffectiveVolume: (layer: AudioLayer) => number;

  /* Global mute */
  globalMuted: boolean;
  toggleGlobalMute: () => void;
}

/* ── Store ───────────────────────────────────────────────── */

export const useAudioStore = create<AudioState>((set, get) => ({
  masterVolume: 0.7,

  setMasterVolume: (volume) => set({ masterVolume: Math.max(0, Math.min(1, volume)) }),

  layers: {
    ambient: { volume: 0.3, muted: false },
    phoneme: { volume: 0.9, muted: false },
    ui: { volume: 0.5, muted: false },
    character: { volume: 0.8, muted: false },
  },

  setLayerVolume: (layer, volume) =>
    set((state) => ({
      layers: {
        ...state.layers,
        [layer]: { ...state.layers[layer], volume: Math.max(0, Math.min(1, volume)) },
      },
    })),

  toggleLayerMute: (layer) =>
    set((state) => ({
      layers: {
        ...state.layers,
        [layer]: { ...state.layers[layer], muted: !state.layers[layer].muted },
      },
    })),

  setLayerMuted: (layer, muted) =>
    set((state) => ({
      layers: {
        ...state.layers,
        [layer]: { ...state.layers[layer], muted },
      },
    })),

  getEffectiveVolume: (layer) => {
    const state = get();
    if (state.globalMuted || state.layers[layer].muted) return 0;
    return state.masterVolume * state.layers[layer].volume;
  },

  globalMuted: false,

  toggleGlobalMute: () => set((state) => ({ globalMuted: !state.globalMuted })),
}));
