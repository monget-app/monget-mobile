/**
 * MonGet Design System V1.0 - Color Tokens
 * Derived from MonGet Design System V1.0 specification
 */
export const colors = {
  // Core Tokens
  brand: '#006A4E', // Primary CTA & active controls (Emerald Deep)
  brandPressed: '#00523C', // Pressed primary CTA
  primary: '#059669', // bg-emerald-600 (Brand Accent)
  primaryLight: '#ECFDF5', // bg-emerald-50 (Brand Tint/Badge)
  primaryHover: '#047857', // bg-emerald-700
  warning: '#D97706', // Pending sync & caution accent
  warningLight: '#FFFBEB', // Caution surface tint

  textPrimary: '#0F172A', // bg-slate-900 (Headings, Main Text)
  textSecondary: '#64748B', // bg-slate-500 (Muted, Secondary Text)
  textTertiary: '#94A3B8', // bg-slate-400 (Placeholder, Sub-labels)

  surface: '#FFFFFF', // bg-white (Card & Surface Base)
  background: '#F8FAFC', // bg-slate-50 (App Canvas Background)

  danger: '#F43F5E', // bg-rose-500 (Alert & Roasting Accent)
  dangerLight: '#FFF1F2', // bg-rose-50 (Alert Tint/Background)
  dangerBorder: '#FECDD3', // bg-rose-200
  dangerDark: '#E11D48', // bg-rose-600

  // Neutral / Border Tokens
  border: '#E2E8F0', // slate-200
  borderSubtle: '#F1F5F9', // slate-100
  divider: '#E2E8F0',

  // Utility Accents
  white: '#FFFFFF',
  black: '#000000',
  transparent: 'transparent',
};

/**
 * Helper token warna semantik yang adaptif terhadap mode terang / gelap.
 * Digunakan untuk prop warna ikon, stroke SVG, selectionColor, dan latar kanvas
 * agar tidak mengulang ternary hex mentah di tiap komponen.
 */
export const getThemeColors = (isDark = false) => ({
  canvas: isDark ? '#020617' : colors.background,
  surface: isDark ? '#0F172A' : colors.surface,
  iconPrimary: isDark ? '#F1F5F9' : '#1E293B',
  iconSecondary: isDark ? '#CBD5E1' : '#64748B',
  iconMuted: isDark ? '#94A3B8' : '#64748B',
  iconSubtle: isDark ? '#64748B' : '#CBD5E1',
  brandAccent: isDark ? '#34D399' : colors.brand,
  primaryAccent: isDark ? '#34D399' : colors.primary,
  dangerAccent: isDark ? '#FB7185' : colors.dangerDark,
  warningAccent: isDark ? '#FBBF24' : colors.warning,
  transferAccent: isDark ? '#818CF8' : '#4F46E5',
  switchTrackOff: isDark ? '#334155' : colors.border,
  placeholder: colors.textTertiary,
  chartTrack: isDark ? '#1E293B' : colors.borderSubtle,
});
