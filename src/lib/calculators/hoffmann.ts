/**
 * James Hoffmann V60 Method Calculator
 * 
 * Hoffmann's technique focuses on:
 * - Swirling after bloom to ensure even saturation
 * - Single continuous pour after bloom
 * - Swirl at the end to flatten the bed
 * - Longer drawdown time
 * 
 * This produces a clean, high-extraction cup.
 */

import {
  type Recipe,
  type RecipeStep,
  type BrewSettings,
  BREW_CONSTANTS,
} from './types';
import { validateBrewSettings } from './v60-standard';

// =============================================================================
// Constants
// =============================================================================

const HOFFMANN_CONSTANTS = {
  /** Bloom time in seconds */
  BLOOM_TIME_SECONDS: 45,
  /** Main pour time in seconds */
  POUR_TIME_SECONDS: 30,
  /** Wait time after main pour */
  WAIT_TIME_SECONDS: 45,
  /** Final swirl/stir time */
  SWIRL_TIME_SECONDS: 10,
  /** Drawdown time */
  DRAWDOWN_SECONDS: 90,
  /** Water for bloom (2.5x coffee for Hoffmann) */
  BLOOM_MULTIPLIER: 2.5,
} as const;

// =============================================================================
// Helper Functions
// =============================================================================

function generateStepId(): string {
  return Math.random().toString(36).substring(2, 9);
}

function roundToWhole(num: number): number {
  return Math.round(num);
}

// =============================================================================
// Hoffmann Calculator
// =============================================================================

export interface HoffmannOptions {
  /** Water temperature in Celsius (default: 100 for Hoffmann) */
  waterTempCelsius?: number;
}

export function calculateHoffmann(
  settings: BrewSettings,
  options: HoffmannOptions = {}
): Recipe {
  const {
    waterTempCelsius = 100, // Hoffmann recommends boiling water
  } = options;

  // Validate settings
  const validation = validateBrewSettings(settings);
  if (!validation.valid) {
    throw new Error(`Invalid settings: ${validation.errors.join(', ')}`);
  }

  const { coffeeGrams, ratio } = settings;
  const totalWater = coffeeGrams * ratio;
  const bloomWater = roundToWhole(coffeeGrams * HOFFMANN_CONSTANTS.BLOOM_MULTIPLIER);
  const mainPourWater = totalWater - bloomWater;
  // Split main pour into two parts (60% at first, then remaining)
  const firstPourWater = roundToWhole(mainPourWater * 0.6);
  const secondPourWater = mainPourWater - firstPourWater;

  const steps: RecipeStep[] = [];
  let cumulativeWater = 0;
  let cumulativeTime = 0;

  // Step 1: Bloom with swirl
  cumulativeWater += bloomWater;
  cumulativeTime += HOFFMANN_CONSTANTS.BLOOM_TIME_SECONDS;
  steps.push({
    id: generateStepId(),
    type: 'bloom',
    label: 'Bloom',
    waterGrams: bloomWater,
    cumulativeWater,
    durationSeconds: HOFFMANN_CONSTANTS.BLOOM_TIME_SECONDS,
    cumulativeTime,
    description: 'hoffmann.bloom',
  });

  // Step 2: First main pour (to ~60% of remaining)
  cumulativeWater += firstPourWater;
  cumulativeTime += HOFFMANN_CONSTANTS.POUR_TIME_SECONDS;
  steps.push({
    id: generateStepId(),
    type: 'pour',
    label: 'Pour 1',
    waterGrams: firstPourWater,
    cumulativeWater,
    durationSeconds: HOFFMANN_CONSTANTS.POUR_TIME_SECONDS,
    cumulativeTime,
    description: 'hoffmann.pour1',
  });

  // Step 3: Second pour (remaining water)
  cumulativeWater += secondPourWater;
  cumulativeTime += HOFFMANN_CONSTANTS.POUR_TIME_SECONDS;
  steps.push({
    id: generateStepId(),
    type: 'pour',
    label: 'Pour 2',
    waterGrams: secondPourWater,
    cumulativeWater,
    durationSeconds: HOFFMANN_CONSTANTS.POUR_TIME_SECONDS,
    cumulativeTime,
    description: 'hoffmann.pour2',
  });

  // Step 4: Swirl
  cumulativeTime += HOFFMANN_CONSTANTS.SWIRL_TIME_SECONDS;
  steps.push({
    id: generateStepId(),
    type: 'swirl',
    label: 'Swirl',
    waterGrams: 0,
    cumulativeWater,
    durationSeconds: HOFFMANN_CONSTANTS.SWIRL_TIME_SECONDS,
    cumulativeTime,
    description: 'hoffmann.swirl',
  });

  // Step 5: Drawdown
  cumulativeTime += HOFFMANN_CONSTANTS.DRAWDOWN_SECONDS;
  steps.push({
    id: generateStepId(),
    type: 'drawdown',
    label: 'Drawdown',
    waterGrams: 0,
    cumulativeWater,
    durationSeconds: HOFFMANN_CONSTANTS.DRAWDOWN_SECONDS,
    cumulativeTime,
    description: 'hoffmann.drawdown',
  });

  // Calculate expected yield
  const expectedYield = totalWater - coffeeGrams * BREW_CONSTANTS.ABSORPTION_RATIO;

  return {
    id: generateStepId(),
    name: 'Hoffmann Method',
    method: 'v60-hoffmann',
    settings: {
      ...settings,
      waterTempCelsius,
    },
    steps,
    totalWaterGrams: totalWater,
    totalTimeSeconds: cumulativeTime,
    expectedYieldGrams: roundToWhole(expectedYield),
    createdAt: new Date(),
  };
}
