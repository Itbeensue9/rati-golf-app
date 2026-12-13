import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, Switch, Text, TextInput, View } from 'react-native';
import { Avatar, Button, Screen, SectionHeader, styles } from '../../components/ui';
import { isCoach, useStore } from '../../state/AppStore';
import { colors, space } from '../../theme';

const misses = ['Slice', 'Hook', 'Fat shots', 'Thin shots', 'Block right', 'Pull left', 'Short off the tee'];

export default function ProfileScreen() {
  const { me, updateMe, tier, setTier, coachMode, setCoachMode, posts, answers, watchedLessonIds } = useStore();
  const unanswered = posts.filter((p) => !answers.some((a) => a.postId === p.id && isCoach(a.authorId))).length;

  return (
    <Screen>
      <View style={[styles.row, { gap: space(4), marginBottom: space(4) }]}>
        <Avatar profile={me} size={64} />
        <View>
          <Text style={styles.title}>{me.name}</Text>
          <Text style={styles.muted}>{tier === 'member' ? '⭐ Member' : 'Free plan'} · {watchedLessonIds.size} lesson{watchedLessonIds.size === 1 ? '' : 's'} watched</Text>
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
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space(2), marginBottom: space(4) }}>
        {misses.map((m) => (
          <Pressable key={m} onPress={() => updateMe({ typicalMiss: m })} style={[styles.chip, me.typicalMiss === m && styles.chipActive]}>
            <Text style={[styles.chipText, me.typicalMiss === m && { color: colors.bg }]}>{m}</Text>
          </Pressable>
        ))}
      </View>

      {tier === 'free' ? (
        <Button label="Become a member" icon="star" onPress={() => router.push('/paywall')} />
      ) : (
        <Button label="Switch back to free (demo)" variant="ghost" onPress={() => setTier('free')} />
      )}

      <SectionHeader title="Coach tools (demo)" />
      <View style={[styles.card, styles.row, { justifyContent: 'space-between' }]}>
        <View style={{ flex: 1 }}>
          <Text style={{ color: colors.text, fontWeight: '700' }}>Coach mode</Text>
          <Text style={styles.muted}>See the app as Coach Rati. Your answers get the gold badge.</Text>
        </View>
        <Switch value={coachMode} onValueChange={setCoachMode} trackColor={{ true: colors.gold }} />
      </View>
      {coachMode ? (
        <Pressable onPress={() => router.push('/coach-inbox')} style={[styles.card, styles.row, { borderColor: colors.gold }]}>
          <Ionicons name="mail-unread" size={22} color={colors.gold} />
          <Text style={{ color: colors.text, fontWeight: '700', flex: 1 }}>Coach inbox</Text>
          <Text style={{ color: colors.gold, fontWeight: '800' }}>{unanswered} waiting</Text>
        </Pressable>
      ) : null}
    </Screen>
  );
}
