import { useEffect, useRef, useCallback } from 'react';
import {
  useBrewStore,
  selectCurrentStep,
  selectNextStep,
  selectStepProgress,
  selectOverallProgress,
  selectStepRemainingSeconds,
  selectTotalRemainingSeconds,
  selectIsActive,
  selectWaterPoured,
} from './brew-store';

// =============================================================================
// Timer Hook
// =============================================================================

/**
 * Hook that manages the brew timer loop.
 * Uses requestAnimationFrame for smooth updates.
 * 
 * @param tickRate - How often to call tick (in ms). Default 100ms for smooth progress bars.
 */
export function useBrewTimer(tickRate: number = 100) {
  const status = useBrewStore((state) => state.status);
  const tick = useBrewStore((state) => state.tick);
  const lastTickRef = useRef<number>(0);
  const rafRef = useRef<number>(0);

  const loop = useCallback(
    (timestamp: number) => {
      if (lastTickRef.current === 0) {
        lastTickRef.current = timestamp;
      }

      const delta = timestamp - lastTickRef.current;

      if (delta >= tickRate) {
        tick(delta);
        lastTickRef.current = timestamp;
      }

      rafRef.current = requestAnimationFrame(loop);
    },
    [tick, tickRate]
  );

  useEffect(() => {
    if (status === 'running') {
      lastTickRef.current = 0;
      rafRef.current = requestAnimationFrame(loop);
    }

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [status, loop]);
}

// =============================================================================
// Convenience Hooks
// =============================================================================

/**
 * Hook that returns all derived/computed values for the current brew.
 * Optimized to minimize re-renders.
 */
export function useBrewProgress() {
  const currentStep = useBrewStore(selectCurrentStep);
  const nextStep = useBrewStore(selectNextStep);
  const stepProgress = useBrewStore(selectStepProgress);
  const overallProgress = useBrewStore(selectOverallProgress);
  const stepRemainingSeconds = useBrewStore(selectStepRemainingSeconds);
  const totalRemainingSeconds = useBrewStore(selectTotalRemainingSeconds);
  const isActive = useBrewStore(selectIsActive);
  const waterPoured = useBrewStore(selectWaterPoured);

  return {
    currentStep,
    nextStep,
    stepProgress,
    overallProgress,
    stepRemainingSeconds,
    totalRemainingSeconds,
    isActive,
    waterPoured,
  };
}

/**
 * Hook for brew controls
 */
export function useBrewControls() {
  const startBrew = useBrewStore((state) => state.startBrew);
  const togglePause = useBrewStore((state) => state.togglePause);
  const pause = useBrewStore((state) => state.pause);
  const resume = useBrewStore((state) => state.resume);
  const reset = useBrewStore((state) => state.reset);
  const nextStep = useBrewStore((state) => state.nextStep);
  const prevStep = useBrewStore((state) => state.prevStep);
  const finish = useBrewStore((state) => state.finish);

  return {
    startBrew,
    togglePause,
    pause,
    resume,
    reset,
    nextStep,
    prevStep,
    finish,
  };
}

/**
 * Hook for current brew state
 */
export function useBrewState() {
  const status = useBrewStore((state) => state.status);
  const currentRecipe = useBrewStore((state) => state.currentRecipe);
  const currentStepIndex = useBrewStore((state) => state.currentStepIndex);
  const elapsedTime = useBrewStore((state) => state.elapsedTime);
  const stepTime = useBrewStore((state) => state.stepTime);

  return {
    status,
    currentRecipe,
    currentStepIndex,
    elapsedTime,
    stepTime,
  };
}
