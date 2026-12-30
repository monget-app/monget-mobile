import { LayoutAnimation, Platform } from 'react-native';

/**
 * Triggers a calm 200ms ease-in-ease-out native layout transition for list
 * reordering. Safely skipped when Reduce Motion is enabled or on Web.
 */
export const configureReorderAnimation = (reduceMotion = false) => {
  if (reduceMotion || Platform.OS === 'web') return;
  try {
    LayoutAnimation.configureNext({
      duration: 200,
      update: { type: LayoutAnimation.Types.easeInEaseOut },
    });
  } catch {
    // Ignore on platforms/configs where LayoutAnimation is unavailable
  }
};
