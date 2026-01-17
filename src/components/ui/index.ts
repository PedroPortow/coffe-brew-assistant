/**
 * Coffee Flow - UI Components
 * 
 * "The Lab" aesthetic components inspired by 
 * Dieter Rams and precision instruments.
 */

// Card
export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardDescription,
  CardContent,
  cardVariants,
  type CardProps,
} from './card';

// Buttons
export {
  BigButton,
  IconButton,
  bigButtonVariants,
  iconButtonVariants,
  type BigButtonProps,
  type IconButtonProps,
} from './big-button';

// Number Displays
export {
  NumberDisplay,
  TimeDisplay,
  WeightDisplay,
  RatioDisplay,
  TemperatureDisplay,
  numberDisplayVariants,
  formatTime,
  type NumberDisplayProps,
  type TimeDisplayProps,
  type WeightDisplayProps,
  type RatioDisplayProps,
  type TemperatureDisplayProps,
} from './number-display';

// Sliders
export {
  PrecisionSlider,
  BalanceSlider,
  StrengthSlider,
  type PrecisionSliderProps,
  type BalanceSliderProps,
  type StrengthSliderProps,
} from './precision-slider';

// Liquid Animation
export {
  LiquidBackground,
  SimpleLiquidBackground,
  type LiquidBackgroundProps,
} from './liquid-background';
