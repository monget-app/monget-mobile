import React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReduceMotion, useAdaptiveLayout } from '../../hooks';
import { getThemeColors } from '../../theme/colors';

/**
 * Reusable dismissible bottom sheet modal shell for MonGet.
 * Handles Reduce Motion animation, backdrop tap dismiss, drag handle,
 * light/dark surface tokens, optional header, and in-modal confirmation overlay.
 */
export const BottomSheetModal = ({
  visible = false,
  onClose,
  onRequestClose,
  title = '',
  subtitle = '',
  headerBorder = false,
  sheetClassName = '',
  overlay = null,
  children,
}) => {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = getThemeColors(isDark);
  const insets = useSafeAreaInsets();
  const reduceMotion = useReduceMotion();
  const { sheetContainerStyle } = useAdaptiveLayout();

  const handleRequestClose = onRequestClose || onClose;

  return (
    <Modal
      visible={visible}
      transparent
      animationType={reduceMotion ? 'fade' : 'slide'}
      onRequestClose={handleRequestClose}
    >
      <TouchableWithoutFeedback onPress={handleRequestClose}>
        <View className="flex-1 bg-slate-900/50 justify-end">
          <TouchableWithoutFeedback>
            <View
              style={[
                sheetContainerStyle,
                { paddingBottom: Math.max(insets.bottom + 20, 24) },
              ]}
              className={`bg-white dark:bg-slate-900 border-t border-transparent dark:border-slate-800 rounded-t-[28px] px-5 pt-3 shadow-2xl ${sheetClassName}`}
            >
              {/* Drag Handle */}
              <View className="w-12 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full self-center mb-3" />

              {/* Optional Standard Header */}
              {Boolean(title) && (
                <View
                  className={`flex-row items-center justify-between ${
                    headerBorder
                      ? 'pb-3 border-b border-slate-100 dark:border-slate-800 mb-4'
                      : 'mb-3.5'
                  }`}
                >
                  <View className="flex-1 mr-2">
                    <Text className="font-outfit-bold text-[17px] font-bold text-slate-900 dark:text-slate-50">
                      {title}
                    </Text>
                    {Boolean(subtitle) && (
                      <Text className="text-xs font-outfit text-slate-400 mt-0.5">
                        {subtitle}
                      </Text>
                    )}
                  </View>

                  {onClose && (
                    <TouchableOpacity
                      activeOpacity={0.7}
                      onPress={onClose}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel="Tutup"
                      className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 items-center justify-center"
                    >
                      <Ionicons
                        name="close"
                        size={18}
                        color={theme.iconSecondary}
                      />
                    </TouchableOpacity>
                  )}
                </View>
              )}

              {children}
            </View>
          </TouchableWithoutFeedback>

          {overlay}
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

export default BottomSheetModal;
