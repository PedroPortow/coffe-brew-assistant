/**
 * Coffee Flow - Core Domain Types
 * 
 * These types define the fundamental building blocks for coffee brewing recipes.
 */

// =============================================================================
// Step Types
// =============================================================================

export type StepType = 'bloom' | 'pour' | 'wait' | 'swirl' | 'drawdown';

export interface RecipeStep {
  /** Unique identifier for the step */
  id: string;
  /** Type of action to perform */
  type: StepType;
  /** Human-readable label for the step */
  label: string;
  /** Water to add in this step (grams). 0 for wait/swirl steps */
  waterGrams: number;
  /** Cumulative water after this step (grams) */
  cumulativeWater: number;
  /** Duration of this step in seconds */
  durationSeconds: number;
  /** Cumulative time after this step (seconds) */
  cumulativeTime: number;
  /** Optional description or tip for this step */
  description?: string;
}

// =============================================================================
// Brew Settings
// =============================================================================

export interface BrewSettings {
  /** Amount of coffee grounds in grams */
  coffeeGrams: number;
  /** Water to coffee ratio (e.g., 15 means 1:15) */
  ratio: number;
  /** Water temperature in Celsius */
  waterTempCelsius?: number;
  /** Grind size description */
  grindSize?: 'fine' | 'medium-fine' | 'medium' | 'medium-coarse' | 'coarse';
}

export interface Kasuya46Settings extends BrewSettings {
  /** 
   * Balance control (1-5)
   * - 1-2: Sweeter (more water in first pour)
   * - 3: Balanced (equal pours)
   * - 4-5: Brighter/more acidic (more water in second pour)
   */
  balance: number;
  /**
   * Strength control (1-5)
   * - 1-2: Lighter body (more pours, smaller amounts)
   * - 3: Medium body
   * - 4-5: Stronger body (fewer pours, larger amounts)
   */
  strength: number;
}

// =============================================================================
// Recipe
// =============================================================================

export type BrewMethod = 'v60-standard' | 'v60-kasuya-46' | 'v60-hoffmann';

export interface Recipe {
  /** Unique identifier */
  id: string;
  /** Display name */
  name: string;
  /** Brewing method used */
  method: BrewMethod;
  /** Original settings used to generate this recipe */
  settings: BrewSettings | Kasuya46Settings;
  /** Ordered list of steps */
  steps: RecipeStep[];
  /** Total water used (grams) */
  totalWaterGrams: number;
  /** Total brew time (seconds) */
  totalTimeSeconds: number;
  /** Expected yield after drawdown (grams) - roughly water - (coffee * 2) */
  expectedYieldGrams: number;
  /** Creation timestamp */
  createdAt: Date;
}

// =============================================================================
// Utility Types
// =============================================================================

export interface RecipeCalculator<T extends BrewSettings = BrewSettings> {
  (settings: T): Recipe;
}

/** Validation result for settings */
export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

// =============================================================================
// Constants
// =============================================================================

export const BREW_CONSTANTS = {
  /** Water absorbed by coffee grounds (grams per gram of coffee) */
  ABSORPTION_RATIO: 2,
  /** Default water temperature in Celsius */
  DEFAULT_TEMP_CELSIUS: 93,
  /** Default ratio for V60 */
  DEFAULT_RATIO: 15,
  /** Minimum coffee amount in grams */
  MIN_COFFEE_GRAMS: 10,
  /** Maximum coffee amount in grams */
  MAX_COFFEE_GRAMS: 50,
  /** Bloom water multiplier (typically 2-3x coffee weight) */
  BLOOM_MULTIPLIER: 2,
  /** Standard bloom time in seconds */
  BLOOM_TIME_SECONDS: 45,
} as const;
