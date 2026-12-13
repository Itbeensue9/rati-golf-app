import { Text } from 'react-native';
import { PostCard, Screen, Title, styles } from '../components/ui';
import { isCoach, useStore } from '../state/AppStore';

// Every question you haven't answered yet, most upvoted first,
// so you answer what helps the most people.
export default function CoachInbox() {
  const { posts, answers } = useStore();
  const waiting = posts
    .filter((p) => !answers.some((a) => a.postId === p.id && isCoach(a.authorId)))
    .sort((a, b) => b.upvotes - a.upvotes);
  return (
    <Screen edges={[]}>
      <Title sub="Questions without a coach answer, most upvoted first.">{`${waiting.length} waiting`}</Title>
      {waiting.map((p) => <PostCard key={p.id} post={p} />)}
      {waiting.length === 0 ? <Text style={styles.muted}>All caught up 🎉</Text> : null}
    </Screen>
  );
}
