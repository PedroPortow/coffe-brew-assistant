/**
 * Standard V60 Calculator
 * 
 * A straightforward pour-over recipe with bloom + 3 main pours.
 * Good for beginners and consistent results.
 */

import {
  type Recipe,
  type RecipeStep,
  type BrewSettings,
  type ValidationResult,
  BREW_CONSTANTS,
} from './types';

// =============================================================================
// Validation
// =============================================================================

export function validateBrewSettings(settings: BrewSettings): ValidationResult {
  const errors: string[] = [];

  if (settings.coffeeGrams < BREW_CONSTANTS.MIN_COFFEE_GRAMS) {
    errors.push(`Coffee must be at least ${BREW_CONSTANTS.MIN_COFFEE_GRAMS}g`);
  }

  if (settings.coffeeGrams > BREW_CONSTANTS.MAX_COFFEE_GRAMS) {
    errors.push(`Coffee must be at most ${BREW_CONSTANTS.MAX_COFFEE_GRAMS}g`);
  }

  if (settings.ratio < 10 || settings.ratio > 20) {
    errors.push('Ratio must be between 10 and 20 (e.g., 1:15)');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

// =============================================================================
// Helper Functions
// =============================================================================

function generateStepId(): string {
  return Math.random().toString(36).substring(2, 9);
}

function roundToHalf(num: number): number {
  return Math.round(num * 2) / 2;
}

// =============================================================================
// Standard V60 Calculator
// =============================================================================

export interface StandardV60Options {
  /** Number of main pours after bloom (default: 3) */
  numberOfPours?: number;
  /** Time between pours in seconds (default: 30) */
  pourIntervalSeconds?: number;
  /** Bloom duration in seconds (default: 45) */
  bloomTimeSeconds?: number;
}

export function calculateStandardV60(
  settings: BrewSettings,
  options: StandardV60Options = {}
): Recipe {
  const {
    numberOfPours = 3,
    pourIntervalSeconds = 30,
    bloomTimeSeconds = BREW_CONSTANTS.BLOOM_TIME_SECONDS,
  } = options;

  // Validate settings
  const validation = validateBrewSettings(settings);
  if (!validation.valid) {
    throw new Error(`Invalid settings: ${validation.errors.join(', ')}`);
  }

  const { coffeeGrams, ratio } = settings;
  const totalWater = coffeeGrams * ratio;
  const bloomWater = roundToHalf(coffeeGrams * BREW_CONSTANTS.BLOOM_MULTIPLIER);
  const remainingWater = totalWater - bloomWater;
  const waterPerPour = roundToHalf(remainingWater / numberOfPours);

  const steps: RecipeStep[] = [];
  let cumulativeWater = 0;
  let cumulativeTime = 0;

  // Step 1: Bloom
  cumulativeWater += bloomWater;
  cumulativeTime += bloomTimeSeconds;
  steps.push({
    id: generateStepId(),
    type: 'bloom',
    label: 'Bloom',
    waterGrams: bloomWater,
    cumulativeWater,
    durationSeconds: bloomTimeSeconds,
    cumulativeTime,
    description: `Pour ${bloomWater}g in circular motions, ensure all grounds are wet`,
  });

  // Steps 2-N: Main pours
  for (let i = 0; i < numberOfPours; i++) {
    const isLastPour = i === numberOfPours - 1;
    // Adjust last pour to hit exact total
    const pourAmount = isLastPour
      ? roundToHalf(totalWater - cumulativeWater)
      : waterPerPour;

    cumulativeWater += pourAmount;
    cumulativeTime += pourIntervalSeconds;

    steps.push({
      id: generateStepId(),
      type: 'pour',
      label: `Pour ${i + 1}`,
      waterGrams: pourAmount,
      cumulativeWater,
      durationSeconds: pourIntervalSeconds,
      cumulativeTime,
      description: `Pour to ${cumulativeWater}g with slow, steady spirals`,
    });
  }

  // Final step: Drawdown
  const drawdownTime = 60; // ~1 minute drawdown
  cumulativeTime += drawdownTime;
  steps.push({
    id: generateStepId(),
    type: 'drawdown',
    label: 'Drawdown',
    waterGrams: 0,
    cumulativeWater,
    durationSeconds: drawdownTime,
    cumulativeTime,
    description: 'Wait for complete drawdown. Give a gentle swirl if needed.',
  });

  // Calculate expected yield (water - absorbed by grounds)
  const expectedYield = totalWater - coffeeGrams * BREW_CONSTANTS.ABSORPTION_RATIO;

  return {
    id: generateStepId(),
    name: 'Standard V60',
    method: 'v60-standard',
    settings,
    steps,
    totalWaterGrams: totalWater,
    totalTimeSeconds: cumulativeTime,
    expectedYieldGrams: roundToHalf(expectedYield),
    createdAt: new Date(),
  };
}
