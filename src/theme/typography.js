/**
 * MonGet Design System V1.0 - Typography Scale
 * Dual-font typography guide for budgeting experiences:
 * - Primary UI: Outfit (Google Fonts)
 * - Numerical / Data: IBM Plex Sans (Google Fonts) with tabular figures
 */

export const fonts = {
  // Outfit Font Family (Primary UI)
  outfit: {
    regular: 'Outfit_400Regular',
    medium: 'Outfit_500Medium',
    semiBold: 'Outfit_600SemiBold',
    bold: 'Outfit_700Bold',
  },
  // IBM Plex Sans Font Family (Numerical & Financial Data)
  numeric: {
    regular: 'IBMPlexSans_400Regular',
    medium: 'IBMPlexSans_500Medium',
    semiBold: 'IBMPlexSans_600SemiBold',
    bold: 'IBMPlexSans_700Bold',
  },
};

export const typography = {
  // 1. Display Currency (IBM PLEX SANS • Bold • 36px)
  displayCurrency: {
    fontFamily: fonts.numeric.bold,
    fontSize: 36,
    lineHeight: 44,
    letterSpacing: -0.5,
    fontVariant: ['tabular-nums'],
  },

  // 2. PIN Digits / Keypad (IBM PLEX SANS • Semibold • 24px)
  pinDigits: {
    fontFamily: fonts.numeric.semiBold,
    fontSize: 24,
    lineHeight: 32,
    letterSpacing: 1.5,
    fontVariant: ['tabular-nums'],
  },

  // 3. Section Title (OUTFIT • Bold • 18px)
  sectionTitle: {
    fontFamily: fonts.outfit.bold,
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: -0.2,
  },

  // 4. Body Regular (OUTFIT • Medium • 16px)
  bodyRegular: {
    fontFamily: fonts.outfit.medium,
    fontSize: 16,
    lineHeight: 22,
  },

  // 5. Roasting Note / Alert Caption (OUTFIT • Normal • 12px)
  roastingNote: {
    fontFamily: fonts.outfit.regular,
    fontSize: 12,
    lineHeight: 18,
  },

  // Additional Supporting Scales
  caption: {
    fontFamily: fonts.outfit.medium,
    fontSize: 13,
    lineHeight: 18,
  },
  labelSmall: {
    fontFamily: fonts.outfit.semiBold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  currencyMedium: {
    fontFamily: fonts.numeric.bold,
    fontSize: 22,
    lineHeight: 28,
    fontVariant: ['tabular-nums'],
  },
  currencySmall: {
    fontFamily: fonts.numeric.semiBold,
    fontSize: 15,
    lineHeight: 20,
    fontVariant: ['tabular-nums'],
  },
};
