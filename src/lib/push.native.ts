// Phones: push notifications.
// - Asks permission once, and returns this phone's Expo push token so the server can reach it
//   (new answers to your questions are pushed from the database, see supabase/migrations/0006_push.sql).
// - Opens the right screen when a notification is tapped.
// - Schedules Rati's evening "keep your streak going" reminder on the phone itself.
import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldPlaySound: false, shouldSetBadge: false, shouldShowBanner: true, shouldShowList: true }),
});

export async function getPushToken(): Promise<string | null> {
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', { name: 'Default', importance: Notifications.AndroidImportance.DEFAULT });
    }
    let { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') status = (await Notifications.requestPermissionsAsync()).status;
    if (status !== 'granted') return null;
    const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
    if (!projectId) return null;
    return (await Notifications.getExpoPushTokenAsync({ projectId })).data;
  } catch (e) {
    // Simulators and builds without push credentials land here; the app works without push.
    console.warn('Push notifications unavailable:', e);
    return null;
  }
}

/** Calls `open` with the screen to show when a member taps a notification (also when it opened the app). */
export function onNotificationTap(open: (href: string) => void): () => void {
  const go = (r: Notifications.NotificationResponse | null) => {
    const href = r?.notification.request.content.data?.href;
    if (typeof href === 'string') open(href);
  };
  go(Notifications.getLastNotificationResponse());
  const sub = Notifications.addNotificationResponseReceivedListener(go);
  return () => sub.remove();
}

const STREAK_ID = 'streak-reminder';
const REMINDER_HOUR = 18; // 6 PM, the member's own time

/** One reminder at 6 PM on the next day without practice. Rescheduled whenever the app opens or a drill is done. */
export async function scheduleStreakReminder(practisedToday: boolean, title: string, body: string) {
  try {
    const { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') return;
    await Notifications.cancelScheduledNotificationAsync(STREAK_ID).catch(() => {});
    const when = new Date();
    when.setHours(REMINDER_HOUR, 0, 0, 0);
    if (practisedToday || when.getTime() <= Date.now()) when.setDate(when.getDate() + 1);
    await Notifications.scheduleNotificationAsync({
      identifier: STREAK_ID,
      content: { title, body, data: { href: '/library?view=practice' } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when },
    });
  } catch (e) {
    console.warn('Could not schedule the practice reminder:', e);
  }
}
