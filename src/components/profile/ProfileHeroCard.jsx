import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { colors } from '../../theme/colors';
import { CLOUD_SYNC_ENABLED } from '../../constants';

const WeightlifterIcon = ({ size = 18, color = '#A7F3D0', style }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style}>
    {/* Barbel di atas kepala */}
    <Path
      d="M 1.8 4.2 H 22.2"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
    />
    <Rect x="3.2" y="1.4" width="2.6" height="5.6" rx="1.2" fill={color} />
    <Rect x="18.2" y="1.4" width="2.6" height="5.6" rx="1.2" fill={color} />

    {/* Kepala */}
    <Circle cx="12" cy="8.2" r="2.0" fill={color} />

    {/* Lengan terangkat, bahu, & torso */}
    <Path
      d="M 7.2 4.6 L 9.6 11.4 H 14.4 L 16.8 4.6"
      stroke={color}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path d="M 9.6 11.2 H 14.4 L 13.7 16.4 H 10.3 Z" fill={color} />

    {/* Kaki kokoh menopang beban */}
    <Path
      d="M 10.6 16.2 L 8.8 22.0 M 13.4 16.2 L 15.2 22.0"
      stroke={color}
      strokeWidth="2.4"
      strokeLinecap="round"
    />
  </Svg>
);

export const ProfileHeroCard = ({
  name = 'Si Paling Hemat',
  badge = null,
  streak = '0 Hari',
  budgetDiscipline = '—',
  isLoggedIn = false,
  email = 'sipalinghemat@gmail.com',
  syncFrequency = 'auto',
  unsyncedCount = 0,
  pendingSyncStatus = null,
  lastSyncTime = null,
  onLoginSyncPress,
}) => {
  const syncFreqLabels = {
    auto: 'Instan',
    daily: 'Harian',
    weekly: 'Mingguan',
    manual: 'Manual',
  };

  if (!CLOUD_SYNC_ENABLED) {
    return (
      <View className="bg-white dark:bg-slate-900 rounded-[22px] px-4 py-3.5 border border-slate-100 dark:border-slate-800 mb-5 flex-row items-center">
        {/* Streak Catat */}
        <View className="flex-1 pr-3">
          <Text className="text-[11px] font-outfit text-slate-500 dark:text-slate-400 mb-1">
            Streak Catat
          </Text>
          <View className="flex-row items-center">
            <Ionicons name="flame" size={16} color="#F59E0B" style={{ marginRight: 5 }} />
            <Text className="font-numeric-bold text-[16px] font-bold tabular-nums text-slate-900 dark:text-slate-50">
              {streak}
            </Text>
          </View>
        </View>

        <View className="w-px h-8 bg-slate-100 dark:bg-slate-800" />

        {/* Disiplin Budget */}
        <View className="flex-1 pl-4">
          <Text className="text-[11px] font-outfit text-slate-500 dark:text-slate-400 mb-1">
            Disiplin Budget
          </Text>
          <View className="flex-row items-center">
            <WeightlifterIcon size={17} color={colors.primary} style={{ marginRight: 6 }} />
            <Text className="font-numeric-bold text-[16px] font-bold tabular-nums text-slate-900 dark:text-slate-50">
              {budgetDiscipline}
            </Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View className="bg-brand rounded-[32px] p-5 shadow-lg shadow-emerald-950/25 mb-5 relative overflow-hidden">
      {/* Background Subtle Accent Circle */}
      <View className="absolute -top-12 -right-12 w-44 h-44 rounded-full bg-emerald-500/10 pointer-events-none" />

      {/* 1. Profile Avatar & Name Info (ditampilkan saat fitur login/cloud aktif) */}
      {CLOUD_SYNC_ENABLED && (
      <View className="flex-row items-center mb-4">
        {/* Smiling Avatar Box */}
        <View className="w-14 h-14 rounded-full bg-emerald-500/20 border border-emerald-400/30 items-center justify-center mr-3.5">
          <Ionicons name="happy-outline" size={30} color="#FFFFFF" />
        </View>

        {/* Name, PRO Badge, and Online/Offline Status / Email */}
        <View className="flex-1">
          <View className="flex-row items-center">
            <Text
              numberOfLines={1}
              ellipsizeMode="tail"
              className="font-outfit-bold text-[18px] font-bold text-white tracking-tight mr-2"
            >
              {name}
            </Text>
            {Boolean(badge) && (
              <View className="bg-white/20 px-2 py-0.5 rounded-md">
                <Text className="text-[11px] font-outfit-bold font-bold text-white tracking-wide">
                  {badge}
                </Text>
              </View>
            )}
          </View>

          <View className="flex-row items-center mt-0.5">
            {!CLOUD_SYNC_ENABLED ? (
              <>
                <View className="w-2 h-2 rounded-full mr-1.5 bg-emerald-400" />
                <Text className="text-xs font-outfit text-emerald-100/90">
                  Data tersimpan lokal di perangkat
                </Text>
              </>
            ) : isLoggedIn ? (
              <Text className="text-xs font-outfit text-emerald-100/90">
                {email || 'sipalinghemat@gmail.com'}
              </Text>
            ) : (
              <>
                <View className="w-2 h-2 rounded-full mr-1.5 bg-emerald-500" />
                <Text className="text-xs font-outfit text-emerald-100/90">
                  Pengguna Lokal (Offline)
                </Text>
              </>
            )}
          </View>
        </View>
      </View>
      )}

      {/* 2. Middle Stats (Streak & Budget Discipline) */}
      <View className={`flex-row items-center justify-between ${CLOUD_SYNC_ENABLED ? 'mb-3.5' : ''}`}>
        {/* Streak Catat Box */}
        <View className="bg-black/15 rounded-2xl p-3 flex-1 mr-2.5 border border-white/10">
          <Text className="text-[11px] font-outfit text-emerald-200/80 mb-1">
            Streak Catat
          </Text>
          <View className="flex-row items-center">
            <Ionicons name="flame" size={17} color="#FBBF24" style={{ marginRight: 4 }} />
            <Text className="font-numeric-bold text-[16px] font-bold tabular-nums text-white">
              {streak}
            </Text>
          </View>
        </View>

        {/* Disiplin Budget Box */}
        <View className="bg-black/15 rounded-2xl p-3 flex-1 border border-white/10">
          <Text className="text-[11px] font-outfit text-emerald-200/80 mb-1">
            Disiplin Budget
          </Text>
          <View className="flex-row items-center">
            <WeightlifterIcon size={18} color="#A7F3D0" style={{ marginRight: 6 }} />
            <Text className="font-numeric-bold text-[16px] font-bold tabular-nums text-white">
              {budgetDiscipline}
            </Text>
          </View>
        </View>
      </View>

      {/* 3. Bottom Cloud Backup Prompt Banner (disembunyikan di v1.0.0 sampai backend siap) */}
      {CLOUD_SYNC_ENABLED && (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={onLoginSyncPress}
        accessibilityRole="button"
        accessibilityLabel={isLoggedIn ? 'Atur sinkronisasi cloud' : 'Aktifkan backup cloud'}
        className="bg-black/20 rounded-2xl p-3 flex-row items-center justify-between border border-white/10"
      >
        {!isLoggedIn ? (
          // Kondisi Belum Login (Offline)
          <>
            <View className="flex-row items-center flex-1 mr-2">
              <Ionicons
                name="cloud-offline-outline"
                size={22}
                color="#A7F3D0"
                style={{ marginRight: 8 }}
              />
              <View className="flex-1">
                <Text
                  numberOfLines={1}
                  ellipsizeMode="tail"
                  className="font-outfit-bold text-[12px] font-bold text-white"
                >
                  Backup belum aktif
                </Text>
                <Text
                  numberOfLines={1}
                  ellipsizeMode="tail"
                  className="text-[11px] font-outfit text-emerald-200/80 mt-0.5"
                >
                  Simpan catatanmu ke cloud
                </Text>
              </View>
            </View>

            <View className="bg-white rounded-full px-4 py-1.5 shadow-xs">
              <Text className="text-brand font-outfit-bold text-[12px] font-bold">
                Backup
              </Text>
            </View>
          </>
        ) : (
          // Kondisi Sudah Login (Cloud Terhubung)
          <>
            <View className="flex-row items-center flex-1 mr-2">
              <Ionicons
                name={unsyncedCount > 0 ? 'cloud-upload-outline' : 'cloud-done-outline'}
                size={22}
                color={unsyncedCount > 0 ? '#FDE68A' : '#A7F3D0'}
                style={{ marginRight: 8 }}
              />
              <View className="flex-1">
                <Text
                  numberOfLines={1}
                  ellipsizeMode="tail"
                  className="font-outfit-bold text-[12px] font-bold text-white"
                >
                  Sinkronisasi: {syncFreqLabels[syncFrequency] || 'Otomatis'}
                </Text>
                <Text
                  numberOfLines={1}
                  ellipsizeMode="tail"
                  className="text-[11px] font-outfit text-emerald-200/90 mt-0.5"
                >
                  {unsyncedCount > 0
                    ? (pendingSyncStatus?.labelText?.toLowerCase() || `${unsyncedCount} perubahan belum tersinkron`)
                    : `Terakhir: ${lastSyncTime || 'Hari ini'}`}
                </Text>
              </View>
            </View>

            <View className="bg-white rounded-full px-3 py-1.5 shadow-xs flex-row items-center">
              <Text className="text-brand font-outfit-bold text-[11px] font-bold mr-1">
                Atur Sync
              </Text>
              <Ionicons name="chevron-forward" size={12} color={colors.brand} style={{ marginTop: 1 }} />
            </View>
          </>
        )}
      </TouchableOpacity>
      )}
    </View>
  );
};

export default ProfileHeroCard;
