/**
 * Centralized Color Configuration
 * 
 * This file contains all color constants used throughout the application.
 * Colors are organized by theme (light/dark) and purpose.
 * 
 * The CSS variable --sec-green is defined with a fallback value.
 * 
 * USAGE:
 * - For white backgrounds that should change to sec-green in dark mode:
 *   Replace `bg-white` with `bg-surface` class
 *   Example: <div className="bg-surface">...</div>
 * 
 * - Text colors automatically change to white in dark mode on surfaces:
 *   Text on bg-surface or bg-white will automatically be white in dark mode
 *   Common text classes (text-gray-900, text-black, etc.) are overridden to white
 *   Gradient text and brand colors are preserved
 * 
 * - Green to Gold conversion in dark mode:
 *   Green gradients automatically change to gold gradients in dark mode
 *   Green text colors (#007E67, #004236, #006A5B) change to gold (#F5EC9B) in dark mode
 *   This applies to both CSS classes and inline styles
 * 
 * - To use the color directly in JavaScript/TypeScript:
 *   import { COLORS, SEC_GREEN, CSS_VARIABLES } from '@/config/colors.config';
 *   const darkSurfaceColor = COLORS.dark.surface;
 * 
 * - To use in inline styles with CSS variable:
 *   style={{ backgroundColor: 'var(--sec-green, rgba(2, 110, 90, 1))' }}
 * 
 * - For inline text colors that need to be white in dark mode:
 *   Use CSS variable or add dark:text-white class
 *   Example: style={{ color: 'var(--text-surface, #111827)' }}
 *   Or: className="text-gray-900 dark:text-white"
 */

/**
 * Secondary Green Color
 * Used as the dark mode background color for white surfaces
 * CSS Variable: var(--sec-green, rgba(2, 110, 90, 1))
 */
export const SEC_GREEN = 'rgba(2, 110, 90, 1)';

/**
 * Gold Gradient Colors
 * Used in dark mode to replace green gradients
 */
export const GOLD_GRADIENT = 'linear-gradient(90deg, #905E26 0%, #F5EC9B 25.82%, #905E26 100%)';
export const GOLD_COLOR_LIGHT = '#F5EC9B';
export const GOLD_COLOR_DARK = '#905E26';

/**
 * Green Gradient Colors
 * Used in light mode, replaced with gold in dark mode
 */
export const GREEN_GRADIENT = 'linear-gradient(111.83deg, #004236 11.73%, #007E67 96.61%)';
export const GREEN_COLOR_PRIMARY = '#004236';
export const GREEN_COLOR_SECONDARY = '#007E67';

/**
 * Color Configuration Object
 * Use this object to access all color configurations in a structured way
 */
export const COLORS = {
  // Theme colors
  light: {
    background: '#ffffff',
    surface: '#ffffff',
    text: '#111827',
  },
  dark: {
    background: '#111827', // Keep existing dark background
    surface: SEC_GREEN, // New green background for surfaces in dark mode
    text: '#f9fafb',
  },
  // Brand colors
  primary: '#003B32',
  secondary: SEC_GREEN,
  // Gradient colors
  greenGradient: GREEN_GRADIENT,
  goldGradient: GOLD_GRADIENT,
  // Utility colors
  white: '#ffffff',
  black: '#000000',
} as const;

/**
 * CSS Variable Names
 * These match the CSS custom properties used in the application
 */
export const CSS_VARIABLES = {
  secGreen: 'var(--sec-green, rgba(2, 110, 90, 1))',
  greenGradient: 'var(--green-gradient)',
  goldGradient: 'var(--gold-gradient)',
} as const;

/**
 * Helper function to get color based on theme
 * @param theme - 'light' | 'dark'
 * @param colorType - 'background' | 'surface' | 'text'
 * @returns The color value for the specified theme and type
 */
export function getThemeColor(
  theme: 'light' | 'dark',
  colorType: 'background' | 'surface' | 'text'
): string {
  return COLORS[theme][colorType];
}

/**
 * Export default color configuration
 */
export default COLORS;

