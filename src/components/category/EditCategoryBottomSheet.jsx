import React from 'react';
import { CategoryFormBottomSheet } from './CategoryFormBottomSheet';

/**
 * Bottom Sheet Edit Kategori (wrapper atas CategoryFormBottomSheet).
 */
export const EditCategoryBottomSheet = ({
  visible,
  category,
  onClose,
  onSuccess,
}) => (
  <CategoryFormBottomSheet
    visible={visible}
    mode="edit"
    category={category}
    onClose={onClose}
    onSuccess={onSuccess}
  />
);

export default EditCategoryBottomSheet;
