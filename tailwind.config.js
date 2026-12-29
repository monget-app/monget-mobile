/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#059669', // bg-emerald-600 (Brand Accent)
          light: '#ECFDF5',   // bg-emerald-50
          dark: '#047857',    // bg-emerald-700
        },
        brand: {
          DEFAULT: '#006A4E',
          pressed: '#00523C',
          accent: '#059669',
          hover: '#047857',
          tint: '#ECFDF5',
        },
        warning: {
          DEFAULT: '#D97706',
          light: '#FFFBEB',
        },
        main: '#0F172A',      // bg-slate-900 (Main Text / Headings)
        secondary: '#64748B', // bg-slate-500 (Secondary Text / Muted)
        surface: '#FFFFFF',   // bg-white (Card & Surface)
        canvas: '#F8FAFC',    // bg-slate-50 (App Canvas Background)
        danger: {
          DEFAULT: '#F43F5E', // bg-rose-500 (Alert & Roasting)
          light: '#FFF1F2',   // bg-rose-50
          border: '#FECDD3',  // bg-rose-200
          dark: '#E11D48',
        },
        border: {
          DEFAULT: '#E2E8F0', // slate-200
          subtle: '#F1F5F9',  // slate-100
        },
      },
      fontFamily: {
        outfit: ['Outfit_400Regular', 'Outfit', 'sans-serif'],
        'outfit-medium': ['Outfit_500Medium', 'Outfit', 'sans-serif'],
        'outfit-semibold': ['Outfit_600SemiBold', 'Outfit', 'sans-serif'],
        'outfit-bold': ['Outfit_700Bold', 'Outfit', 'sans-serif'],
        numeric: ['IBMPlexSans_400Regular', 'IBM Plex Sans', 'sans-serif'],
        'numeric-medium': ['IBMPlexSans_500Medium', 'IBM Plex Sans', 'sans-serif'],
        'numeric-semibold': ['IBMPlexSans_600SemiBold', 'IBM Plex Sans', 'sans-serif'],
        'numeric-bold': ['IBMPlexSans_700Bold', 'IBM Plex Sans', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
