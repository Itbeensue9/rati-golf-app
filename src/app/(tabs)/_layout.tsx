import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Tabs } from 'expo-router/tabs';
import { Pressable, View } from 'react-native';
import { lessons } from '../../data/sample';
import { useIsDesktop } from '../../hooks/useLayout';
import { useStore } from '../../state/AppStore';
import { colors, fonts } from '../../theme';

type IconName = keyof typeof Ionicons.glyphMap;
const icon = (on: IconName, off: IconName) => ({ focused, size }: { focused: boolean; size: number }) => (
  <Ionicons name={focused ? on : off} color={focused ? colors.accent : colors.textMuted} size={size} />
);

/** The gold "+" in the middle of the bar. It opens "Ask a question" instead of a tab. */
function AskButton() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <Pressable
        onPress={() => router.push('/ask')}
        accessibilityRole="button"
        accessibilityLabel="Ask a question"
        style={({ pressed }) => ({
          width: 52, height: 52, borderRadius: 26, marginTop: -2,
          backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center',
          borderWidth: 3, borderColor: '#121212', opacity: pressed ? 0.85 : 1,
          shadowColor: colors.accent, shadowOpacity: 0.35, shadowRadius: 10, shadowOffset: { width: 0, height: 0 },
        })}
      >
        <Ionicons name="add" size={28} color={colors.bg} />
      </Pressable>
    </View>
  );
}

// Floating, rounded tab bar: Home, Train, +, Community, My Game.
export default function TabsLayout() {
  const { unreadPostIds, watchedLessonIds } = useStore();
  const newLessons = lessons.filter((l) => l.isNew && !watchedLessonIds.has(l.id)).length;
  const desktop = useIsDesktop();
  const badge = (n: number) => (n > 0 ? n : undefined);
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontSize: 10.5, fontFamily: fonts.medium, letterSpacing: 0 },
        // On a computer the sidebar replaces the tab bar.
        tabBarStyle: desktop ? { display: 'none' } : {
          position: 'absolute',
          left: 12,
          right: 12,
          bottom: 20,
          height: 70,
          paddingTop: 8,
          paddingBottom: 10,
          borderRadius: 36,
          backgroundColor: 'rgba(18,18,18,0.97)',
          borderTopWidth: 0,
          borderWidth: 1,
          borderColor: colors.hairline,
        },
        tabBarItemStyle: { borderRadius: 30, paddingHorizontal: 0 },
        // Red count bubbles on tabs with something new.
        tabBarBadgeStyle: { backgroundColor: colors.alert, color: colors.white, fontFamily: fonts.semibold, fontSize: 11 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: icon('home', 'home-outline') }} />
      <Tabs.Screen name="library" options={{ title: 'Train', tabBarIcon: icon('golf', 'golf-outline'), tabBarBadge: badge(newLessons) }} />
      <Tabs.Screen name="new" options={{ title: 'Ask', tabBarButton: () => <AskButton /> }} />
      <Tabs.Screen name="community" options={{ title: 'Community', tabBarIcon: icon('chatbubbles', 'chatbubbles-outline'), tabBarBadge: badge(unreadPostIds.size) }} />
      <Tabs.Screen name="profile" options={{ title: 'My Game', tabBarIcon: icon('stats-chart', 'stats-chart-outline') }} />
    </Tabs>
  );
}
