import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { Button, Screen, SectionHeader, styles } from '../../components/ui';
import { lessons } from '../../data/sample';
import { getCategory, getCourse, useStore } from '../../state/AppStore';
import { colors, radius, space } from '../../theme';

export default function CourseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { canWatch, watchedLessonIds, tier } = useStore();
  const course = getCourse(id);
  if (!course) return <Screen><Text style={styles.muted}>Course not found.</Text></Screen>;
  const cat = getCategory(course.categoryId);
  const list = course.lessonIds.map((lid) => lessons.find((l) => l.id === lid)!);
  const total = list.reduce((s, l) => s + l.minutes, 0);

  return (
    <Screen edges={[]}>
      <View style={{ backgroundColor: course.color, borderRadius: radius.lg, padding: space(5) }}>
        <Text style={{ fontSize: 34 }}>{cat?.emoji}</Text>
        <Text style={{ color: colors.white, fontSize: 28, fontWeight: '900', marginTop: space(2) }}>{course.title}</Text>
        <Text style={{ color: '#E8F5E9', marginTop: space(1) }}>{course.subtitle}</Text>
        <Text style={{ color: '#C8E6C9', marginTop: space(3), fontWeight: '600' }}>{list.length} lessons · {total} min · {course.level}</Text>
      </View>

      <SectionHeader title="Lessons" />
      {list.map((l, i) => {
        const open = canWatch(l);
        const watched = watchedLessonIds.has(l.id);
        return (
          <Pressable key={l.id} onPress={() => router.push(open ? `/lesson/${l.id}` : '/paywall')} style={[styles.card, styles.row, { gap: space(3) }]}>
            <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: watched ? colors.accent : colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
              {watched ? <Ionicons name="checkmark" size={20} color={colors.bg} /> : <Text style={{ color: colors.text, fontWeight: '800' }}>{i + 1}</Text>}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontWeight: '700' }}>{l.title}</Text>
              <Text style={styles.metaText}>{l.minutes} min{l.free ? ' · Free preview' : ''}</Text>
            </View>
            <Ionicons name={open ? 'play-circle' : 'lock-closed'} size={24} color={open ? colors.accent : colors.gold} />
          </Pressable>
        );
      })}
      {tier === 'free' ? <Button label="Unlock the full course" icon="star" onPress={() => router.push('/paywall')} style={{ marginTop: space(2) }} /> : null}
    </Screen>
  );
}
