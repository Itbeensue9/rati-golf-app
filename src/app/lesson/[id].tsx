import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { Button, PostCard, Screen, SectionHeader, VideoPlaceholder, styles } from '../../components/ui';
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

  return (
    <Screen edges={[]}>
      <VideoPlaceholder title="Tap to play (your video plays here)" locked={!open} onPress={() => (open ? markWatched(lesson.id) : router.push('/paywall'))} />
      <Text style={[styles.metaText, { marginTop: space(4) }]}>{course.title} · Lesson {idx + 1} · {lesson.minutes} min</Text>
      <Text style={[styles.title, { fontSize: 24, marginTop: space(1) }]}>{lesson.title}</Text>
      <Text style={[styles.body, { marginTop: space(2) }]}>{lesson.summary}</Text>

      <SectionHeader title="Key points" />
      {lesson.keyPoints.map((k) => (
        <View key={k} style={[styles.row, { marginBottom: space(2) }]}>
          <Ionicons name="checkmark-circle" size={18} color={colors.accent} />
          <Text style={styles.body}>{k}</Text>
        </View>
      ))}

      <View style={{ gap: space(3), marginTop: space(5) }}>
        {watchedLessonIds.has(lesson.id) ? (
          <Text style={[styles.link, { textAlign: 'center' }]}>✓ Marked as watched</Text>
        ) : open ? (
          <Button label="Mark as watched" icon="checkmark" variant="ghost" onPress={() => markWatched(lesson.id)} />
        ) : null}
        {next ? <Button label={`Next: ${next.title}`} icon="play-forward" onPress={() => router.replace(`/lesson/${next.id}`)} /> : null}
        <Button label="Ask a question about this lesson" icon="chatbubble-ellipses" variant="ghost" onPress={() => router.push({ pathname: '/ask', params: { cat: course.categoryId, lesson: lesson.title } })} />
      </View>

      {related.length ? (
        <>
          <SectionHeader title="Members asked about this" />
          {related.map((p) => <PostCard key={p.id} post={p} />)}
        </>
      ) : null}
    </Screen>
  );
}
