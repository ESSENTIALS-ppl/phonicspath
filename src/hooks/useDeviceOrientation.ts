/**
 * useDeviceOrientation.ts — Device Orientation Hook
 *
 * Provides subtle parallax depth movement based on device tilt.
 * Used for background layers and letter cards to create a
 * sense of depth that's engaging for children.
 *
 * Falls back gracefully on desktop (returns 0,0).
 * Respects reduced motion preference.
 */

import { useState, useEffect, useCallback } from 'react';
import { useAppStore } from '@/stores/useAppStore';

interface OrientationData {
  /** Horizontal tilt (-1 to 1, left to right) */
  x: number;
  /** Vertical tilt (-1 to 1, back to front) */
  y: number;
}

interface UseDeviceOrientationOptions {
  /** Maximum pixel offset for parallax (default: 10) */
  maxOffset?: number;
  /** Smoothing factor 0–1, higher = smoother/slower (default: 0.1) */
  smoothing?: number;
}

/**
 * Hook that returns normalized device orientation values
 * for parallax effects.
 *
 * Usage:
 * ```tsx
 * const { x, y } = useDeviceOrientation({ maxOffset: 15 });
 * <div style={{ transform: `translate(${x}px, ${y}px)` }} />
 * ```
 */
export function useDeviceOrientation(
  options: UseDeviceOrientationOptions = {}
): OrientationData {
  const { maxOffset = 10, smoothing = 0.1 } = options;
  const reducedMotion = useAppStore((s) => s.settings.reducedMotion);

  const [orientation, setOrientation] = useState<OrientationData>({ x: 0, y: 0 });

  const handleOrientation = useCallback(
    (event: DeviceOrientationEvent) => {
      if (reducedMotion) return;

      // gamma: left/right tilt (-90 to 90)
      // beta: front/back tilt (-180 to 180)
      const gamma = event.gamma ?? 0;
      const beta = event.beta ?? 0;

      // Normalize to -1 to 1 range, clamped
      const normalizedX = Math.max(-1, Math.min(1, gamma / 30));
      const normalizedY = Math.max(-1, Math.min(1, (beta - 45) / 30)); // 45° is "natural" holding angle

      setOrientation((prev) => ({
        // Smooth interpolation (lerp) for fluid movement
        x: prev.x + (normalizedX * maxOffset - prev.x) * smoothing,
        y: prev.y + (normalizedY * maxOffset - prev.y) * smoothing,
      }));
    },
    [maxOffset, smoothing, reducedMotion]
  );

  useEffect(() => {
    if (reducedMotion) {
      setOrientation({ x: 0, y: 0 });
      return;
    }

    // Check if DeviceOrientationEvent is available
    if (typeof DeviceOrientationEvent === 'undefined') return;

    // iOS 13+ requires permission
    const requestPermission = async () => {
      if (
        typeof (DeviceOrientationEvent as any).requestPermission === 'function'
      ) {
        try {
          const permission = await (DeviceOrientationEvent as any).requestPermission();
          if (permission !== 'granted') return;
        } catch {
          return;
        }
      }

      window.addEventListener('deviceorientation', handleOrientation, { passive: true });
    };

    requestPermission();

    return () => {
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, [handleOrientation, reducedMotion]);

  return orientation;
}
