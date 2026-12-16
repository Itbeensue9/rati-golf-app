import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { Artwork, Badge, Button, CourseCard, PostRow, Screen, SectionHeader, TopBar, styles, type IconName, CoachPortrait } from '../../components/ui';
import { APP_NAME, COACH_NAME, COACH_PHOTO_WIDE, GREETING } from '../../config';
import { categories, courses, lessons } from '../../data/sample';
import { useIsDesktop } from '../../hooks/useLayout';
import { useStore } from '../../state/AppStore';
import { colors, fonts, radius, space } from '../../theme';

export default function Home() {
  const { posts, tier, watchedLessonIds, unreadCount, notifications } = useStore();
  const desktop = useIsDesktop();
  const latest = notifications.find((n) => !n.read);
  const flagship = courses.find((c) => c.flagship)!;
  const done = flagship.lessonIds.filter((id) => watchedLessonIds.has(id)).length;
  const nextLessonId = flagship.lessonIds.find((id) => !watchedLessonIds.has(id)) ?? flagship.lessonIds[0];
  const nextLesson = lessons.find((l) => l.id === nextLessonId)!;
  const trending = [...posts].sort((a, b) => b.upvotes - a.upvotes).slice(0, 3);

  return (
    <Screen tabBar>
      <TopBar action="Ask a question" onAction={() => router.push('/ask')} />
      {desktop ? null : <Text style={[styles.muted, { fontFamily: fonts.displayItalic, fontSize: 15 }]}>{GREETING}</Text>}
      {/* On a computer the logo is already in the sidebar, so greet by name instead. */}
      {desktop ? (
        <Text style={[styles.title, { fontSize: 40, marginBottom: space(6) }]}>{GREETING}</Text>
      ) : (
        <Image source={require('../../../assets/logo.png')} accessibilityLabel={APP_NAME} style={{ width: 210, height: 85, marginLeft: 4, marginTop: space(1), marginBottom: space(3) }} />
      )}

      {/* What's new: a calm gold highlight, since it's usually good news */}
      {latest ? (
        <Pressable onPress={() => router.push('/notifications')} style={[styles.row, { gap: space(3), padding: space(4), marginBottom: space(4), borderRadius: radius.lg, backgroundColor: colors.alertSoft, borderWidth: 1, borderColor: colors.hairline }]}>
          <View>
            <Ionicons name="notifications" size={22} color={colors.alert} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: 15 }}>{latest.title}</Text>
            <Text style={styles.rowSub} numberOfLines={1}>{latest.body}</Text>
          </View>
          <Badge count={unreadCount} />
        </Pressable>
      ) : null}

      {/* Flagship course */}
      <Pressable onPress={() => router.push(`/course/${flagship.id}`)}>
        <Artwork style={{ borderRadius: radius.lg, padding: space(5), paddingTop: space(6), alignItems: 'stretch', justifyContent: 'flex-start' }}>
          {COACH_PHOTO_WIDE ? (
            <View style={{ height: 190, overflow: 'hidden', marginHorizontal: -space(5), marginTop: -space(6), marginBottom: space(5) }}>
              <Image source={COACH_PHOTO_WIDE} accessibilityLabel={COACH_NAME} resizeMode="cover" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }} />
            </View>
          ) : null}
          <CoachPortrait size={40} caption="The flagship course" />
          <Text style={{ color: colors.text, fontSize: 34, lineHeight: 40, fontFamily: fonts.display, marginTop: space(3) }}>{flagship.title}</Text>
          <Text style={{ color: '#CFC8BC', fontSize: 16, fontFamily: fonts.displayItalic, marginTop: space(2) }}>{flagship.subtitle}</Text>
          <View style={{ height: 2, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 1, marginTop: space(6) }}>
            <View style={{ height: 2, width: `${(done / flagship.lessonIds.length) * 100}%`, backgroundColor: colors.accent, borderRadius: 1 }} />
          </View>
          <Text style={[styles.metaText, { marginTop: space(2), color: '#B5AEA2' }]}>{done} of {flagship.lessonIds.length} lessons complete</Text>
          <Button label={`Continue: ${nextLesson.title}`} icon="play" onPress={() => router.push(`/lesson/${nextLesson.id}`)} style={{ marginTop: space(5) }} />
        </Artwork>
      </Pressable>

      {tier === 'free' ? (
        <Pressable onPress={() => router.push('/paywall')} style={[styles.row, { marginTop: space(4), paddingVertical: space(3), gap: space(3) }]}>
          <Ionicons name="lock-open-outline" size={22} color={colors.gold} />
          <Text style={[styles.muted, { flex: 1 }]}>
            <Text style={{ color: colors.text, fontFamily: fonts.medium }}>Unlock every course</Text> and the members' community
          </Text>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </Pressable>
      ) : null}

      <SectionHeader title="Browse by problem" action="See all" onAction={() => router.push('/library')} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {categories.slice(1, 8).map((c) => (
          <Pressable key={c.id} onPress={() => router.push({ pathname: '/library', params: { cat: c.id } })} style={{ alignItems: 'center', width: 84, marginRight: space(2) }}>
            <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.hairline }}>
              <Ionicons name={c.icon as IconName} size={24} color={colors.accent} />
            </View>
            <Text style={[styles.metaText, { color: colors.text, textAlign: 'center', marginTop: space(2) }]} numberOfLines={2}>{c.name}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <SectionHeader title="Popular courses" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {courses.filter((c) => !c.flagship).slice(0, 5).map((c) => <CourseCard key={c.id} course={c} />)}
      </ScrollView>

      <SectionHeader title="Hot in the community" action="See all" onAction={() => router.push('/community')} />
      {trending.map((p) => <PostRow key={p.id} post={p} />)}
    </Screen>
  );
}
