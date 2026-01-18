'use client';

import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

/**
 * NumberDisplay Component - "The Lab" Aesthetic
 * 
 * Precision display for numerical data (time, weight, ratios).
 * Uses JetBrains Mono for that instrument-grade look.
 * Tabular nums for perfect alignment.
 */

const numberDisplayVariants = cva(
  // Base: mono font, tabular figures, precise alignment
  [
    'font-mono tabular-nums',
    'leading-none tracking-tight',
    'text-primary',
  ],
  {
    variants: {
      size: {
        sm: 'text-xl',
        md: 'text-3xl',
        lg: 'text-5xl',
        xl: 'text-6xl',
        '2xl': 'text-7xl',
        hero: 'text-8xl',
      },
      variant: {
        default: '',
        accent: 'text-accent',
        muted: 'text-secondary',
      },
    },
    defaultVariants: {
      size: 'lg',
      variant: 'default',
    },
  }
);

export interface NumberDisplayProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof numberDisplayVariants> {
  /** The value to display */
  value: string | number;
  /** Optional unit label (g, ml, °C, etc.) */
  unit?: string;
  /** Optional label above the number */
  label?: string;
}

const NumberDisplay = React.forwardRef<HTMLDivElement, NumberDisplayProps>(
  ({ className, size, variant, value, unit, label, ...props }, ref) => (
    <div ref={ref} className={cn('flex flex-col items-center', className)} {...props}>
      {label && (
        <span className="text-xs uppercase tracking-wider text-secondary mb-1">
          {label}
        </span>
      )}
      <div className="flex items-baseline justify-center gap-1">
        <span className={cn(numberDisplayVariants({ size, variant }))}>
          {value}
        </span>
        {unit && (
          <span className="text-secondary font-mono text-lg">
            {unit}
          </span>
        )}
      </div>
    </div>
  )
);
NumberDisplay.displayName = 'NumberDisplay';

/**
 * TimeDisplay - Specialized for MM:SS format
 */
export interface TimeDisplayProps
  extends Omit<NumberDisplayProps, 'value' | 'unit'> {
  /** Time in seconds */
  seconds: number;
  /** Show milliseconds */
  showMs?: boolean;
}

function formatTime(seconds: number, showMs: boolean = false): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 10);
  
  const base = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  return showMs ? `${base}.${ms}` : base;
}

const TimeDisplay = React.forwardRef<HTMLDivElement, TimeDisplayProps>(
  ({ seconds, showMs = false, ...props }, ref) => (
    <NumberDisplay
      ref={ref}
      value={formatTime(seconds, showMs)}
      {...props}
    />
  )
);
TimeDisplay.displayName = 'TimeDisplay';

/**
 * WeightDisplay - Specialized for weight in grams
 */
export interface WeightDisplayProps
  extends Omit<NumberDisplayProps, 'value' | 'unit'> {
  /** Weight in grams */
  grams: number;
  /** Show decimal places */
  decimals?: 0 | 1 | 2;
}

const WeightDisplay = React.forwardRef<HTMLDivElement, WeightDisplayProps>(
  ({ grams, decimals = 0, ...props }, ref) => (
    <NumberDisplay
      ref={ref}
      value={grams.toFixed(decimals)}
      unit="g"
      {...props}
    />
  )
);
WeightDisplay.displayName = 'WeightDisplay';

/**
 * RatioDisplay - For showing brew ratios like 1:15
 */
export interface RatioDisplayProps
  extends Omit<NumberDisplayProps, 'value' | 'unit'> {
  /** Ratio (e.g., 15 for 1:15) */
  ratio: number;
}

const RatioDisplay = React.forwardRef<HTMLDivElement, RatioDisplayProps>(
  ({ ratio, ...props }, ref) => (
    <NumberDisplay
      ref={ref}
      value={`1:${ratio}`}
      {...props}
    />
  )
);
RatioDisplay.displayName = 'RatioDisplay';

/**
 * TemperatureDisplay - For water temperature
 */
export interface TemperatureDisplayProps
  extends Omit<NumberDisplayProps, 'value' | 'unit'> {
  /** Temperature value */
  temp: number;
  /** Unit: Celsius or Fahrenheit */
  scale?: 'C' | 'F';
}

const TemperatureDisplay = React.forwardRef<HTMLDivElement, TemperatureDisplayProps>(
  ({ temp, scale = 'C', ...props }, ref) => (
    <NumberDisplay
      ref={ref}
      value={temp}
      unit={`°${scale}`}
      {...props}
    />
  )
);
TemperatureDisplay.displayName = 'TemperatureDisplay';

export {
  NumberDisplay,
  TimeDisplay,
  WeightDisplay,
  RatioDisplay,
  TemperatureDisplay,
  numberDisplayVariants,
  formatTime,
};
