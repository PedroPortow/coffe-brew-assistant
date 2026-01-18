'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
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
  LiquidBackground,
} from '@/components/ui';
import { RecipeSchema, BreadcrumbSchema, SITE_CONFIG } from '@/lib/seo';
import type { Locale } from '@/i18n/config';
import { Pause, Play, RotateCcw, SkipForward, ChevronLeft } from 'lucide-react';

/**
 * Timer translations interface
 */
interface TimerTranslations {
  back: string;
  paused: string;
  complete: string;
  next: string;
  add: string;
  target: string;
  totalRemaining: string;
  done: string;
  step: string;
  overallProgress: string;
  loading: string;
  stepTypes: {
    bloom: string;
    pour: string;
    wait: string;
    swirl: string;
    drawdown: string;
  };
}

/**
 * Timer Client Component
 * 
 * Displays the active brewing timer with step-by-step guidance.
 * Features an animated coffee liquid fill effect.
 */

interface TimerClientProps {
  locale: string;
  translations: TimerTranslations;
}

export function TimerClient({ locale, translations: t }: TimerClientProps) {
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
    overallProgress,
    stepRemainingSeconds,
    totalRemainingSeconds,
  } = useBrewProgress();

  // Controls
  const { togglePause, reset, nextStep } = useBrewControls();

  // Start timer loop - 50ms tick for smooth animations
  useBrewTimer(50);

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

  // Translate step type
  const getStepTypeLabel = (type: string): string => {
    const typeMap: Record<string, string> = {
      bloom: t.stepTypes.bloom,
      pour: t.stepTypes.pour,
      wait: t.stepTypes.wait,
      swirl: t.stepTypes.swirl,
      drawdown: t.stepTypes.drawdown,
    };
    return typeMap[type] || type;
  };

  if (!currentRecipe || !currentStep) {
    return (
      <div className="min-h-screen bg-app flex items-center justify-center">
        <div className="animate-pulse">
          <p className="text-secondary font-mono">{t.loading}</p>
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
              <span className="text-sm">{t.back}</span>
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
          <AnimatePresence>
            {isPaused && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-4 px-3 py-1 rounded-full bg-accent/20 text-accent text-xs font-mono uppercase"
              >
                {t.paused}
              </motion.div>
            )}
            {isFinished && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mb-4 px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-xs font-mono uppercase"
              >
                {t.complete}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Current Step Card with Liquid Fill Effect */}
          <div className="relative w-full max-w-md mb-6">
            <Card
              size="lg"
              className="relative overflow-hidden text-center border-accent/30"
            >
              {/* Liquid Fill Background */}
              <LiquidBackground
                progress={overallProgress}
                isActive={isRunning}
              />

              {/* Content Layer - Above the liquid */}
              <CardContent className="relative z-10 py-8">
                {/* Step Type Badge */}
                <motion.p
                  key={`type-${currentStepIndex}`}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-sm uppercase tracking-wider text-accent mb-2 font-mono"
                >
                  {getStepTypeLabel(currentStep.type)}
                </motion.p>
                
                {/* Step Label */}
                <motion.h2
                  key={`label-${currentStepIndex}`}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-3xl font-bold mb-6 text-primary drop-shadow-lg"
                >
                  {currentStep.label}
                </motion.h2>

                {/* Step Timer */}
                <div className="relative">
                  <TimeDisplay
                    seconds={stepRemainingSeconds}
                    size="hero"
                    variant={stepRemainingSeconds <= 5 && isRunning ? 'accent' : 'default'}
                    className="justify-center mb-6 drop-shadow-lg"
                  />
                  
                  {/* Pulse effect when time is low */}
                  {stepRemainingSeconds <= 5 && isRunning && (
                    <motion.div
                      className="absolute inset-0 rounded-lg bg-accent/20"
                      animate={{ opacity: [0.5, 0, 0.5] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    />
                  )}
                </div>

                {/* Water amounts */}
                {currentStep.waterGrams > 0 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="flex justify-center gap-8 pt-6 border-t border-border/50"
                  >
                    <NumberDisplay
                      value={currentStep.waterGrams}
                      unit="g"
                      label={t.add}
                      size="lg"
                      variant="accent"
                      className="drop-shadow-lg"
                    />
                    <NumberDisplay
                      value={currentStep.cumulativeWater}
                      unit="g"
                      label={t.target}
                      size="lg"
                      className="drop-shadow-lg"
                    />
                  </motion.div>
                )}

                {/* Description */}
                {currentStep.description && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="text-sm text-secondary mt-6 max-w-xs mx-auto leading-relaxed drop-shadow-md"
                  >
                    {currentStep.description}
                  </motion.p>
                )}
              </CardContent>
            </Card>

            {/* Glow effect around card when active */}
            {isRunning && (
              <div className="absolute -inset-1 bg-accent/20 rounded-lg blur-xl -z-10 animate-pulse" />
            )}
          </div>

          {/* Step Progress Bar */}
          <div className="w-full max-w-md mb-6">
            <div className="h-2 bg-surface border border-border rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-accent"
                initial={{ width: 0 }}
                animate={{ width: `${stepProgress * 100}%` }}
                transition={{ duration: 0.1, ease: 'linear' }}
              />
            </div>
            <div className="flex justify-between mt-2 text-xs text-secondary font-mono">
              <span>{t.step} {currentStepIndex + 1}</span>
              <span>{Math.round(stepProgress * 100)}%</span>
            </div>
          </div>

          {/* Overall Progress Indicator */}
          <div className="w-full max-w-md mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs uppercase tracking-wider text-secondary">
                {t.overallProgress}
              </span>
              <span className="text-xs font-mono text-accent">
                {Math.round(overallProgress * 100)}%
              </span>
            </div>
            <div className="flex gap-1">
              {currentRecipe.steps.map((step, i) => (
                <motion.div
                  key={step.id}
                  className={`h-1.5 flex-1 rounded-full ${
                    i < currentStepIndex
                      ? 'bg-accent'
                      : i === currentStepIndex
                      ? 'bg-accent'
                      : 'bg-border'
                  }`}
                  initial={false}
                  animate={{
                    scale: i === currentStepIndex ? [1, 1.1, 1] : 1,
                    opacity: i === currentStepIndex ? [0.7, 1, 0.7] : 1,
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: i === currentStepIndex ? Infinity : 0,
                  }}
                />
              ))}
            </div>
          </div>

          {/* Next Step Preview */}
          <AnimatePresence mode="wait">
            {upcomingStep && !isFinished && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="w-full max-w-md mb-6"
              >
                <Card variant="ghost" size="sm" className="bg-surface/50 border-border/50">
                  <CardContent className="flex items-center justify-between py-3 px-4">
                    <div className="text-left">
                      <p className="text-xs text-secondary uppercase tracking-wider">
                        {t.next}
                      </p>
                      <p className="text-sm text-primary">{upcomingStep.label}</p>
                    </div>
                    {upcomingStep.waterGrams > 0 && (
                      <p className="font-mono text-accent">
                        +{upcomingStep.waterGrams}g
                      </p>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Total Time Remaining */}
          <div className="text-center">
            <p className="text-xs uppercase tracking-wider text-secondary mb-1">
              {t.totalRemaining}
            </p>
            <TimeDisplay seconds={totalRemainingSeconds} size="md" variant="muted" />
          </div>
        </div>

        {/* Controls */}
        <footer className="border-t border-border p-6 bg-surface/50 backdrop-blur-sm">
          <div className="flex items-center justify-center gap-6">
            {/* Reset */}
            <motion.div whileTap={{ scale: 0.95 }}>
              <BigButton
                variant="ghost"
                size="circle"
                onClick={handleReset}
                aria-label="Reset"
              >
                <RotateCcw className="w-6 h-6" />
              </BigButton>
            </motion.div>

            {/* Play/Pause */}
            {!isFinished && (
              <motion.div
                whileTap={{ scale: 0.95 }}
                whileHover={{ scale: 1.05 }}
              >
                <BigButton
                  variant="primary"
                  size="circle-xl"
                  onClick={togglePause}
                  aria-label={isRunning ? 'Pause' : 'Resume'}
                  className="shadow-lg shadow-accent/30"
                >
                  <AnimatePresence mode="wait">
                    {isRunning ? (
                      <motion.div
                        key="pause"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                      >
                        <Pause className="w-8 h-8" />
                      </motion.div>
                    ) : (
                      <motion.div
                        key="play"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                      >
                        <Play className="w-8 h-8 ml-1" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </BigButton>
              </motion.div>
            )}

            {/* Finished state */}
            {isFinished && (
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
              >
                <BigButton
                  variant="primary"
                  size="xl"
                  onClick={handleReset}
                  className="px-12"
                >
                  {t.done}
                </BigButton>
              </motion.div>
            )}

            {/* Skip */}
            {!isFinished && (
              <motion.div whileTap={{ scale: 0.95 }}>
                <BigButton
                  variant="ghost"
                  size="circle"
                  onClick={nextStep}
                  aria-label="Skip to next step"
                >
                  <SkipForward className="w-6 h-6" />
                </BigButton>
              </motion.div>
            )}
          </div>
        </footer>
      </main>
    </>
  );
}
