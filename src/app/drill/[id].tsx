import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { Artwork, Button, ListRow, Screen, SectionHeader, StatusPill, Thumb, styles } from '../../components/ui';
import { getDrill } from '../../data/drills';
import { getLesson, useStore } from '../../state/AppStore';
import { colors, fonts, radius, space } from '../../theme';

export default function DrillScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { completedDrillIds, completeDrill } = useStore();
  const drill = getDrill(id);
  if (!drill) return <Screen><Text style={styles.muted}>Drill not found.</Text></Screen>;
  const done = completedDrillIds.has(drill.id);
  const lesson = drill.lessonId ? getLesson(drill.lessonId) : undefined;

  return (
    <Screen edges={[]} maxWidth={760}>
      <Artwork style={{ borderRadius: radius.lg, padding: space(5), alignItems: 'stretch', justifyContent: 'flex-start' }}>
        <Text style={{ color: colors.accent, fontSize: 11, fontFamily: fonts.medium, letterSpacing: 2, textTransform: 'uppercase' }}>
          {drill.place === 'range' ? 'At the range' : 'At home'} · {drill.minutes} min
        </Text>
        <Text style={{ color: colors.text, fontSize: 30, lineHeight: 36, fontFamily: fonts.display, marginTop: space(3) }}>{drill.title}</Text>
        <Text style={[styles.body, { color: '#CFC8BC', marginTop: space(2) }]}>{drill.summary}</Text>
      </Artwork>

      <View style={[styles.card, { marginTop: space(4), flexDirection: 'row', gap: space(3), alignItems: 'center' }]}>
        <Ionicons name="locate-outline" size={22} color={colors.accent} />
        <View style={{ flex: 1 }}>
          <Text style={styles.label}>Target</Text>
          <Text style={[styles.rowTitle, { marginTop: -4 }]}>{drill.target}</Text>
        </View>
        {done ? <StatusPill label="Done" /> : null}
      </View>

      <SectionHeader title="How to do it" />
      {drill.steps.map((s, i) => (
        <View key={s} style={[styles.row, { alignItems: 'flex-start', gap: space(3), marginBottom: space(3) }]}>
          <View style={{ width: 26, height: 26, borderRadius: 13, borderWidth: 1, borderColor: colors.hairline, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: colors.accent, fontFamily: fonts.semibold, fontSize: 13 }}>{i + 1}</Text>
          </View>
          <Text style={[styles.body, { flex: 1 }]}>{s}</Text>
        </View>
      ))}

      {lesson ? (
        <>
          <SectionHeader title="Why it works" />
          <ListRow left={<Thumb icon="play" size={64} label={`${lesson.minutes}:00`} />} onPress={() => router.push(`/lesson/${lesson.id}`)}>
            <Text style={styles.rowTitle}>{lesson.title}</Text>
            <Text style={styles.rowSub}>Watch the lesson</Text>
          </ListRow>
        </>
      ) : null}

      <Button
        label={done ? 'Done. Back to practice' : 'Mark as done'}
        icon={done ? 'arrow-back' : 'checkmark'}
        variant={done ? 'ghost' : 'primary'}
        onPress={() => (done ? router.back() : completeDrill(drill.id))}
        style={{ marginTop: space(8) }}
      />
    </Screen>
  );
}
