import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Avatar, Button, Chip, CoachBadge, Screen, SectionHeader, VideoPlaceholder, VoteButton, styles } from '../../components/ui';
import { lessons } from '../../data/sample';
import { getCategory, getLesson, getProfile, isCoach, timeAgo, useStore } from '../../state/AppStore';
import { colors, radius, space } from '../../theme';

export default function PostScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { posts, answers, addAnswer, coachMode } = useStore();
  const [draft, setDraft] = useState('');
  const [linkId, setLinkId] = useState<string | undefined>();
  const [showLinks, setShowLinks] = useState(false);

  const post = posts.find((p) => p.id === id);
  if (!post) return <Screen><Text style={styles.muted}>Post not found.</Text></Screen>;
  const author = getProfile(post.authorId);
  // Coach answers float to the top, then by votes.
  const list = answers
    .filter((a) => a.postId === post.id)
    .sort((a, b) => Number(isCoach(b.authorId)) - Number(isCoach(a.authorId)) || b.upvotes - a.upvotes);
  // Lessons the answerer can attach. Later: a search box over the whole library.
  const suggestions = lessons.filter((l) => l.courseId === 'bomb-your-driver' || l.id.endsWith('-1'));

  const submit = () => {
    if (!draft.trim()) return;
    addAnswer(post.id, draft.trim(), linkId);
    setDraft('');
    setLinkId(undefined);
    setShowLinks(false);
  };

  return (
    <Screen edges={[]}>
      <View style={styles.row}>
        <Avatar profile={author} size={36} />
        <View>
          <Text style={{ color: colors.text, fontWeight: '700' }}>{author?.name}</Text>
          <Text style={styles.metaText}>{author?.handicap} hcp · typical miss: {author?.typicalMiss} · {timeAgo(post.createdAt)}</Text>
        </View>
      </View>
      <Text style={[styles.title, { fontSize: 22, marginTop: space(3) }]}>{post.title}</Text>
      <Text style={[styles.body, { marginTop: space(2) }]}>{post.body}</Text>
      {post.hasSwingVideo ? <View style={{ marginTop: space(3) }}><VideoPlaceholder title="Member's swing video" /></View> : null}
      <View style={[styles.row, { marginTop: space(3) }]}>
        <VoteButton id={post.id} count={post.upvotes} />
        <Text style={styles.metaText}>{getCategory(post.categoryId)?.emoji} {getCategory(post.categoryId)?.name}</Text>
      </View>

      <SectionHeader title={`${list.length} answer${list.length === 1 ? '' : 's'}`} />
      {list.map((a) => {
        const p = getProfile(a.authorId);
        const coach = isCoach(a.authorId);
        const linked = a.linkedLessonId ? getLesson(a.linkedLessonId) : undefined;
        return (
          <View key={a.id} style={[styles.card, coach && { borderColor: colors.gold, borderWidth: 1.5 }]}>
            <View style={[styles.row, { flexWrap: 'wrap' }]}>
              <Avatar profile={p} size={26} />
              <Text style={{ color: colors.text, fontWeight: '700' }}>{p?.name}</Text>
              {coach ? <CoachBadge label="Coach" /> : <Text style={styles.metaText}>{p?.handicap} hcp</Text>}
              <Text style={styles.metaText}>· {timeAgo(a.createdAt)}</Text>
            </View>
            <Text style={[styles.body, { marginTop: space(2) }]}>{a.body}</Text>
            {linked ? (
              <Pressable onPress={() => router.push(`/lesson/${linked.id}`)} style={{ marginTop: space(3), backgroundColor: colors.surfaceAlt, borderRadius: radius.sm, padding: space(3) }}>
                <Text style={styles.metaText}>▶ WATCH THE LESSON</Text>
                <Text style={{ color: colors.accent, fontWeight: '700', marginTop: 2 }}>{linked.title}</Text>
              </Pressable>
            ) : null}
            <View style={{ marginTop: space(3), alignSelf: 'flex-start' }}><VoteButton id={a.id} count={a.upvotes} /></View>
          </View>
        );
      })}

      <SectionHeader title={coachMode ? 'Answer as Coach Rati' : 'Your answer'} />
      <TextInput multiline value={draft} onChangeText={setDraft} placeholder="Share what worked for you…" placeholderTextColor={colors.textMuted} style={[styles.input, { minHeight: 90, textAlignVertical: 'top' }]} />
      <Pressable onPress={() => setShowLinks((s) => !s)} style={{ marginBottom: space(3) }}>
        <Text style={styles.link}>{linkId ? `🔗 Linked: ${getLesson(linkId)?.title}` : '🔗 Link a library lesson (optional)'}</Text>
      </Pressable>
      {showLinks ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: space(3) }}>
          {suggestions.map((l) => <Chip key={l.id} label={l.title} active={linkId === l.id} onPress={() => setLinkId(linkId === l.id ? undefined : l.id)} />)}
        </ScrollView>
      ) : null}
      <Button label="Post answer" icon="send" onPress={submit} />
    </Screen>
  );
}
