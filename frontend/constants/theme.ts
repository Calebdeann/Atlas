/**
 * Premium Theme for Smokeless Onboarding
 * Lessly companion app - clean, friendly, engaging
 */

import { processFontWeight } from "react-native-reanimated/lib/typescript/css/native";

// Brand colors - Lessly theme
export const brandColors = {
  primary: '#21252B',      // Black button / primary dark
  secondary: '#86C31E',    // Green highlight / accent
  text: '#1A1A1A',         // Main text color
  textSecondary: '#6B7280', // Secondary text
  border: '#D7D7D7',       // Button outline / borders
  borderDark: '#000000',       // Button outline / borders
  background: '#F5F5F5',   // Light background
  white: '#FFFFFF',
  speechBubble: {
    background: '#FFFFFF',
    border: '#D7D7D7',
    shadow: '#D7D7D7',
  },
} as const;

export const theme = {
  // Brand colors (new Lessly theme)
  brand: brandColors,

  // Section A: Light mode (Lessly theme)
  sectionA: {
    background: brandColors.background,
    backgroundGradient: [brandColors.background, brandColors.background] as const,
    text: brandColors.text,
    textSecondary: brandColors.textSecondary,
    accent: brandColors.secondary,
    gold: '#F59E0B',
    buttonBackground: [brandColors.primary, brandColors.primary] as const,
    buttonText: '#FFFFFF',
    buttonDisabledBackground: ['#D1D5DB', '#D1D5DB'] as const,
    buttonDisabledText: '#9CA3AF',
    iconColor: brandColors.text,
    progressBackground: brandColors.primary,
    progressFill: brandColors.secondary,
  },

  // Section B: Lessly theme
  sectionB: {
    background: brandColors.background,
    backgroundGradient: [brandColors.background, brandColors.background] as const,
    text: brandColors.text,
    textSecondary: brandColors.textSecondary,
    accent: brandColors.secondary,
    gold: '#D4A574',
    buttonBackground: [brandColors.primary, brandColors.primary] as const,
    buttonText: '#FFFFFF',
    buttonDisabledBackground: ['#D1D5DB', '#D1D5DB'] as const,
    buttonDisabledText: '#9CA3AF',
    iconColor: brandColors.text,
    progressBackground: brandColors.primary,
    progressFill: brandColors.secondary,
  },

  // Section C: Lessly theme
  sectionC: {
    background: brandColors.background,
    backgroundGradient: [brandColors.background, brandColors.background] as const,
    text: brandColors.text,
    textSecondary: brandColors.textSecondary,
    accent: brandColors.secondary,
    border: brandColors.border,
    buttonBackground: [brandColors.primary, brandColors.primary] as const,
    buttonText: '#FFFFFF',
    buttonDisabledBackground: ['#D1D5DB', '#D1D5DB'] as const,
    buttonDisabledText: '#9CA3AF',
    iconColor: brandColors.text,
    progressBackground: brandColors.primary,
    progressFill: brandColors.secondary,
  },

  // Section D: Lessly theme
  sectionD: {
    background: brandColors.background,
    backgroundGradient: [brandColors.background, brandColors.background] as const,
    text: brandColors.text,
    textSecondary: brandColors.textSecondary,
    accent: brandColors.secondary,
    gold: '#F59E0B',
    border: brandColors.border,
    buttonBackground: [brandColors.primary, brandColors.primary] as const,
    buttonText: '#FFFFFF',
    buttonDisabledBackground: ['#D1D5DB', '#D1D5DB'] as const,
    buttonDisabledText: '#9CA3AF',
    iconColor: brandColors.text,
    progressBackground: brandColors.primary,
    progressFill: brandColors.secondary,
  },

  // Section E: Lessly theme
  sectionE: {
    background: brandColors.background,
    backgroundGradient: [brandColors.background, brandColors.background] as const,
    text: brandColors.text,
    textSecondary: brandColors.textSecondary,
    accent: brandColors.secondary,
    gold: '#F59E0B',
    border: brandColors.border,
    buttonBackground: [brandColors.primary, brandColors.primary] as const,
    buttonText: '#FFFFFF',
    buttonDisabledBackground: ['#D1D5DB', '#D1D5DB'] as const,
    buttonDisabledText: '#9CA3AF',
    iconColor: brandColors.text,
    progressBackground: brandColors.primary,
    progressFill: brandColors.secondary,
  },

  // Section F: Lessly theme
  sectionF: {
    background: brandColors.background,
    backgroundGradient: [brandColors.background, brandColors.background] as const,
    text: brandColors.text,
    textSecondary: brandColors.textSecondary,
    accent: brandColors.secondary,
    gold: '#F59E0B',
    border: brandColors.border,
    buttonBackground: [brandColors.primary, brandColors.primary] as const,
    buttonText: '#FFFFFF',
    buttonDisabledBackground: ['#D1D5DB', '#D1D5DB'] as const,
    buttonDisabledText: '#9CA3AF',
    iconColor: brandColors.text,
    progressBackground: brandColors.primary,
    progressFill: brandColors.secondary,
  },

  // Section G: Lessly theme
  sectionG: {
    background: brandColors.background,
    backgroundGradient: [brandColors.background, brandColors.background] as const,
    text: brandColors.text,
    textSecondary: brandColors.textSecondary,
    accent: brandColors.secondary,
    gold: '#F59E0B',
    border: brandColors.border,
    buttonBackground: [brandColors.primary, brandColors.primary] as const,
    buttonText: '#FFFFFF',
    buttonDisabledBackground: ['#D1D5DB', '#D1D5DB'] as const,
    buttonDisabledText: '#9CA3AF',
    iconColor: brandColors.text,
    progressBackground: brandColors.primary,
    progressFill: brandColors.secondary,
  },

  // Common colors
  common: {
    white: '#FFFFFF',
    black: '#000000',
    error: '#EF4444',
    success: brandColors.secondary,
    disabled: '#9CA3AF',
    disabledBg: '#F3F4F6',
  },

  // Progress bar
  progress: {
    background: brandColors.primary,
    fill: brandColors.secondary,
    fillGradient: [brandColors.secondary, brandColors.secondary] as const,
  },

  // Typography
  typography: {
    fontSizeXS: 12,
    fontSizeSM: 14,
    fontSizeMD: 16,
    fontSizeLG: 20,
    fontSizeXL: 24,
    fontSize2XL: 32,
    fontSize3XL: 40,
    fontSize4XL: 48,

    lineHeightTight: 1.2,
    lineHeightNormal: 1.5,
    lineHeightRelaxed: 1.75,

    fontWeightRegular: '400' as const,
    fontWeightMedium: '500' as const,
    fontWeightSemibold: '600' as const,
    fontWeightBold: '700' as const,

    // Brand font - Oxanium for Lessly theme
    fontName: 'Oxanium',

    // Default font families - Oxanium
    fontFamilyExtraLight: 'Oxanium-ExtraLight',
    fontFamilyLight: 'Oxanium-Light',
    fontFamilyRegular: 'Oxanium-Regular',
    fontFamilyMedium: 'Oxanium-Medium',
    fontFamilySemiBold: 'Oxanium-SemiBold',
    fontFamilyBold: 'Oxanium-Bold',
    fontFamilyExtraBold: 'Oxanium-ExtraBold',

    // Secondary brand font (Oswald) - use for specific branded elements
    secondaryFontExtraLight: 'Oswald-ExtraLight',
    secondaryFontLight: 'Oswald-Light',
    secondaryFontRegular: 'Oswald-Regular',
    secondaryFontMedium: 'Oswald-Medium',
    secondaryFontSemiBold: 'Oswald-SemiBold',
    secondaryFontBold: 'Oswald-Bold',
  },

  // Spacing
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    '2xl': 48,
    '3xl': 64,
  },

  // Border radius
  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    full: 9999,
  },

  // Shadows (for premium feel)
  shadows: {
    sm: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 1,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 3,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.15,
      shadowRadius: 16,
      elevation: 5,
    },
  },

  // Standardized button styles
  buttons: {
    // Primary button (dark background)
    primary: {
      backgroundColor: brandColors.primary,
      paddingVertical: 12,
      paddingHorizontal: 32,
      borderRadius: 16,
      borderWidth: 3,
      borderColor: brandColors.borderDark,
      // Shadow with zero blur, y-offset only
      shadowColor: brandColors.borderDark,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 1,
      shadowRadius: 0,
      elevation: 4,
    },
    primaryText: {
      fontSize: 15,
      fontFamily: 'Oxanium-Bold',
      color: brandColors.white,
      textTransform: 'uppercase' as const,
      letterSpacing: 1,
      lineHeight: 20,
    },
    // Secondary button (outlined)
    secondary: {
      backgroundColor: brandColors.white,
      paddingVertical: 12,
      paddingHorizontal: 32,
      borderRadius: 16,
      borderWidth: 3,
      borderColor: brandColors.border,
      // Shadow with zero blur, y-offset only
      shadowColor: brandColors.border,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 1,
      shadowRadius: 0,
      elevation: 4,
    },
    secondaryText: {
      fontSize: 15,
      fontFamily: 'Oxanium-Bold',
      color: brandColors.text,
      textTransform: 'uppercase' as const,
      letterSpacing: 1,
      lineHeight: 20,
    },
  },
};

// Helper function for endowed progress curve
// Starts fast, slows down toward the end (exponential decay)
export const endowedProgressCurve = (progress: number): number => {
  // Using an ease-out exponential curve
  // This makes progress feel faster at the beginning
  return 1 - Math.pow(1 - progress, 2.5);
};

// Section theme getter
export const getSectionTheme = (section: string) => {
  switch (section) {
    case 'A':
      return theme.sectionA;
    case 'B':
      return theme.sectionB;
    case 'C':
      return theme.sectionC;
    case 'D':
      return theme.sectionD;
    case 'E':
      return theme.sectionE;
    case 'F':
      return theme.sectionF;
    case 'G':
      return theme.sectionG;
    default:
      return theme.sectionC;
  }
};

// Helper to check if colors array is a single color (gradient not needed)
export const isSingleColor = (colors: readonly string[]): boolean => {
  return colors.length === 1 || (colors.length > 1 && colors.every(color => color === colors[0]));
};

// Font weight type for dynamic font selection
export type FontWeight = 'ExtraLight' | 'Light' | 'Regular' | 'Medium' | 'SemiBold' | 'Bold' | 'ExtraBold';

// Helper to get font family by weight (for dynamic font selection)
export const getFontFamily = (weight: FontWeight): string => {
  return `${theme.typography.fontName}-${weight}`;
};

// Font assets for useFonts hook - import this in components that need to load fonts
// Usage: const [fontsLoaded] = useFonts(fontAssets);
export const fontAssets = {
  // Primary font - Oxanium (Lessly theme)
  'Oxanium-ExtraLight': require('../assets/fonts/Oxanium/Oxanium-ExtraLight.ttf'),
  'Oxanium-Light': require('../assets/fonts/Oxanium/Oxanium-Light.ttf'),
  'Oxanium-Regular': require('../assets/fonts/Oxanium/Oxanium-Regular.ttf'),
  'Oxanium-Medium': require('../assets/fonts/Oxanium/Oxanium-Medium.ttf'),
  'Oxanium-SemiBold': require('../assets/fonts/Oxanium/Oxanium-SemiBold.ttf'),
  'Oxanium-Bold': require('../assets/fonts/Oxanium/Oxanium-Bold.ttf'),
  'Oxanium-ExtraBold': require('../assets/fonts/Oxanium/Oxanium-ExtraBold.ttf'),
  // Secondary font - Oswald
  'Oswald-ExtraLight': require('../assets/fonts/Oswald/Oswald-ExtraLight.ttf'),
  'Oswald-Light': require('../assets/fonts/Oswald/Oswald-Light.ttf'),
  'Oswald-Regular': require('../assets/fonts/Oswald/Oswald-Regular.ttf'),
  'Oswald-Medium': require('../assets/fonts/Oswald/Oswald-Medium.ttf'),
  'Oswald-SemiBold': require('../assets/fonts/Oswald/Oswald-SemiBold.ttf'),
  'Oswald-Bold': require('../assets/fonts/Oswald/Oswald-Bold.ttf'),
};
