// Yes/no questions and short notices that work on phones (native alert) and on the website (browser dialog).
import { Alert, Platform } from 'react-native';

/** Ask before doing something. Calls onYes only if the member confirms. */
export function confirmAction(title: string, message: string, yesLabel: string, onYes: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${message}`)) onYes();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: yesLabel, style: 'destructive', onPress: onYes },
  ]);
}

export function notice(title: string, message?: string) {
  if (Platform.OS === 'web') window.alert(message ? `${title}\n\n${message}` : title);
  else Alert.alert(title, message);
}
