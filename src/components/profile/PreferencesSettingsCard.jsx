import React, { useState } from 'react';
import {
  View,
  Text,
  Switch,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { useAppStore } from '../../store';
import { useShallow } from 'zustand/react/shallow';
import {
  normalizeCycleStartDay,
  normalizeReminderTime,
  formatReminderTime,
} from '../../utils';
import { colors } from '../../theme/colors';
import { BottomSheetModal } from '../common';
import { CycleStartBottomSheet } from './CycleStartBottomSheet';

const THEME_OPTIONS = [
  {
    key: 'system',
    label: 'Sistem',
    description: 'Ikuti pengaturan perangkat',
    icon: 'phone-portrait-outline',
  },
  {
    key: 'light',
    label: 'Terang',
    description: 'Tampilan cerah untuk siang hari',
    icon: 'sunny-outline',
  },
  {
    key: 'dark',
    label: 'Gelap',
    description: 'Lebih nyaman di mata saat malam',
    icon: 'moon-outline',
  },
];

const REMINDER_PRESETS = [
  { hour: 19, minute: 0, label: '19:00' },
  { hour: 20, minute: 0, label: '20:00' },
  { hour: 21, minute: 0, label: '21:00' },
  { hour: 22, minute: 0, label: '22:00' },
];

export const PreferencesSettingsCard = () => {
  const {
    preferences,
    togglePreference,
    setThemeMode,
    setDailyReminderEnabled,
    setDailyReminderTime,
  } = useAppStore(
    useShallow((state) => ({
      preferences: state.preferences,
      togglePreference: state.togglePreference,
      setThemeMode: state.setThemeMode,
      setDailyReminderEnabled: state.setDailyReminderEnabled,
      setDailyReminderTime: state.setDailyReminderTime,
    }))
  );
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [isCycleSheetVisible, setIsCycleSheetVisible] = useState(false);
  const [isThemeSheetVisible, setIsThemeSheetVisible] = useState(false);
  const [isReminderSheetVisible, setIsReminderSheetVisible] = useState(false);
  const [isTogglingReminder, setIsTogglingReminder] = useState(false);
  const [draftHour, setDraftHour] = useState(20);
  const [draftMinute, setDraftMinute] = useState(0);

  const cycleStartDay = normalizeCycleStartDay(preferences?.cycleStartDay);
  const themeMode = preferences?.themeMode || 'system';
  const currentThemeOption =
    THEME_OPTIONS.find((opt) => opt.key === themeMode) || THEME_OPTIONS[0];
  const isReminderEnabled = Boolean(preferences?.nightReminder);
  const { hour: reminderHour, minute: reminderMinute } = normalizeReminderTime(
    preferences?.reminderHour,
    preferences?.reminderMinute
  );
  const formattedReminderTime = formatReminderTime(reminderHour, reminderMinute);
  const isReminderTimeChanged =
    draftHour !== reminderHour || draftMinute !== reminderMinute;
  const iconColor = isDark ? '#34D399' : colors.brand;

  const handleToggleReminder = async (nextValue) => {
    if (isTogglingReminder) return;
    setIsTogglingReminder(true);
    try {
      await setDailyReminderEnabled(nextValue);
    } finally {
      setIsTogglingReminder(false);
    }
  };

  const openReminderSheet = () => {
    setDraftHour(reminderHour);
    setDraftMinute(reminderMinute);
    setIsReminderSheetVisible(true);
  };

  const handleStepHour = (delta) => {
    setDraftHour((prev) => (prev + delta + 24) % 24);
  };

  const handleStepMinute = (delta) => {
    setDraftMinute((prev) => (prev + delta + 60) % 60);
  };

  const handleSaveReminderTime = async () => {
    if (!isReminderTimeChanged) {
      setIsReminderSheetVisible(false);
      return;
    }
    setIsReminderSheetVisible(false);
    await setDailyReminderTime(draftHour, draftMinute);
  };

  return (
    <View className="mb-5">
      {/* Section Header */}
      <Text className="text-[11px] font-outfit-bold font-bold text-slate-400 tracking-wider uppercase mb-2 px-1">
        Preferensi & Privasi
      </Text>

      {/* Card Wrapper: 4 baris 100% interaktif (2 toggle + 2 pil bottom sheet) */}
      <View className="bg-white dark:bg-slate-900 rounded-[24px] px-4 py-1.5 border border-slate-100 dark:border-slate-800 shadow-sm">
        {/* Item 1: Sembunyikan Saldo Saat Dibuka */}
        <View className="flex-row items-center justify-between py-3.5 border-b border-slate-100 dark:border-slate-800">
          <View className="flex-row items-center flex-1 mr-2">
            <View className="w-11 h-11 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/60 items-center justify-center mr-3">
              <Ionicons name="eye-off-outline" size={21} color={iconColor} />
            </View>
            <View className="flex-1">
              <Text className="font-outfit-bold text-[14px] font-bold text-slate-900 dark:text-slate-50">
                Sembunyikan Saldo Saat Dibuka
              </Text>
              <Text className="text-xs font-outfit text-slate-400 mt-0.5">
                Sensor nominal saldo utama dari intipan sekitar
              </Text>
            </View>
          </View>

          <Switch
            value={Boolean(preferences?.hideBalanceOnLaunch)}
            onValueChange={() => togglePreference('hideBalanceOnLaunch')}
            accessibilityLabel="Sembunyikan saldo saat aplikasi dibuka"
            trackColor={{ false: isDark ? '#334155' : '#E2E8F0', true: colors.brand }}
            thumbColor="#FFFFFF"
          />
        </View>

        {/* Item 2: Pengingat Harian (Notifikasi lokal sesuai jam HP + pilih jam) */}
        <View className="flex-row items-center justify-between py-3.5 border-b border-slate-100 dark:border-slate-800">
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => {
              if (isReminderEnabled) {
                openReminderSheet();
              } else {
                handleToggleReminder(true);
              }
            }}
            accessibilityRole="button"
            accessibilityLabel={
              isReminderEnabled
                ? `Pengingat harian aktif setiap pukul ${formattedReminderTime}, ketuk untuk ubah jam`
                : 'Pengingat harian nonaktif, ketuk untuk mengaktifkan'
            }
            className="flex-row items-center flex-1 mr-2"
          >
            <View className="w-11 h-11 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/60 items-center justify-center mr-3">
              <Ionicons name="notifications-outline" size={21} color={iconColor} />
            </View>
            <View className="flex-1">
              <Text className="font-outfit-bold text-[14px] font-bold text-slate-900 dark:text-slate-50">
                Pengingat Harian
              </Text>
              <Text className="text-xs font-outfit text-slate-400 mt-0.5" numberOfLines={1}>
                {isReminderEnabled ? (
                  <>
                    Setiap pukul {formattedReminderTime} •{' '}
                    <Text className="text-brand dark:text-emerald-400 font-outfit-semibold">
                      Ubah
                    </Text>
                  </>
                ) : (
                  'Ingatkan catat transaksi setiap hari'
                )}
              </Text>
            </View>
          </TouchableOpacity>

          <Switch
            value={isReminderEnabled}
            disabled={isTogglingReminder}
            onValueChange={handleToggleReminder}
            accessibilityLabel={`Aktifkan pengingat harian pukul ${formattedReminderTime}`}
            trackColor={{ false: isDark ? '#334155' : '#E2E8F0', true: colors.brand }}
            thumbColor="#FFFFFF"
          />
        </View>

        {/* Item 3: Tema Tampilan (Kompak 1 baris -> buka bottom sheet) */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => setIsThemeSheetVisible(true)}
          accessibilityRole="button"
          accessibilityLabel={`Tema tampilan, saat ini ${currentThemeOption.label}`}
          className="flex-row items-center justify-between py-3.5 border-b border-slate-100 dark:border-slate-800"
        >
          <View className="flex-row items-center flex-1 mr-2">
            <View className="w-11 h-11 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/60 items-center justify-center mr-3">
              <Ionicons
                name={isDark ? 'contrast-outline' : 'sunny-outline'}
                size={21}
                color={iconColor}
              />
            </View>
            <View className="flex-1">
              <Text className="font-outfit-bold text-[14px] font-bold text-slate-900 dark:text-slate-50">
                Tema Tampilan
              </Text>
              <Text className="text-xs font-outfit text-slate-400 mt-0.5" numberOfLines={1}>
                {currentThemeOption.description}
              </Text>
            </View>
          </View>

          <View className="flex-row items-center">
            <View className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-100 dark:border-emerald-800">
              <Text className="font-outfit-bold text-[13px] font-bold text-brand dark:text-emerald-300">
                {currentThemeOption.label}
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={15}
              color="#94A3B8"
              style={{ marginLeft: 6 }}
            />
          </View>
        </TouchableOpacity>

        {/* Item 4: Siklus Bulanan (Interaktif buka Bottom Sheet pilih tanggal 1..31) */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => setIsCycleSheetVisible(true)}
          accessibilityRole="button"
          accessibilityLabel={`Siklus bulanan, saat ini mulai tanggal ${cycleStartDay}`}
          className="flex-row items-center justify-between py-3.5"
        >
          <View className="flex-row items-center flex-1 mr-2">
            <View className="w-11 h-11 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/60 items-center justify-center mr-3">
              <Ionicons name="calendar-outline" size={21} color={iconColor} />
            </View>
            <View className="flex-1">
              <Text className="font-outfit-bold text-[14px] font-bold text-slate-900 dark:text-slate-50">
                Siklus Bulanan
              </Text>
              <Text className="text-xs font-outfit text-slate-400 mt-0.5" numberOfLines={1}>
                Awal periode pencatatan
              </Text>
            </View>
          </View>

          <View className="flex-row items-center">
            <View className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-100 dark:border-emerald-800">
              <Text className="font-numeric-bold text-[13px] font-bold tabular-nums text-brand dark:text-emerald-300">
                Tgl {cycleStartDay}
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={15}
              color="#94A3B8"
              style={{ marginLeft: 6 }}
            />
          </View>
        </TouchableOpacity>
      </View>

      {/* Bottom Sheet Pengaturan Tanggal Siklus Bulanan */}
      <CycleStartBottomSheet
        visible={isCycleSheetVisible}
        onClose={() => setIsCycleSheetVisible(false)}
      />

      {/* Bottom Sheet Pilih Jam Pengingat Harian */}
      <BottomSheetModal
        visible={isReminderSheetVisible}
        onClose={() => setIsReminderSheetVisible(false)}
        title="Jam Pengingat Harian"
        subtitle="Mengikuti waktu lokal perangkatmu"
      >
        {/* Preset Jam Favorit */}
        <View className="flex-row gap-x-2 mb-4">
          {REMINDER_PRESETS.map((preset) => {
            const isSelected =
              draftHour === preset.hour && draftMinute === preset.minute;
            return (
              <TouchableOpacity
                key={preset.label}
                activeOpacity={0.75}
                onPress={() => {
                  setDraftHour(preset.hour);
                  setDraftMinute(preset.minute);
                }}
                accessibilityRole="button"
                accessibilityLabel={`Pilih pukul ${preset.label}`}
                accessibilityState={{ selected: isSelected }}
                className={`flex-1 py-2.5 rounded-xl items-center border ${
                  isSelected
                    ? 'bg-brand border-brand'
                    : 'bg-slate-50 dark:bg-slate-800 border-slate-200/80 dark:border-slate-700'
                }`}
              >
                <Text
                  className={`font-numeric-bold text-[13px] font-bold tabular-nums ${
                    isSelected ? 'text-white' : 'text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {preset.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Pemilih Jam Kustom */}
        <View className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700 rounded-2xl p-4 mb-5 flex-row items-center justify-center">
          {/* Jam */}
          <View className="items-center">
            <TouchableOpacity
              activeOpacity={0.7}
              hitSlop={8}
              onPress={() => handleStepHour(1)}
              accessibilityRole="button"
              accessibilityLabel="Tambah jam"
              className="w-10 h-10 rounded-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 items-center justify-center"
            >
              <Ionicons name="add" size={18} color={isDark ? '#E2E8F0' : '#334155'} />
            </TouchableOpacity>
            <Text className="font-numeric-bold text-[32px] font-bold tabular-nums text-slate-900 dark:text-slate-50 my-1.5">
              {String(draftHour).padStart(2, '0')}
            </Text>
            <TouchableOpacity
              activeOpacity={0.7}
              hitSlop={8}
              onPress={() => handleStepHour(-1)}
              accessibilityRole="button"
              accessibilityLabel="Kurangi jam"
              className="w-10 h-10 rounded-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 items-center justify-center"
            >
              <Ionicons name="remove" size={18} color={isDark ? '#E2E8F0' : '#334155'} />
            </TouchableOpacity>
          </View>

          <Text className="font-numeric-bold text-[28px] font-bold text-slate-400 mx-5">
            :
          </Text>

          {/* Menit (kelipatan 5) */}
          <View className="items-center">
            <TouchableOpacity
              activeOpacity={0.7}
              hitSlop={8}
              onPress={() => handleStepMinute(5)}
              accessibilityRole="button"
              accessibilityLabel="Tambah 5 menit"
              className="w-10 h-10 rounded-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 items-center justify-center"
            >
              <Ionicons name="add" size={18} color={isDark ? '#E2E8F0' : '#334155'} />
            </TouchableOpacity>
            <Text className="font-numeric-bold text-[32px] font-bold tabular-nums text-slate-900 dark:text-slate-50 my-1.5">
              {String(draftMinute).padStart(2, '0')}
            </Text>
            <TouchableOpacity
              activeOpacity={0.7}
              hitSlop={8}
              onPress={() => handleStepMinute(-5)}
              accessibilityRole="button"
              accessibilityLabel="Kurangi 5 menit"
              className="w-10 h-10 rounded-full bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 items-center justify-center"
            >
              <Ionicons name="remove" size={18} color={isDark ? '#E2E8F0' : '#334155'} />
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          disabled={!isReminderTimeChanged}
          onPress={handleSaveReminderTime}
          className={`w-full py-3.5 rounded-2xl items-center justify-center ${
            isReminderTimeChanged
              ? 'bg-brand'
              : 'bg-slate-200 dark:bg-slate-800'
          }`}
        >
          <Text
            className={`font-outfit-bold text-[15px] font-bold ${
              isReminderTimeChanged
                ? 'text-white'
                : 'text-slate-400 dark:text-slate-500'
            }`}
          >
            Simpan Jam Pengingat
          </Text>
        </TouchableOpacity>
      </BottomSheetModal>

      {/* Bottom Sheet Pilih Tema Tampilan */}
      <BottomSheetModal
        visible={isThemeSheetVisible}
        onClose={() => setIsThemeSheetVisible(false)}
        title="Tema Tampilan"
        subtitle="Pilih tampilan aplikasi yang paling nyaman"
      >
        <View className="gap-y-2">
          {THEME_OPTIONS.map((opt) => {
            const isSelected = themeMode === opt.key;
            return (
              <TouchableOpacity
                key={opt.key}
                activeOpacity={0.75}
                onPress={() => {
                  setThemeMode(opt.key);
                  setIsThemeSheetVisible(false);
                }}
                accessibilityRole="button"
                accessibilityLabel={`Pilih tema ${opt.label}`}
                accessibilityState={{ selected: isSelected }}
                className={`flex-row items-center justify-between px-4 py-3 rounded-2xl border ${
                  isSelected
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/60 border-emerald-400/70 dark:border-emerald-600'
                    : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200/70 dark:border-slate-700'
                }`}
              >
                <View className="flex-row items-center flex-1 mr-2">
                  <View
                    className={`w-10 h-10 rounded-xl items-center justify-center mr-3 ${
                      isSelected
                        ? 'bg-brand'
                        : 'bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700'
                    }`}
                  >
                    <Ionicons
                      name={opt.icon}
                      size={19}
                      color={isSelected ? '#FFFFFF' : isDark ? '#CBD5E1' : '#475569'}
                    />
                  </View>
                  <View className="flex-1">
                    <Text
                      className={`font-outfit-bold text-[14px] font-bold ${
                        isSelected
                          ? 'text-brand dark:text-emerald-300'
                          : 'text-slate-900 dark:text-slate-50'
                      }`}
                    >
                      {opt.label}
                    </Text>
                    <Text className="text-xs font-outfit text-slate-400 mt-0.5">
                      {opt.description}
                    </Text>
                  </View>
                </View>

                <Ionicons
                  name={isSelected ? 'checkmark-circle' : 'ellipse-outline'}
                  size={22}
                  color={
                    isSelected
                      ? isDark
                        ? '#34D399'
                        : colors.brand
                      : isDark
                      ? '#475569'
                      : '#CBD5E1'
                  }
                />
              </TouchableOpacity>
            );
          })}
        </View>
      </BottomSheetModal>
    </View>
  );
};

export default PreferencesSettingsCard;
