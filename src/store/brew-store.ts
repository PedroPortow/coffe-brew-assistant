import { create } from 'zustand';
import { subscribeWithSelector } from 'zustand/middleware';
import type { Recipe, RecipeStep } from '@/lib/calculators';

// =============================================================================
// Types
// =============================================================================

export type BrewStatus = 'idle' | 'running' | 'paused' | 'finished';

export interface BrewState {
  /** Current brewing status */
  status: BrewStatus;
  /** The active recipe being brewed */
  currentRecipe: Recipe | null;
  /** Index of the current step (0-based) */
  currentStepIndex: number;
  /** Total elapsed time in milliseconds */
  elapsedTime: number;
  /** Time elapsed in the current step in milliseconds */
  stepTime: number;
}

export interface BrewActions {
  /** Start brewing with a recipe */
  startBrew: (recipe: Recipe) => void;
  /** Update timers by delta milliseconds */
  tick: (delta: number) => void;
  /** Manually advance to the next step */
  nextStep: () => void;
  /** Go back to previous step */
  prevStep: () => void;
  /** Toggle between running and paused */
  togglePause: () => void;
  /** Pause the brew */
  pause: () => void;
  /** Resume the brew */
  resume: () => void;
  /** Reset to initial state */
  reset: () => void;
  /** Mark brew as finished */
  finish: () => void;
}

export interface BrewStore extends BrewState, BrewActions {}

// =============================================================================
// Initial State
// =============================================================================

const initialState: BrewState = {
  status: 'idle',
  currentRecipe: null,
  currentStepIndex: 0,
  elapsedTime: 0,
  stepTime: 0,
};

// =============================================================================
// Store
// =============================================================================

export const useBrewStore = create<BrewStore>()(
  subscribeWithSelector((set, get) => ({
    // State
    ...initialState,

    // Actions
    startBrew: (recipe: Recipe) => {
      set({
        status: 'running',
        currentRecipe: recipe,
        currentStepIndex: 0,
        elapsedTime: 0,
        stepTime: 0,
      });
    },

    tick: (delta: number) => {
      const { status, currentRecipe, currentStepIndex, stepTime } = get();

      // Only tick when running
      if (status !== 'running' || !currentRecipe) return;

      const currentStep = currentRecipe.steps[currentStepIndex];
      if (!currentStep) return;

      const newStepTime = stepTime + delta;
      const newElapsedTime = get().elapsedTime + delta;
      const stepDurationMs = currentStep.durationSeconds * 1000;

      // Check if current step is complete
      if (newStepTime >= stepDurationMs) {
        const isLastStep = currentStepIndex >= currentRecipe.steps.length - 1;

        if (isLastStep) {
          // Brew complete
          set({
            status: 'finished',
            elapsedTime: newElapsedTime,
            stepTime: stepDurationMs, // Cap at step duration
          });
        } else {
          // Auto-advance to next step
          const overflow = newStepTime - stepDurationMs;
          set({
            currentStepIndex: currentStepIndex + 1,
            elapsedTime: newElapsedTime,
            stepTime: overflow, // Carry over any extra time
          });
        }
      } else {
        // Continue current step
        set({
          elapsedTime: newElapsedTime,
          stepTime: newStepTime,
        });
      }
    },

    nextStep: () => {
      const { status, currentRecipe, currentStepIndex } = get();

      if (!currentRecipe || status === 'idle') return;

      const isLastStep = currentStepIndex >= currentRecipe.steps.length - 1;

      if (isLastStep) {
        set({ status: 'finished' });
      } else {
        set({
          currentStepIndex: currentStepIndex + 1,
          stepTime: 0,
        });
      }
    },

    prevStep: () => {
      const { currentStepIndex } = get();

      if (currentStepIndex > 0) {
        set({
          currentStepIndex: currentStepIndex - 1,
          stepTime: 0,
        });
      }
    },

    togglePause: () => {
      const { status } = get();

      if (status === 'running') {
        set({ status: 'paused' });
      } else if (status === 'paused') {
        set({ status: 'running' });
      }
    },

    pause: () => {
      const { status } = get();
      if (status === 'running') {
        set({ status: 'paused' });
      }
    },

    resume: () => {
      const { status } = get();
      if (status === 'paused') {
        set({ status: 'running' });
      }
    },

    reset: () => {
      set(initialState);
    },

    finish: () => {
      set({ status: 'finished' });
    },
  }))
);

// =============================================================================
// Selectors (for optimized re-renders)
// =============================================================================

/** Get the current step object */
export const selectCurrentStep = (state: BrewStore): RecipeStep | null => {
  if (!state.currentRecipe) return null;
  return state.currentRecipe.steps[state.currentStepIndex] ?? null;
};

/** Get the next step object (for preview) */
export const selectNextStep = (state: BrewStore): RecipeStep | null => {
  if (!state.currentRecipe) return null;
  return state.currentRecipe.steps[state.currentStepIndex + 1] ?? null;
};

/** Get progress of current step (0-1) */
export const selectStepProgress = (state: BrewStore): number => {
  const currentStep = selectCurrentStep(state);
  if (!currentStep) return 0;

  const stepDurationMs = currentStep.durationSeconds * 1000;
  return Math.min(state.stepTime / stepDurationMs, 1);
};

/** Get overall brew progress (0-1) */
export const selectOverallProgress = (state: BrewStore): number => {
  if (!state.currentRecipe) return 0;

  const totalTimeMs = state.currentRecipe.totalTimeSeconds * 1000;
  return Math.min(state.elapsedTime / totalTimeMs, 1);
};

/** Get remaining time for current step in seconds */
export const selectStepRemainingSeconds = (state: BrewStore): number => {
  const currentStep = selectCurrentStep(state);
  if (!currentStep) return 0;

  const remaining = currentStep.durationSeconds - state.stepTime / 1000;
  return Math.max(0, remaining);
};

/** Get total remaining time in seconds */
export const selectTotalRemainingSeconds = (state: BrewStore): number => {
  if (!state.currentRecipe) return 0;

  const remaining = state.currentRecipe.totalTimeSeconds - state.elapsedTime / 1000;
  return Math.max(0, remaining);
};

/** Check if brew is active (running or paused) */
export const selectIsActive = (state: BrewStore): boolean => {
  return state.status === 'running' || state.status === 'paused';
};

/** Get cumulative water poured up to current step */
export const selectWaterPoured = (state: BrewStore): number => {
  if (!state.currentRecipe || state.currentStepIndex === 0) return 0;

  const previousStep = state.currentRecipe.steps[state.currentStepIndex - 1];
  return previousStep?.cumulativeWater ?? 0;
};
