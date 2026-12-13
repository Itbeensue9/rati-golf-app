// Reusable building blocks shared by every screen.
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Course, Post, Profile } from '../data/types';
import { getCategory, getProfile, isCoach, timeAgo, useStore } from '../state/AppStore';
import { colors, radius, space } from '../theme';

export function Screen({ children, scroll = true, edges }: { children: ReactNode; scroll?: boolean; edges?: ('top' | 'bottom')[] }) {
  return (
    <SafeAreaView style={styles.screen} edges={edges ?? ['top']}>
      {scroll ? <ScrollView contentContainerStyle={styles.scrollContent}>{children}</ScrollView> : children}
    </SafeAreaView>
  );
}

export function Title({ children, sub }: { children: ReactNode; sub?: string }) {
  return (
    <View style={{ marginBottom: space(4) }}>
      <Text style={styles.title}>{children}</Text>
      {sub ? <Text style={styles.muted}>{sub}</Text> : null}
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

export function Button({ label, onPress, variant = 'primary', icon, style }: { label: string; onPress: () => void; variant?: 'primary' | 'ghost'; icon?: keyof typeof Ionicons.glyphMap; style?: ViewStyle }) {
  const primary = variant === 'primary';
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.button, primary ? styles.buttonPrimary : styles.buttonGhost, pressed && { opacity: 0.8 }, style]}>
      {icon ? <Ionicons name={icon} size={18} color={primary ? colors.bg : colors.text} /> : null}
      <Text style={[styles.buttonText, { color: primary ? colors.bg : colors.text }]}>{label}</Text>
    </Pressable>
  );
}

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipText, active && { color: colors.bg }]}>{label}</Text>
    </Pressable>
  );
}

export function Avatar({ profile, size = 32 }: { profile?: Profile; size?: number }) {
  const initials = (profile?.name ?? '?').split(' ').map((w) => w[0]).join('').slice(0, 2);
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: profile?.avatarColor ?? colors.border, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ color: colors.bg, fontWeight: '800', fontSize: size * 0.4 }}>{initials}</Text>
    </View>
  );
}

export function CoachBadge({ label = 'Coach answered' }: { label?: string }) {
  return (
    <View style={styles.coachBadge}>
      <Ionicons name="checkmark-circle" size={13} color={colors.bg} />
      <Text style={styles.coachBadgeText}>{label}</Text>
    </View>
  );
}

export function VoteButton({ id, count }: { id: string; count: number }) {
  const { votedIds, toggleVote } = useStore();
  const on = votedIds.has(id);
  return (
    <Pressable onPress={() => toggleVote(id)} hitSlop={8} style={[styles.vote, on && { borderColor: colors.accent }]}>
      <Ionicons name={on ? 'arrow-up-circle' : 'arrow-up-circle-outline'} size={18} color={on ? colors.accent : colors.textMuted} />
      <Text style={[styles.voteText, on && { color: colors.accent }]}>{count}</Text>
    </Pressable>
  );
}

export function CourseCard({ course, wide }: { course: Course; wide?: boolean }) {
  const cat = getCategory(course.categoryId);
  return (
    <Pressable onPress={() => router.push(`/course/${course.id}`)} style={[styles.courseCard, { backgroundColor: course.color }, wide ? { width: '100%' } : { width: 220 }]}>
      <Text style={styles.courseEmoji}>{cat?.emoji}</Text>
      <Text style={styles.courseTitle}>{course.title}</Text>
      <Text style={styles.courseSub} numberOfLines={2}>{course.subtitle}</Text>
      <Text style={styles.courseMeta}>{course.lessonIds.length} lessons · {course.level}</Text>
    </Pressable>
  );
}

export function PostCard({ post }: { post: Post }) {
  const { answers } = useStore();
  const author = getProfile(post.authorId);
  const postAnswers = answers.filter((a) => a.postId === post.id);
  const coachAnswered = postAnswers.some((a) => isCoach(a.authorId));
  const cat = getCategory(post.categoryId);
  return (
    <Pressable onPress={() => router.push(`/post/${post.id}`)} style={styles.card}>
      <View style={styles.row}>
        <Avatar profile={author} size={26} />
        <Text style={styles.metaText}>
          {author?.name} · {author?.handicap ?? '?'} hcp · {timeAgo(post.createdAt)}
        </Text>
      </View>
      <Text style={styles.postTitle}>{post.title}</Text>
      <Text style={styles.muted} numberOfLines={2}>{post.body}</Text>
      <View style={[styles.row, { marginTop: space(3), flexWrap: 'wrap', gap: space(2) }]}>
        <VoteButton id={post.id} count={post.upvotes} />
        <View style={styles.pill}><Text style={styles.pillText}>{cat?.emoji} {cat?.name}</Text></View>
        {post.hasSwingVideo ? <View style={styles.pill}><Text style={styles.pillText}>🎥 Swing video</Text></View> : null}
        <View style={styles.pill}><Text style={styles.pillText}>💬 {postAnswers.length}</Text></View>
        {coachAnswered ? <CoachBadge /> : null}
      </View>
    </Pressable>
  );
}

export function VideoPlaceholder({ title, locked, onPress }: { title: string; locked?: boolean; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.video}>
      <Ionicons name={locked ? 'lock-closed' : 'play-circle'} size={64} color={locked ? colors.gold : colors.accent} />
      <Text style={styles.videoText}>{locked ? 'Members only. Tap to unlock' : title}</Text>
    </Pressable>
  );
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  scrollContent: { padding: space(4), paddingBottom: space(16) },
  title: { color: colors.text, fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  muted: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
  body: { color: colors.text, fontSize: 15, lineHeight: 22 },
  link: { color: colors.accent, fontWeight: '700' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: space(6), marginBottom: space(3) },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: '800' },
  row: { flexDirection: 'row', alignItems: 'center', gap: space(2) },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, padding: space(4), marginBottom: space(3), borderWidth: 1, borderColor: colors.border },
  metaText: { color: colors.textMuted, fontSize: 12 },
  postTitle: { color: colors.text, fontSize: 16, fontWeight: '700', marginTop: space(2), marginBottom: space(1) },
  pill: { backgroundColor: colors.surfaceAlt, borderRadius: radius.pill, paddingHorizontal: space(2.5), paddingVertical: space(1) },
  pillText: { color: colors.textMuted, fontSize: 12 },
  coachBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: colors.gold, borderRadius: radius.pill, paddingHorizontal: space(2.5), paddingVertical: space(1) },
  coachBadgeText: { color: colors.bg, fontSize: 12, fontWeight: '800' },
  vote: { flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1, borderColor: colors.border, borderRadius: radius.pill, paddingHorizontal: space(2), paddingVertical: space(1) },
  voteText: { color: colors.textMuted, fontWeight: '700', fontSize: 13 },
  button: { flexDirection: 'row', gap: space(2), alignItems: 'center', justifyContent: 'center', paddingVertical: space(3.5), paddingHorizontal: space(5), borderRadius: radius.pill },
  buttonPrimary: { backgroundColor: colors.accent },
  buttonGhost: { backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.border },
  buttonText: { fontWeight: '800', fontSize: 15 },
  chip: { paddingHorizontal: space(3.5), paddingVertical: space(2), borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, marginRight: space(2) },
  chipActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipText: { color: colors.text, fontWeight: '600', fontSize: 13 },
  courseCard: { borderRadius: radius.lg, padding: space(4), marginRight: space(3), minHeight: 160, justifyContent: 'flex-end' },
  courseEmoji: { fontSize: 28, marginBottom: 'auto' },
  courseTitle: { color: colors.white, fontSize: 18, fontWeight: '800' },
  courseSub: { color: '#E8F5E9', fontSize: 13, marginTop: 2 },
  courseMeta: { color: '#C8E6C9', fontSize: 12, marginTop: space(2), fontWeight: '600' },
  video: { aspectRatio: 16 / 9, backgroundColor: '#000', borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', gap: space(2), borderWidth: 1, borderColor: colors.border },
  videoText: { color: colors.textMuted, fontWeight: '600' },
  input: { backgroundColor: colors.surface, color: colors.text, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: space(3.5), fontSize: 15, marginBottom: space(3) },
  label: { color: colors.textMuted, fontSize: 13, fontWeight: '700', marginBottom: space(2), textTransform: 'uppercase', letterSpacing: 0.5 },
});
