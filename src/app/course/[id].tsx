import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { Artwork, Button, CoachPortrait, ListRow, Screen, SectionHeader, StatusPill, Thumb, styles, type IconName } from '../../components/ui';
import { lessons } from '../../data/sample';
import { getCategory, getCourse, useStore } from '../../state/AppStore';
import { colors, fonts, radius, space } from '../../theme';

export default function CourseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { canWatch, watchedLessonIds, tier } = useStore();
  const course = getCourse(id);
  if (!course) return <Screen><Text style={styles.muted}>Course not found.</Text></Screen>;
  const cat = getCategory(course.categoryId);
  const list = course.lessonIds.map((lid) => lessons.find((l) => l.id === lid)!);
  const total = list.reduce((s, l) => s + l.minutes, 0);
  const done = list.filter((l) => watchedLessonIds.has(l.id)).length;

  return (
    <Screen edges={[]}>
      <Artwork style={{ height: 190, borderRadius: radius.lg }}>
        <Ionicons name={(cat?.icon ?? 'play') as IconName} size={52} color={colors.accent} />
      </Artwork>
      <Text style={[styles.title, { marginTop: space(5) }]}>{course.title}</Text>
      <Text style={[styles.muted, { marginTop: 4, fontFamily: fonts.displayItalic, fontSize: 17 }]}>{course.subtitle}</Text>
      <View style={[styles.row, { marginTop: space(3), flexWrap: 'wrap' }]}>
        <StatusPill label={course.level} tone="accent" />
        <Text style={styles.metaText}>{list.length} lessons · {total} min · {done} done</Text>
      </View>
      <View style={{ marginTop: space(4) }}><CoachPortrait size={40} caption="Your coach for this course" /></View>

      <SectionHeader title="Lessons" />
      {list.map((l, i) => {
        const open = canWatch(l);
        const watched = watchedLessonIds.has(l.id);
        return (
          <ListRow
            key={l.id}
            left={<Thumb icon={watched ? 'checkmark' : 'play'} size={64} label={`${l.minutes}:00`} />}
            onPress={() => router.push(open ? `/lesson/${l.id}` : '/paywall')}
            right={<Ionicons name={open ? 'chevron-forward' : 'lock-closed-outline'} size={20} color={open ? colors.textMuted : colors.gold} />}
          >
            <Text style={styles.metaText}>Lesson {i + 1}</Text>
            <Text style={styles.rowTitle}>{l.title}</Text>
            {watched ? <StatusPill label="Watched" tone="accent" /> : l.isNew ? <StatusPill label="New" tone="alert" /> : l.free ? <StatusPill label="Free preview" tone="muted" /> : null}
          </ListRow>
        );
      })}
      {tier === 'free' ? <Button label="Unlock the full course" icon="star" onPress={() => router.push('/paywall')} style={{ marginTop: space(5) }} /> : null}
    </Screen>
  );
}
