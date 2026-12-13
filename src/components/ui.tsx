// Reusable building blocks shared by every screen.
// Look: black background, list rows with thin dividers, one accent color,
// outline icons, small tinted status pills.
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Course, Post, Profile } from '../data/types';
import { getCategory, getProfile, isCoach, timeAgo, useStore } from '../state/AppStore';
import { colors, radius, space } from '../theme';

export type IconName = keyof typeof Ionicons.glyphMap;

export function Screen({ children, scroll = true, edges }: { children: ReactNode; scroll?: boolean; edges?: ('top' | 'bottom')[] }) {
  return (
    <SafeAreaView style={styles.screen} edges={edges ?? ['top']}>
      {scroll ? <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">{children}</ScrollView> : children}
    </SafeAreaView>
  );
}

/** Top row: a pill of icon buttons on the left, one action pill on the right. */
export function TopBar({ action, onAction }: { action?: string; onAction?: () => void }) {
  const { coachMode } = useStore();
  const icons: { name: IconName; go: () => void }[] = [
    { name: 'notifications-outline', go: () => router.push(coachMode ? '/coach-inbox' : '/community') },
    { name: 'search-outline', go: () => router.push('/library') },
    { name: 'people-outline', go: () => router.push('/community') },
  ];
  return (
    <View style={[styles.row, { justifyContent: 'space-between', marginBottom: space(5) }]}>
      <View style={styles.iconPill}>
        {icons.map((i) => (
          <Pressable key={i.name} onPress={i.go} hitSlop={6} style={{ paddingHorizontal: space(3) }}>
            <Ionicons name={i.name} size={22} color={colors.accent} />
          </Pressable>
        ))}
      </View>
      {action ? (
        <Pressable onPress={onAction} style={styles.actionPill}>
          <Text style={styles.actionPillText}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Title({ children, sub }: { children: ReactNode; sub?: string }) {
  return (
    <View style={{ marginBottom: space(4) }}>
      <Text style={styles.title}>{children}</Text>
      {sub ? <Text style={[styles.muted, { marginTop: 2 }]}>{sub}</Text> : null}
    </View>
  );
}

/** Text tabs with an accent underline under the active one. */
export function UnderlineTabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string }[]; value: T; onChange: (id: T) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: space(4), flexGrow: 0 }}>
      {tabs.map((t) => {
        const on = t.id === value;
        return (
          <Pressable key={t.id} onPress={() => onChange(t.id)} style={{ marginRight: space(7), paddingBottom: space(2) }}>
            <Text style={{ color: on ? colors.text : colors.textMuted, fontSize: 17, fontWeight: on ? '700' : '500' }}>{t.label}</Text>
            <View style={{ height: 3, borderRadius: 2, marginTop: space(2), backgroundColor: on ? colors.accent : 'transparent' }} />
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export function SearchBar({ value, onChangeText, placeholder }: { value: string; onChangeText: (t: string) => void; placeholder: string }) {
  return (
    <View style={styles.search}>
      <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={colors.textMuted} style={{ flex: 1, color: colors.text, fontSize: 16, paddingVertical: space(3.5) }} />
      <Ionicons name="funnel" size={18} color={colors.textMuted} />
    </View>
  );
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action ? (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text style={styles.link}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Button({ label, onPress, variant = 'primary', icon, style }: { label: string; onPress: () => void; variant?: 'primary' | 'ghost'; icon?: IconName; style?: ViewStyle }) {
  const primary = variant === 'primary';
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.button, primary ? styles.buttonPrimary : styles.buttonGhost, pressed && { opacity: 0.8 }, style]}>
      {icon ? <Ionicons name={icon} size={18} color={primary ? colors.bg : colors.accent} /> : null}
      <Text style={[styles.buttonText, { color: primary ? colors.bg : colors.text }]}>{label}</Text>
    </Pressable>
  );
}

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipText, active && { color: colors.accent }]}>{label}</Text>
    </Pressable>
  );
}

type Tone = 'accent' | 'gold' | 'warn' | 'muted';
const toneColors: Record<Tone, [string, string]> = {
  accent: [colors.accent, colors.accentSoft],
  gold: [colors.gold, colors.goldSoft],
  warn: [colors.warn, colors.warnSoft],
  muted: [colors.textMuted, colors.surfaceAlt],
};

/** Small tinted pill with a colored dot, e.g. "Coach answered". */
export function StatusPill({ label, tone = 'accent' }: { label: string; tone?: Tone }) {
  const [fg, bg] = toneColors[tone];
  return (
    <View style={[styles.statusPill, { backgroundColor: bg }]}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: fg }} />
      <Text style={{ color: fg, fontSize: 13, fontWeight: '600' }}>{label}</Text>
    </View>
  );
}

export function Avatar({ profile, size = 32 }: { profile?: Profile; size?: number }) {
  const initials = (profile?.name ?? '?').split(' ').map((w) => w[0]).join('').slice(0, 2);
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center', borderWidth: profile?.isCoach ? 2 : 0, borderColor: colors.gold }}>
      <Text style={{ color: profile?.avatarColor ?? colors.text, fontWeight: '700', fontSize: size * 0.36 }}>{initials}</Text>
    </View>
  );
}

/** Stand-in for a video thumbnail until real videos are connected. */
export function Thumb({ color, icon, size = 76, label }: { color: string; icon: string; size?: number; label?: string }) {
  return (
    <View style={{ width: size, height: size, borderRadius: radius.md, backgroundColor: colors.surface, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: color, opacity: 0.35 }]} />
      <Ionicons name={icon as IconName} size={size * 0.38} color={colors.white} />
      {label ? (
        <View style={{ position: 'absolute', bottom: 5, right: 5, backgroundColor: 'rgba(0,0,0,0.7)', borderRadius: 6, paddingHorizontal: 5, paddingVertical: 1 }}>
          <Text style={{ color: colors.white, fontSize: 11, fontWeight: '600' }}>{label}</Text>
        </View>
      ) : null}
    </View>
  );
}

/** A list row with a thin divider underneath. */
export function ListRow({ left, children, right, onPress }: { left?: ReactNode; children: ReactNode; right?: ReactNode; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.listRow, pressed && { opacity: 0.7 }]}>
      {left}
      <View style={{ flex: 1, gap: 3 }}>{children}</View>
      {right ?? <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />}
    </Pressable>
  );
}

export function VoteButton({ id, count }: { id: string; count: number }) {
  const { votedIds, toggleVote } = useStore();
  const on = votedIds.has(id);
  return (
    <Pressable onPress={() => toggleVote(id)} hitSlop={10} style={[styles.row, { gap: 4 }]}>
      <Ionicons name={on ? 'arrow-up-circle' : 'arrow-up-circle-outline'} size={22} color={on ? colors.accent : colors.textMuted} />
      <Text style={{ color: on ? colors.accent : colors.textMuted, fontWeight: '600', fontSize: 14 }}>{count}</Text>
    </Pressable>
  );
}

export function CourseRow({ course }: { course: Course }) {
  const cat = getCategory(course.categoryId);
  return (
    <ListRow left={<Thumb color={course.color} icon={cat?.icon ?? 'play'} />} onPress={() => router.push(`/course/${course.id}`)}>
      <Text style={styles.rowTitle}>{course.title}</Text>
      <Text style={styles.rowSub} numberOfLines={1}>{course.subtitle}</Text>
      <Text style={styles.metaText}>{course.lessonIds.length} lessons · {course.level}</Text>
    </ListRow>
  );
}

/** Wide card for horizontal carousels. */
export function CourseCard({ course }: { course: Course }) {
  const cat = getCategory(course.categoryId);
  return (
    <Pressable onPress={() => router.push(`/course/${course.id}`)} style={{ width: 200, marginRight: space(3) }}>
      <View style={{ height: 112, borderRadius: radius.md, backgroundColor: colors.surface, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
        <View style={[StyleSheet.absoluteFill, { backgroundColor: course.color, opacity: 0.35 }]} />
        <Ionicons name={(cat?.icon ?? 'play') as IconName} size={36} color={colors.white} />
      </View>
      <Text style={[styles.rowTitle, { marginTop: space(2) }]} numberOfLines={1}>{course.title}</Text>
      <Text style={styles.metaText}>{course.lessonIds.length} lessons · {course.level}</Text>
    </Pressable>
  );
}

export function PostRow({ post }: { post: Post }) {
  const { answers } = useStore();
  const author = getProfile(post.authorId);
  const postAnswers = answers.filter((a) => a.postId === post.id);
  const coachAnswered = postAnswers.some((a) => isCoach(a.authorId));
  return (
    <ListRow
      left={<Avatar profile={author} size={52} />}
      onPress={() => router.push(`/post/${post.id}`)}
      right={
        <View style={{ alignItems: 'center', gap: space(3) }}>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
          <VoteButton id={post.id} count={post.upvotes} />
        </View>
      }
    >
      <Text style={styles.rowTitle} numberOfLines={2}>{post.title}</Text>
      <Text style={styles.rowSub}>{author?.name} · {author?.handicap ?? '?'} hcp</Text>
      <View style={[styles.row, { marginVertical: 2 }]}>
        {coachAnswered ? (
          <StatusPill label="Coach answered" tone="gold" />
        ) : postAnswers.length ? (
          <StatusPill label={`${postAnswers.length} answer${postAnswers.length > 1 ? 's' : ''}`} tone="accent" />
        ) : (
          <StatusPill label="Waiting for answers" tone="warn" />
        )}
        {post.hasSwingVideo ? <Ionicons name="videocam-outline" size={18} color={colors.textMuted} /> : null}
      </View>
      <Text style={styles.metaText}>Posted {timeAgo(post.createdAt)}</Text>
    </ListRow>
  );
}

export function VideoPlaceholder({ title, locked, onPress }: { title: string; locked?: boolean; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.video}>
      <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: locked ? colors.goldSoft : colors.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={locked ? 'lock-closed' : 'play'} size={28} color={locked ? colors.gold : colors.accent} />
      </View>
      <Text style={styles.videoText}>{locked ? 'Members only. Tap to unlock' : title}</Text>
    </Pressable>
  );
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  scrollContent: { padding: space(4), paddingBottom: 130 },
  title: { color: colors.text, fontSize: 30, fontWeight: '700', letterSpacing: -0.5 },
  muted: { color: colors.textMuted, fontSize: 15, lineHeight: 21 },
  body: { color: colors.text, fontSize: 16, lineHeight: 23 },
  link: { color: colors.accent, fontWeight: '600', fontSize: 15 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: space(7), marginBottom: space(3) },
  sectionTitle: { color: colors.text, fontSize: 20, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', gap: space(2) },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: space(4) },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: space(4), paddingVertical: space(4), borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#2A2A2F' },
  rowTitle: { color: colors.text, fontSize: 17, fontWeight: '500' },
  rowSub: { color: colors.textMuted, fontSize: 15 },
  metaText: { color: colors.textMuted, fontSize: 13 },
  iconPill: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.pill, paddingVertical: space(3), paddingHorizontal: space(2), borderWidth: 1, borderColor: colors.border },
  actionPill: { backgroundColor: colors.surface, borderRadius: radius.pill, paddingVertical: space(3.5), paddingHorizontal: space(5), borderWidth: 1, borderColor: colors.border },
  actionPillText: { color: colors.accent, fontWeight: '600', fontSize: 16 },
  search: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.md, paddingHorizontal: space(4), marginBottom: space(3) },
  statusPill: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: radius.pill, paddingHorizontal: space(3), paddingVertical: 5, alignSelf: 'flex-start' },
  button: { flexDirection: 'row', gap: space(2), alignItems: 'center', justifyContent: 'center', paddingVertical: space(3.5), paddingHorizontal: space(5), borderRadius: radius.pill },
  buttonPrimary: { backgroundColor: colors.accent },
  buttonGhost: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  buttonText: { fontWeight: '700', fontSize: 16 },
  chip: { paddingHorizontal: space(3.5), paddingVertical: space(2), borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, marginRight: space(2) },
  chipActive: { backgroundColor: colors.accentSoft, borderColor: colors.accent },
  chipText: { color: colors.text, fontWeight: '500', fontSize: 14 },
  video: { aspectRatio: 16 / 9, backgroundColor: colors.surface, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', gap: space(3) },
  videoText: { color: colors.textMuted, fontWeight: '500' },
  input: { backgroundColor: colors.surface, color: colors.text, borderRadius: radius.md, padding: space(4), fontSize: 16, marginBottom: space(4) },
  label: { color: colors.textMuted, fontSize: 14, fontWeight: '500', marginBottom: space(2) },
});
