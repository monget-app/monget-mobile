import React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TouchableWithoutFeedback,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';

/**
 * Reusable Info Modal (i) standar MonGet.
 * Mendukung teks berbentuk paragraf ringkas maupun daftar poin,
 * serta dapat ditutup melalui tombol CTA, ketuk backdrop, atau tombol back Android.
 *
 * @param {Object} props
 * @param {boolean} props.visible
 * @param {Function} props.onClose
 * @param {string} props.title
 * @param {Array<string>} [props.paragraphs=[]]
 * @param {Array<string | { title?: string, text: string }>} [props.points=[]]
 * @param {string} [props.buttonLabel='Mengerti']
 * @param {string} [props.iconName='information-circle-outline']
 */
export const InfoModal = ({
  visible = false,
  onClose,
  title = '',
  paragraphs = [],
  points = [],
  buttonLabel = 'Mengerti',
  iconName = 'information-circle-outline',
}) => {
  if (!visible) return null;

  const hasParagraphs = Array.isArray(paragraphs) && paragraphs.length > 0;
  const hasPoints = Array.isArray(points) && points.length > 0;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-slate-900/50 items-center justify-center px-6">
        <TouchableWithoutFeedback
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Tutup jendela informasi"
        >
          <View className="absolute inset-0" />
        </TouchableWithoutFeedback>

        <View className="bg-white dark:bg-slate-900 w-full rounded-[24px] p-5 border border-slate-100 dark:border-slate-800 shadow-2xl max-w-[360px]">
          <View className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-100 items-center justify-center mb-3.5">
            <Ionicons name={iconName} size={24} color={colors.primary} />
          </View>

          {Boolean(title) && (
            <Text className="font-outfit-bold text-[17px] font-bold text-slate-900 dark:text-slate-50 mb-2">
              {title}
            </Text>
          )}

          {hasParagraphs && (
            <View className={hasPoints ? 'mb-3' : 'mb-5'}>
              {paragraphs.map((paragraph, idx) => {
                const isLast = idx === paragraphs.length - 1;
                return (
                  <Text
                    key={idx}
                    className={`font-outfit text-[13px] text-slate-500 leading-relaxed ${
                      isLast ? '' : 'mb-2.5'
                    }`}
                  >
                    {paragraph}
                  </Text>
                );
              })}
            </View>
          )}

          {hasPoints && (
            <View className="gap-y-2 mb-5">
              {points.map((point, idx) => {
                const isObj = point && typeof point === 'object';
                const pointTitle = isObj ? point.title : null;
                const pointText = isObj ? point.text : point;

                return (
                  <View key={idx} className="flex-row items-start">
                    <View className="w-1.5 h-1.5 rounded-full bg-[#059669] mt-[7px] mr-2.5" />
                    <Text className="flex-1 font-outfit text-[12.5px] text-slate-500 leading-relaxed">
                      {Boolean(pointTitle) && (
                        <Text className="font-outfit-semibold font-semibold text-slate-700">
                          {`${pointTitle}: `}
                        </Text>
                      )}
                      {pointText}
                    </Text>
                  </View>
                );
              })}
            </View>
          )}

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel={buttonLabel}
            className="bg-brand active:bg-[#059669] rounded-xl py-3 items-center justify-center"
          >
            <Text className="font-outfit-bold text-[14px] font-bold text-white">
              {buttonLabel}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default InfoModal;
