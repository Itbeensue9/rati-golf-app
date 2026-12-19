// Web: browsers don't get push notifications from this app (members use the phone app for that).
export async function getPushToken(): Promise<string | null> {
  return null;
}
export function onNotificationTap(_open: (href: string) => void): () => void {
  return () => {};
}
export async function scheduleStreakReminder(_practisedToday: boolean, _title: string, _body: string) {}
