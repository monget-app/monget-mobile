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

## Overview

**Creative North Star: "The Calm Pocket Ledger"**

MonGet is designed to make daily expense recording feel effortless, immediate, and reassuring rather than stressful. On a cool, quiet slate canvas, white cards hold only what the user needs to confirm at a glance: total available money, active wallet cards, the latest three entries, and progress against optional monthly budgets. Color is reserved strictly for financial meaning—emerald signals control, active actions, and income; rose signals expense outflow and over-budget states; amber signals pending sync or caution.

Rather than crowding screens with heavy chrome or static instructional paragraphs, secondary guidance lives behind uniform info `(i)` modals and contextual sheets. The dual-font pairing separates voice from precision: **Outfit** handles labels, headings, and friendly Indonesian copy, while **IBM Plex Sans** with tabular figures keeps Rupiah amounts vertically aligned and stable as values change.

**Key Characteristics:**
- Quiet off-white canvas (`#F8FAFC`) paired with crisp white cards (`#FFFFFF`) and hairline borders (`#E2E8F0` / `#F1F5F9`).
- Disciplined emerald brand accent (`#006A4E` for primary CTAs and active states, `#059669` for highlights, positive flows, and progress indicators).
- Dual-font financial hierarchy: **Outfit** for UI copy, **IBM Plex Sans** with `tabular-nums` for currency and numeric pickers.
- Consistent sub-screen anatomy using shared `SubScreenHeader` and `InfoModal` primitives instead of native OS alerts.

## Colors

A restrained cool-neutral canvas punctuated by purposeful emerald, rose, and amber financial signals.

### Primary
- **Emerald Deep** (`#006A4E`): Primary action buttons, elevated center FAB, active tab icon, selected date/period cells, and primary modal CTAs.
- **Emerald Brand** (`#059669`): Positive cash flow (`+`), inline links (`Atur`, `Lihat Semua`, `Kelola`), healthy budget progress bars, and info modal icons.
- **Emerald Hover** (`#047857`): Pressed/active accent state for brand buttons and safe-daily highlight copy.
- **Emerald Pressed** (`#00523C`): Active press state for `#006A4E` primary buttons.
- **Mint Tint** (`#ECFDF5`): Soft surface tint for active cycle preview cards, status badges, and subtle emerald highlight strips.

### Neutral
- **Ink Primary** (`#0F172A`): Screen titles, primary Rupiah totals, headings, and active segmented labels.
- **Ink Secondary** (`#64748B`): Sub-labels, descriptions, muted icons, and period selector copy.
- **Ink Tertiary** (`#94A3B8`): Placeholders, inactive tab icons, eye toggle, and disabled button text.
- **Surface White** (`#FFFFFF`): Cards, headers, bottom navigation bar, bottom sheets, and modals.
- **Canvas Slate** (`#F8FAFC`): Primary app background canvas and subtle pill fill.
- **Border Default** (`#E2E8F0`): Standard card outlines, segmented track backgrounds, and input borders.
- **Border Subtle** (`#F1F5F9`): Hairline internal row dividers and header bottom borders.

### Semantic / Status
- **Rose Danger** (`#F43F5E`): Expense amounts (`-Rp`), over-budget warnings, and expense progress highlights.
- **Rose Deep** (`#E11D48`): Destructive action icons and delete confirmation CTAs.
- **Rose Tint** (`#FFF1F2`): Over-budget badge and alert container tint.
- **Amber Warning** (`#D97706`): Pending cloud sync upload icon, near-limit budget warnings (80–99%), and warning badges.

**The Semantic Color Rule.** Never spend emerald, rose, or amber on purely decorative chrome. If it is emerald, it is actionable, active, healthy, or incoming money; if it is rose, it is outgoing money, over-budget, or destructive; if it is amber, it needs attention.

**The Token Unification Rule.** All UI components reference named tokens (`brand` / `brand-pressed` in Tailwind and `colors.brand` / `colors.brandPressed` in JS) instead of raw `#006A4E` / `#00523C` hex literals. Continue routing new work through `src/theme/colors.js` and `tailwind.config.js`.

## Typography

**UI Font:** `Outfit` (`Outfit_400Regular`, `Outfit_500Medium`, `Outfit_600SemiBold`, `Outfit_700Bold`).  
**Numeric & Financial Font:** `IBM Plex Sans` (`IBMPlexSans_400Regular`, `IBMPlexSans_500Medium`, `IBMPlexSans_600SemiBold`, `IBMPlexSans_700Bold`) with `tabular-nums` (`tnum`).

### Hierarchy
- **Display Currency** (`IBM Plex Sans`, Bold 700, 36px, line-height 44px, tracking -0.5px, `tnum`): Hero balance totals (`Sisa Uang Tersedia`).
- **Currency Medium** (`IBM Plex Sans`, Bold 700, 22px, line-height 28px, `tnum`): Summary card totals (`Kelola Dompet`, `Goals`) and modal figures.
- **Currency Small** (`IBM Plex Sans`, SemiBold 600, 15px, line-height 20px, `tnum`): Row transaction amounts, budget remainders, and wallet balances.
- **PIN Digits** (`IBM Plex Sans`, SemiBold 600, 24px, line-height 32px, tracking 1.5px, `tnum`): Keypad entry and numeric display fields.
- **Section Title** (`Outfit`, Bold 700, 18px, line-height 24px, tracking -0.2px): Top-level screen headings and section titles (`Dompetmu`, `Transaksi Terakhir`, `Budgetmu`).
- **Body Regular** (`Outfit`, Medium 500, 16px, line-height 22px): Standard body copy and list titles.
- **Caption** (`Outfit`, Medium 500, 13px, line-height 18px): Subtitles, modal explanations, and helper copy.
- **Label Small** (`Outfit`, SemiBold 600, 11px, line-height 14px, tracking 0.5px, uppercase): Group eyebrows (`PREFERENSI & PRIVASI`), summary labels (`TOTAL KEUANGAN`), and pill counters.

**The Two-Voice Rule.** Always render monetary amounts, percentages, dates in compact pills, and numeric counters in **IBM Plex Sans** with `tabular-nums`. Always render navigation labels, headings, and Indonesian prose in **Outfit**.

## Layout

MonGet is currently built as a single-column, portrait mobile-first layout (`orientation: "portrait"`) using 20px horizontal screen padding (`px-5`).

- **Top chrome:** Sticky `AppHeader` across top-level tabs and `SubScreenHeader` on sub-screens/modals (`px-5 py-3.5`).
- **Vertical rhythm:** Cards are separated by `12px–16px` (`mb-3` / `mt-3.5`–`mt-4`); scroll containers carry bottom breathing room (`paddingBottom: 96` on Beranda for the elevated FAB, `36–40px` on sub-screens).
- **Safe areas:** Root layouts use `SafeAreaView` (`react-native-safe-area-context`) and `BottomTabBar` uses `Math.max(insets.bottom, 10)`.
- **Grid patterns:** Cycle date picker uses a 7-column grid (`1–31`); period picker uses a 3×4 grid (`12` monthly cycles with year stepper).

## Elevation & Depth

MonGet relies primarily on tonal layering (white cards on `#F8FAFC` slate canvas) and hairline borders (`#E2E8F0` / `#F1F5F9`), reinforced by restrained slate-tinted shadows (`#0F172A`).

- **Subtle (`sm`)**: Low offset (`y: 1`, opacity `0.04`, radius `3`, elevation `1`) for small chips, calendar tiles, and icon badges.
- **Card (`card`)**: Soft lift (`y: 2`, opacity `0.05`, radius `8`, elevation `2`) for standard content cards.
- **Elevated (`elevated`)**: Stronger lift (`y: 6`, opacity `0.08`, radius `16`, elevation `4`) for bottom sheets, modals, and the center-docked `+` FAB (which uses an emerald-tinted shadow `#006A4E`, opacity `0.35`, radius `8`, elevation `8`).

## Shapes

Generous rounded geometry softens financial data while keeping grids compact and crisp:

- **Small controls & tags** (`6px–8px` radius): Inline status pills and compact badges.
- **Buttons, inputs, & tile items** (`12px–16px` radius): Form fields (`48px` height), CTA buttons, segmented tab pills, and `CycleStartBottomSheet` day tiles (`14px`).
- **Standard cards** (`20px–24px` radius): `BalanceCard` (`24px`), `BudgetItemCard`, `MonthlySummaryBanner`, `Goals` cards, and centered confirmation/info dialogs (`24px`).
- **Bottom sheets** (`28px` top corner radius): Dismissible drawers (`CycleStartBottomSheet`, `PeriodPickerBottomSheet`, `BudgetDetailBottomSheet`) with a centered drag handle pill (`40–44px × 4px`).
- **Full pills** (`9999px` radius): Period selector chips, circular header icon buttons (`36px–40px`), filter tabs, progress bars, and the `52px` center FAB.

## Components

- **Buttons (`AppButton` & CTAs):** Clear visual hierarchy across `primary` (`#006A4E` fill, white bold Outfit text, `#00523C` pressed), `secondary` (`#F1F5F9` fill, `#0F172A` text), `danger` (`#F43F5E` / `#E11D48` fill, white text), `outline` (transparent with `#E2E8F0` border), and disabled (`#E2E8F0` fill with `#94A3B8` text, used on unchanged forms like `Simpan Pengaturan`).
- **Balance Card (`BalanceCard`):** White rounded card (`24px` radius) containing `Sisa Uang Tersedia`, eye privacy toggle, `IBM Plex Sans Bold` 30–36px balance, hairline divider, tappable cycle period pill (`2 Des – 1 Jan v`, omitting year to protect narrow screens), and masked-aware compact cash flow (`+... • -...` / `+••• • -•••`).
- **Compact Recent Transactions (`CompactRecentTransactions`):** Single white card holding up to 3 latest entries (`title` + `wallet • category` on left, flush-right amount on right, hairline dividers, zero per-row sync icons on Beranda so numeric alignment stays clean).
- **Sub-Screen Header (`SubScreenHeader`):** Shared header across `Goals`, `Kategori & Budget`, `Kelola Dompet`, and `Notifikasi` with circular `BackButton` (`36×36px`, `#F1F5F9`/80%), single-line `Outfit Bold` 18px title, optional badge accessory, and matching circular `(i)` info button.
- **Info Modal (`InfoModal`):** Reusable fade-in centered dialog (`24px` radius, max width `360px`) with emerald-tinted `(i)` badge, title, flexible `paragraphs` and bulleted `points` arrays, full-width `#006A4E` `Mengerti` CTA, backdrop tap dismiss, and Android back support.
- **Bottom Sheet Modal (`BottomSheetModal`):** Reusable dismissible bottom sheet shell (`src/components/common/BottomSheetModal.jsx`) with `useReduceMotion` animation (`fade`/`slide`), backdrop tap dismiss, centered drag handle pill, light/dark surface tokens, optional standard header (`title`, `subtitle`, circular close `✕` with `hitSlop={8}`), and `overlay` slot for in-modal confirmations without nested `<Modal>`.
- **Confirm Dialog (`ConfirmDialog`):** Reusable centered confirmation and warning dialog (`src/components/common/ConfirmDialog.jsx`) matching `InfoModal` geometry (`24px` radius, `max-w-[360px]`) with semantic variants (`danger`, `warning`, `brand`), single-button acknowledgment mode (`hideCancel`), loading state lock, inline `ReactNode` message support, and dark-mode contrast parity.
- **Reorder Controls (`ReorderToggleButton`, `ReorderControls`):** Shared pill toggle (`Urutkan` / `Selesai`) and directional `↑` / `↓` controls (`src/components/common/ReorderControls.jsx`) used across `Kelola Dompet`, `Kategori & Budget`, and `Goals` with disabled edge states, loading lock, dark-mode parity, and accessible labels.
- **Cycle Start Bottom Sheet (`CycleStartBottomSheet`):** 7-column `1–31` grid with crisp white day tiles (`#006A4E` selected with subtle shadow), `#ECFDF5` live preview card with `{totalDays} Hari` pill, short-month note, disabled-until-changed `Simpan Pengaturan` CTA, and inline confirmation overlay comparing current vs new cycle before saving.
- **Period Picker Bottom Sheet (`PeriodPickerBottomSheet`):** Year stepper + 3×4 grid displaying calendar months (default `cycleStartDay = 1`) or dual-month cycle ranges (`Nov – Des` + `27 Nov–26 Des` when `cycleStartDay > 1`), active-cycle green dot indicator, subtle emerald border, and `Semua Periode` quick option in Riwayat.
- **Bottom Navigation Bar & Navigation Rail (`BottomTabBar`, `NavigationRail`):** 4 top-level tabs (`Beranda`, `Riwayat`, `Analitik`, `Profil`) framing a `52×52px` elevated center-docked `+` FAB (`#006A4E`, white 3px border ring) inside safe-area insets on compact/medium widths; automatically switches to an `88px` vertical Material 3 `NavigationRail` with top FAB on `expanded` (`≥ 840dp`) tablet layouts.
- **Empty States & Toasts (`EmptyState`, `ToastBanner`):** Consistent icon + title + short Indonesian copy for empty lists/filtered views, plus non-blocking transient toast banners for confirmations and upcoming features.

## Do's and Don'ts

### Do:
- **Do** use `IBM Plex Sans` with `tabular-nums` for every Rupiah amount, counter, and numeric grid tile.
- **Do** use `Outfit` for headings, navigation labels, button text, and explanatory Indonesian copy.
- **Do** use `SubScreenHeader` and `InfoModal` for all sub-screens and explanatory popups instead of native `Alert.alert` or duplicated header markup.
- **Do** use `getThemeColors(isDark)` from `src/theme/colors.js` for theme-adaptive icon, stroke, `selectionColor`, and canvas colors instead of repeating raw dark/light hex ternaries.
- **Do** mask both the hero balance and the period cash flow strip (`+••• • -•••`) whenever `isBalanceHidden` is `true`.
- **Do** keep compact period pills free of redundant year numbers (`2 Des – 1 Jan`) when horizontal space shares the row with financial totals.
- **Do** pair primary confirmations with neutral `Batal` (`#F1F5F9`) and emerald action (`#006A4E`), disabling save buttons until a change is made.

### Don't:
- **Don't** put static multi-line introductory paragraphs above primary lists when an `(i)` `InfoModal` already explains the screen.
- **Don't** duplicate cycle dropdown arrows (`⌄`) under `Budgetmu` when the `BalanceCard` pill already serves as the cycle trigger.
- **Don't** show passive per-row sync icons or `Tersinkron`/`Offline` text next to amounts on Beranda; reserve per-item sync details for `Riwayat`.
- **Don't** use technical jargon such as `soft delete` in user-facing Indonesian copy.
- **Don't** introduce raw one-off hex colors outside the established emerald/slate/rose/amber palette.
- **Don't** rely on `toISOString()` for local calendar `YYYY-MM-DD` date slicing—use local calendar helpers in `src/utils/period.js`.
