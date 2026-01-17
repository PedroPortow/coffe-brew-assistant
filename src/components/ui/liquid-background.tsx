'use client';

import { useRef, useEffect } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';
import { cn } from '@/lib/utils';

/**
 * LiquidBackground Component - Optimized Version
 * 
 * Uses GPU-accelerated transforms instead of height for smooth 60fps animation.
 * The liquid is a full-height element that translates up from below the viewport.
 */

export interface LiquidBackgroundProps {
  /** Progress value from 0 to 1 */
  progress: number;
  /** Whether the animation is active (running) */
  isActive?: boolean;
  /** Additional class names */
  className?: string;
}

export function LiquidBackground({
  progress,
  isActive = true,
  className,
}: LiquidBackgroundProps) {
  // Clamp progress between 0 and 1
  const clampedProgress = Math.max(0, Math.min(1, progress));

  // Use spring for smooth, natural motion
  const springProgress = useSpring(clampedProgress, {
    stiffness: 100,
    damping: 30,
    mass: 1,
  });

  // Transform progress (0-1) to translateY (100% to 0%)
  // At progress 0: translateY(100%) - liquid is completely below
  // At progress 1: translateY(0%) - liquid fills the container
  const translateY = useTransform(springProgress, [0, 1], ['100%', '0%']);

  return (
    <div
      className={cn(
        'absolute inset-0 z-0 overflow-hidden pointer-events-none',
        className
      )}
    >
      {/* Liquid container - uses transform for GPU acceleration */}
      <motion.div
        className="absolute inset-0 will-change-transform"
        style={{ translateY }}
      >
        {/* Liquid body with gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-orange-900/90 via-orange-800/70 to-orange-600/50" />

        {/* Ambient glow */}
        <div className="absolute inset-0 bg-gradient-to-t from-accent/30 to-transparent" />

        {/* Wave surface at top */}
        <WaveSurface isActive={isActive} />

        {/* Bubbles */}
        {isActive && <Bubbles />}
      </motion.div>
    </div>
  );
}

/**
 * Animated wave surface using CSS transforms (GPU accelerated)
 */
function WaveSurface({ isActive }: { isActive: boolean }) {
  return (
    <div className="absolute -top-6 left-0 right-0 h-8 overflow-visible">
      <motion.div
        className="absolute w-[200%] h-full will-change-transform"
        animate={isActive ? { x: ['0%', '-50%'] } : { x: '0%' }}
        transition={{
          duration: 6,
          ease: 'linear',
          repeat: Infinity,
        }}
      >
        <svg
          viewBox="0 0 1200 60"
          preserveAspectRatio="none"
          className="w-full h-full"
        >
          <defs>
            <linearGradient id="waveGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#9a3412" stopOpacity="0.9" />
            </linearGradient>
          </defs>

          {/* Primary wave */}
          <path
            d="M0,30 Q150,0 300,30 T600,30 T900,30 T1200,30 L1200,60 L0,60 Z"
            fill="url(#waveGradient)"
          />
          
          {/* Secondary wave for depth */}
          <path
            d="M0,35 Q100,50 200,35 T400,35 T600,35 T800,35 T1000,35 T1200,35 L1200,60 L0,60 Z"
            fill="#9a3412"
            opacity="0.7"
          />
        </svg>
      </motion.div>
    </div>
  );
}

/**
 * Optimized bubbles using CSS animations (no JS overhead)
 */
function Bubbles() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* Use CSS animations for bubbles - zero JS overhead */}
      <div className="bubble bubble-1" />
      <div className="bubble bubble-2" />
      <div className="bubble bubble-3" />
      <div className="bubble bubble-4" />
      <div className="bubble bubble-5" />

      <style jsx>{`
        .bubble {
          position: absolute;
          bottom: 10%;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.15);
          animation: rise linear infinite;
          will-change: transform, opacity;
        }
        
        .bubble-1 {
          width: 4px;
          height: 4px;
          left: 20%;
          animation-duration: 4s;
          animation-delay: 0s;
        }
        
        .bubble-2 {
          width: 6px;
          height: 6px;
          left: 40%;
          animation-duration: 5s;
          animation-delay: 1s;
        }
        
        .bubble-3 {
          width: 3px;
          height: 3px;
          left: 60%;
          animation-duration: 3.5s;
          animation-delay: 0.5s;
        }
        
        .bubble-4 {
          width: 5px;
          height: 5px;
          left: 75%;
          animation-duration: 4.5s;
          animation-delay: 2s;
        }
        
        .bubble-5 {
          width: 4px;
          height: 4px;
          left: 35%;
          animation-duration: 3.8s;
          animation-delay: 1.5s;
        }
        
        @keyframes rise {
          0% {
            transform: translateY(0) scale(1);
            opacity: 0.6;
          }
          100% {
            transform: translateY(-400px) scale(0.4);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}

/**
 * Simple liquid (for reduced motion preference)
 */
export function SimpleLiquidBackground({
  progress,
  className,
}: Omit<LiquidBackgroundProps, 'isActive'>) {
  const clampedProgress = Math.max(0, Math.min(1, progress));

  const springProgress = useSpring(clampedProgress, {
    stiffness: 100,
    damping: 30,
  });

  const translateY = useTransform(springProgress, [0, 1], ['100%', '0%']);

  return (
    <div
      className={cn(
        'absolute inset-0 z-0 overflow-hidden pointer-events-none',
        className
      )}
    >
      <motion.div
        className="absolute inset-0 bg-gradient-to-t from-accent/40 via-accent/20 to-transparent will-change-transform"
        style={{ translateY }}
      />
    </div>
  );
}
