import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Animated, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../../store';
import { useReduceMotion } from '../../hooks';

/**
 * Global non-blocking toast pill untuk informasi status / fitur "segera hadir".
 * Dipicu dari mana saja lewat useAppStore.getState().showToast(...).
 */
export const ToastBanner = () => {
  const insets = useSafeAreaInsets();
  const reduceMotion = useReduceMotion();
  const toast = useAppStore((state) => state.toast);
  const hideToast = useAppStore((state) => state.hideToast);

  const [opacityAnim] = useState(() => new Animated.Value(0));
  const [translateYAnim] = useState(() => new Animated.Value(12));

  useEffect(() => {
    if (!toast) return undefined;

    if (reduceMotion) {
      opacityAnim.setValue(1);
      translateYAnim.setValue(0);
      return undefined;
    }

    opacityAnim.setValue(0);
    translateYAnim.setValue(12);

    const anim = Animated.parallel([
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 200,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(translateYAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]);
    anim.start();

    return () => {
      anim.stop();
    };
  }, [toast, reduceMotion, opacityAnim, translateYAnim]);

  if (!toast?.message) return null;

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: 20,
        right: 20,
        bottom: Math.max(insets.bottom + 82, 90),
        zIndex: 999,
        alignItems: 'center',
      }}
    >
      <Animated.View
        style={{
          opacity: opacityAnim,
          transform: [{ translateY: translateYAnim }],
        }}
      >
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={hideToast}
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          accessibilityLabel={`Tutup notifikasi: ${toast.message}`}
          className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-3 shadow-lg flex-row items-center max-w-[360px]"
        >
          <Ionicons
            name="time-outline"
            size={17}
            color="#A7F3D0"
            style={{ marginRight: 8 }}
          />
          <Text className="font-outfit-medium text-[13px] text-white flex-shrink">
            {toast.message}
          </Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
};

export default ToastBanner;
