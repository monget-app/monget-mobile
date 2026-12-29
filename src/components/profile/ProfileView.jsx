import React, { useMemo, useState } from 'react';
import { ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { ProfileHeader } from './ProfileHeader';
import { ProfileHeroCard } from './ProfileHeroCard';
import { FinancialSettingsCard } from './FinancialSettingsCard';
import { PreferencesSettingsCard } from './PreferencesSettingsCard';
import { AppVersionFooter } from './AppVersionFooter';
import { SyncSettingsModal } from '../sync';
import { ExportReportModal } from './ExportReportModal';
import { useAppStore } from '../../store';
import { useShallow } from 'zustand/react/shallow';
import { useAdaptiveLayout } from '../../hooks';
import { extractLocalSQLDate, toSQLDate } from '../../utils';

export const ProfileView = ({
  showHeader = false,
  onCloudPress,
  onNotificationPress,
}) => {
  const router = useRouter();
  const { contentContainerStyle: adaptiveContainerStyle } = useAdaptiveLayout();
  const {
    isLoggedIn,
    user,
    syncFrequency,
    lastSyncTime,
    pendingSyncCount,
    pendingSyncStatus,
    riwayatTransaksi,
    daftarBudget,
  } = useAppStore(
    useShallow((state) => ({
      isLoggedIn: state.isLoggedIn,
      user: state.user,
      syncFrequency: state.syncFrequency,
      lastSyncTime: state.lastSyncTime,
      pendingSyncCount: state.pendingSyncCount,
      pendingSyncStatus: state.pendingSyncStatus,
      riwayatTransaksi: state.riwayatTransaksi,
      daftarBudget: state.daftarBudget,
    }))
  );

  const [isSyncSettingsVisible, setIsSyncSettingsVisible] = useState(false);
  const [isExportModalVisible, setIsExportModalVisible] = useState(false);

  const streakLabel = useMemo(() => {
    const dateSet = new Set();
    if (Array.isArray(riwayatTransaksi)) {
      riwayatTransaksi.forEach((tx) => {
        const ymd = extractLocalSQLDate(tx?.date);
        if (ymd) dateSet.add(ymd);
      });
    }
    if (dateSet.size === 0) return '0 Hari';

    const today = new Date();
    const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const todaySQL = toSQLDate(cursor);
    if (!dateSet.has(todaySQL)) {
      cursor.setDate(cursor.getDate() - 1);
      if (!dateSet.has(toSQLDate(cursor))) {
        return '0 Hari';
      }
    }

    let count = 0;
    while (dateSet.has(toSQLDate(cursor))) {
      count += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return `${count} Hari`;
  }, [riwayatTransaksi]);

  const budgetDisciplineLabel = useMemo(() => {
    const budgeted = Array.isArray(daftarBudget)
      ? daftarBudget.filter((b) => Number(b?.budgetLimit || 0) > 0)
      : [];
    if (budgeted.length === 0) return '—';
    const withinCount = budgeted.filter(
      (b) => Number(b?.spentAmount || 0) <= Number(b.budgetLimit)
    ).length;
    return `${Math.round((withinCount / budgeted.length) * 100)}%`;
  }, [daftarBudget]);

  const unsyncedCount =
    typeof pendingSyncCount === 'number' && pendingSyncCount >= 0
      ? pendingSyncCount
      : pendingSyncStatus?.total ??
        (Array.isArray(riwayatTransaksi)
          ? riwayatTransaksi.filter((t) => t.sync_status === 0 || t.is_synced === 0).length
          : 0);

  const handleOpenSync = () => {
    if (onCloudPress) {
      onCloudPress();
    } else {
      setIsSyncSettingsVisible(true);
    }
  };

  const handleFinancialItemPress = (id) => {
    switch (id) {
      case 'dompet':
        router.push('/wallets');
        break;
      case 'kategori':
        router.push('/categories');
        break;
      case 'target':
        router.push('/goals');
        break;
      case 'ekspor':
        setIsExportModalVisible(true);
        break;
      default:
        break;
    }
  };

  return (
    <>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          {
            paddingHorizontal: 20,
            paddingTop: showHeader ? 8 : 12,
            paddingBottom: 96,
          },
          adaptiveContainerStyle,
        ]}
      >
        {/* 1. Header with Profile Outline & Cloud/Bell Icons (Optional) */}
        {showHeader && (
          <ProfileHeader
            onCloudPress={handleOpenSync}
            onNotificationPress={onNotificationPress}
          />
        )}

        {/* 2. Main Forest Green Profile Hero Card */}
        <ProfileHeroCard
          name={user?.name || 'Si Paling Hemat'}
          badge={null}
          streak={streakLabel}
          budgetDiscipline={budgetDisciplineLabel}
          isLoggedIn={isLoggedIn}
          email={user?.email}
          syncFrequency={syncFrequency}
          unsyncedCount={unsyncedCount}
          pendingSyncStatus={pendingSyncStatus}
          lastSyncTime={lastSyncTime}
          onLoginSyncPress={handleOpenSync}
        />

        {/* 3. Section: Pengaturan Finansial */}
        <FinancialSettingsCard onItemPress={handleFinancialItemPress} />

        {/* 4. Section: Preferensi & Privasi */}
        <PreferencesSettingsCard />

        {/* 5. Version & Tagline Footer */}
        <AppVersionFooter />
      </ScrollView>

      {/* 9. Modal Pengaturan Sinkronisasi & Login */}
      <SyncSettingsModal
        visible={isSyncSettingsVisible}
        onClose={() => setIsSyncSettingsVisible(false)}
      />

      {/* 10. Modal Ekspor Data Laporan (CSV/PDF) */}
      <ExportReportModal
        visible={isExportModalVisible}
        onClose={() => setIsExportModalVisible(false)}
      />
    </>
  );
};

export default ProfileView;
