import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';

/**
 * Helper layout adaptif berbasis window size class agar konten, navigasi,
 * dan bottom sheet tidak meregang penuh pada layar tablet/iPad atau multi-window lebar.
 */
export const useAdaptiveLayout = (maxWidth = 640, sheetMaxWidth = 540) => {
  const { width } = useWindowDimensions();
  const sizeClass = width >= 840 ? 'expanded' : width >= 600 ? 'medium' : 'compact';
  const isTablet = width >= 768;

  const contentContainerStyle = useMemo(
    () =>
      isTablet
        ? { maxWidth, width: '100%', alignSelf: 'center' }
        : undefined,
    [isTablet, maxWidth]
  );

  const sheetContainerStyle = useMemo(
    () =>
      isTablet
        ? { maxWidth: sheetMaxWidth, width: '100%', alignSelf: 'center' }
        : undefined,
    [isTablet, sheetMaxWidth]
  );

  return { width, sizeClass, isTablet, contentContainerStyle, sheetContainerStyle };
};

export default useAdaptiveLayout;
