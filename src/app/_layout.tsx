import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
// Import only the font weights we use, so the app stays small.
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { PlayfairDisplay_400Regular_Italic } from '@expo-google-fonts/playfair-display/400Regular_Italic';
import { PlayfairDisplay_600SemiBold } from '@expo-google-fonts/playfair-display/600SemiBold';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NotificationBanner } from '../components/NotificationBanner';
import { AppStoreProvider } from '../state/AppStore';
import { colors, fonts } from '../theme';

const theme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: colors.bg, card: colors.bg, text: colors.text, primary: colors.accent, border: colors.border },
};

export default function RootLayout() {
  const [loaded] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, PlayfairDisplay_600SemiBold, PlayfairDisplay_400Regular_Italic });
  if (!loaded) return null;
  return (
    <SafeAreaProvider>
      <AppStoreProvider>
        <ThemeProvider value={theme}>
          <StatusBar style="light" />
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
            <Stack.Screen name="coach-inbox" options={{ title: 'Coach inbox' }} />
            <Stack.Screen name="ask" options={{ title: 'Ask a question', presentation: 'modal' }} />
            <Stack.Screen name="paywall" options={{ title: '', presentation: 'modal' }} />
            <Stack.Screen name="notifications" options={{ title: 'Notifications' }} />
          </Stack>
          <NotificationBanner />
        </ThemeProvider>
      </AppStoreProvider>
    </SafeAreaProvider>
  );
}
