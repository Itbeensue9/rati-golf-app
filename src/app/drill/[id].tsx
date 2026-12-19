import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { Artwork, Avatar, Button, Chip, ListRow, Screen, SectionHeader, StatusPill, Thumb, styles } from '../../components/ui';
import { getDrill } from '../../data/drills';
import { getLesson, getProfile, timeAgo, useStore } from '../../state/AppStore';
import { ContentActions } from '../../components/ContentActions';
import { colors, fonts, radius, space } from '../../theme';

export default function DrillScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { completedDrillIds, completeDrill, drillReports, addDrillReport } = useStore();
  const [worked, setWorked] = useState<boolean | null>(null);
  const [note, setNote] = useState('');
  const drill = getDrill(id);
  if (!drill) return <Screen><Text style={styles.muted}>Drill not found.</Text></Screen>;
  const done = completedDrillIds.has(drill.id);
  const lesson = drill.lessonId ? getLesson(drill.lessonId) : undefined;
  const reports = drillReports.filter((r) => r.drillId === drill.id);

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

      <SectionHeader title="How it went for members" />
      {reports.length ? (
        <Text style={[styles.muted, { marginBottom: space(3) }]}>{reports.filter((r) => r.worked).length} of {reports.length} said it worked.</Text>
      ) : (
        <Text style={[styles.muted, { marginBottom: space(3) }]}>No check-ins yet. Be the first to say how it went.</Text>
      )}
      {reports.map((r) => {
        const p = getProfile(r.authorId);
        return (
          <View key={r.id} style={{ paddingVertical: space(3), borderBottomWidth: 0.5, borderBottomColor: colors.border }}>
            <View style={[styles.row, { gap: space(3) }]}>
              <Avatar profile={p} size={32} />
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>{p?.name}</Text>
                <Text style={styles.metaText}>{p?.handicap ?? '?'} hcp · {timeAgo(r.createdAt)}</Text>
              </View>
              <StatusPill label={r.worked ? 'It worked' : 'Still working on it'} tone={r.worked ? 'accent' : 'muted'} />
              <ContentActions targetType="drill_report" targetId={r.id} authorId={r.authorId} />
            </View>
            {r.body ? <Text style={[styles.body, { marginTop: space(2) }]}>{r.body}</Text> : null}
          </View>
        );
      })}

      <Text style={[styles.label, { marginTop: space(6) }]}>Your check-in</Text>
      <View style={[styles.row, { gap: space(2), marginBottom: space(3), flexWrap: 'wrap' }]}>
        <Chip label="It worked" active={worked === true} onPress={() => setWorked(true)} />
        <Chip label="Still working on it" active={worked === false} onPress={() => setWorked(false)} />
      </View>
      <TextInput multiline value={note} onChangeText={setNote} placeholder="What happened? Any tips for others?" placeholderTextColor={colors.textMuted} style={[styles.input, { minHeight: 80, textAlignVertical: 'top' }]} />
      <Button
        label="Share with members"
        icon="send"
        variant={worked === null ? 'ghost' : 'primary'}
        onPress={() => {
          if (worked === null) return;
          addDrillReport(drill.id, worked, note.trim());
          if (!done) completeDrill(drill.id);
          setWorked(null);
          setNote('');
        }}
      />
    </Screen>
  );
}
