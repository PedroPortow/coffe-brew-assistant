'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  useBrewStore,
  useBrewTimer,
  useBrewProgress,
  useBrewControls,
} from '@/store';
import {
  Card,
  CardContent,
  BigButton,
  TimeDisplay,
  NumberDisplay,
} from '@/components/ui';
import { RecipeSchema, BreadcrumbSchema, SITE_CONFIG } from '@/lib/seo';
import type { Locale } from '@/i18n/config';
import { Pause, Play, RotateCcw, SkipForward, ChevronLeft } from 'lucide-react';

/**
 * Timer Client Component
 * 
 * Displays the active brewing timer with step-by-step guidance.
 * Includes dynamic JSON-LD based on the current recipe.
 */

interface TimerClientProps {
  locale: string;
}

export function TimerClient({ locale }: TimerClientProps) {
  const router = useRouter();

  // Store state
  const status = useBrewStore((s) => s.status);
  const currentRecipe = useBrewStore((s) => s.currentRecipe);
  const currentStepIndex = useBrewStore((s) => s.currentStepIndex);

  // Progress
  const {
    currentStep,
    nextStep: upcomingStep,
    stepProgress,
    stepRemainingSeconds,
    totalRemainingSeconds,
    waterPoured,
  } = useBrewProgress();

  // Controls
  const { togglePause, reset, nextStep } = useBrewControls();

  // Start timer loop
  useBrewTimer();

  // Redirect if no active brew
  useEffect(() => {
    if (status === 'idle' || !currentRecipe) {
      router.push(`/${locale}`);
    }
  }, [status, currentRecipe, router, locale]);

  // Handle reset
  const handleReset = () => {
    reset();
    router.push(`/${locale}`);
  };

  // Handle back
  const handleBack = () => {
    reset();
    router.push(`/${locale}`);
  };

  if (!currentRecipe || !currentStep) {
    return (
      <div className="min-h-screen bg-app flex items-center justify-center">
        <div className="animate-pulse">
          <p className="text-secondary font-mono">Loading...</p>
        </div>
      </div>
    );
  }

  const isRunning = status === 'running';
  const isPaused = status === 'paused';
  const isFinished = status === 'finished';

  // Build breadcrumb data
  const breadcrumbItems = [
    { name: 'Coffee Flow', url: `${SITE_CONFIG.domain}/${locale}` },
    { name: currentRecipe.name, url: `${SITE_CONFIG.domain}/${locale}/timer` },
  ];

  return (
    <>
      {/* JSON-LD Structured Data */}
      <RecipeSchema
        recipe={currentRecipe}
        locale={locale as Locale}
        url={`${SITE_CONFIG.domain}/${locale}/timer`}
      />
      <BreadcrumbSchema items={breadcrumbItems} />

      <main className="min-h-screen bg-app flex flex-col">
        {/* Header */}
        <header className="border-b border-border p-4">
          <div className="flex items-center justify-between">
            <button
              onClick={handleBack}
              className="flex items-center gap-2 text-secondary hover:text-primary transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
              <span className="text-sm">Back</span>
            </button>
            
            <h1 className="text-lg font-medium text-center flex-1">
              {currentRecipe.name}
            </h1>
            
            <span className="text-xs font-mono text-secondary">
              {currentStepIndex + 1}/{currentRecipe.steps.length}
            </span>
          </div>
        </header>

        {/* Main Timer Display */}
        <div className="flex-1 flex flex-col items-center justify-center p-6">
          {/* Status Indicator */}
          {isPaused && (
            <div className="mb-4 px-3 py-1 rounded-full bg-accent/20 text-accent text-xs font-mono uppercase">
              Paused
            </div>
          )}
          {isFinished && (
            <div className="mb-4 px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-xs font-mono uppercase">
              Complete
            </div>
          )}

          {/* Current Step Card */}
          <Card size="lg" className="w-full max-w-md text-center mb-6">
            <CardContent className="py-8">
              {/* Step Type Badge */}
              <p className="text-sm uppercase tracking-wider text-accent mb-2 font-mono">
                {currentStep.type}
              </p>
              
              {/* Step Label */}
              <h2 className="text-3xl font-bold mb-6">{currentStep.label}</h2>

              {/* Step Timer */}
              <TimeDisplay
                seconds={stepRemainingSeconds}
                size="hero"
                variant={stepRemainingSeconds <= 5 && isRunning ? 'accent' : 'default'}
                className="justify-center mb-6"
              />

              {/* Water amounts */}
              {currentStep.waterGrams > 0 && (
                <div className="flex justify-center gap-8 pt-6 border-t border-border">
                  <NumberDisplay
                    value={currentStep.waterGrams}
                    unit="g"
                    label="Add"
                    size="lg"
                    variant="accent"
                  />
                  <NumberDisplay
                    value={currentStep.cumulativeWater}
                    unit="g"
                    label="Target"
                    size="lg"
                  />
                </div>
              )}

              {/* Description */}
              {currentStep.description && (
                <p className="text-sm text-secondary mt-6 max-w-xs mx-auto leading-relaxed">
                  {currentStep.description}
                </p>
              )}
            </CardContent>
          </Card>

          {/* Progress Bar */}
          <div className="w-full max-w-md mb-6">
            <div className="h-2 bg-surface border border-border rounded-full overflow-hidden">
              <div
                className="h-full bg-accent transition-all duration-100 ease-linear"
                style={{ width: `${stepProgress * 100}%` }}
              />
            </div>
          </div>

          {/* Next Step Preview */}
          {upcomingStep && !isFinished && (
            <div className="w-full max-w-md mb-6">
              <Card variant="ghost" size="sm" className="bg-surface/50">
                <CardContent className="flex items-center justify-between py-3 px-4">
                  <div className="text-left">
                    <p className="text-xs text-secondary uppercase tracking-wider">
                      Next
                    </p>
                    <p className="text-sm text-primary">{upcomingStep.label}</p>
                  </div>
                  {upcomingStep.waterGrams > 0 && (
                    <p className="font-mono text-secondary">
                      +{upcomingStep.waterGrams}g
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          )}

          {/* Total Time Remaining */}
          <div className="text-center">
            <p className="text-xs uppercase tracking-wider text-secondary mb-1">
              Total Remaining
            </p>
            <TimeDisplay seconds={totalRemainingSeconds} size="md" variant="muted" />
          </div>
        </div>

        {/* Controls */}
        <footer className="border-t border-border p-6 bg-surface/50">
          <div className="flex items-center justify-center gap-6">
            {/* Reset */}
            <BigButton
              variant="ghost"
              size="circle"
              onClick={handleReset}
              aria-label="Reset"
            >
              <RotateCcw className="w-6 h-6" />
            </BigButton>

            {/* Play/Pause */}
            {!isFinished && (
              <BigButton
                variant="primary"
                size="circle-xl"
                onClick={togglePause}
                aria-label={isRunning ? 'Pause' : 'Resume'}
              >
                {isRunning ? (
                  <Pause className="w-8 h-8" />
                ) : (
                  <Play className="w-8 h-8 ml-1" />
                )}
              </BigButton>
            )}

            {/* Finished state */}
            {isFinished && (
              <BigButton
                variant="primary"
                size="xl"
                onClick={handleReset}
                className="px-12"
              >
                Done!
              </BigButton>
            )}

            {/* Skip */}
            {!isFinished && (
              <BigButton
                variant="ghost"
                size="circle"
                onClick={nextStep}
                aria-label="Skip to next step"
              >
                <SkipForward className="w-6 h-6" />
              </BigButton>
            )}
          </div>
        </footer>
      </main>
    </>
  );
}
