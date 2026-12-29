import React, { useEffect, useState } from 'react';
import { View, Text, Animated, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useReduceMotion } from '../../hooks';
import { MonGetLogoIcon, MonGetLogoText } from './branding';
import { colors } from '../../theme/colors';

/**
 * Komponen Splash Screen MonGet (Modern & Clean Fintech Edition)
 * - Latar belakang ambient subtle dengan soft orbs emerald/slate
 * - Logo murni dengan halo ring halus dan transisi fade & scale yang mulus
 * - Slogan / Jargon resmi MonGet: "Aman sampai akhir bulan, tenang buat masa depan"
 * - Indikator loading minimalis & badge kepercayaan offline-first
 */
export const SplashScreenView = () => {
  const reduceMotion = useReduceMotion();
  const [fadeAnim] = useState(() => new Animated.Value(0));
  const [scaleAnim] = useState(() => new Animated.Value(0.92));
  const [pulseAnim] = useState(() => new Animated.Value(0.4));

  useEffect(() => {
    if (reduceMotion) {
      fadeAnim.setValue(1);
      scaleAnim.setValue(1);
      pulseAnim.setValue(1);
      return undefined;
    }

    // 1. Entrance animation logo & branding
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 550,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 7,
        tension: 40,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start();

    // 2. Subtle pulse loop untuk loading dot
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 700,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.35,
          duration: 700,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ])
    );
    pulseLoop.start();

    return () => {
      pulseLoop.stop();
    };
  }, [reduceMotion, fadeAnim, scaleAnim, pulseAnim]);

  return (
    <View className="flex-1 bg-canvas dark:bg-slate-950 items-center justify-center px-6 relative">
      {/* Main Brand Hero Container */}
      <Animated.View
        style={{
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }],
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View className="mb-1">
          <MonGetLogoIcon size={88} />
        </View>

        {/* Brand Text Logo */}
        <View className="mt-4">
          <MonGetLogoText width={168} />
        </View>

        {/* Brand Jargon / Tagline Badge */}
        <View className="mt-3.5 px-4 py-1.5 rounded-full bg-white/90 dark:bg-slate-900 border border-emerald-100/80 dark:border-emerald-800 shadow-sm items-center justify-center">
          <Text className="font-outfit-medium text-[12px] font-medium text-emerald-800 dark:text-emerald-300 tracking-tight text-center">
            Aman Sampai Akhir Bulan, Tenang Buat Masa Depan
          </Text>
        </View>
      </Animated.View>

      {/* Modern Minimalist Footer (Loading & Trust Indicator) */}
      <View className="absolute bottom-12 items-center">
        {/* Pulsing Loading Status */}
        <View className="flex-row items-center gap-x-2 mb-2">
          <Animated.View
            style={{ opacity: pulseAnim }}
            className="w-2 h-2 rounded-full bg-emerald-600"
          />
          <Text className="font-outfit-medium text-[11.5px] font-medium text-slate-400 tracking-wide">
            Menyiapkan catatan keuangan...
          </Text>
        </View>

        {/* Offline-First Security Badge */}
        <View className="flex-row items-center opacity-70">
          <Ionicons name="shield-checkmark-outline" size={12} color={colors.primary} />
          <Text className="font-outfit text-[11px] text-slate-400 ml-1">
            100% Offline-First • Data Privat di Perangkat
          </Text>
        </View>
      </View>
    </View>
  );
};

export default SplashScreenView;
