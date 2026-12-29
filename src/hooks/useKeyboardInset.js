import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

/**
 * Returns the active soft keyboard height on Android so bottom-sheet modals
 * can shift cleanly above the keyboard under edge-to-edge rendering.
 * Returns 0 on iOS/Web (iOS uses KeyboardAvoidingView behavior="padding").
 */
export const useKeyboardInset = () => {
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    if (Platform.OS !== 'android') return undefined;

    const showSub = Keyboard.addListener('keyboardDidShow', (event) => {
      const height = event?.endCoordinates?.height || 0;
      setKeyboardHeight(height);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  return keyboardHeight;
};

export default useKeyboardInset;
