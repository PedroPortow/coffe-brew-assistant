/**
 * Coffee Flow - Calculators Module
 * 
 * Export all calculator functions and types from a single entry point.
 */

// Types
export type {
  StepType,
  RecipeStep,
  BrewSettings,
  Kasuya46Settings,
  BrewMethod,
  Recipe,
  RecipeCalculator,
  ValidationResult,
} from './types';

export { BREW_CONSTANTS } from './types';

// Standard V60
export {
  calculateStandardV60,
  validateBrewSettings,
  type StandardV60Options,
} from './v60-standard';

// Kasuya 4:6 Method
export {
  calculateKasuya46,
  validateKasuya46Settings,
  getBalanceLabel,
  getStrengthLabel,
  createKasuya46FromPreset,
  KASUYA_PRESETS,
  type Kasuya46Preset,
} from './kasuya-46';

// Hoffmann Method
export {
  calculateHoffmann,
  type HoffmannOptions,
} from './hoffmann';
