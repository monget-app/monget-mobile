import React from 'react';
import { CategoryFormBottomSheet } from './CategoryFormBottomSheet';

/**
 * Bottom Sheet Tambah Kategori Baru (wrapper atas CategoryFormBottomSheet).
 */
export const AddCategoryBottomSheet = ({
  visible,
  onClose,
  onSuccess,
  defaultType = 'expense',
}) => (
  <CategoryFormBottomSheet
    visible={visible}
    mode="add"
    defaultType={defaultType}
    onClose={onClose}
    onSuccess={onSuccess}
  />
);

export default AddCategoryBottomSheet;
