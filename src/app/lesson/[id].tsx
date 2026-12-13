import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { Button, PostRow, Screen, SectionHeader, StatusPill, VideoPlaceholder, styles } from '../../components/ui';
import { lessons } from '../../data/sample';
import { getCourse, getLesson, useStore } from '../../state/AppStore';
import { colors, space } from '../../theme';

export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { canWatch, markWatched, watchedLessonIds, answers, posts } = useStore();
  const lesson = getLesson(id);
  if (!lesson) return <Screen><Text style={styles.muted}>Lesson not found.</Text></Screen>;
  const course = getCourse(lesson.courseId)!;
  const open = canWatch(lesson);
  const idx = course.lessonIds.indexOf(lesson.id);
  const next = lessons.find((l) => l.id === course.lessonIds[idx + 1]);
  // Community questions where an answer linked to this lesson.
  const relatedPostIds = new Set(answers.filter((a) => a.linkedLessonId === lesson.id).map((a) => a.postId));
  const related = posts.filter((p) => relatedPostIds.has(p.id));
  const watched = watchedLessonIds.has(lesson.id);

  return (
    <Screen edges={[]}>
      <VideoPlaceholder title="Tap to play" locked={!open} onPress={() => (open ? markWatched(lesson.id) : router.push('/paywall'))} />
      <Text style={[styles.metaText, { marginTop: space(5) }]}>{course.title} · Lesson {idx + 1} · {lesson.minutes} min</Text>
      <Text style={[styles.title, { fontSize: 26, marginTop: space(1) }]}>{lesson.title}</Text>
      {watched ? <View style={{ marginTop: space(2) }}><StatusPill label="Watched" /></View> : null}
      <Text style={[styles.body, { marginTop: space(3) }]}>{lesson.summary}</Text>

      <SectionHeader title="Key points" />
      {lesson.keyPoints.map((k) => (
        <View key={k} style={[styles.row, { marginBottom: space(3), gap: space(3) }]}>
          <Ionicons name="checkmark-circle-outline" size={20} color={colors.accent} />
          <Text style={styles.body}>{k}</Text>
        </View>
      ))}

      <View style={{ gap: space(3), marginTop: space(5) }}>
        {next ? <Button label={`Next: ${next.title}`} icon="play-forward" onPress={() => router.replace(`/lesson/${next.id}`)} /> : null}
        {open && !watched ? <Button label="Mark as watched" icon="checkmark" variant="ghost" onPress={() => markWatched(lesson.id)} /> : null}
        <Button label="Ask about this lesson" icon="chatbubble-ellipses-outline" variant="ghost" onPress={() => router.push({ pathname: '/ask', params: { cat: course.categoryId, lesson: lesson.title } })} />
      </View>

      {related.length ? (
        <>
          <SectionHeader title="Members asked about this" />
          {related.map((p) => <PostRow key={p.id} post={p} />)}
        </>
      ) : null}
    </Screen>
  );
}
