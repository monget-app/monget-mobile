import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';
import { useShallow } from 'zustand/react/shallow';
import { useAppStore } from '../store';
import { useAdaptiveLayout } from '../hooks';
import { computeNotifications } from '../utils';
import { SubScreenHeader } from '../components/ui';
import { EmptyState } from '../components/common';
import { colors, getThemeColors } from '../theme/colors';

export default function NotificationScreen() {
  const router = useRouter();
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const theme = getThemeColors(isDark);
  const { contentContainerStyle: adaptiveContainerStyle } = useAdaptiveLayout();
  const {
    daftarBudget,
    isLoggedIn,
    pendingSyncCount,
    pendingSyncStatus,
    riwayatTransaksi,
    preferences,
    readNotificationIds,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    refreshHomeData,
    setActiveTab: setGlobalActiveTab,
    setIsSyncModalOpen,
  } = useAppStore(
    useShallow((state) => ({
      daftarBudget: state.daftarBudget,
      isLoggedIn: state.isLoggedIn,
      pendingSyncCount: state.pendingSyncCount,
      pendingSyncStatus: state.pendingSyncStatus,
      riwayatTransaksi: state.riwayatTransaksi,
      preferences: state.preferences,
      readNotificationIds: state.readNotificationIds,
      markNotificationAsRead: state.markNotificationAsRead,
      markAllNotificationsAsRead: state.markAllNotificationsAsRead,
      refreshHomeData: state.refreshHomeData,
      setActiveTab: state.setActiveTab,
      setIsSyncModalOpen: state.setIsSyncModalOpen,
    }))
  );

  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'budget' | 'sync'
  const [isRefreshing, setIsRefreshing] = useState(false);

  const unsyncedCount =
    typeof pendingSyncCount === 'number' && pendingSyncCount >= 0
      ? pendingSyncCount
      : pendingSyncStatus?.total ??
        (Array.isArray(riwayatTransaksi)
          ? riwayatTransaksi.filter((t) => t.sync_status === 0 || t.is_synced === 0).length
          : 0);

  // Ambil notifikasi nyata dari SQLite
  const allNotifications = useMemo(() => {
    return computeNotifications({
      daftarBudget,
      isLoggedIn,
      unsyncedCount,
      readIds: readNotificationIds || [],
      cycleStartDay: preferences?.cycleStartDay ?? 1,
    });
  }, [
    daftarBudget,
    isLoggedIn,
    unsyncedCount,
    readNotificationIds,
    preferences?.cycleStartDay,
  ]);

  // Filter notifikasi sesuai tab aktif
  const filteredNotifications = useMemo(() => {
    if (activeTab === 'budget') {
      return allNotifications.filter((n) => n.type === 'budget');
    }
    if (activeTab === 'sync') {
      return allNotifications.filter((n) => n.type === 'sync');
    }
    return allNotifications;
  }, [allNotifications, activeTab]);

  const budgetCount = useMemo(
    () => allNotifications.filter((n) => n.type === 'budget').length,
    [allNotifications]
  );
  const syncCount = useMemo(
    () => allNotifications.filter((n) => n.type === 'sync').length,
    [allNotifications]
  );

  const unreadCount = allNotifications.filter((n) => !n.isRead).length;

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshHomeData();
    setIsRefreshing(false);
  };

  const handleMarkAllRead = () => {
    const unreadIds = allNotifications.filter((n) => !n.isRead).map((n) => n.id);
    if (unreadIds.length > 0) {
      markAllNotificationsAsRead(unreadIds);
    }
  };

  // Fungsi navigasi kembali yang aman
  const handleGoBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  // Navigasi aksi saat kartu notifikasi diklik
  const handleNotificationClick = (notif) => {
    markNotificationAsRead(notif.id);

    if (notif.type === 'budget') {
      router.push('/categories');
    } else if (notif.type === 'sync') {
      // Kembali ke layar utama dan buka modal Sinkronisasi
      handleGoBack();
      setTimeout(() => {
        setIsSyncModalOpen(true);
      }, 250);
    } else if (notif.type === 'summary') {
      // Arahkan ke tab Profil untuk melihat atau ekspor laporan
      handleGoBack();
      setTimeout(() => {
        setGlobalActiveTab('profil');
      }, 250);
    }
  };

  return (
    <SafeAreaView edges={['top', 'bottom', 'left', 'right']} className="flex-1 bg-canvas dark:bg-slate-950">
      {/* 1. Header Bar Konsisten (← Notifikasi) */}
      <SubScreenHeader
        title="Notifikasi"
        onBackPress={handleGoBack}
        titleAccessory={
          unreadCount > 0 ? (
            <View className="ml-2 px-2 py-0.5 rounded-full bg-rose-500">
              <Text className="text-[11px] font-outfit-bold text-white font-bold">
                {unreadCount}
              </Text>
            </View>
          ) : null
        }
        rightContent={
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleMarkAllRead}
            disabled={unreadCount === 0}
            accessibilityRole="button"
            accessibilityLabel="Tandai semua notifikasi sudah dibaca"
            accessibilityState={{ disabled: unreadCount === 0 }}
            className={`py-1.5 px-3.5 rounded-full border flex-row items-center ${
              unreadCount > 0
                ? 'bg-emerald-50 dark:bg-emerald-950/60 active:bg-emerald-100 dark:active:bg-emerald-950 border-emerald-200/70 dark:border-emerald-800'
                : 'bg-slate-50 dark:bg-slate-800 border-slate-200/60 dark:border-slate-700 opacity-60'
            }`}
          >
            <Ionicons
              name="checkmark"
              size={14}
              color={unreadCount > 0 ? theme.brandAccent : colors.textTertiary}
              style={{ marginRight: 4 }}
            />
            <Text
              className={`text-[11.5px] font-outfit-medium ${
                unreadCount > 0 ? 'text-brand dark:text-emerald-300 font-bold' : 'text-slate-400'
              }`}
            >
              Tandai Dibaca
            </Text>
          </TouchableOpacity>
        }
      />

      {/* 2. Filter Tabs dengan Badge Konsisten */}
      <View className="flex-row items-center px-5 pt-3 pb-3 gap-x-2 bg-white dark:bg-slate-900 border-b border-slate-100/60 dark:border-slate-800">
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => setActiveTab('all')}
          accessibilityRole="button"
          accessibilityLabel="Filter semua notifikasi"
          accessibilityState={{ selected: activeTab === 'all' }}
          className={`px-4 py-2 rounded-full border flex-row items-center ${
            activeTab === 'all'
              ? 'bg-brand border-brand'
              : 'bg-white dark:bg-slate-800 border-slate-200/90 dark:border-slate-700'
          }`}
        >
          <Text
            className={`text-[12.5px] font-outfit-medium ${
              activeTab === 'all' ? 'text-white font-bold' : 'text-slate-700 dark:text-slate-200'
            }`}
          >
            Semua
          </Text>
          {allNotifications.length > 0 && (
            <View
              className={`ml-1.5 px-1.5 py-0.5 rounded-full ${
                activeTab === 'all' ? 'bg-white/25' : 'bg-slate-100 dark:bg-slate-700'
              }`}
            >
              <Text
                className={`text-[11px] font-outfit-bold font-bold ${
                  activeTab === 'all' ? 'text-white' : 'text-slate-500 dark:text-slate-300'
                }`}
              >
                {allNotifications.length}
              </Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => setActiveTab('budget')}
          accessibilityRole="button"
          accessibilityLabel="Filter notifikasi budget bulanan"
          accessibilityState={{ selected: activeTab === 'budget' }}
          className={`px-4 py-2 rounded-full border flex-row items-center ${
            activeTab === 'budget'
              ? 'bg-brand border-brand'
              : 'bg-white dark:bg-slate-800 border-slate-200/90 dark:border-slate-700'
          }`}
        >
          <Text
            className={`text-[12.5px] font-outfit-medium ${
              activeTab === 'budget' ? 'text-white font-bold' : 'text-slate-700 dark:text-slate-200'
            }`}
          >
            Budget Bulanan
          </Text>
          {budgetCount > 0 && (
            <View
              className={`ml-1.5 px-1.5 py-0.5 rounded-full ${
                activeTab === 'budget' ? 'bg-white/25' : 'bg-slate-100 dark:bg-slate-700'
              }`}
            >
              <Text
                className={`text-[11px] font-outfit-bold font-bold ${
                  activeTab === 'budget' ? 'text-white' : 'text-slate-500 dark:text-slate-300'
                }`}
              >
                {budgetCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => setActiveTab('sync')}
          accessibilityRole="button"
          accessibilityLabel="Filter notifikasi sinkronisasi"
          accessibilityState={{ selected: activeTab === 'sync' }}
          className={`px-4 py-2 rounded-full border flex-row items-center ${
            activeTab === 'sync'
              ? 'bg-brand border-brand'
              : 'bg-white dark:bg-slate-800 border-slate-200/90 dark:border-slate-700'
          }`}
        >
          <Text
            className={`text-[12.5px] font-outfit-medium ${
              activeTab === 'sync' ? 'text-white font-bold' : 'text-slate-700 dark:text-slate-200'
            }`}
          >
            Sinkronisasi
          </Text>
          {syncCount > 0 && (
            <View
              className={`ml-1.5 px-1.5 py-0.5 rounded-full ${
                activeTab === 'sync' ? 'bg-white/25' : 'bg-slate-100 dark:bg-slate-700'
              }`}
            >
              <Text
                className={`text-[11px] font-outfit-bold font-bold ${
                  activeTab === 'sync' ? 'text-white' : 'text-slate-500 dark:text-slate-300'
                }`}
              >
                {syncCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* 3. Daftar Notifikasi atau Empty State (Virtualized FlatList) */}
      <FlatList
        data={filteredNotifications}
        keyExtractor={(item) => String(item.id)}
        showsVerticalScrollIndicator={false}
        removeClippedSubviews={Platform.OS === 'android'}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={5}
        ItemSeparatorComponent={() => <View className="h-3" />}
        contentContainerStyle={[
          {
            flexGrow: 1,
            paddingHorizontal: 20,
            paddingTop: 14,
            paddingBottom: 32,
          },
          adaptiveContainerStyle,
        ]}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={[colors.brand]}
            tintColor={colors.brand}
          />
        }
        ListEmptyComponent={
          <EmptyState
            variant="page"
            icon="notifications-off-outline"
            title="Belum ada notifikasi"
            description="Semua pengingat budget dan sinkronisasi akan muncul di sini."
          />
        }
        renderItem={({ item }) => {
          const isUnread = !item.isRead;
          return (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => handleNotificationClick(item)}
              accessibilityRole="button"
              accessibilityLabel={`${item.title}. ${item.message}`}
              className={`p-4 rounded-[22px] border transition-all ${
                isUnread
                  ? 'bg-emerald-50/50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 shadow-xs'
                  : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800'
              }`}
            >
              <View className="flex-row items-start">
                {/* Icon Box */}
                <View className={`w-10 h-10 rounded-xl ${item.iconBg} items-center justify-center mr-3 mt-0.5`}>
                  <Ionicons name={item.icon} size={20} color={item.iconColor} />
                </View>

                {/* Body Content */}
                <View className="flex-1">
                  <View className="flex-row items-center justify-between mb-0.5">
                    <Text className="text-[11px] font-outfit-bold font-bold text-slate-400 uppercase tracking-wider">
                      {item.category}
                    </Text>
                    <View className="flex-row items-center">
                      <Text className="text-[11px] font-outfit text-slate-400 mr-1.5">
                        {item.date}
                      </Text>
                      {/* Dot Indikator Belum Dibaca */}
                      {isUnread && (
                        <View className="w-2 h-2 rounded-full bg-emerald-500 ml-0.5" />
                      )}
                    </View>
                  </View>

                  <Text
                    className={`text-[13.5px] font-outfit-bold font-bold mb-1 ${
                      isUnread ? 'text-slate-900 dark:text-slate-50' : 'text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {item.title}
                  </Text>

                  <Text className="text-[12px] font-outfit text-slate-600 dark:text-slate-300 leading-relaxed mb-2">
                    {item.message}
                  </Text>

                  {/* Action Pill Hint */}
                  <View className="flex-row items-center pt-1 border-t border-slate-100 dark:border-slate-800">
                    <Text className="text-[11px] font-outfit-bold font-bold text-brand dark:text-emerald-400 mr-1">
                      {item.type === 'budget'
                        ? 'Buka Kategori & Budget'
                        : item.type === 'sync'
                        ? 'Buka Pengaturan Sync'
                        : 'Lihat Laporan'}
                    </Text>
                    <Ionicons name="arrow-forward" size={11} color={theme.brandAccent} />
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </SafeAreaView>
  );
}
