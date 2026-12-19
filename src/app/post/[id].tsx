import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Avatar, Button, Chip, Screen, SectionHeader, StatusPill, VideoPlaceholder, VoteButton, styles } from '../../components/ui';
import { COACH_NAME } from '../../config';
import { lessons } from '../../data/sample';
import { getCategory, getLesson, getProfile, isCoach, timeAgo, useStore } from '../../state/AppStore';
import { OneOnOne } from '../../components/OneOnOne';
import { ContentActions } from '../../components/ContentActions';
import { colors, fonts, radius, space } from '../../theme';

export default function PostScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { posts, answers, addAnswer, coachMode, markPostRead } = useStore();
  useEffect(() => markPostRead(id), [id]); // opening a post clears its red dot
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
      <View style={[styles.row, { gap: space(3) }]}>
        <Avatar profile={author} size={44} />
        <View style={{ flex: 1 }}>
          <Text style={styles.rowTitle}>{author?.name}</Text>
          <Text style={styles.metaText}>{author?.handicap} hcp · misses: {author?.typicalMiss} · {timeAgo(post.createdAt)}</Text>
        </View>
        <ContentActions targetType="post" targetId={post.id} authorId={post.authorId} onBlocked={() => router.back()} />
      </View>
      <Text style={[styles.title, { fontSize: 24, marginTop: space(4) }]}>{post.title}</Text>
      <Text style={[styles.body, { marginTop: space(2), color: '#DCD6CC' }]}>{post.body}</Text>
      {post.hasSwingVideo ? <View style={{ marginTop: space(4) }}><VideoPlaceholder title="Swing video" /></View> : null}
      <View style={[styles.row, { marginTop: space(4), gap: space(4) }]}>
        <VoteButton id={post.id} count={post.upvotes} />
        <StatusPill label={getCategory(post.categoryId)?.name ?? ''} tone="muted" />
      </View>

      <SectionHeader title={`${list.length} answer${list.length === 1 ? '' : 's'}`} />
      {list.map((a) => {
        const p = getProfile(a.authorId);
        const coach = isCoach(a.authorId);
        const linked = a.linkedLessonId ? getLesson(a.linkedLessonId) : undefined;
        return (
          <View key={a.id} style={{ paddingVertical: space(4), borderBottomWidth: 0.5, borderBottomColor: colors.border }}>
            <View style={[styles.row, { gap: space(3) }]}>
              <Avatar profile={p} size={36} />
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>{p?.name}</Text>
                <Text style={styles.metaText}>{coach ? 'Coach' : `${p?.handicap} hcp`} · {timeAgo(a.createdAt)}</Text>
              </View>
              {coach ? <StatusPill label="Coach answer" tone="gold" /> : <ContentActions targetType="answer" targetId={a.id} authorId={a.authorId} />}
            </View>
            <Text style={[styles.body, { marginTop: space(3) }]}>{a.body}</Text>
            {linked ? (
              <Pressable onPress={() => router.push(`/lesson/${linked.id}`)} style={[styles.row, { marginTop: space(3), backgroundColor: colors.surface, borderRadius: radius.md, padding: space(3), gap: space(3) }]}>
                <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: colors.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
                  <Ionicons name="play" size={16} color={colors.accent} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.metaText}>Watch the lesson</Text>
                  <Text style={{ color: colors.text, fontFamily: fonts.semibold }}>{linked.title}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
              </Pressable>
            ) : null}
            <View style={{ marginTop: space(3) }}><VoteButton id={a.id} count={a.upvotes} /></View>
          </View>
        );
      })}

      {!coachMode ? <OneOnOne title="Need more than an answer?" text={`If you want ${COACH_NAME} to work on your swing with you, book 1-on-1 coaching on Skillest. Start with a free 15-minute call.`} /> : null}

      <SectionHeader title={coachMode ? `Answer as ${COACH_NAME}` : 'Your answer'} />
      <TextInput multiline value={draft} onChangeText={setDraft} placeholder="Share what worked for you" placeholderTextColor={colors.textMuted} style={[styles.input, { minHeight: 100, textAlignVertical: 'top' }]} />
      <Pressable onPress={() => setShowLinks((s) => !s)} style={[styles.row, { marginBottom: space(3) }]}>
        <Ionicons name="link-outline" size={18} color={colors.accent} />
        <Text style={styles.link}>{linkId ? `Linked: ${getLesson(linkId)?.title}` : 'Link a library lesson (optional)'}</Text>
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
