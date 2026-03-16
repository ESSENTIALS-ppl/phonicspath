/**
 * ConfettiBurst.tsx — Celebration Effect
 *
 * Renders a burst of colorful confetti particles when triggered.
 * Uses CSS animations for performance. In production, this
 * would use a Lottie animation for richer effects.
 *
 * Triggered on:
 * - Correct answers
 * - Star level-ups
 * - Story completions
 * - Unit unlocks
 */

import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState, useMemo } from 'react';

interface ConfettiBurstProps {
  /** Whether confetti is currently active */
  active: boolean;
  /** Duration in milliseconds before auto-hiding */
  duration?: number;
  /** Number of confetti pieces */
  count?: number;
  /** Intensity: 'small' for correct answers, 'large' for celebrations */
  intensity?: 'small' | 'medium' | 'large';
  /** Callback when animation completes */
  onComplete?: () => void;
}

const CONFETTI_COLORS = [
  '#FF6B6B', // coral
  '#4A9BD9', // sky blue
  '#4CAF50', // leaf green
  '#FF9800', // sunset orange
  '#9C6ADE', // soft purple
  '#FFD700', // gold
  '#FF69B4', // pink
];

interface Particle {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  rotation: number;
  delay: number;
  shape: 'circle' | 'square' | 'triangle';
}

function generateParticles(count: number): Particle[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100, // percentage across screen
    y: -10 - Math.random() * 20, // start above viewport
    color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
    size: 6 + Math.random() * 10,
    rotation: Math.random() * 360,
    delay: Math.random() * 0.5,
    shape: (['circle', 'square', 'triangle'] as const)[Math.floor(Math.random() * 3)],
  }));
}

const INTENSITY_CONFIG = {
  small: { count: 12, spread: 40 },
  medium: { count: 24, spread: 60 },
  large: { count: 40, spread: 100 },
};

function ConfettiParticle({ particle }: { particle: Particle }) {
  const endX = particle.x + (Math.random() - 0.5) * 40;
  const endY = 100 + Math.random() * 20;

  return (
    <motion.div
      className="absolute pointer-events-none"
      style={{
        left: `${particle.x}%`,
        top: `${particle.y}%`,
        width: particle.size,
        height: particle.size,
        backgroundColor: particle.color,
        borderRadius: particle.shape === 'circle' ? '50%' : particle.shape === 'triangle' ? '0' : '2px',
        clipPath: particle.shape === 'triangle' ? 'polygon(50% 0%, 0% 100%, 100% 100%)' : undefined,
      }}
      initial={{
        x: 0,
        y: 0,
        rotate: 0,
        opacity: 1,
        scale: 0,
      }}
      animate={{
        x: (endX - particle.x) * 3,
        y: (endY - particle.y) * 5,
        rotate: particle.rotation + 720,
        opacity: [1, 1, 1, 0],
        scale: [0, 1.2, 1, 0.5],
      }}
      transition={{
        duration: 1.5 + Math.random() * 0.5,
        delay: particle.delay,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
    />
  );
}

export function ConfettiBurst({
  active,
  duration = 2000,
  intensity = 'medium',
  onComplete,
}: ConfettiBurstProps) {
  const [isVisible, setIsVisible] = useState(false);
  const config = INTENSITY_CONFIG[intensity];
  const particles = useMemo(() => generateParticles(config.count), [active, config.count]);

  useEffect(() => {
    if (active) {
      setIsVisible(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
        onComplete?.();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [active, duration, onComplete]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="fixed inset-0 pointer-events-none z-50 overflow-hidden"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {particles.map((particle) => (
            <ConfettiParticle key={particle.id} particle={particle} />
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
