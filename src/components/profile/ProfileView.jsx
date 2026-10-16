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

export const ProfileView = ({
  showHeader = false,
  onCloudPress,
  onNotificationPress,
}) => {
  const [isManageWalletsVisible, setIsManageWalletsVisible] = useState(false);
  const [isManageCategoriesVisible, setIsManageCategoriesVisible] = useState(false);

  const handleLoginSync = () => {
    Alert.alert(
      'Login & Cadangkan Data',
      'Masuk dengan Akun Google atau Email untuk mencadangkan seluruh catatan keuangan secara instan ke Cloud MonGet.',
      [
        { text: 'Lanjut Masuk', onPress: () => {} },
        { text: 'Nanti Saja', style: 'cancel' },
      ]
    );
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
        Alert.alert('Saldo Investasi', 'Hubungkan portofolio Reksadana, Crypto, atau Emas Fisik.');
        break;
      case 'target':
        Alert.alert('Target Masa Depan', 'Tambah target tabungan baru untuk DP Rumah, Nikah, atau Liburan.');
        break;
      case 'ekspor':
        Alert.alert('Ekspor Laporan', 'Unduh riwayat transaksi dalam format CSV Spreadsheet atau PDF ringkas.');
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
          onCloudPress={onCloudPress}
          onNotificationPress={onNotificationPress}
        />
      )}

      {/* 2. Main Forest Green Profile Hero Card */}
      <ProfileHeroCard
        name="Si Paling Hemat"
        badge="PRO"
        status="Pengguna Lokal (Offline)"
        streak="14 Hari"
        budgetDiscipline="92%"
        onLoginSyncPress={handleLoginSync}
      />

      {/* 3. Section: Pengaturan Finansial */}
      <FinancialSettingsCard onItemPress={handleFinancialItemPress} />

      {/* 4. Section: Preferensi & Privasi */}
      <PreferencesSettingsCard onCurrencyPress={handleCurrencyPress} />

      {/* 5. Feedback Community Card */}
      <FeedbackCommunityCard onFeedbackPress={handleFeedbackPress} />

      {/* 6. Version & Tagline Footer */}
      <AppVersionFooter />

      {/* 7. Modal Kelola Dompet (Persis Gambar 2) */}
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
  );
};
