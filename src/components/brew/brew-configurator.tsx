'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Coffee, Droplets, FlaskConical } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Card,
  CardContent,
  BigButton,
  NumberDisplay,
  BalanceSlider,
  StrengthSlider,
} from '@/components/ui';
import { RecipeGrid, type RecipeDefinition } from './recipe-card';
import {
  calculateStandardV60,
  calculateKasuya46,
  getBalanceLabel,
  getStrengthLabel,
  type BrewMethod,
  BREW_CONSTANTS,
} from '@/lib/calculators';
import { useBrewStore, usePreferencesStore, usePreferencesHydrated } from '@/store';

/**
 * Coffee input component with +/- controls
 */
interface CoffeeInputProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
}

function CoffeeInput({
  value,
  onChange,
  min = BREW_CONSTANTS.MIN_COFFEE_GRAMS,
  max = BREW_CONSTANTS.MAX_COFFEE_GRAMS,
  step = 1,
}: CoffeeInputProps) {
  const t = useTranslations('home');

  const decrement = () => onChange(Math.max(min, value - step));
  const increment = () => onChange(Math.min(max, value + step));

  return (
    <div className="flex flex-col items-center">
      <span className="text-xs uppercase tracking-wider text-secondary mb-2">
        {t('coffeeAmount')}
      </span>
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={decrement}
          disabled={value <= min}
          className="w-10 h-10 rounded-md border border-border bg-surface text-primary
                     hover:border-secondary disabled:opacity-40 disabled:cursor-not-allowed
                     transition-colors text-xl font-mono"
        >
          -
        </button>
        <NumberDisplay value={value} unit="g" size="xl" />
        <button
          type="button"
          onClick={increment}
          disabled={value >= max}
          className="w-10 h-10 rounded-md border border-border bg-surface text-primary
                     hover:border-secondary disabled:opacity-40 disabled:cursor-not-allowed
                     transition-colors text-xl font-mono"
        >
          +
        </button>
      </div>
    </div>
  );
}

/**
 * Kasuya 4:6 configuration panel
 */
interface KasuyaConfigProps {
  balance: number;
  strength: number;
  onBalanceChange: (value: number) => void;
  onStrengthChange: (value: number) => void;
  coffeeGrams: number;
  ratio: number;
}

function KasuyaConfig({
  balance,
  strength,
  onBalanceChange,
  onStrengthChange,
  coffeeGrams,
  ratio,
}: KasuyaConfigProps) {
  const t = useTranslations('kasuya');
  const totalWater = coffeeGrams * ratio;
  const firstPhase = Math.round(totalWater * 0.4);
  const secondPhase = totalWater - firstPhase;

  // Calculate number of pours based on strength
  const getPoursCount = (s: number) => {
    if (s <= 2) return 4;
    if (s <= 4) return 3;
    return 2;
  };

  return (
    <Card size="md" className="mt-4 animate-in slide-in-from-top-2 duration-300">
      <CardContent className="space-y-6">
        {/* Balance Slider */}
        <div>
          <BalanceSlider value={balance} onChange={onBalanceChange} />
          <p className="text-xs text-secondary mt-2">
            {t('firstPhase')}: {firstPhase}g
          </p>
        </div>

        {/* Strength Slider */}
        <div>
          <StrengthSlider value={strength} onChange={onStrengthChange} />
          <p className="text-xs text-secondary mt-2">
            {t('secondPhase')}: {secondPhase}g ({getPoursCount(strength)} {t('pours')})
          </p>
        </div>

        {/* Current selection summary */}
        <div className="pt-4 border-t border-border flex justify-between text-sm">
          <span className="text-secondary">Profile:</span>
          <span className="text-primary font-medium">
            {getBalanceLabel(balance)}, {getStrengthLabel(strength)}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * Main Brew Configurator Component
 */
export interface BrewConfiguratorProps {
  locale: string;
}

export function BrewConfigurator({ locale }: BrewConfiguratorProps) {
  const t = useTranslations('home');
  const tRecipes = useTranslations('recipes');
  const router = useRouter();
  
  // Zustand stores
  const startBrew = useBrewStore((state) => state.startBrew);
  const hydrated = usePreferencesHydrated();
  
  // Get persisted preferences
  const selectedMethod = usePreferencesStore((s) => s.selectedMethod);
  const coffeeGrams = usePreferencesStore((s) => s.coffeeGrams);
  const ratio = usePreferencesStore((s) => s.ratio);
  const balance = usePreferencesStore((s) => s.kasuyaBalance);
  const strength = usePreferencesStore((s) => s.kasuyaStrength);
  
  // Actions to update preferences
  const setMethod = usePreferencesStore((s) => s.setMethod);
  const setCoffeeGrams = usePreferencesStore((s) => s.setCoffeeGrams);
  const setBalance = usePreferencesStore((s) => s.setKasuyaBalance);
  const setStrength = usePreferencesStore((s) => s.setKasuyaStrength);
  const recordBrew = usePreferencesStore((s) => s.recordBrew);

  // Derived values
  const totalWater = coffeeGrams * ratio;
  const estimatedTime = selectedMethod === 'v60-kasuya-46' 
    ? '3:30' 
    : '3:00';

  // Recipe definitions
  const recipes: RecipeDefinition[] = [
    {
      id: 'v60-kasuya-46',
      name: tRecipes('kasuya46.name'),
      description: tRecipes('kasuya46.description'),
      shortDesc: tRecipes('kasuya46.shortDesc'),
      icon: <FlaskConical className="w-8 h-8" />,
      estimatedTime: '3:30',
      difficulty: 'medium',
      featured: true,
    },
    {
      id: 'v60-standard',
      name: tRecipes('v60Standard.name'),
      description: tRecipes('v60Standard.description'),
      shortDesc: tRecipes('v60Standard.shortDesc'),
      icon: <Coffee className="w-8 h-8" />,
      estimatedTime: '3:00',
      difficulty: 'easy',
    },
    {
      id: 'v60-hoffmann',
      name: tRecipes('hoffmann.name'),
      description: tRecipes('hoffmann.description'),
      shortDesc: tRecipes('hoffmann.shortDesc'),
      icon: <Droplets className="w-8 h-8" />,
      estimatedTime: '3:30',
      difficulty: 'advanced',
    },
  ];

  // Handle brew start
  const handleStartBrew = () => {
    if (!selectedMethod) return;

    let recipe;

    if (selectedMethod === 'v60-kasuya-46') {
      recipe = calculateKasuya46({
        coffeeGrams,
        ratio,
        balance,
        strength,
      });
    } else if (selectedMethod === 'v60-standard') {
      recipe = calculateStandardV60({
        coffeeGrams,
        ratio,
      });
    } else {
      // Hoffmann method - use standard for now
      recipe = calculateStandardV60({
        coffeeGrams,
        ratio,
      });
    }

    // Record the brew and start
    recordBrew();
    startBrew(recipe);
    router.push(`/${locale}/timer`);
  };

  // Show loading skeleton while hydrating from localStorage
  if (!hydrated) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-8 w-32 bg-surface rounded" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="h-40 bg-surface rounded-md border border-border md:col-span-2" />
          <div className="h-40 bg-surface rounded-md border border-border" />
          <div className="h-40 bg-surface rounded-md border border-border" />
        </div>
        <div className="h-24 bg-surface rounded-md border border-border" />
        <div className="h-14 bg-surface rounded-md w-full md:w-72 mx-auto" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Recipe Selection Grid */}
      <section>
        <h2 className="text-xs uppercase tracking-wider text-secondary mb-4">
          {t('selectRecipe')}
        </h2>
        <RecipeGrid
          recipes={recipes}
          selectedId={selectedMethod}
          onSelect={setMethod}
        />
      </section>

      {/* Kasuya Configuration (expandable) */}
      {selectedMethod === 'v60-kasuya-46' && (
        <KasuyaConfig
          balance={balance}
          strength={strength}
          onBalanceChange={setBalance}
          onStrengthChange={setStrength}
          coffeeGrams={coffeeGrams}
          ratio={ratio}
        />
      )}

      {/* Coffee Input & Summary */}
      <section className="flex flex-col md:flex-row items-center justify-between gap-8 py-6 border-t border-b border-border">
        {/* Coffee Grams Input */}
        <CoffeeInput value={coffeeGrams} onChange={setCoffeeGrams} />

        {/* Summary Stats */}
        <div className="flex gap-8">
          <div className="text-center">
            <span className="text-xs uppercase tracking-wider text-secondary block mb-1">
              {t('waterAmount')}
            </span>
            <span className="font-mono text-2xl text-primary">{totalWater}g</span>
          </div>
          <div className="text-center">
            <span className="text-xs uppercase tracking-wider text-secondary block mb-1">
              {t('ratio')}
            </span>
            <span className="font-mono text-2xl text-primary">1:{ratio}</span>
          </div>
          <div className="text-center">
            <span className="text-xs uppercase tracking-wider text-secondary block mb-1">
              {t('time')}
            </span>
            <span className="font-mono text-2xl text-primary">{estimatedTime}</span>
          </div>
        </div>
      </section>

      {/* Start Button */}
      <section className="flex justify-center pt-4">
        <BigButton
          variant="primary"
          size="xl"
          onClick={handleStartBrew}
          disabled={!selectedMethod}
          className="w-full md:w-auto md:min-w-[280px]"
        >
          {t('startBrew')}
        </BigButton>
      </section>
    </div>
  );
}
