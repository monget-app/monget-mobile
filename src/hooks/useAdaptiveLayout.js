import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';

/**
 * Helper layout adaptif agar UI tidak meregang penuh pada layar tablet/iPad.
 */
export const useAdaptiveLayout = (maxWidth = 640) => {
  const { width } = useWindowDimensions();
  const isTablet = width >= 768;

  const contentContainerStyle = useMemo(
    () =>
      isTablet
        ? { maxWidth, width: '100%', alignSelf: 'center' }
        : undefined,
    [isTablet, maxWidth]
  );

  return { width, isTablet, contentContainerStyle };
};

export default useAdaptiveLayout;
