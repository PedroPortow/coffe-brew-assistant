import * as React from 'react';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { BrewMethod } from '@/lib/calculators';

/**
 * User Preferences Store
 * 
 * Persists user's recipe preferences to localStorage.
 * When they return, their last settings are restored.
 */

// =============================================================================
// Types
// =============================================================================

export interface UserPreferences {
  /** Selected brewing method */
  selectedMethod: BrewMethod;
  /** Coffee amount in grams */
  coffeeGrams: number;
  /** Water to coffee ratio */
  ratio: number;
  /** Kasuya 4:6 balance setting (1-5) */
  kasuyaBalance: number;
  /** Kasuya 4:6 strength setting (1-5) */
  kasuyaStrength: number;
  /** Last brew timestamp */
  lastBrewAt: string | null;
  /** Total brews count */
  totalBrews: number;
}

export interface PreferencesActions {
  /** Update selected method */
  setMethod: (method: BrewMethod) => void;
  /** Update coffee grams */
  setCoffeeGrams: (grams: number) => void;
  /** Update ratio */
  setRatio: (ratio: number) => void;
  /** Update Kasuya balance */
  setKasuyaBalance: (balance: number) => void;
  /** Update Kasuya strength */
  setKasuyaStrength: (strength: number) => void;
  /** Update multiple preferences at once */
  updatePreferences: (prefs: Partial<UserPreferences>) => void;
  /** Record a completed brew */
  recordBrew: () => void;
  /** Reset to defaults */
  resetPreferences: () => void;
}

export interface PreferencesStore extends UserPreferences, PreferencesActions {}

// =============================================================================
// Defaults
// =============================================================================

export const defaultPreferences: UserPreferences = {
  selectedMethod: 'v60-kasuya-46',
  coffeeGrams: 20,
  ratio: 15,
  kasuyaBalance: 3,
  kasuyaStrength: 3,
  lastBrewAt: null,
  totalBrews: 0,
};

// =============================================================================
// Store
// =============================================================================

export const usePreferencesStore = create<PreferencesStore>()(
  persist(
    (set, get) => ({
      // State
      ...defaultPreferences,

      // Actions
      setMethod: (method) => set({ selectedMethod: method }),

      setCoffeeGrams: (grams) => set({ coffeeGrams: grams }),

      setRatio: (ratio) => set({ ratio }),

      setKasuyaBalance: (balance) => set({ kasuyaBalance: balance }),

      setKasuyaStrength: (strength) => set({ kasuyaStrength: strength }),

      updatePreferences: (prefs) => set(prefs),

      recordBrew: () =>
        set({
          lastBrewAt: new Date().toISOString(),
          totalBrews: get().totalBrews + 1,
        }),

      resetPreferences: () => set(defaultPreferences),
    }),
    {
      name: 'coffee-flow-preferences',
      storage: createJSONStorage(() => localStorage),
      // Skip hydration on server
      skipHydration: true,
      // Only persist these fields
      partialize: (state) => ({
        selectedMethod: state.selectedMethod,
        coffeeGrams: state.coffeeGrams,
        ratio: state.ratio,
        kasuyaBalance: state.kasuyaBalance,
        kasuyaStrength: state.kasuyaStrength,
        lastBrewAt: state.lastBrewAt,
        totalBrews: state.totalBrews,
      }),
    }
  )
);

// =============================================================================
// Hydration Hook
// =============================================================================

/**
 * Hook to check if the store has been hydrated from localStorage.
 * Use this to prevent hydration mismatches in SSR.
 */
export function usePreferencesHydrated(): boolean {
  const [hydrated, setHydrated] = React.useState(false);

  React.useEffect(() => {
    // Manually trigger hydration on client
    usePreferencesStore.persist.rehydrate();
    setHydrated(true);
  }, []);

  return hydrated;
}

/**
 * Get preferences with SSR-safe defaults
 */
export function getPreferencesSnapshot(): UserPreferences {
  if (typeof window === 'undefined') {
    return defaultPreferences;
  }
  return usePreferencesStore.getState();
}
