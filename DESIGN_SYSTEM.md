# MonGet Design System V1.0

A mobile-first design token and component library for the **MonGet** budgeting application.

---

## 1. Color Tokens

| Token Name            | Hex       | Usage                                          | Tailwind Alias   |
| --------------------- | --------- | ---------------------------------------------- | ---------------- |
| **Primary Accent**    | `#059669` | Brand accent, active badges, progress bar      | `bg-emerald-600` |
| **Primary Light**     | `#ECFDF5` | Badge tint, highlight container                | `bg-emerald-50`  |
| **Main Text**         | `#0F172A` | Headings, primary amounts, dark text           | `bg-slate-900`   |
| **Secondary Text**    | `#64748B` | Sub-labels, captions, secondary info           | `bg-slate-500`   |
| **Card & Surface**    | `#FFFFFF` | Card backgrounds, elevated surfaces            | `bg-white`       |
| **App Background**    | `#F8FAFC` | App canvas background                          | `bg-slate-50`    |
| **Danger & Roasting** | `#F43F5E` | Alert badges, AI roasting quotes, lock buttons | `bg-rose-500`    |
| **Danger Light**      | `#FFF1F2` | Roasting card tint / alert badge background    | `bg-rose-50`     |
| **Border Neutral**    | `#E2E8F0` | Card borders, dividers                         | `bg-slate-200`   |

---

## 2. Typography Scale (Dual Webfont Stack)

- **Primary UI Font**: `Outfit` (`Outfit_400Regular`, `Outfit_500Medium`, `Outfit_600SemiBold`, `Outfit_700Bold`)
- **Numerical & Financial Data Font**: `Inter` (`Inter_400Regular`, `Inter_500Medium`, `Inter_600SemiBold`, `Inter_700Bold`) with `tabular-nums` (`tnum`) enabled.

| Variant           | Font   | Weight         | Size | Line Height | Usage                                          |
| ----------------- | ------ | -------------- | ---- | ----------- | ---------------------------------------------- |
| `displayCurrency` | Inter  | Bold (700)     | 36px | 44px        | Big budget / balance currency (`Rp 3.500.000`) |
| `pinDigits`       | Inter  | SemiBold (600) | 24px | 32px        | Keypad digits & PIN inputs (`tnum`)            |
| `sectionTitle`    | Outfit | Bold (700)     | 18px | 24px        | Card & section headings (`Budget Bulan Ini`)   |
| `bodyRegular`     | Outfit | Medium (500)   | 16px | 22px        | Standard content, category names               |
| `roastingNote`    | Outfit | Regular (400)  | 12px | 18px        | Roasting notes, sub-labels, hints              |
| `caption`         | Outfit | SemiBold (600) | 12px | 16px        | Pill badges, tags                              |

---

## 3. Implemented Reusable Components

All located under `src/components/`:

- **UI Elements (`src/components/ui/`)**:
  - `AppText`: Typography-tokenized text component with automatic font family and color mapping.
  - `BackButton`: Standard circular left-arrow navigation button used across modals and sub-screens.
  - `Card`: Surface card with subtle border and elevation.
  - `Badge`: Status pills (`active`, `danger`, `muted`, `brand`).
  - `ProgressBar`: Smooth progress bar with custom colors and rounded pill format.
  - `AppButton`: Button supporting `primary` (emerald) and `danger` (rose/Kunci Dompet).

- **Context Widgets (`src/components/widgets/`)**:
  - `BudgetCard`: Implements the "Budget Bulan Ini" widget with progress, sub-stats, and category footer.
  - `RoastingCard`: Implements the AI Roasting widget with warning banner, roast quote, alert details, and "Kunci Dompet" CTA.
  - `PinDigitsDisplay`: Implements tabular keypad / PIN digits display with zero layout shift.

- **Brand Assets & Vector Components (`src/components/common/branding/`)**:
  - `MonGetLogo`: Universal component supporting variants (`full`, `icon`, `text`).
  - `MonGetLogoFull`: Horizontal logo with emblem & text (`assets/branding/icon_teks_logo.svg`).
  - `MonGetLogoIcon`: Mascot/emblem vector (`assets/branding/logo.svg`).
  - `MonGetLogoText`: Logotype wordmark vector (`assets/branding/teks_logo.svg`).
  - Raw SVG assets stored at `assets/branding/`.

---

## 4. Tailwind CSS (NativeWind) Usage

Semua styling di aplikasi menggunakan Tailwind CSS utility classes:

```tsx
// Contoh Penggunaan Tailwind di Komponen:
import { View, Text } from "react-native";
import { AppText, Card, Badge, AppButton } from "@/components/ui";
import { MonGetLogo } from "@/components/common/branding";

export function ExampleCard() {
  return (
    <Card className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
      <View className="flex-row items-center justify-between mb-2">
        <MonGetLogo variant="icon" size={28} />
        <Badge label="Aktif" variant="active" size="sm" />
      </View>
      <AppText variant="displayCurrency" className="text-slate-900">
        Rp 1.250.000
      </AppText>
      <AppButton
        label="Simpan"
        variant="primary"
        className="mt-4"
        onPress={() => {}}
      />
    </Card>
  );
}
```

---

## 5. How to add new screens

Whenever you upload a new UI design:

1. Create a route under `src/app/<route-name>.jsx`.
2. Style screens using standard Tailwind classes (`className="..."`).
3. Reuse the existing UI kit components (`BudgetCard`, `RoastingCard`, `Badge`, `Card`, `AppButton`, `MonGetLogo`).

---

## 6. Design Guardrails & Anti-Patterns (Anti AI-Slop)

Untuk menjaga tampilan MonGet tetap bersih, fungsional, dan tidak terasa seperti desain *template AI* (*AI slop*), **hindari pola-pola berikut saat membuat atau merombak layar**:

### A. Tinted Callout Box / Pastel Info Banner / Reassurance Card
- **Ciri komponen yang dilarang:** Kotak banner berwarna pastel (*mint*, biru muda, atau amber lembut) dengan sudut membulat besar, border tipis, ikon dekoratif di sisi kiri (seperti perisai `shield` atau bohlam `bulb`), serta teks penenang, pengisi, atau tips generik (*contoh: "Data Tersimpan Aman", "Arus Kas Aman!", "Alokasikan tabungan secara rutin..."*).
- **Pengganti yang benar:**
  - Jika informasi sifatnya **bantuan / tips umum**, cukup sediakan ikon info `(i)` di header yang membuka modal teks polos tanpa kotak banner berwarna di dalamnya.
  - Jika status perlu tampil di layar (*contoh: keterangan sinkronisasi atau batas saldo*), gunakan **teks tipis / subteks menyatu** pada kartu terkait, atau **badge pil ringkas**—bukan kartu banner tersendiri yang memakan ruang vertikal.

### B. Ikon & Emoji Hardcode Dekoratif
- **Hindari:** Menaruh kotak ikon atau emoji statis (*hardcode*) pada setiap baris daftar transaksi, dompet, kategori, atau kartu *Goals* (misalnya ikon struk yang sama di semua baris atau emoji `🏡` / `💵` di setiap kartu) bila ikon tersebut tidak membedakan informasi nyata.
- **Pengganti yang benar:** Andalkan hierarki tipografi yang tegas (`Outfit Bold` untuk label/judul, `Inter Bold` untuk nominal uang) dan jarak (*whitespace*) yang lega.

### C. Dekorasi Redundan
- Jangan menggandakan simbol atau ikon aksi (*contoh: `+ + Tambah`*).
- Jangan menaruh titik warna dekoratif yang tidak membawa arti status fungsional (seperti dot warna pada judul modal atau daftar dompet).
- Semua tombol kembali antarhalaman/modal wajib memakai komponen seragam `BackButton` (`←`).

