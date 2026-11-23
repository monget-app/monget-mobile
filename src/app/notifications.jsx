import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppStore } from '../store';
import { computeNotifications } from '../utils';

export default function NotificationScreen() {
  const router = useRouter();
  const {
    daftarBudget,
    isLoggedIn,
    pendingSyncCount,
    pendingSyncStatus,
    riwayatTransaksi,
    readNotificationIds,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    refreshHomeData,
    setActiveTab: setGlobalActiveTab,
    setIsManageCategoriesModalOpen,
    setIsSyncModalOpen,
  } = useAppStore();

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
    });
  }, [daftarBudget, isLoggedIn, unsyncedCount, readNotificationIds]);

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
      // Kembali ke layar utama dan buka modal Kelola Kategori & Budget
      handleGoBack();
      setTimeout(() => {
        setIsManageCategoriesModalOpen(true);
      }, 250);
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
    <SafeAreaView edges={['top', 'bottom', 'left', 'right']} className="flex-1 bg-slate-50">
      {/* 1. Header Bar Konsisten (← Notifikasi) */}
      <View className="flex-row items-center justify-between px-5 py-3.5 bg-white border-b border-slate-100">
        <View className="flex-row items-center flex-1">
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleGoBack}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            className="w-9 h-9 items-center justify-center rounded-full bg-slate-100"
          >
            <Ionicons name="arrow-back" size={22} color="#0F172A" />
          </TouchableOpacity>
          <Text className="text-[18px] font-outfit-bold font-bold text-slate-900 ml-3">
            Notifikasi
          </Text>
          {unreadCount > 0 && (
            <View className="ml-2 px-2 py-0.5 rounded-full bg-rose-500">
              <Text className="text-[11px] font-outfit-bold text-white font-bold">
                {unreadCount}
              </Text>
            </View>
          )}
        </View>

        {/* Tombol Tandai Dibaca */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleMarkAllRead}
          disabled={unreadCount === 0}
          className={`py-1.5 px-3.5 rounded-full border flex-row items-center ${
            unreadCount > 0
              ? 'bg-emerald-50 active:bg-emerald-100 border-emerald-200/70'
              : 'bg-slate-50 border-slate-200/60 opacity-60'
          }`}
        >
          <Ionicons
            name="checkmark"
            size={14}
            color={unreadCount > 0 ? '#006A4E' : '#94A3B8'}
            style={{ marginRight: 4 }}
          />
          <Text
            className={`text-[11.5px] font-outfit-medium ${
              unreadCount > 0 ? 'text-[#006A4E] font-bold' : 'text-slate-400'
            }`}
          >
            Tandai Dibaca
          </Text>
        </TouchableOpacity>
      </View>

      {/* 2. Filter Tabs dengan Badge Konsisten */}
      <View className="flex-row items-center px-5 pt-3 pb-3 gap-x-2 bg-white border-b border-slate-100/60">
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => setActiveTab('all')}
          className={`px-4 py-2 rounded-full border flex-row items-center ${
            activeTab === 'all'
              ? 'bg-[#006A4E] border-[#006A4E]'
              : 'bg-white border-slate-200/90'
          }`}
        >
          <Text
            className={`text-[12.5px] font-outfit-medium ${
              activeTab === 'all' ? 'text-white font-bold' : 'text-slate-700'
            }`}
          >
            Semua
          </Text>
          {allNotifications.length > 0 && (
            <View
              className={`ml-1.5 px-1.5 py-0.5 rounded-full ${
                activeTab === 'all' ? 'bg-white/25' : 'bg-slate-100'
              }`}
            >
              <Text
                className={`text-[10px] font-outfit-bold font-bold ${
                  activeTab === 'all' ? 'text-white' : 'text-slate-500'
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
          className={`px-4 py-2 rounded-full border flex-row items-center ${
            activeTab === 'budget'
              ? 'bg-[#006A4E] border-[#006A4E]'
              : 'bg-white border-slate-200/90'
          }`}
        >
          <Text
            className={`text-[12.5px] font-outfit-medium ${
              activeTab === 'budget' ? 'text-white font-bold' : 'text-slate-700'
            }`}
          >
            Budget Bulanan
          </Text>
          {budgetCount > 0 && (
            <View
              className={`ml-1.5 px-1.5 py-0.5 rounded-full ${
                activeTab === 'budget' ? 'bg-white/25' : 'bg-slate-100'
              }`}
            >
              <Text
                className={`text-[10px] font-outfit-bold font-bold ${
                  activeTab === 'budget' ? 'text-white' : 'text-slate-500'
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
          className={`px-4 py-2 rounded-full border flex-row items-center ${
            activeTab === 'sync'
              ? 'bg-[#006A4E] border-[#006A4E]'
              : 'bg-white border-slate-200/90'
          }`}
        >
          <Text
            className={`text-[12.5px] font-outfit-medium ${
              activeTab === 'sync' ? 'text-white font-bold' : 'text-slate-700'
            }`}
          >
            Sinkronisasi
          </Text>
          {syncCount > 0 && (
            <View
              className={`ml-1.5 px-1.5 py-0.5 rounded-full ${
                activeTab === 'sync' ? 'bg-white/25' : 'bg-slate-100'
              }`}
            >
              <Text
                className={`text-[10px] font-outfit-bold font-bold ${
                  activeTab === 'sync' ? 'text-white' : 'text-slate-500'
                }`}
              >
                {syncCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* 3. Daftar Notifikasi atau Empty State Sesuai Desain */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          flexGrow: 1,
          paddingHorizontal: 20,
          paddingTop: 14,
          paddingBottom: 32,
        }}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            colors={['#006A4E']}
            tintColor="#006A4E"
          />
        }
      >
        {filteredNotifications.length === 0 ? (
          <View className="flex-1 items-center justify-center -mt-16 px-4">
            {/* Lingkaran Ikon Lonceng Dicoret dengan Sparkles Aksen Mint */}
            <View className="relative items-center justify-center mb-5">
              <View className="w-20 h-20 rounded-full bg-slate-100/90 items-center justify-center">
                <Ionicons name="notifications-off-outline" size={32} color="#64748B" />
              </View>
              {/* Dot aksen dekoratif */}
              <View className="w-2 h-2 rounded-full bg-[#A7F3D0] absolute top-1 -right-1" />
              <View className="w-1.5 h-1.5 rounded-full bg-[#A7F3D0] absolute bottom-2 -left-2" />
            </View>

            {/* Judul Empty State */}
            <Text className="text-[16px] font-outfit-bold font-bold text-slate-900 mb-2 text-center">
              Belum ada notifikasi
            </Text>

            {/* Deskripsi Empty State */}
            <Text className="text-[13px] font-outfit text-slate-500 text-center leading-relaxed max-w-[270px]">
            </Text>
          </View>
        ) : (
          <View className="gap-y-3">
            {filteredNotifications.map((item) => {
              const isUnread = !item.isRead;
              return (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.8}
                  onPress={() => handleNotificationClick(item)}
                  className={`p-4 rounded-[22px] border transition-all ${
                    isUnread
                      ? 'bg-emerald-50/50 border-emerald-300 shadow-xs'
                      : 'bg-white border-slate-200/80'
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
                        <Text className="text-[10.5px] font-outfit-bold font-bold text-slate-400 uppercase tracking-wider">
                          {item.category}
                        </Text>
                        <View className="flex-row items-center">
                          <Text className="text-[10.5px] font-outfit text-slate-400 mr-1.5">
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
                          isUnread ? 'text-slate-900' : 'text-slate-700'
                        }`}
                      >
                        {item.title}
                      </Text>

                      <Text className="text-[12px] font-outfit text-slate-600 leading-relaxed mb-2">
                        {item.message}
                      </Text>

                      {/* Action Pill Hint */}
                      <View className="flex-row items-center pt-1 border-t border-slate-100">
                        <Text className="text-[11px] font-outfit-bold font-bold text-[#006A4E] mr-1">
                          {item.type === 'budget'
                            ? 'Buka Kategori & Budget'
                            : item.type === 'sync'
                            ? 'Buka Pengaturan Sync'
                            : 'Lihat Laporan'}
                        </Text>
                        <Ionicons name="arrow-forward" size={11} color="#006A4E" />
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
