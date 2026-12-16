import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { PostRow, Screen, SearchBar, TopBar, UnderlineTabs, styles } from '../../components/ui';
import { isCoach, useStore } from '../../state/AppStore';
import { space } from '../../theme';

type Filter = 'new' | 'top' | 'unanswered' | 'coach';

export default function Community() {
  const { posts, answers } = useStore();
  const [filter, setFilter] = useState<Filter>('new');
  const [q, setQ] = useState('');

  const coachAnswered = (id: string) => answers.some((a) => a.postId === id && isCoach(a.authorId));
  let list = [...posts];
  if (filter === 'top') list.sort((a, b) => b.upvotes - a.upvotes);
  else list.sort((a, b) => b.createdAt - a.createdAt);
  if (filter === 'unanswered') list = list.filter((p) => !answers.some((a) => a.postId === p.id));
  if (filter === 'coach') list = list.filter((p) => coachAnswered(p.id));
  const query = q.trim().toLowerCase();
  if (query) list = list.filter((p) => `${p.title} ${p.body}`.toLowerCase().includes(query));

  return (
    <Screen tabBar>
      <TopBar action="Ask a question" onAction={() => router.push('/ask')} />
      <UnderlineTabs
        tabs={[
          { id: 'new', label: 'Newest' },
          { id: 'top', label: 'Top' },
          { id: 'unanswered', label: 'Unanswered' },
          { id: 'coach', label: 'Coach' },
        ]}
        value={filter}
        onChange={setFilter}
      />
      <SearchBar value={q} onChangeText={setQ} placeholder="Search questions" />
      <View>
        {list.map((p) => <PostRow key={p.id} post={p} />)}
        {list.length === 0 ? <Text style={[styles.muted, { marginTop: space(4) }]}>Nothing here yet.</Text> : null}
      </View>
    </Screen>
  );
}
