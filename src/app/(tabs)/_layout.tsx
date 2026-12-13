import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router/tabs';
import { colors } from '../../theme';

type IconName = keyof typeof Ionicons.glyphMap;
const icon = (on: IconName, off: IconName) => ({ focused, size }: { focused: boolean; size: number }) => (
  <Ionicons name={focused ? on : off} color={focused ? colors.accent : colors.text} size={size} />
);

// Floating, rounded tab bar that sits above the content.
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.text,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '500' },
        tabBarStyle: {
          position: 'absolute',
          left: 16,
          right: 16,
          bottom: 20,
          height: 70,
          paddingTop: 8,
          paddingBottom: 10,
          borderRadius: 36,
          backgroundColor: 'rgba(24,24,27,0.96)',
          borderTopWidth: 0,
          borderWidth: 1,
          borderColor: colors.border,
        },
        tabBarItemStyle: { borderRadius: 30 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: icon('home', 'home-outline') }} />
      <Tabs.Screen name="library" options={{ title: 'Library', tabBarIcon: icon('play-circle', 'play-circle-outline') }} />
      <Tabs.Screen name="community" options={{ title: 'Community', tabBarIcon: icon('chatbubbles', 'chatbubbles-outline') }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: icon('person', 'person-outline') }} />
    </Tabs>
  );
}
