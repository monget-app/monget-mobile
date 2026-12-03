import React, { useState } from 'react';
import { ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { ProfileHeader } from './ProfileHeader';
import { ProfileHeroCard } from './ProfileHeroCard';
import { FinancialSettingsCard } from './FinancialSettingsCard';
import { PreferencesSettingsCard } from './PreferencesSettingsCard';
import { FeedbackCommunityCard } from './FeedbackCommunityCard';
import { AppVersionFooter } from './AppVersionFooter';
import { ManageWalletsModal } from '../wallet';
import { ManageCategoriesModal } from '../category';
import { SyncSettingsModal } from '../sync';
import { ExportReportModal } from './ExportReportModal';
import { useAppStore } from '../../store';

export const ProfileView = ({
  showHeader = false,
  onCloudPress,
  onNotificationPress,
}) => {
  const router = useRouter();
  const {
    isLoggedIn,
    user,
    syncFrequency,
    lastSyncTime,
    pendingSyncCount,
    pendingSyncStatus,
    riwayatTransaksi,
    showToast,
  } = useAppStore();

  const [isManageWalletsVisible, setIsManageWalletsVisible] = useState(false);
  const [isManageCategoriesVisible, setIsManageCategoriesVisible] = useState(false);
  const [isSyncSettingsVisible, setIsSyncSettingsVisible] = useState(false);
  const [isExportModalVisible, setIsExportModalVisible] = useState(false);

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
        setIsManageWalletsVisible(true);
        break;
      case 'kategori':
        setIsManageCategoriesVisible(true);
        break;
      case 'investasi':
        showToast('Kelola Investasi akan segera hadir');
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

  const handleFeedbackPress = () => {
    showToast('Beri Masukan Aplikasi akan segera hadir');
  };

  return (
    <>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingTop: showHeader ? 8 : 14,
          paddingBottom: 36,
        }}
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
          badge="PRO"
          streak="14 Hari"
          budgetDiscipline="92%"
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

        {/* 5. Feedback Community Card */}
        <FeedbackCommunityCard onFeedbackPress={handleFeedbackPress} />

        {/* 6. Version & Tagline Footer */}
        <AppVersionFooter />

        {/* 7. Modal Kelola Dompet */}
        <ManageWalletsModal
          visible={isManageWalletsVisible}
          onClose={() => setIsManageWalletsVisible(false)}
        />

        {/* 8. Modal Kelola Kategori (Pengeluaran & Pemasukan) */}
        <ManageCategoriesModal
          visible={isManageCategoriesVisible}
          onClose={() => setIsManageCategoriesVisible(false)}
        />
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
