import { Alert, Platform } from 'react-native';

/**
 * Displays a consistent alert dialog across iOS, Android, and Web.
 */
export const showAlert = (title, message = '') => {
  if (Platform.OS === 'web') {
    window.alert(message ? `${title}\n\n${message}` : title);
    return;
  }
  Alert.alert(title, message);
};
