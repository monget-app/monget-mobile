import '../../global.css';
import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, Appearance } from 'react-native';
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
  IBMPlexSans_400Regular,
  IBMPlexSans_500Medium,
  IBMPlexSans_600SemiBold,
  IBMPlexSans_700Bold,
} from '@expo-google-fonts/ibm-plex-sans';
import { getThemeColors } from '../theme/colors';
import { useAppStore } from '../store';
import { ToastBanner } from '../components/common';
import { configureNotificationHandler } from '../utils/dailyReminder';

configureNotificationHandler();

export function ErrorBoundary({ retry }) {
  return (
    <View className="flex-1 bg-canvas dark:bg-slate-950 items-center justify-center px-6">
      <View className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-[28px] p-6 w-full max-w-[360px] items-center shadow-sm">
        <View className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/60 items-center justify-center mb-3.5">
          <Ionicons name="alert-circle-outline" size={26} color="#E11D48" />
        </View>
        <Text className="font-outfit-bold text-[17px] font-bold text-slate-900 dark:text-slate-50 text-center">
          Terjadi Kendala Sementara
        </Text>
        <Text className="font-outfit text-[13px] text-slate-500 dark:text-slate-400 text-center leading-relaxed mt-1.5 mb-5">
          Data keuangan lokalmu tetap aman di perangkat. Coba muat ulang aplikasi.
        </Text>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={retry}
          accessibilityRole="button"
          accessibilityLabel="Muat ulang aplikasi"
          className="w-full bg-brand py-3 rounded-2xl items-center justify-center"
        >
          <Text className="font-outfit-bold text-[14px] font-bold text-white">
            Muat Ulang
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const APP_FONTS = {
  Outfit_400Regular,
  Outfit_500Medium,
  Outfit_600SemiBold,
  Outfit_700Bold,
  IBMPlexSans_400Regular,
  IBMPlexSans_500Medium,
  IBMPlexSans_600SemiBold,
  IBMPlexSans_700Bold,
  ...Ionicons.font,
};

// ============================================================================
// 1. KUNCI PINTU DARI AWAL
// Panggil fungsi preventAutoHideAsync di scope terluar sebelum React merender apapun.
// ============================================================================
SplashScreen.preventAutoHideAsync().catch(() => {
  // Cegah unhandled rejection jika platform sudah menahannya
});
if (typeof SplashScreen.setOptions === 'function') {
  SplashScreen.setOptions({ duration: 220, fade: true });
}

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
  const theme = getThemeColors(isDark);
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
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: theme.canvas,
        }}
      />
    );
  }

  // Saat tirai dibuka, Font dan Saldo sudah 100% utuh sejak frame pertama
  return (
    <View style={{ flex: 1 }} onLayout={onLayoutRootView}>
      <SafeAreaProvider>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: theme.canvas },
          }}
        />
        <ToastBanner />
      </SafeAreaProvider>
    </View>
  );
}
