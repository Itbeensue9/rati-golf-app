import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Button, CourseCard, PostCard, Screen, SectionHeader, styles } from '../../components/ui';
import { categories, courses, lessons } from '../../data/sample';
import { useStore } from '../../state/AppStore';
import { colors, radius, space } from '../../theme';

export default function Home() {
  const { posts, tier, watchedLessonIds } = useStore();
  const flagship = courses.find((c) => c.flagship)!;
  const done = flagship.lessonIds.filter((id) => watchedLessonIds.has(id)).length;
  const nextLessonId = flagship.lessonIds.find((id) => !watchedLessonIds.has(id)) ?? flagship.lessonIds[0];
  const nextLesson = lessons.find((l) => l.id === nextLessonId)!;
  const trending = [...posts].sort((a, b) => b.upvotes - a.upvotes).slice(0, 2);

  return (
    <Screen>
      <Text style={[styles.muted, { marginBottom: 2 }]}>Welcome back, Range Rat 🐀</Text>
      <Text style={styles.title}>Range Rats</Text>

      {/* Flagship course hero */}
      <Pressable onPress={() => router.push(`/course/${flagship.id}`)} style={{ marginTop: space(5), backgroundColor: flagship.color, borderRadius: radius.lg, padding: space(5) }}>
        <Text style={{ color: colors.accent, fontWeight: '800', fontSize: 12, letterSpacing: 1 }}>FLAGSHIP COURSE</Text>
        <Text style={{ color: colors.white, fontSize: 30, fontWeight: '900', marginTop: space(2), letterSpacing: -0.5 }}>💣 {flagship.title}</Text>
        <Text style={{ color: '#E8F5E9', marginTop: space(1), fontSize: 15 }}>{flagship.subtitle}</Text>
        <View style={{ height: 6, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 3, marginTop: space(4) }}>
          <View style={{ height: 6, width: `${(done / flagship.lessonIds.length) * 100}%`, backgroundColor: colors.accent, borderRadius: 3 }} />
        </View>
        <Text style={{ color: '#C8E6C9', fontSize: 12, marginTop: space(2) }}>{done} of {flagship.lessonIds.length} lessons done</Text>
        <Button label={`Continue: ${nextLesson.title}`} icon="play" onPress={() => router.push(`/lesson/${nextLesson.id}`)} style={{ marginTop: space(4) }} />
      </Pressable>

      {tier === 'free' ? (
        <Pressable onPress={() => router.push('/paywall')} style={[styles.card, { marginTop: space(4), borderColor: colors.gold, flexDirection: 'row', alignItems: 'center', gap: space(3) }]}>
          <Text style={{ fontSize: 26 }}>🔓</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.text, fontWeight: '800' }}>Unlock every course</Text>
            <Text style={styles.muted}>Full library plus priority answers from Coach Rati</Text>
          </View>
        </Pressable>
      ) : null}

      <SectionHeader title="Browse by problem" action="See all" onAction={() => router.push('/library')} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {categories.slice(1, 7).map((c) => (
          <Pressable key={c.id} onPress={() => router.push({ pathname: '/library', params: { cat: c.id } })} style={[styles.card, { width: 140, marginRight: space(3), marginBottom: 0 }]}>
            <Text style={{ fontSize: 24 }}>{c.emoji}</Text>
            <Text style={{ color: colors.text, fontWeight: '700', marginTop: space(2) }}>{c.name}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <SectionHeader title="Popular courses" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {courses.filter((c) => !c.flagship).slice(0, 5).map((c) => <CourseCard key={c.id} course={c} />)}
      </ScrollView>

      <SectionHeader title="Hot in the community" action="Open" onAction={() => router.push('/community')} />
      {trending.map((p) => <PostCard key={p.id} post={p} />)}
      <Button label="Ask a question" icon="add-circle" variant="ghost" onPress={() => router.push('/ask')} />
    </Screen>
  );
}
