import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Switch, Text, TextInput, View } from 'react-native';
import { Avatar, Chip, ListRow, Screen, SectionHeader, StatusPill, styles } from '../../components/ui';
import { COACH_NAME } from '../../config';
import { isCoach, useStore } from '../../state/AppStore';
import { colors, space } from '../../theme';

const misses = ['Slice', 'Hook', 'Fat shots', 'Thin shots', 'Block right', 'Pull left', 'Short off the tee'];

export default function ProfileScreen() {
  const { me, updateMe, tier, setTier, coachMode, setCoachMode, posts, answers, watchedLessonIds } = useStore();
  const unanswered = posts.filter((p) => !answers.some((a) => a.postId === p.id && isCoach(a.authorId))).length;
  const n = watchedLessonIds.size;

  return (
    <Screen>
      <View style={[styles.row, { gap: space(4), marginBottom: space(6), marginTop: space(2) }]}>
        <Avatar profile={me} size={68} />
        <View style={{ gap: 6 }}>
          <Text style={styles.title}>{me.name}</Text>
          <StatusPill label={tier === 'member' ? 'Member' : 'Free plan'} tone={tier === 'member' ? 'accent' : 'muted'} />
        </View>
      </View>

      <Text style={styles.label}>Handicap</Text>
      <TextInput
        keyboardType="numeric"
        value={me.handicap?.toString() ?? ''}
        onChangeText={(t) => updateMe({ handicap: t === '' ? null : Number(t.replace(/[^0-9.]/g, '')) })}
        style={styles.input}
        placeholder="e.g. 14"
        placeholderTextColor={colors.textMuted}
      />
      <Text style={styles.label}>Typical miss</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space(2), marginBottom: space(2) }}>
        {misses.map((m) => <Chip key={m} label={m} active={me.typicalMiss === m} onPress={() => updateMe({ typicalMiss: m })} />)}
      </View>

      <SectionHeader title="Account" />
      <ListRow left={<Ionicons name="play-circle-outline" size={24} color={colors.accent} />} right={<Text style={styles.metaText}>{n}</Text>}>
        <Text style={styles.rowTitle}>Lesson{n === 1 ? '' : 's'} watched</Text>
      </ListRow>
      {tier === 'free' ? (
        <ListRow left={<Ionicons name="star-outline" size={24} color={colors.gold} />} onPress={() => router.push('/paywall')}>
          <Text style={styles.rowTitle}>Become a member</Text>
          <Text style={styles.rowSub}>Unlock every course</Text>
        </ListRow>
      ) : (
        <ListRow left={<Ionicons name="star" size={24} color={colors.gold} />} onPress={() => setTier('free')}>
          <Text style={styles.rowTitle}>Membership</Text>
          <Text style={styles.rowSub}>Tap to switch back to free (demo)</Text>
        </ListRow>
      )}

      <SectionHeader title="Coach tools (demo)" />
      <ListRow left={<Ionicons name="ribbon-outline" size={24} color={colors.gold} />} right={<Switch value={coachMode} onValueChange={setCoachMode} trackColor={{ true: colors.gold, false: colors.surfaceAlt }} />}>
        <Text style={styles.rowTitle}>Coach mode</Text>
        <Text style={styles.rowSub}>Answer as {COACH_NAME} with the gold badge</Text>
      </ListRow>
      {coachMode ? (
        <ListRow left={<Ionicons name="mail-unread-outline" size={24} color={colors.gold} />} onPress={() => router.push('/coach-inbox')}>
          <Text style={styles.rowTitle}>Coach inbox</Text>
          <View style={{ marginTop: 4 }}><StatusPill label={`${unanswered} waiting`} tone="alert" /></View>
        </ListRow>
      ) : null}
    </Screen>
  );
}
