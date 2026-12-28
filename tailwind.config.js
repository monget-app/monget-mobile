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
        inter: ['Inter_400Regular', 'Inter', 'sans-serif'],
        'inter-medium': ['Inter_500Medium', 'Inter', 'sans-serif'],
        'inter-semibold': ['Inter_600SemiBold', 'Inter', 'sans-serif'],
        'inter-bold': ['Inter_700Bold', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
