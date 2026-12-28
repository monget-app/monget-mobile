import '../../global.css';
import React, { useState, useEffect, useCallback } from 'react';
import { View, Appearance } from 'react-native';
import { useColorScheme } from 'nativewind';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import * as Font from 'expo-font';
import { Ionicons } from '@expo/vector-icons';
import {
  Outfit_400Regular,
  Outfit_500Medium,
  Outfit_600SemiBold,
  Outfit_700Bold,
} from '@expo-google-fonts/outfit';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import { colors } from '../theme/colors';
import { useAppStore } from '../store';
import { SplashScreenView, ToastBanner } from '../components/common';

const APP_FONTS = {
  Outfit_400Regular,
  Outfit_500Medium,
  Outfit_600SemiBold,
  Outfit_700Bold,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  ...Ionicons.font,
};

// ============================================================================
// 1. KUNCI PINTU DARI AWAL
// Panggil fungsi preventAutoHideAsync di scope terluar sebelum React merender apapun.
// ============================================================================
SplashScreen.preventAutoHideAsync().catch(() => {
  // Cegah unhandled rejection jika platform sudah menahannya
});

function resolveSystemScheme() {
  if (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function'
  ) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }
  return Appearance.getColorScheme() === 'dark' ? 'dark' : 'light';
}

export default function RootLayout() {
  const { colorScheme, setColorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [appIsReady, setAppIsReady] = useState(false);
  const refreshHomeData = useAppStore((state) => state.refreshHomeData);
  const themeMode = useAppStore((state) => state.preferences?.themeMode || 'system');

  useEffect(() => {
    if (typeof setColorScheme !== 'function') return undefined;

    const applyScheme = (scheme) => {
      setColorScheme(scheme === 'dark' ? 'dark' : 'light');
    };

    if (themeMode !== 'system') {
      applyScheme(themeMode);
      return undefined;
    }

    // Saat mode 'system', resolve eksplisit ke 'light' / 'dark' agar
    // class CSS Tailwind (.dark) dan state JS useColorScheme() selalu 100% sinkron.
    applyScheme(resolveSystemScheme());

    const sub = Appearance.addChangeListener(({ colorScheme: next }) => {
      applyScheme(next);
    });

    let mediaQuery;
    let onMediaChange;
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function'
    ) {
      mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      onMediaChange = (e) => applyScheme(e.matches ? 'dark' : 'light');
      if (typeof mediaQuery.addEventListener === 'function') {
        mediaQuery.addEventListener('change', onMediaChange);
      }
    }

    return () => {
      sub?.remove?.();
      if (mediaQuery && onMediaChange && typeof mediaQuery.removeEventListener === 'function') {
        mediaQuery.removeEventListener('change', onMediaChange);
      }
    };
  }, [themeMode, setColorScheme]);

  useEffect(() => {
    async function prepareApp() {
      try {
        // ====================================================================
        // 2. GABUNGKAN WAKTU TUNGGU (GUNAKAN PROMISE.ALL)
        // Memaksa aplikasi menunggu pemuatan Font dan SQLite secara bersamaan
        // ====================================================================
        await Promise.all([
          // Tugas 1: Memuat seluruh custom fonts (+ font ikon) secara eksplisit ke memori
          Font.loadAsync(APP_FONTS).catch((fontErr) => {
            console.warn('[Font Load Warning]', fontErr);
          }),

          // Tugas 2: Inisialisasi & penarikan data awal SQLite ke Zustand
          refreshHomeData(),
        ]);

        // Jaminan ekstra untuk Web: tunggu browser selesai men-decode seluruh font face sebelum splash ditutup
        if (typeof document !== 'undefined' && document.fonts?.ready) {
          try {
            await document.fonts.ready;
          } catch (_) {}
        }
      } catch (error) {
        console.warn('[App Init Error]', error);
      } finally {
        // Keduanya sudah berstatus selesai 100%
        setAppIsReady(true);
      }
    }

    prepareApp();
  }, [refreshHomeData]);

  // ==========================================================================
  // 3. BUKA TIRAI HANYA KALAU KEDUANYA SELESAI
  // Callback saat layout siap di-render, sembunyikan Splash Screen tanpa kedipan font
  // ==========================================================================
  const onLayoutRootView = useCallback(async () => {
    if (appIsReady) {
      await SplashScreen.hideAsync().catch(() => {});
    }
  }, [appIsReady]);

  // Sembunyikan Splash Screen juga via effect sebagai fallback
  useEffect(() => {
    if (appIsReady) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [appIsReady]);

  // Selama Font belum masuk memori ATAU data SQLite belum siap, tahan splash screen
  if (!appIsReady) {
    return <SplashScreenView />;
  }

  // Saat tirai dibuka, Font dan Saldo sudah 100% utuh sejak frame pertama
  return (
    <View style={{ flex: 1 }} onLayout={onLayoutRootView}>
      <SafeAreaProvider>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: isDark ? '#020617' : colors.background },
          }}
        />
        <ToastBanner />
      </SafeAreaProvider>
    </View>
  );
}
