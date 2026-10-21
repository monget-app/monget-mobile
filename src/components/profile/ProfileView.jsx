import React, { useState } from 'react';
import { ScrollView, Alert } from 'react-native';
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
  const {
    isLoggedIn,
    user,
    syncFrequency,
    lastSyncTime,
    pendingSyncCount,
    riwayatTransaksi,
  } = useAppStore();

  const [isManageWalletsVisible, setIsManageWalletsVisible] = useState(false);
  const [isManageCategoriesVisible, setIsManageCategoriesVisible] = useState(false);
  const [isSyncSettingsVisible, setIsSyncSettingsVisible] = useState(false);
  const [isExportModalVisible, setIsExportModalVisible] = useState(false);

  const unsyncedCount =
    typeof pendingSyncCount === 'number' && pendingSyncCount > 0
      ? pendingSyncCount
      : Array.isArray(riwayatTransaksi)
      ? riwayatTransaksi.filter((t) => t.sync_status === 0).length
      : 0;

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
        Alert.alert(
          'Saldo Investasi (Segera Hadir)',
          'Fitur tracking portofolio Reksadana, Crypto, dan Emas Fisik sedang disiapkan untuk update rilis berikutnya.'
        );
        break;
      case 'target':
        Alert.alert(
          'Target Masa Depan (Segera Hadir)',
          'Fitur tabungan impian untuk DP Rumah, Liburan, dan Dana Darurat akan hadir di versi mendatang.'
        );
        break;
      case 'ekspor':
        setIsExportModalVisible(true);
        break;
      default:
        break;
    }
  };

  const handleCurrencyPress = () => {
    Alert.alert(
      'Mata Uang Utama',
      'Pilih mata uang pencatatan transaksi:',
      [
        { text: 'Indonesian Rupiah (IDR - Rp)' },
        { text: 'US Dollar (USD - $)' },
        { text: 'Batal', style: 'cancel' },
      ]
    );
  };

  const handleFeedbackPress = () => {
    Alert.alert(
      'Kirim Masukan Sat-set',
      'Punya ide fitur atau menemukan kendala? Tim pengembang MonGet siap mendengarkan aspirasimu!',
      [{ text: 'Tulis Masukan', onPress: () => {} }, { text: 'Tutup', style: 'cancel' }]
    );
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
          syncFrequency={syncFrequency}
          unsyncedCount={unsyncedCount}
          lastSyncTime={lastSyncTime}
          onLoginSyncPress={handleOpenSync}
        />

        {/* 3. Section: Pengaturan Finansial */}
        <FinancialSettingsCard onItemPress={handleFinancialItemPress} />

        {/* 4. Section: Preferensi & Privasi */}
        <PreferencesSettingsCard onCurrencyPress={handleCurrencyPress} />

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
