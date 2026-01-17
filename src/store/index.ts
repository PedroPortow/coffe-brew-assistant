/**
 * Coffee Flow - Store Module
 */

// Main store
export {
  useBrewStore,
  type BrewStatus,
  type BrewState,
  type BrewActions,
  type BrewStore,
  // Selectors
  selectCurrentStep,
  selectNextStep,
  selectStepProgress,
  selectOverallProgress,
  selectStepRemainingSeconds,
  selectTotalRemainingSeconds,
  selectIsActive,
  selectWaterPoured,
} from './brew-store';

// Hooks
export {
  useBrewTimer,
  useBrewProgress,
  useBrewControls,
  useBrewState,
} from './use-brew-timer';

// Preferences (persisted)
export {
  usePreferencesStore,
  usePreferencesHydrated,
  getPreferencesSnapshot,
  type UserPreferences,
  type PreferencesActions,
  type PreferencesStore,
} from './preferences-store';
