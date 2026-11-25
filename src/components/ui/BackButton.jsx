import React from 'react';
import { TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

/**
 * Komponen tombol navigasi kembali standar MonGet (ikon panah kiri ← seragam)
 * Digunakan bersama di layar Target Masa Depan, Kategori & Budget, Kelola Dompet, dan Notifikasi.
 */
export const BackButton = ({ onPress, className = '' }) => {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
      className={`w-9 h-9 items-center justify-center rounded-full bg-slate-100/80 active:bg-slate-200 ${className}`}
    >
      <Ionicons name="arrow-back" size={21} color="#0F172A" />
    </TouchableOpacity>
  );
};

export default BackButton;
