import { Ionicons } from '@expo/vector-icons';
import { router, usePathname } from 'expo-router';
import { Image, Pressable, Text, View } from 'react-native';
import { APP_NAME } from '../config';
import { lessons } from '../data/sample';
import { useStore } from '../state/AppStore';
import { colors, fonts, radius, space } from '../theme';
import { Avatar, Badge, type IconName } from './ui';

type Item = { label: string; href: string; icon: IconName; iconOn: IconName; badge?: number; match: (p: string) => boolean };

/** Left-hand navigation used on wide screens instead of the bottom tab bar. */
export function DesktopSidebar() {
  const path = usePathname();
  const { unreadCount, unreadPostIds, watchedLessonIds, me, coachMode, signedInEmail, signOut, tier } = useStore();
  const newLessons = lessons.filter((l) => l.isNew && !watchedLessonIds.has(l.id)).length;
  const items: Item[] = [
    { label: 'Home', href: '/', icon: 'home-outline', iconOn: 'home', match: (p) => p === '/' },
    { label: 'Library', href: '/library', icon: 'play-circle-outline', iconOn: 'play-circle', badge: newLessons, match: (p) => p.startsWith('/library') || p.startsWith('/course') || p.startsWith('/lesson') },
    { label: 'Community', href: '/community', icon: 'chatbubbles-outline', iconOn: 'chatbubbles', badge: unreadPostIds.size, match: (p) => p.startsWith('/community') || p.startsWith('/post') },
    { label: 'Notifications', href: '/notifications', icon: 'notifications-outline', iconOn: 'notifications', badge: unreadCount, match: (p) => p.startsWith('/notifications') },
    { label: 'Profile', href: '/profile', icon: 'person-outline', iconOn: 'person', match: (p) => p.startsWith('/profile') },
  ];
  if (coachMode) items.push({ label: 'Coach inbox', href: '/coach-inbox', icon: 'mail-outline', iconOn: 'mail', match: (p) => p.startsWith('/coach-inbox') });

  return (
    <View style={{ width: 260, borderRightWidth: 1, borderRightColor: colors.border, backgroundColor: '#0D0D0D', paddingVertical: space(6), paddingHorizontal: space(4) }}>
      <Pressable onPress={() => router.navigate('/')} style={{ paddingHorizontal: space(2), marginBottom: space(8) }}>
        <Image source={require('../../assets/logo.png')} accessibilityLabel={APP_NAME} style={{ width: 170, height: 69 }} />
      </Pressable>
      <View style={{ gap: space(1) }}>
        {items.map((it) => {
          const on = it.match(path);
          return (
            <Pressable
              key={it.href}
              onPress={() => router.navigate(it.href as never)}
              // Web also passes `hovered`, which React Native's types don't list.
              style={(state) => ({
                flexDirection: 'row', alignItems: 'center', gap: space(3), paddingVertical: space(3), paddingHorizontal: space(3), borderRadius: radius.md,
                backgroundColor: on ? colors.surfaceAlt : (state as { hovered?: boolean }).hovered ? colors.surface : 'transparent',
              })}
            >
              <Ionicons name={on ? it.iconOn : it.icon} size={21} color={on ? colors.accent : colors.textMuted} />
              <Text style={{ flex: 1, fontFamily: on ? fonts.semibold : fonts.medium, fontSize: 15, color: on ? colors.text : colors.textMuted }}>{it.label}</Text>
              {it.badge ? <Badge count={it.badge} /> : null}
            </Pressable>
          );
        })}
      </View>
      <Pressable
        onPress={() => router.push('/ask')}
        style={{ marginTop: space(6), borderRadius: 999, backgroundColor: colors.accent, paddingVertical: space(3), alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: space(2) }}
      >
        <Ionicons name="add" size={18} color={colors.bg} />
        <Text style={{ fontFamily: fonts.semibold, fontSize: 15, color: colors.bg }}>Ask a question</Text>
      </Pressable>
      <View style={{ flex: 1 }} />
      {tier === 'free' ? (
        <Pressable onPress={() => router.push('/paywall')} style={{ borderWidth: 1, borderColor: colors.hairline, borderRadius: radius.md, padding: space(4), marginBottom: space(4) }}>
          <Text style={{ fontFamily: fonts.semibold, color: colors.text, fontSize: 14 }}>Unlock every course</Text>
          <Text style={{ fontFamily: fonts.body, color: colors.textMuted, fontSize: 13, marginTop: 2 }}>Plus priority answers from Coach Rati</Text>
        </Pressable>
      ) : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(3), paddingHorizontal: space(2) }}>
        <Avatar profile={me} size={36} />
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: fonts.semibold, color: colors.text, fontSize: 14 }} numberOfLines={1}>{me.name}</Text>
          <Text style={{ fontFamily: fonts.body, color: colors.textMuted, fontSize: 12 }} numberOfLines={1}>{signedInEmail ?? ''}</Text>
        </View>
        <Pressable onPress={signOut} hitSlop={8} accessibilityLabel="Sign out">
          <Ionicons name="log-out-outline" size={20} color={colors.textMuted} />
        </Pressable>
      </View>
    </View>
  );
}
