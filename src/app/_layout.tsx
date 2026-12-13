import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppStoreProvider } from '../state/AppStore';
import { colors } from '../theme';

const theme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: colors.bg, card: colors.bg, text: colors.text, primary: colors.accent, border: colors.border },
};

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppStoreProvider>
        <ThemeProvider value={theme}>
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: colors.bg },
              headerTintColor: colors.text,
              headerTitleStyle: { fontWeight: '600' },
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
          </Stack>
        </ThemeProvider>
      </AppStoreProvider>
    </SafeAreaProvider>
  );
}
