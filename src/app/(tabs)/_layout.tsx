import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router/tabs';
import { colors } from '../../theme';

type IconName = keyof typeof Ionicons.glyphMap;
const icon = (name: IconName) => ({ focused, size }: { focused: boolean; size: number }) => (
  <Ionicons name={name} color={focused ? colors.accent : colors.textMuted} size={size} />
);

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: icon('home') }} />
      <Tabs.Screen name="library" options={{ title: 'Library', tabBarIcon: icon('play-circle') }} />
      <Tabs.Screen name="community" options={{ title: 'Community', tabBarIcon: icon('chatbubbles') }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: icon('person-circle') }} />
    </Tabs>
  );
}
