// A banner that drops in at the top of the screen when something new arrives,
// like a push notification. Tapping it opens the right screen.
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { AppNotification } from '../data/types';
import { useStore } from '../state/AppStore';
import { colors, fonts, space } from '../theme';

export function NotificationBanner() {
  const { notifications, openNotification } = useStore();
  const insets = useSafeAreaInsets();
  const [shown, setShown] = useState<AppNotification | null>(null);
  const seen = useRef(new Set(notifications.map((n) => n.id)));
  const y = useRef(new Animated.Value(-160)).current;

  useEffect(() => {
    const fresh = notifications.find((n) => !seen.current.has(n.id));
    notifications.forEach((n) => seen.current.add(n.id));
    if (!fresh) return;
    setShown(fresh);
    Animated.spring(y, { toValue: 0, useNativeDriver: true }).start();
    const t = setTimeout(() => Animated.timing(y, { toValue: -160, duration: 250, useNativeDriver: true }).start(() => setShown(null)), 5000);
    return () => clearTimeout(t);
  }, [notifications, y]);

  if (!shown) return null;
  return (
    <Animated.View style={{ position: 'absolute', top: insets.top + 8, left: 12, right: 12, transform: [{ translateY: y }], zIndex: 100 }}>
      <Pressable
        onPress={() => {
          openNotification(shown);
          setShown(null);
          router.push(shown.href as never);
        }}
        style={{ flexDirection: 'row', alignItems: 'center', gap: space(3), padding: space(4), borderRadius: 18, backgroundColor: '#1A1414', borderWidth: 1, borderColor: colors.alert, shadowColor: colors.alert, shadowOpacity: 0.45, shadowRadius: 18, shadowOffset: { width: 0, height: 6 } }}
      >
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.alert, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="notifications" size={20} color={colors.white} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: 15 }}>{shown.title}</Text>
          <Text style={{ color: colors.textMuted, fontFamily: fonts.body, fontSize: 13 }} numberOfLines={1}>{shown.body}</Text>
        </View>
        <Text style={{ color: colors.alert, fontFamily: fonts.medium, fontSize: 12 }}>now</Text>
      </Pressable>
    </Animated.View>
  );
}
