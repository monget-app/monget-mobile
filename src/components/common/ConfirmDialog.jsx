import React from 'react';
import { View, Text, Modal, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';

const VARIANT_CONFIG = {
  danger: {
    defaultIcon: 'trash-outline',
    badgeClass: 'bg-rose-50 dark:bg-rose-950/60 border-rose-100 dark:border-rose-800',
    iconColorLight: '#E11D48',
    iconColorDark: '#FB7185',
    confirmClass: 'bg-danger-dark active:bg-rose-700',
    loadingClass: 'bg-rose-400',
  },
  warning: {
    defaultIcon: 'warning',
    badgeClass: 'bg-amber-50 dark:bg-amber-950/60 border-amber-100 dark:border-amber-800',
    iconColorLight: '#D97706',
    iconColorDark: '#FBBF24',
    confirmClass: 'bg-brand active:bg-brand-pressed',
    loadingClass: 'bg-slate-400',
  },
  brand: {
    defaultIcon: 'information-circle',
    badgeClass: 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-100 dark:border-emerald-800',
    iconColorLight: '#059669',
    iconColorDark: '#34D399',
    confirmClass: 'bg-brand active:bg-brand-pressed',
    loadingClass: 'bg-slate-400',
  },
};

/**
 * Reusable centered confirmation / warning dialog for MonGet.
 * Supports semantic variants ('danger' | 'warning' | 'brand'), single-button
 * acknowledgment (`hideCancel`), loading state, and inline ReactNode messages.
 */
export const ConfirmDialog = ({
  visible = false,
  onClose,
  onConfirm,
  variant = 'danger',
  icon,
  title = '',
  message = null,
  confirmLabel = 'Konfirmasi',
  cancelLabel = 'Batal',
  hideCancel = false,
  isLoading = false,
  loadingLabel = 'Memproses...',
}) => {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const config = VARIANT_CONFIG[variant] || VARIANT_CONFIG.danger;
  const resolvedIcon = icon || config.defaultIcon;
  const iconColor = isDark ? config.iconColorDark : config.iconColorLight;

  const handleRequestClose = () => {
    if (!isLoading && onClose) {
      onClose();
    }
  };

  const handleConfirm = () => {
    if (isLoading) return;
    if (onConfirm) {
      onConfirm();
    } else if (onClose) {
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleRequestClose}
    >
      <View className="flex-1 bg-slate-900/55 items-center justify-center p-6">
        <View className="bg-white dark:bg-slate-900 rounded-[24px] p-6 w-full max-w-[360px] shadow-2xl border border-slate-100 dark:border-slate-800">
          <View
            className={`w-12 h-12 rounded-full border items-center justify-center self-center mb-3.5 ${config.badgeClass}`}
          >
            <Ionicons name={resolvedIcon} size={24} color={iconColor} />
          </View>

          {Boolean(title) && (
            <Text className="font-outfit-bold text-[17px] font-bold text-slate-900 dark:text-slate-50 text-center mb-1.5">
              {title}
            </Text>
          )}

          {message !== null && message !== undefined && (
            <Text className="font-outfit text-[13px] text-slate-500 dark:text-slate-400 text-center leading-relaxed mb-5">
              {message}
            </Text>
          )}

          {hideCancel ? (
            <TouchableOpacity
              onPress={handleConfirm}
              disabled={isLoading}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel={confirmLabel}
              className={`py-3 px-6 rounded-xl w-full items-center justify-center ${
                isLoading ? config.loadingClass : config.confirmClass
              }`}
            >
              <Text className="font-outfit-bold text-[14px] font-bold text-white">
                {isLoading ? loadingLabel : confirmLabel}
              </Text>
            </TouchableOpacity>
          ) : (
            <View className="flex-row gap-x-2.5">
              <TouchableOpacity
                onPress={handleRequestClose}
                disabled={isLoading}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel={cancelLabel}
                className="flex-1 bg-slate-100 dark:bg-slate-800 active:bg-slate-200 dark:active:bg-slate-700 py-3 rounded-xl items-center justify-center"
              >
                <Text className="font-outfit-bold text-[14px] font-bold text-slate-600 dark:text-slate-200">
                  {cancelLabel}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleConfirm}
                disabled={isLoading}
                activeOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel={confirmLabel}
                className={`flex-1 py-3 rounded-xl items-center justify-center flex-row ${
                  isLoading ? config.loadingClass : config.confirmClass
                }`}
              >
                <Text className="font-outfit-bold text-[14px] font-bold text-white">
                  {isLoading ? loadingLabel : confirmLabel}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
};

export default ConfirmDialog;
