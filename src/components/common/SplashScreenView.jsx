import React, { useEffect, useState } from 'react';
import { View, Text, Animated, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MonGetLogoIcon, MonGetLogoText } from './branding';

/**
 * Komponen Splash Screen MonGet (Modern & Clean Fintech Edition)
 * - Latar belakang ambient subtle dengan soft orbs emerald/slate
 * - Logo murni dengan halo ring halus dan transisi fade & scale yang mulus
 * - Slogan / Jargon resmi MonGet: "Aman sampai akhir bulan, tenang buat masa depan"
 * - Indikator loading minimalis & badge kepercayaan offline-first
 */
export const SplashScreenView = () => {
  const [fadeAnim] = useState(() => new Animated.Value(0));
  const [scaleAnim] = useState(() => new Animated.Value(0.92));
  const [pulseAnim] = useState(() => new Animated.Value(0.4));

  useEffect(() => {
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
  }, [fadeAnim, scaleAnim, pulseAnim]);

  return (
    <View className="flex-1 bg-slate-50 items-center justify-center px-6 relative overflow-hidden">
      {/* Ambient Decorative Glow Orbs (Subtle Depth) */}
      <View
        pointerEvents="none"
        className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-emerald-100/40"
      />
      <View
        pointerEvents="none"
        className="absolute -bottom-28 -left-28 w-80 h-80 rounded-full bg-emerald-50/70"
      />

      {/* Main Brand Hero Container */}
      <Animated.View
        style={{
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }],
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Soft Ambient Halo around Icon */}
        <View className="w-28 h-28 rounded-full bg-emerald-500/5 border border-emerald-500/10 items-center justify-center mb-1">
          <MonGetLogoIcon size={88} />
        </View>

        {/* Brand Text Logo */}
        <View className="mt-4">
          <MonGetLogoText width={168} />
        </View>

        {/* Brand Jargon / Tagline Badge */}
        <View className="mt-3.5 px-4 py-1.5 rounded-full bg-white/90 border border-emerald-100/80 shadow-sm items-center justify-center">
          <Text className="font-outfit-medium text-[12px] font-medium text-emerald-800 tracking-tight text-center">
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
          <Ionicons name="shield-checkmark-outline" size={12} color="#059669" />
          <Text className="font-outfit text-[10px] text-slate-400 ml-1">
            100% Offline-First • Data Privat di Perangkat
          </Text>
        </View>
      </View>
    </View>
  );
};

export default SplashScreenView;
