import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Button, Chip, PostCard, Screen, Title, styles } from '../../components/ui';
import { isCoach, useStore } from '../../state/AppStore';
import { space } from '../../theme';

type Filter = 'new' | 'top' | 'unanswered' | 'coach';

export default function Community() {
  const { posts, answers } = useStore();
  const [filter, setFilter] = useState<Filter>('new');

  const coachAnswered = (id: string) => answers.some((a) => a.postId === id && isCoach(a.authorId));
  let list = [...posts];
  if (filter === 'top') list.sort((a, b) => b.upvotes - a.upvotes);
  else list.sort((a, b) => b.createdAt - a.createdAt);
  if (filter === 'unanswered') list = list.filter((p) => !answers.some((a) => a.postId === p.id));
  if (filter === 'coach') list = list.filter((p) => coachAnswered(p.id));

  return (
    <Screen>
      <Title sub="Ask anything. Coach Rati and fellow Range Rats answer.">Community</Title>
      <Button label="Ask a question" icon="add-circle" onPress={() => router.push('/ask')} style={{ marginBottom: space(4) }} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: space(4) }}>
        <Chip label="Newest" active={filter === 'new'} onPress={() => setFilter('new')} />
        <Chip label="Top" active={filter === 'top'} onPress={() => setFilter('top')} />
        <Chip label="Unanswered" active={filter === 'unanswered'} onPress={() => setFilter('unanswered')} />
        <Chip label="⭐ Coach answered" active={filter === 'coach'} onPress={() => setFilter('coach')} />
      </ScrollView>
      <View>
        {list.map((p) => <PostCard key={p.id} post={p} />)}
        {list.length === 0 ? <Text style={styles.muted}>Nothing here yet.</Text> : null}
      </View>
    </Screen>
  );
}
