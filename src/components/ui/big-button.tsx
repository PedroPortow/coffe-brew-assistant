import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

/**
 * BigButton Component - "The Lab" Aesthetic
 * 
 * Large, prominent action button for primary brew actions.
 * Uses International Orange accent color.
 * Flat design with no shadows, thin borders.
 */

const bigButtonVariants = cva(
  // Base: flat, no shadow, precise feel
  [
    'inline-flex items-center justify-center',
    'font-medium uppercase tracking-wider',
    'border transition-all duration-150',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-app',
    'disabled:pointer-events-none disabled:opacity-40',
    'active:scale-[0.98]',
  ],
  {
    variants: {
      variant: {
        // Primary action - solid accent color
        primary: [
          'bg-accent text-accent-foreground border-accent',
          'hover:bg-accent/90',
        ],
        // Secondary - outlined
        secondary: [
          'bg-transparent text-primary border-border',
          'hover:bg-surface hover:border-secondary',
        ],
        // Ghost - minimal
        ghost: [
          'bg-transparent text-secondary border-transparent',
          'hover:text-primary hover:bg-surface',
        ],
        // Danger - for destructive actions
        danger: [
          'bg-transparent text-[#ef4444] border-[#ef4444]/50',
          'hover:bg-[#ef4444]/10 hover:border-[#ef4444]',
        ],
      },
      size: {
        // Standard button
        md: 'h-12 px-6 text-sm rounded-md',
        // Large prominent button
        lg: 'h-14 px-8 text-base rounded-md',
        // Extra large - for main brew action
        xl: 'h-16 px-10 text-lg rounded-md',
        // Circular buttons
        circle: 'h-16 w-16 rounded-full text-lg',
        'circle-lg': 'h-20 w-20 rounded-full text-xl',
        'circle-xl': 'h-24 w-24 rounded-full text-2xl',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'lg',
    },
  }
);

export interface BigButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof bigButtonVariants> {
  /** Show a pulsing indicator for attention */
  pulse?: boolean;
}

const BigButton = React.forwardRef<HTMLButtonElement, BigButtonProps>(
  ({ className, variant, size, pulse, children, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        bigButtonVariants({ variant, size, className }),
        pulse && 'animate-pulse'
      )}
      {...props}
    >
      {children}
    </button>
  )
);
BigButton.displayName = 'BigButton';

/**
 * IconButton - Smaller button variant for icons
 */
const iconButtonVariants = cva(
  [
    'inline-flex items-center justify-center',
    'border transition-colors duration-150',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
    'disabled:pointer-events-none disabled:opacity-40',
  ],
  {
    variants: {
      variant: {
        default: 'bg-surface text-primary border-border hover:border-secondary',
        ghost: 'bg-transparent text-secondary border-transparent hover:text-primary hover:bg-surface',
        accent: 'bg-accent/10 text-accent border-accent/30 hover:bg-accent/20',
      },
      size: {
        sm: 'h-8 w-8 rounded-sm',
        md: 'h-10 w-10 rounded-md',
        lg: 'h-12 w-12 rounded-md',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  }
);

export interface IconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof iconButtonVariants> {}

const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(iconButtonVariants({ variant, size, className }))}
      {...props}
    />
  )
);
IconButton.displayName = 'IconButton';

export { BigButton, IconButton, bigButtonVariants, iconButtonVariants };
