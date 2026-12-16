import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { Dot, Screen, styles, type IconName } from '../components/ui';
import type { NotificationKind } from '../data/types';
import { timeAgo, useStore } from '../state/AppStore';
import { colors, fonts, space } from '../theme';

const kindIcon: Record<NotificationKind, IconName> = {
  answer: 'chatbubble-ellipses',
  lesson: 'play-circle',
  video: 'videocam',
  upvote: 'arrow-up-circle',
  coach: 'person-circle',
};

export default function Notifications() {
  const { notifications, openNotification, markAllRead, unreadCount } = useStore();
  const sorted = [...notifications].sort((a, b) => Number(a.read) - Number(b.read) || b.createdAt - a.createdAt);

  return (
    <Screen edges={[]}>
      <View style={[styles.row, { justifyContent: 'space-between', marginBottom: space(3) }]}>
        <Text style={styles.muted}>{unreadCount ? `${unreadCount} new` : 'You are all caught up'}</Text>
        {unreadCount ? (
          <Pressable onPress={markAllRead} hitSlop={8}>
            <Text style={styles.link}>Mark all as read</Text>
          </Pressable>
        ) : null}
      </View>
      {sorted.map((n) => (
        <Pressable
          key={n.id}
          onPress={() => {
            openNotification(n);
            router.push(n.href as never);
          }}
          style={({ pressed }) => [
            styles.row,
            {
              gap: space(4),
              padding: space(4),
              marginBottom: space(2),
              borderRadius: 14,
              // Unread items get a red edge and a faint red wash so they jump out.
              backgroundColor: n.read ? 'transparent' : colors.alertSoft,
              borderLeftWidth: 3,
              borderLeftColor: n.read ? 'transparent' : colors.alert,
            },
            pressed && { opacity: 0.7 },
          ]}
        >
          <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: n.read ? colors.surface : 'rgba(255,59,59,0.22)', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name={kindIcon[n.kind]} size={22} color={n.read ? colors.accent : colors.alert} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ color: colors.text, fontSize: 15, fontFamily: n.read ? fonts.medium : fonts.semibold }}>{n.title}</Text>
            <Text style={styles.rowSub} numberOfLines={2}>{n.body}</Text>
            <Text style={[styles.metaText, !n.read && { color: colors.alert }]}>{timeAgo(n.createdAt)}</Text>
          </View>
          {!n.read ? <Dot size={11} /> : null}
        </Pressable>
      ))}
    </Screen>
  );
}
