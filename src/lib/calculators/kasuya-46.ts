/**
 * Kasuya 4:6 Method Calculator
 * 
 * Tetsu Kasuya's award-winning 4:6 method divides water into two phases:
 * 
 * FIRST 40% - Controls TASTE (balance between sweetness and acidity)
 *   - Split into 2 pours
 *   - More water in 1st pour = sweeter
 *   - More water in 2nd pour = brighter/more acidic
 * 
 * LAST 60% - Controls STRENGTH (body and intensity)
 *   - Variable number of pours (1-4)
 *   - Fewer pours with more water = stronger
 *   - More pours with less water = lighter
 * 
 * Standard timing: Each pour followed by 45s wait for drawdown
 * Recommended grind: Coarser than typical V60
 * Recommended ratio: 1:15 (Kasuya's standard)
 */

import {
  type Recipe,
  type RecipeStep,
  type Kasuya46Settings,
  type ValidationResult,
  BREW_CONSTANTS,
} from './types';

// =============================================================================
// Constants specific to 4:6 method
// =============================================================================

const KASUYA_CONSTANTS = {
  /** First phase is 40% of total water */
  FIRST_PHASE_RATIO: 0.4,
  /** Second phase is 60% of total water */
  SECOND_PHASE_RATIO: 0.6,
  /** Time for each pour cycle (pour + wait) in seconds */
  POUR_CYCLE_SECONDS: 45,
  /** Time to perform the actual pour in seconds */
  POUR_DURATION_SECONDS: 10,
  /** Final drawdown time in seconds */
  DRAWDOWN_SECONDS: 45,
  /** Kasuya recommends 1:15 ratio */
  RECOMMENDED_RATIO: 15,
} as const;

// =============================================================================
// Balance & Strength Mappings
// =============================================================================

/**
 * Balance affects the split of the first 40% between pours 1 and 2.
 * Returns [firstPourRatio, secondPourRatio] that sum to 1.0
 * 
 * Balance 1: 70/30 - Maximum sweetness
 * Balance 2: 60/40 - Sweet-leaning
 * Balance 3: 50/50 - Balanced (Kasuya's default)
 * Balance 4: 40/60 - Bright-leaning  
 * Balance 5: 30/70 - Maximum brightness/acidity
 */
function getBalanceRatios(balance: number): [number, number] {
  const clampedBalance = Math.max(1, Math.min(5, Math.round(balance)));
  
  const ratioMap: Record<number, [number, number]> = {
    1: [0.70, 0.30], // Sweetest
    2: [0.60, 0.40],
    3: [0.50, 0.50], // Balanced
    4: [0.40, 0.60],
    5: [0.30, 0.70], // Brightest
  };

  return ratioMap[clampedBalance];
}

/**
 * Strength affects the number of pours in the second 60% phase.
 * Returns the number of pours.
 * 
 * Strength 1: 4 pours - Lightest, most delicate
 * Strength 2: 3 pours - Light-medium
 * Strength 3: 3 pours - Medium (Kasuya's default)
 * Strength 4: 2 pours - Medium-strong
 * Strength 5: 2 pours - Strongest, most body
 */
function getStrengthPours(strength: number): number {
  const clampedStrength = Math.max(1, Math.min(5, Math.round(strength)));
  
  const poursMap: Record<number, number> = {
    1: 4, // Lightest
    2: 3,
    3: 3, // Medium
    4: 2,
    5: 2, // Strongest
  };

  return poursMap[clampedStrength];
}

/**
 * Get descriptive labels for balance and strength settings
 */
export function getBalanceLabel(balance: number): string {
  const labels: Record<number, string> = {
    1: 'Very Sweet',
    2: 'Sweet',
    3: 'Balanced',
    4: 'Bright',
    5: 'Very Bright',
  };
  return labels[Math.max(1, Math.min(5, Math.round(balance)))] || 'Balanced';
}

export function getStrengthLabel(strength: number): string {
  const labels: Record<number, string> = {
    1: 'Light',
    2: 'Light-Medium',
    3: 'Medium',
    4: 'Medium-Strong',
    5: 'Strong',
  };
  return labels[Math.max(1, Math.min(5, Math.round(strength)))] || 'Medium';
}

// =============================================================================
// Validation
// =============================================================================

export function validateKasuya46Settings(settings: Kasuya46Settings): ValidationResult {
  const errors: string[] = [];

  if (settings.coffeeGrams < BREW_CONSTANTS.MIN_COFFEE_GRAMS) {
    errors.push(`Coffee must be at least ${BREW_CONSTANTS.MIN_COFFEE_GRAMS}g`);
  }

  if (settings.coffeeGrams > BREW_CONSTANTS.MAX_COFFEE_GRAMS) {
    errors.push(`Coffee must be at most ${BREW_CONSTANTS.MAX_COFFEE_GRAMS}g`);
  }

  if (settings.ratio < 12 || settings.ratio > 18) {
    errors.push('4:6 method works best with ratio between 12 and 18');
  }

  if (settings.balance < 1 || settings.balance > 5) {
    errors.push('Balance must be between 1 and 5');
  }

  if (settings.strength < 1 || settings.strength > 5) {
    errors.push('Strength must be between 1 and 5');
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

function roundToWhole(num: number): number {
  return Math.round(num);
}

// =============================================================================
// Kasuya 4:6 Calculator
// =============================================================================

export function calculateKasuya46(settings: Kasuya46Settings): Recipe {
  // Validate settings
  const validation = validateKasuya46Settings(settings);
  if (!validation.valid) {
    throw new Error(`Invalid settings: ${validation.errors.join(', ')}`);
  }

  const { coffeeGrams, ratio, balance, strength } = settings;
  const totalWater = coffeeGrams * ratio;

  // Phase calculations
  const firstPhaseWater = roundToWhole(totalWater * KASUYA_CONSTANTS.FIRST_PHASE_RATIO);
  const secondPhaseWater = totalWater - firstPhaseWater; // Use subtraction to ensure exact total

  // Get balance and strength configurations
  const [firstPourRatio, secondPourRatio] = getBalanceRatios(balance);
  const secondPhasePours = getStrengthPours(strength);

  // Calculate individual pour amounts
  const pour1Water = roundToWhole(firstPhaseWater * firstPourRatio);
  const pour2Water = firstPhaseWater - pour1Water; // Ensures exact first phase total
  const waterPerSecondPhasePour = roundToWhole(secondPhaseWater / secondPhasePours);

  const steps: RecipeStep[] = [];
  let cumulativeWater = 0;
  let cumulativeTime = 0;
  let pourNumber = 1;

  // ==========================================================================
  // FIRST PHASE (40%) - Taste Control
  // ==========================================================================

  // Pour 1
  cumulativeWater += pour1Water;
  cumulativeTime += KASUYA_CONSTANTS.POUR_CYCLE_SECONDS;
  steps.push({
    id: generateStepId(),
    type: 'pour',
    label: `Pour ${pourNumber}`,
    waterGrams: pour1Water,
    cumulativeWater,
    durationSeconds: KASUYA_CONSTANTS.POUR_CYCLE_SECONDS,
    cumulativeTime,
    description: `Pour ${pour1Water}g quickly and evenly. Wait for full drawdown.`,
  });
  pourNumber++;

  // Pour 2
  cumulativeWater += pour2Water;
  cumulativeTime += KASUYA_CONSTANTS.POUR_CYCLE_SECONDS;
  steps.push({
    id: generateStepId(),
    type: 'pour',
    label: `Pour ${pourNumber}`,
    waterGrams: pour2Water,
    cumulativeWater,
    durationSeconds: KASUYA_CONSTANTS.POUR_CYCLE_SECONDS,
    cumulativeTime,
    description: `Pour ${pour2Water}g to reach ${cumulativeWater}g total. Wait for drawdown.`,
  });
  pourNumber++;

  // ==========================================================================
  // SECOND PHASE (60%) - Strength Control
  // ==========================================================================

  for (let i = 0; i < secondPhasePours; i++) {
    const isLastPour = i === secondPhasePours - 1;
    // Adjust last pour to hit exact total water
    const pourAmount = isLastPour
      ? totalWater - cumulativeWater
      : waterPerSecondPhasePour;

    cumulativeWater += pourAmount;
    cumulativeTime += KASUYA_CONSTANTS.POUR_CYCLE_SECONDS;

    steps.push({
      id: generateStepId(),
      type: 'pour',
      label: `Pour ${pourNumber}`,
      waterGrams: pourAmount,
      cumulativeWater,
      durationSeconds: KASUYA_CONSTANTS.POUR_CYCLE_SECONDS,
      cumulativeTime,
      description: isLastPour
        ? `Final pour: ${pourAmount}g to reach ${cumulativeWater}g total.`
        : `Pour ${pourAmount}g to reach ${cumulativeWater}g. Wait for drawdown.`,
    });
    pourNumber++;
  }

  // ==========================================================================
  // Final Drawdown
  // ==========================================================================

  cumulativeTime += KASUYA_CONSTANTS.DRAWDOWN_SECONDS;
  steps.push({
    id: generateStepId(),
    type: 'drawdown',
    label: 'Final Drawdown',
    waterGrams: 0,
    cumulativeWater,
    durationSeconds: KASUYA_CONSTANTS.DRAWDOWN_SECONDS,
    cumulativeTime,
    description: 'Allow complete drawdown. Total time ~3:30.',
  });

  // Calculate expected yield
  const expectedYield = totalWater - coffeeGrams * BREW_CONSTANTS.ABSORPTION_RATIO;

  // Build recipe metadata
  const balanceLabel = getBalanceLabel(balance);
  const strengthLabel = getStrengthLabel(strength);

  return {
    id: generateStepId(),
    name: `Kasuya 4:6 (${balanceLabel}, ${strengthLabel})`,
    method: 'v60-kasuya-46',
    settings,
    steps,
    totalWaterGrams: totalWater,
    totalTimeSeconds: cumulativeTime,
    expectedYieldGrams: roundToWhole(expectedYield),
    createdAt: new Date(),
  };
}

// =============================================================================
// Preset Configurations
// =============================================================================

export interface Kasuya46Preset {
  name: string;
  description: string;
  balance: number;
  strength: number;
}

export const KASUYA_PRESETS: Record<string, Kasuya46Preset> = {
  balanced: {
    name: 'Balanced',
    description: 'Kasuya\'s standard - equal sweetness/acidity, medium body',
    balance: 3,
    strength: 3,
  },
  sweetLight: {
    name: 'Sweet & Light',
    description: 'Emphasizes sweetness with a delicate, tea-like body',
    balance: 1,
    strength: 1,
  },
  sweetStrong: {
    name: 'Sweet & Strong',
    description: 'Rich sweetness with full body - great for darker roasts',
    balance: 1,
    strength: 5,
  },
  brightLight: {
    name: 'Bright & Light',
    description: 'Sparkling acidity with delicate body - ideal for light roasts',
    balance: 5,
    strength: 1,
  },
  brightStrong: {
    name: 'Bright & Strong',
    description: 'Vibrant acidity with full body - complex and intense',
    balance: 5,
    strength: 5,
  },
} as const;

/**
 * Create settings from a preset
 */
export function createKasuya46FromPreset(
  preset: keyof typeof KASUYA_PRESETS,
  coffeeGrams: number,
  ratio: number = KASUYA_CONSTANTS.RECOMMENDED_RATIO
): Kasuya46Settings {
  const { balance, strength } = KASUYA_PRESETS[preset];
  return {
    coffeeGrams,
    ratio,
    balance,
    strength,
  };
}
