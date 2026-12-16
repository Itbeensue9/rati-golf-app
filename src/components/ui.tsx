// Reusable building blocks shared by every screen.
// Look: black background, list rows with thin dividers, one accent color,
// outline icons, small tinted status pills.
import { useIsDesktop } from '../hooks/useLayout';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type ViewStyle } from 'react-native';
import { COACH_NAME, COACH_PHOTO, COACH_PHOTO_WIDE } from '../config';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Course, Post, Profile } from '../data/types';
import { getCategory, getLesson, getProfile, isCoach, timeAgo, useStore } from '../state/AppStore';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, fonts, radius, space } from '../theme';

export type IconName = keyof typeof Ionicons.glyphMap;

export function Screen({ children, scroll = true, edges, maxWidth = 1120, tabBar = false }: { children: ReactNode; scroll?: boolean; edges?: ('top' | 'bottom')[]; maxWidth?: number; tabBar?: boolean }) {
  const desktop = useIsDesktop();
  // On a computer, centre the content in a readable column; there is no bottom tab bar to leave room for.
  const content = desktop ? [styles.scrollContent, styles.scrollContentDesktop, { maxWidth }] : styles.scrollContent;
  return (
    <SafeAreaView style={styles.screen} edges={edges ?? ['top']}>
      {scroll ? <ScrollView contentContainerStyle={content} keyboardShouldPersistTaps="handled">{children}</ScrollView> : children}
      {/* On phones, fade content out under the floating tab bar so nothing shows through or below it. */}
      {tabBar && !desktop ? (
        <LinearGradient pointerEvents="none" colors={['rgba(10,10,10,0)', colors.bg, colors.bg]} locations={[0, 0.45, 1]} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 150 }} />
      ) : null}
    </SafeAreaView>
  );
}

/** Top row: a pill of icon buttons on the left, one action pill on the right. */
export function TopBar({ action, onAction }: { action?: string; onAction?: () => void }) {
  const { unreadCount } = useStore();
  const desktop = useIsDesktop();
  // On a computer the sidebar already has these buttons.
  if (desktop) return null;
  const icons: { name: IconName; go: () => void; badge?: number }[] = [
    { name: 'notifications-outline', go: () => router.push('/notifications'), badge: unreadCount },
    { name: 'search-outline', go: () => router.push('/library') },
    { name: 'people-outline', go: () => router.push('/community') },
  ];
  return (
    <View style={[styles.row, { justifyContent: 'space-between', marginBottom: space(5) }]}>
      <View style={styles.iconPill}>
        {icons.map((i) => (
          <Pressable key={i.name} onPress={i.go} hitSlop={6} style={{ paddingHorizontal: space(3) }}>
            <Ionicons name={i.name} size={22} color={colors.accent} />
            {i.badge ? <Badge count={i.badge} style={{ position: 'absolute', top: -9, right: 0 }} /> : null}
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
            <Text style={{ color: on ? colors.text : colors.textMuted, fontSize: 16, fontFamily: on ? fonts.semibold : fonts.body }}>{t.label}</Text>
            <View style={{ height: 3, borderRadius: 2, marginTop: space(2), backgroundColor: on ? colors.accent : 'transparent' }} />
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

/** Two or three options in a rounded pill, the active one filled. Used for range/home and My Game/Settings. */
export function Segmented<T extends string>({ options, value, onChange, style }: { options: { id: T; label: string; icon?: IconName }[]; value: T; onChange: (id: T) => void; style?: ViewStyle }) {
  return (
    <View style={[{ flexDirection: 'row', backgroundColor: colors.surface, borderRadius: radius.pill, padding: 4, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.hairline }, style]}>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <Pressable key={o.id} onPress={() => onChange(o.id)} accessibilityState={{ selected: on }} style={{ flex: 1, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', paddingVertical: space(2.5), borderRadius: radius.pill, backgroundColor: on ? colors.accent : 'transparent' }}>
            {o.icon ? <Ionicons name={o.icon} size={16} color={on ? colors.bg : colors.textMuted} /> : null}
            <Text style={{ fontFamily: on ? fonts.semibold : fonts.medium, fontSize: 14, color: on ? colors.bg : colors.textMuted }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function SearchBar({ value, onChangeText, placeholder }: { value: string; onChangeText: (t: string) => void; placeholder: string }) {
  return (
    <View style={styles.search}>
      <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={colors.textMuted} style={{ flex: 1, color: colors.text, fontSize: 15, paddingVertical: space(3.5), fontFamily: fonts.body }} />
      <Ionicons name="options-outline" size={20} color={colors.textMuted} />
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

type Tone = 'accent' | 'gold' | 'warn' | 'muted' | 'alert';
const toneColors: Record<Tone, [string, string]> = {
  accent: [colors.accent, colors.accentSoft],
  gold: [colors.gold, colors.goldSoft],
  warn: [colors.warn, colors.warnSoft],
  muted: [colors.textMuted, colors.surfaceAlt],
  alert: [colors.alert, colors.alertSoft],
};

/** Red unread dot with a soft glow. */
export function Dot({ size = 10, style }: { size?: number; style?: ViewStyle }) {
  return (
    <View style={[{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.alert, shadowColor: colors.alert, shadowOpacity: 0.5, shadowRadius: 4, shadowOffset: { width: 0, height: 0 } }, style]} />
  );
}

/** Red count bubble, e.g. on the bell icon. Hidden when count is 0. */
export function Badge({ count, style }: { count: number; style?: ViewStyle }) {
  if (count <= 0) return null;
  return (
    <View style={[{ minWidth: 20, height: 20, borderRadius: 10, paddingHorizontal: 5, backgroundColor: colors.alert, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.bg }, style]}>
      <Text style={{ color: colors.alertText, fontSize: 11, fontFamily: fonts.semibold }}>{count > 99 ? '99+' : count}</Text>
    </View>
  );
}

/** Small tinted pill with a colored dot, e.g. "Coach answered". */
export function StatusPill({ label, tone = 'accent' }: { label: string; tone?: Tone }) {
  const [fg, bg] = toneColors[tone];
  return (
    <View style={[styles.statusPill, { backgroundColor: bg }]}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: fg }} />
      <Text style={{ color: fg, fontSize: 12, fontFamily: fonts.medium, letterSpacing: 0.3 }}>{label}</Text>
    </View>
  );
}

/** Rati's photo in a gold ring, or a gold monogram until the photo is added. */
export function CoachPortrait({ size = 44, caption }: { size?: number; caption?: string }) {
  return (
    <View style={[styles.row, { gap: space(3) }]}>
      <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 1.5, borderColor: colors.accent, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: colors.goldSoft }}>
        {COACH_PHOTO ? <Image source={COACH_PHOTO} style={{ width: size, height: size }} /> : <Text style={{ color: colors.accent, fontFamily: fonts.semibold, fontSize: size * 0.42 }}>R</Text>}
      </View>
      {caption ? (
        <View>
          <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: 14 }}>{COACH_NAME}</Text>
          <Text style={styles.metaText}>{caption}</Text>
        </View>
      ) : null}
    </View>
  );
}

export function Avatar({ profile, size = 32 }: { profile?: Profile; size?: number }) {
  if (profile?.isCoach && COACH_PHOTO) {
    return <Image source={COACH_PHOTO} accessibilityLabel={COACH_NAME} style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 1, borderColor: colors.accent }} />;
  }
  const initials = (profile?.name ?? '?').split(' ').map((w) => w[0]).join('').slice(0, 2);
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center', borderWidth: profile?.isCoach ? 2 : 0, borderColor: colors.gold }}>
      <Text style={{ color: profile?.isCoach ? colors.accent : colors.text, fontFamily: fonts.display, fontSize: size * 0.38 }}>{initials}</Text>
    </View>
  );
}

/** Mowing stripes, the Stripey signature, drawn across course artwork. */
const STRIPES = [0, 1, 2, 3, 4, 5, 6, 7];

/** Uniform charcoal-and-gold "artwork" used until real video thumbnails exist. */
export function Artwork({ children, style }: { children?: ReactNode; style?: ViewStyle }) {
  return (
    <View style={[{ overflow: 'hidden', backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', borderWidth: StyleSheet.hairlineWidth, borderColor: colors.hairline }, style]}>
      <LinearGradient colors={[colors.artTop, colors.artBottom]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, { flexDirection: 'row' }]}>
        {STRIPES.map((i) => <View key={i} style={{ flex: 1, backgroundColor: i % 2 ? colors.stripe : 'transparent' }} />)}
      </View>
      <LinearGradient colors={['rgba(201,169,110,0.18)', 'transparent']} start={{ x: 1, y: 0 }} end={{ x: 0.3, y: 0.7 }} style={StyleSheet.absoluteFill} />
      {children}
    </View>
  );
}

/** Stand-in for a video thumbnail until real videos are connected. */
export function Thumb({ icon, size = 76, label }: { icon: string; size?: number; label?: string }) {
  return (
    <Artwork style={{ width: size, height: size, borderRadius: radius.md }}>
      <Ionicons name={icon as IconName} size={size * 0.34} color={colors.accent} />
      {label ? (
        <View style={{ position: 'absolute', bottom: 5, right: 5, backgroundColor: 'rgba(0,0,0,0.7)', borderRadius: 6, paddingHorizontal: 5, paddingVertical: 1 }}>
          <Text style={{ color: colors.white, fontSize: 11, fontFamily: fonts.medium }}>{label}</Text>
        </View>
      ) : null}
    </Artwork>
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
      <Text style={{ color: on ? colors.accent : colors.textMuted, fontFamily: fonts.medium, fontSize: 14 }}>{count}</Text>
    </Pressable>
  );
}

export function CourseRow({ course }: { course: Course }) {
  const cat = getCategory(course.categoryId);
  const { watchedLessonIds } = useStore();
  const newCount = course.lessonIds.filter((id) => getLesson(id)?.isNew && !watchedLessonIds.has(id)).length;
  return (
    <ListRow left={<Thumb icon={cat?.icon ?? 'play'} />} onPress={() => router.push(`/course/${course.id}`)}>
      <Text style={styles.rowTitle}>{course.title}</Text>
      <Text style={styles.rowSub} numberOfLines={1}>{course.subtitle}</Text>
      <Text style={styles.metaText}>{course.lessonIds.length} lessons · {course.level}</Text>
      {newCount ? <StatusPill label={`${newCount} new lesson${newCount > 1 ? 's' : ''}`} tone="alert" /> : null}
    </ListRow>
  );
}

/** Wide card for horizontal carousels. */
export function CourseCard({ course, width = 200, gridItem = false }: { course: Course; width?: number | `${number}%`; gridItem?: boolean }) {
  const cat = getCategory(course.categoryId);
  return (
    <Pressable onPress={() => router.push(`/course/${course.id}`)} style={gridItem ? { width } : { width, marginRight: space(3) }}>
      <Artwork style={{ height: gridItem ? 170 : 124, borderRadius: radius.md }}>
        <Ionicons name={(cat?.icon ?? 'play') as IconName} size={34} color={colors.accent} />
      </Artwork>
      <Text style={[styles.rowTitle, { marginTop: space(2) }]} numberOfLines={1}>{course.title}</Text>
      <Text style={styles.metaText}>{course.lessonIds.length} lessons · {course.level}</Text>
    </Pressable>
  );
}

export function PostRow({ post }: { post: Post }) {
  const { answers, unreadPostIds } = useStore();
  const unread = unreadPostIds.has(post.id);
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
          {unread ? <Dot size={12} /> : null}
          <VoteButton id={post.id} count={post.upvotes} />
        </View>
      }
    >
      <Text style={[styles.rowTitle, unread && { fontFamily: fonts.semibold }]} numberOfLines={2}>{post.title}</Text>
      <Text style={styles.rowSub}>{author?.name} · {author?.handicap ?? '?'} hcp</Text>
      <View style={[styles.row, { marginVertical: 2 }]}>
        {coachAnswered ? (
          <StatusPill label="Coach answered" tone="gold" />
        ) : postAnswers.length ? (
          <StatusPill label={`${postAnswers.length} answer${postAnswers.length > 1 ? 's' : ''}`} tone="muted" />
        ) : (
          <StatusPill label="Waiting for answers" tone="warn" />
        )}
        {post.hasSwingVideo ? <Ionicons name="videocam-outline" size={18} color={colors.textMuted} /> : null}
      </View>
      <Text style={[styles.metaText, unread && { color: colors.alert }]}>{unread ? 'New · ' : ''}Posted {timeAgo(post.createdAt)}</Text>
    </ListRow>
  );
}

export function VideoPlaceholder({ title, locked, onPress }: { title: string; locked?: boolean; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.video, { overflow: 'hidden' }]}>
      {COACH_PHOTO_WIDE ? (
        <>
          <Image source={COACH_PHOTO_WIDE} resizeMode="cover" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }} />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(10,10,10,0.45)' }]} />
        </>
      ) : <Artwork style={StyleSheet.absoluteFill} />}
      <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: locked ? colors.goldSoft : colors.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={locked ? 'lock-closed' : 'play'} size={28} color={locked ? colors.gold : colors.accent} />
      </View>
      <Text style={[styles.videoText, { color: colors.text }]}>{locked ? 'Members only. Tap to unlock' : title}</Text>
    </Pressable>
  );
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  scrollContent: { padding: space(4), paddingBottom: 130 },
  scrollContentDesktop: { paddingHorizontal: space(10), paddingTop: space(8), paddingBottom: space(16), width: '100%', alignSelf: 'center' },
  title: { color: colors.text, fontSize: 32, fontFamily: fonts.display, letterSpacing: -0.6 },
  muted: { color: colors.textMuted, fontSize: 15, lineHeight: 22, fontFamily: fonts.body },
  body: { color: colors.text, fontSize: 16, lineHeight: 25, fontFamily: fonts.body },
  link: { color: colors.accent, fontFamily: fonts.medium, fontSize: 14, letterSpacing: 0.3 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: space(9), marginBottom: space(3) },
  sectionTitle: { color: colors.text, fontSize: 22, fontFamily: fonts.display },
  row: { flexDirection: 'row', alignItems: 'center', gap: space(2) },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: space(4), borderWidth: StyleSheet.hairlineWidth, borderColor: colors.hairline },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: space(4), paddingVertical: space(4.5), borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  rowTitle: { color: colors.text, fontSize: 16, fontFamily: fonts.medium, lineHeight: 22 },
  rowSub: { color: colors.textMuted, fontSize: 14, fontFamily: fonts.body },
  metaText: { color: colors.textMuted, fontSize: 13, fontFamily: fonts.body },
  iconPill: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.pill, paddingVertical: space(3), paddingHorizontal: space(2), borderWidth: StyleSheet.hairlineWidth, borderColor: colors.hairline },
  actionPill: { backgroundColor: colors.surface, borderRadius: radius.pill, paddingVertical: space(3.5), paddingHorizontal: space(5), borderWidth: StyleSheet.hairlineWidth, borderColor: colors.hairline },
  actionPillText: { color: colors.accent, fontFamily: fonts.medium, fontSize: 15, letterSpacing: 0.3 },
  search: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.md, paddingHorizontal: space(4), marginBottom: space(3), borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border },
  statusPill: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: radius.pill, paddingHorizontal: space(3), paddingVertical: 5, alignSelf: 'flex-start' },
  button: { flexDirection: 'row', gap: space(2), alignItems: 'center', justifyContent: 'center', paddingVertical: space(3.5), paddingHorizontal: space(5), borderRadius: radius.pill },
  buttonPrimary: { backgroundColor: colors.accent },
  buttonGhost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.hairline },
  buttonText: { fontFamily: fonts.semibold, fontSize: 15, letterSpacing: 0.3 },
  chip: { paddingHorizontal: space(3.5), paddingVertical: space(2), borderRadius: radius.pill, backgroundColor: 'transparent', borderWidth: StyleSheet.hairlineWidth, borderColor: '#3A3630', marginRight: space(2) },
  chipActive: { backgroundColor: colors.accentSoft, borderColor: colors.accent },
  chipText: { color: colors.text, fontFamily: fonts.body, fontSize: 14 },
  video: { aspectRatio: 16 / 9, backgroundColor: colors.surface, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', gap: space(3), borderWidth: StyleSheet.hairlineWidth, borderColor: colors.hairline },
  videoText: { color: colors.textMuted, fontFamily: fonts.body },
  input: { backgroundColor: colors.surface, color: colors.text, borderRadius: radius.md, padding: space(4), fontSize: 16, marginBottom: space(4), fontFamily: fonts.body, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border },
  label: { color: colors.textMuted, fontSize: 12, fontFamily: fonts.medium, marginBottom: space(2), letterSpacing: 1.2, textTransform: 'uppercase' },
});
