---
name: MonGet
description: Personal offline-first budgeting and expense tracking mobile app with calm emerald clarity and tabular financial precision.
colors:
  emerald-deep: "#006A4E"
  emerald-brand: "#059669"
  emerald-hover: "#047857"
  emerald-pressed: "#00523C"
  mint-tint: "#ECFDF5"
  ink-primary: "#0F172A"
  ink-secondary: "#64748B"
  ink-tertiary: "#94A3B8"
  surface-white: "#FFFFFF"
  canvas-slate: "#F8FAFC"
  border-default: "#E2E8F0"
  border-subtle: "#F1F5F9"
  rose-danger: "#F43F5E"
  rose-deep: "#E11D48"
  rose-tint: "#FFF1F2"
  amber-warning: "#D97706"
typography:
  display-currency:
    fontFamily: "IBMPlexSans_700Bold, IBM Plex Sans, sans-serif"
    fontSize: "36px"
    fontWeight: 700
    lineHeight: "44px"
    letterSpacing: "-0.5px"
    fontFeature: "tnum"
  currency-medium:
    fontFamily: "IBMPlexSans_700Bold, IBM Plex Sans, sans-serif"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: "28px"
    fontFeature: "tnum"
  currency-small:
    fontFamily: "IBMPlexSans_600SemiBold, IBM Plex Sans, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: "20px"
    fontFeature: "tnum"
  pin-digits:
    fontFamily: "IBMPlexSans_600SemiBold, IBM Plex Sans, sans-serif"
    fontSize: "24px"
    fontWeight: 600
    lineHeight: "32px"
    letterSpacing: "1.5px"
    fontFeature: "tnum"
  section-title:
    fontFamily: "Outfit_700Bold, Outfit, sans-serif"
    fontSize: "18px"
    fontWeight: 700
    lineHeight: "24px"
    letterSpacing: "-0.2px"
  body-regular:
    fontFamily: "Outfit_500Medium, Outfit, sans-serif"
    fontSize: "16px"
    fontWeight: 500
    lineHeight: "22px"
  caption:
    fontFamily: "Outfit_500Medium, Outfit, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: "18px"
  label-small:
    fontFamily: "Outfit_600SemiBold, Outfit, sans-serif"
    fontSize: "11px"
    fontWeight: 600
    lineHeight: "14px"
    letterSpacing: "0.5px"
rounded:
  xs: "6px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  2xl: "24px"
  sheet: "28px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  2xl: "24px"
  3xl: "32px"
  4xl: "40px"
components:
  button-primary:
    backgroundColor: "{colors.emerald-deep}"
    textColor: "{colors.surface-white}"
    rounded: "{rounded.lg}"
    padding: "14px 20px"
  button-primary-active:
    backgroundColor: "{colors.emerald-pressed}"
    textColor: "{colors.surface-white}"
  button-secondary:
    backgroundColor: "{colors.border-subtle}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.md}"
    padding: "12px 16px"
  button-danger:
    backgroundColor: "{colors.rose-danger}"
    textColor: "{colors.surface-white}"
    rounded: "{rounded.md}"
    padding: "12px 16px"
  card-surface:
    backgroundColor: "{colors.surface-white}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.2xl}"
    padding: "20px"
  pill-period:
    backgroundColor: "{colors.canvas-slate}"
    textColor: "{colors.ink-secondary}"
    rounded: "{rounded.full}"
    padding: "4px 10px"
  badge-status:
    backgroundColor: "{colors.mint-tint}"
    textColor: "{colors.emerald-brand}"
    rounded: "{rounded.full}"
    padding: "4px 10px"
  input-field:
    backgroundColor: "{colors.surface-white}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.lg}"
    height: "48px"
    padding: "0px 16px"
---

# Design System: MonGet

<!-- impeccable:design-map -->
Name: MonGet
Colors: emerald-deep #006A4E, emerald-brand #059669, emerald-hover #047857, emerald-pressed #00523C, mint-tint #ECFDF5, ink-primary #0F172A, ink-secondary #64748B, ink-tertiary #94A3B8, surface-white #FFFFFF, canvas-slate #F8FAFC (+6 more in the frontmatter)
Fonts: IBMPlexSans_700Bold (display-currency, currency-medium); IBMPlexSans_600SemiBold (currency-small, pin-digits); Outfit_700Bold (section-title); Outfit_500Medium (body-regular, caption); Outfit_600SemiBold (label-small)
Type sizes: display-currency 36px, currency-medium 22px, currency-small 15px, pin-digits 24px, section-title 18px, body-regular 16px, caption 13px, label-small 11px
Spacing: xs 4px, sm 8px, md 12px, lg 16px, xl 20px, 2xl 24px, 3xl 32px, 4xl 40px
Radius: xs 6px, sm 8px, md 12px, lg 16px, xl 20px, 2xl 24px, sheet 28px, full 9999px
North Star: "The Calm Pocket Ledger"
Rules:
- The Semantic Color Rule. Never spend emerald, rose, or amber on purely decorative chrome.
- The Token Unification Rule. All UI components reference named tokens (`brand` / `brand-pressed` in Tailwind and `colors.brand` / `colors.brandPressed` in JS) instead of raw `#006A4E` / `#00523C` hex literals.
- The Two-Voice Rule. Always render monetary amounts, percentages, dates in compact pills, and numeric counters in IBM Plex Sans with `tabular-nums`.
Elevation:
- Subtle (sm): Low offset (y: 1, opacity 0.04, radius 3, elevation 1) for small chips, calendar tiles, and icon badges.
- Card (card): Soft lift (y: 2, opacity 0.05, radius 8, elevation 2) for standard content cards.
- (+1 more)
Don't:
- Don't put static multi-line introductory paragraphs above primary lists when an `(i)` `InfoModal` already explains the screen.
- Don't duplicate cycle dropdown arrows (`⌄`) under `Budgetmu` when the `BalanceCard` pill already serves as the cycle trigger.
- Don't show passive per-row sync icons or `Tersinkron`/`Offline` text next to amounts on Beranda; reserve per-item sync details for `Riwayat`.
- Don't use technical jargon such as `soft delete` in user-facing Indonesian copy.
- Don't introduce raw one-off hex colors outside the established emerald/slate/rose/amber palette.
- Don't rely on `toISOString()` for local calendar `YYYY-MM-DD` date slicing—use local calendar helpers in `src/utils/period.js`.
Components (4): Balance Card (`BalanceCard`), Sub-Screen Header (`SubScreenHeader`), Info Modal (`InfoModal`), Confirm Dialog (`ConfirmDialog`)
Map: src/theme/colors.js
Map: tailwind.config.js
Map: src/components/common/BottomSheetModal.jsx
Map: src/components/common/ConfirmDialog.jsx
Map: src/components/common/ReorderControls.jsx
Map: src/utils/period.js
Full: .impeccable/design-full.md (read a section when you need its detail)
