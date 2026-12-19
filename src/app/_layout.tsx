import { DarkTheme, Stack, ThemeProvider, router } from 'expo-router';
import { useEffect } from 'react';
import { onNotificationTap } from '../lib/push';
// Import only the font weights we use, so the app stays small.
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DesktopSidebar } from '../components/DesktopSidebar';
import { NotificationBanner } from '../components/NotificationBanner';
import { Questionnaire } from '../components/Questionnaire';
import { SignIn } from '../components/SignIn';
import { useIsDesktop } from '../hooks/useLayout';
import { isLive } from '../lib/supabase';
import { View } from 'react-native';
import { AppStoreProvider, useStore } from '../state/AppStore';
import { colors, fonts } from '../theme';

const theme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: colors.bg, card: colors.bg, text: colors.text, primary: colors.accent, border: colors.border },
};

export default function RootLayout() {
  const [loaded] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold });
  if (!loaded) return null;
  return (
    <SafeAreaProvider>
      <AppStoreProvider>
        <ThemeProvider value={theme}>
          <StatusBar style="light" />
          <Shell />
          <NotificationBanner />
        </ThemeProvider>
      </AppStoreProvider>
    </SafeAreaProvider>
  );
}

/** Phone: the stack with bottom tabs. Computer: sign-in first, then a sidebar beside the stack. */
function Shell() {
  const desktop = useIsDesktop();
  // Tapping a push notification opens the screen it is about.
  useEffect(() => onNotificationTap((href) => router.push(href as never)), []);
  const { signedInEmail, authReady, me, profileReady } = useStore();
  // Preview mode keeps the prototype's behaviour (sign-in on computers only).
  // Live mode: everyone signs in, on every device, so progress follows the account.
  const gate = !signedInEmail && (desktop || isLive);
  // After sign-in, every member answers the welcome questionnaire once.
  const ask = !gate && profileReady && !me.onboarded;
  const signInCover = gate || ask ? (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: colors.bg }}>{gate ? (authReady ? <SignIn /> : null) : <Questionnaire />}</View>
  ) : null;
  const stack = (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.bg },
        headerTintColor: colors.text,
        headerTitleStyle: { fontFamily: fonts.display, fontSize: 18 },
        headerShadowVisible: false,
        headerBackTitle: 'Back',
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="course/[id]" options={{ title: '' }} />
      <Stack.Screen name="lesson/[id]" options={{ title: '' }} />
      <Stack.Screen name="post/[id]" options={{ title: 'Question' }} />
      <Stack.Screen name="drill/[id]" options={{ title: 'Drill' }} />
      <Stack.Screen name="coach-inbox" options={{ title: 'Coach inbox' }} />
      <Stack.Screen name="ask" options={{ title: 'Ask a question', presentation: 'modal' }} />
      <Stack.Screen name="paywall" options={{ title: '', presentation: 'modal' }} />
      <Stack.Screen name="notifications" options={{ title: 'Notifications' }} />
    </Stack>
  );
  if (!desktop) return <View style={{ flex: 1, backgroundColor: colors.bg }}>{stack}{signInCover}</View>;
  // The navigator always stays mounted; the sign-in page covers it until you sign in.
  return (
    <View style={{ flex: 1, flexDirection: 'row', backgroundColor: colors.bg }}>
      <DesktopSidebar />
      <View style={{ flex: 1 }}>{stack}</View>
      {signInCover}
    </View>
  );
}
