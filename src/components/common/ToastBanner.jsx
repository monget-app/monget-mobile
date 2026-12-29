import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Animated, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../../store';
import { useReduceMotion } from '../../hooks';

/**
 * Global non-blocking toast pill untuk notifikasi status semantik (success, error, info)
 * serta aksi opsional (mis. Urungkan / Buka Pengaturan).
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

  const toastType = toast.type || 'info';
  const variantStyles = {
    success: {
      icon: 'checkmark-circle',
      color: '#34D399',
      borderClass: 'border-emerald-700/60 dark:border-emerald-600/70',
    },
    error: {
      icon: 'alert-circle',
      color: '#FB7185',
      borderClass: 'border-rose-700/60 dark:border-rose-500/70',
    },
    info: {
      icon: 'information-circle',
      color: '#A7F3D0',
      borderClass: 'border-slate-700 dark:border-slate-600',
    },
  };
  const variant = variantStyles[toastType] || variantStyles.info;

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
        <View
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          className={`bg-slate-900 dark:bg-slate-800 border ${variant.borderClass} rounded-2xl px-4 py-3 shadow-lg flex-row items-center max-w-[360px]`}
        >
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={hideToast}
            accessibilityRole="button"
            accessibilityLabel={`Tutup notifikasi: ${toast.message}`}
            className="flex-row items-center flex-shrink"
          >
            <Ionicons
              name={variant.icon}
              size={18}
              color={variant.color}
              style={{ marginRight: 8 }}
            />
            <Text className="font-outfit-medium text-[13px] text-white flex-shrink">
              {toast.message}
            </Text>
          </TouchableOpacity>

          {toast.action?.label && (
            <TouchableOpacity
              activeOpacity={0.8}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel={toast.action.label}
              onPress={() => {
                const onPress = toast.action?.onPress;
                hideToast();
                if (onPress) onPress();
              }}
              className="bg-emerald-500/20 border border-emerald-400/40 rounded-xl px-2.5 py-1 ml-2.5 flex-shrink-0"
            >
              <Text className="font-outfit-bold text-[12px] font-bold text-emerald-300">
                {toast.action.label}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </Animated.View>
    </View>
  );
};

export default ToastBanner;
