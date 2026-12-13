import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router/tabs';
import { lessons } from '../../data/sample';
import { useIsDesktop } from '../../hooks/useLayout';
import { useStore } from '../../state/AppStore';
import { colors, fonts } from '../../theme';

type IconName = keyof typeof Ionicons.glyphMap;
const icon = (on: IconName, off: IconName) => ({ focused, size }: { focused: boolean; size: number }) => (
  <Ionicons name={focused ? on : off} color={focused ? colors.accent : colors.textMuted} size={size} />
);

// Floating, rounded tab bar that sits above the content.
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
        tabBarLabelStyle: { fontSize: 11, fontFamily: fonts.medium, letterSpacing: 0.3 },
        // On a computer the sidebar replaces the tab bar.
        tabBarStyle: desktop ? { display: 'none' } : {
          position: 'absolute',
          left: 16,
          right: 16,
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
        tabBarItemStyle: { borderRadius: 30 },
        // Red count bubbles on tabs with something new.
        tabBarBadgeStyle: { backgroundColor: colors.alert, color: colors.white, fontFamily: fonts.semibold, fontSize: 11 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: icon('home', 'home-outline') }} />
      <Tabs.Screen name="library" options={{ title: 'Library', tabBarIcon: icon('play-circle', 'play-circle-outline'), tabBarBadge: badge(newLessons) }} />
      <Tabs.Screen name="community" options={{ title: 'Community', tabBarIcon: icon('chatbubbles', 'chatbubbles-outline'), tabBarBadge: badge(unreadPostIds.size) }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: icon('person', 'person-outline') }} />
    </Tabs>
  );
}
