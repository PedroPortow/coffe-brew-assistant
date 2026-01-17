'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

/**
 * PrecisionSlider Component - "The Lab" Aesthetic
 * 
 * Precision control slider for Kasuya 4:6 method parameters.
 * Inspired by scientific instruments and mixing boards.
 * 
 * Features:
 * - Discrete steps (1-5) with clear tick marks
 * - No shadows, thin borders
 * - Labels at each position
 */

export interface PrecisionSliderProps {
  /** Current value (1-5) */
  value: number;
  /** Change handler */
  onChange: (value: number) => void;
  /** Minimum value */
  min?: number;
  /** Maximum value */
  max?: number;
  /** Step increment */
  step?: number;
  /** Labels for each position */
  labels?: string[];
  /** Top label for the slider */
  label?: string;
  /** Show current value label */
  showValue?: boolean;
  /** Disabled state */
  disabled?: boolean;
  /** Additional class names */
  className?: string;
}

const PrecisionSlider = React.forwardRef<HTMLDivElement, PrecisionSliderProps>(
  (
    {
      value,
      onChange,
      min = 1,
      max = 5,
      step = 1,
      labels,
      label,
      showValue = true,
      disabled = false,
      className,
    },
    ref
  ) => {
    const steps = Math.floor((max - min) / step) + 1;
    const percentage = ((value - min) / (max - min)) * 100;

    const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
      if (disabled) return;
      
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const percent = x / rect.width;
      const rawValue = min + percent * (max - min);
      const snappedValue = Math.round(rawValue / step) * step;
      const clampedValue = Math.max(min, Math.min(max, snappedValue));
      
      onChange(clampedValue);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (disabled) return;
      
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
        e.preventDefault();
        onChange(Math.min(max, value + step));
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
        e.preventDefault();
        onChange(Math.max(min, value - step));
      }
    };

    return (
      <div ref={ref} className={cn('w-full', className)}>
        {/* Header */}
        {(label || showValue) && (
          <div className="flex items-center justify-between mb-3">
            {label && (
              <span className="text-xs uppercase tracking-wider text-secondary">
                {label}
              </span>
            )}
            {showValue && labels && (
              <span className="text-sm font-medium text-primary">
                {labels[value - min] || value}
              </span>
            )}
          </div>
        )}

        {/* Slider Track */}
        <div
          role="slider"
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={value}
          aria-label={label}
          tabIndex={disabled ? -1 : 0}
          onClick={handleClick}
          onKeyDown={handleKeyDown}
          className={cn(
            'relative h-10 cursor-pointer select-none',
            'focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-app rounded-sm',
            disabled && 'opacity-50 cursor-not-allowed'
          )}
        >
          {/* Background track */}
          <div className="absolute top-1/2 -translate-y-1/2 w-full h-1 bg-surface border border-border rounded-full" />

          {/* Filled track */}
          <div
            className="absolute top-1/2 -translate-y-1/2 h-1 bg-accent rounded-full transition-all duration-100"
            style={{ width: `${percentage}%` }}
          />

          {/* Tick marks */}
          <div className="absolute top-1/2 -translate-y-1/2 w-full flex justify-between px-0">
            {Array.from({ length: steps }).map((_, i) => {
              const tickValue = min + i * step;
              const isActive = tickValue <= value;
              const isCurrent = tickValue === value;

              return (
                <div
                  key={i}
                  className="flex flex-col items-center"
                  style={{ width: 0 }}
                >
                  {/* Tick line */}
                  <div
                    className={cn(
                      'w-px h-3 transition-colors',
                      isActive ? 'bg-accent' : 'bg-border'
                    )}
                  />
                  
                  {/* Tick dot for current value */}
                  {isCurrent && (
                    <div className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-accent border-2 border-app" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Thumb */}
          <div
            className={cn(
              'absolute top-1/2 -translate-y-1/2 -translate-x-1/2',
              'w-5 h-5 rounded-full',
              'bg-accent border-2 border-app',
              'transition-all duration-100',
              'hover:scale-110'
            )}
            style={{ left: `${percentage}%` }}
          />
        </div>

        {/* Bottom labels */}
        {labels && (
          <div className="flex justify-between mt-2">
            {labels.map((labelText, i) => {
              const labelValue = min + i * step;
              const isActive = labelValue === value;

              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => !disabled && onChange(labelValue)}
                  disabled={disabled}
                  className={cn(
                    'text-xs font-mono transition-colors',
                    isActive ? 'text-accent' : 'text-secondary hover:text-primary',
                    disabled && 'cursor-not-allowed'
                  )}
                >
                  {labelText}
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }
);
PrecisionSlider.displayName = 'PrecisionSlider';

/**
 * BalanceSlider - Pre-configured for Kasuya 4:6 balance control
 */
export interface BalanceSliderProps {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  className?: string;
}

const BALANCE_LABELS = ['Sweet', '', 'Balanced', '', 'Bright'];

const BalanceSlider = React.forwardRef<HTMLDivElement, BalanceSliderProps>(
  ({ value, onChange, disabled, className }, ref) => (
    <PrecisionSlider
      ref={ref}
      value={value}
      onChange={onChange}
      min={1}
      max={5}
      step={1}
      label="Balance"
      labels={BALANCE_LABELS}
      disabled={disabled}
      className={className}
    />
  )
);
BalanceSlider.displayName = 'BalanceSlider';

/**
 * StrengthSlider - Pre-configured for Kasuya 4:6 strength control
 */
export interface StrengthSliderProps {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  className?: string;
}

const STRENGTH_LABELS = ['Light', '', 'Medium', '', 'Strong'];

const StrengthSlider = React.forwardRef<HTMLDivElement, StrengthSliderProps>(
  ({ value, onChange, disabled, className }, ref) => (
    <PrecisionSlider
      ref={ref}
      value={value}
      onChange={onChange}
      min={1}
      max={5}
      step={1}
      label="Strength"
      labels={STRENGTH_LABELS}
      disabled={disabled}
      className={className}
    />
  )
);
StrengthSlider.displayName = 'StrengthSlider';

export { PrecisionSlider, BalanceSlider, StrengthSlider };
