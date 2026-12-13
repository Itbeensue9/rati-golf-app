import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, CourseCard, PostRow, Screen, SectionHeader, TopBar, styles, type IconName } from '../../components/ui';
import { APP_NAME, COACH_NAME, MEMBER_NAME } from '../../config';
import { categories, courses, lessons } from '../../data/sample';
import { useStore } from '../../state/AppStore';
import { colors, radius, space } from '../../theme';

export default function Home() {
  const { posts, tier, watchedLessonIds } = useStore();
  const flagship = courses.find((c) => c.flagship)!;
  const done = flagship.lessonIds.filter((id) => watchedLessonIds.has(id)).length;
  const nextLessonId = flagship.lessonIds.find((id) => !watchedLessonIds.has(id)) ?? flagship.lessonIds[0];
  const nextLesson = lessons.find((l) => l.id === nextLessonId)!;
  const trending = [...posts].sort((a, b) => b.upvotes - a.upvotes).slice(0, 3);

  return (
    <Screen>
      <TopBar action="Ask a question" onAction={() => router.push('/ask')} />
      <Text style={styles.muted}>Welcome back, {MEMBER_NAME}</Text>
      <Text style={[styles.title, { marginBottom: space(5) }]}>{APP_NAME}</Text>

      {/* Flagship course */}
      <Pressable onPress={() => router.push(`/course/${flagship.id}`)} style={[styles.card, { padding: 0, overflow: 'hidden' }]}>
        <View style={{ height: 150, alignItems: 'center', justifyContent: 'center' }}>
          <View style={[StyleSheet.absoluteFill, { backgroundColor: flagship.color, opacity: 0.45 }]} />
          <Ionicons name="rocket-outline" size={54} color={colors.white} />
          <View style={{ position: 'absolute', top: 12, left: 12 }}>
            <View style={{ backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4 }}>
              <Text style={{ color: colors.accent, fontSize: 12, fontWeight: '700' }}>Flagship course</Text>
            </View>
          </View>
        </View>
        <View style={{ padding: space(4) }}>
          <Text style={{ color: colors.text, fontSize: 22, fontWeight: '700' }}>{flagship.title}</Text>
          <Text style={[styles.muted, { marginTop: 2 }]}>{flagship.subtitle}</Text>
          <View style={{ height: 4, backgroundColor: colors.surfaceAlt, borderRadius: 2, marginTop: space(4) }}>
            <View style={{ height: 4, width: `${(done / flagship.lessonIds.length) * 100}%`, backgroundColor: colors.accent, borderRadius: 2 }} />
          </View>
          <Text style={[styles.metaText, { marginTop: space(2) }]}>{done} of {flagship.lessonIds.length} lessons done</Text>
          <Button label={`Continue: ${nextLesson.title}`} icon="play" onPress={() => router.push(`/lesson/${nextLesson.id}`)} style={{ marginTop: space(4) }} />
        </View>
      </Pressable>

      {tier === 'free' ? (
        <Pressable onPress={() => router.push('/paywall')} style={[styles.row, { marginTop: space(4), paddingVertical: space(3), gap: space(3) }]}>
          <Ionicons name="lock-open-outline" size={22} color={colors.gold} />
          <Text style={[styles.muted, { flex: 1 }]}>
            <Text style={{ color: colors.text, fontWeight: '600' }}>Unlock every course</Text> and get priority answers from {COACH_NAME}
          </Text>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </Pressable>
      ) : null}

      <SectionHeader title="Browse by problem" action="See all" onAction={() => router.push('/library')} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {categories.slice(1, 8).map((c) => (
          <Pressable key={c.id} onPress={() => router.push({ pathname: '/library', params: { cat: c.id } })} style={{ alignItems: 'center', width: 84, marginRight: space(2) }}>
            <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border }}>
              <Ionicons name={c.icon as IconName} size={26} color={colors.accent} />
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
