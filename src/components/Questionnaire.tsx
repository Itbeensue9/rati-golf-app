// Welcome questionnaire: every new member answers a few taps about their game,
// and gets a starting course, a focus and a first drill from it.
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COACH_NAME, WELCOME_NOTE } from '../config';
import { drillsFor } from '../data/drills';
import { firstName } from '../data/coachMessages';
import { MISSES, OPTIONS, startingCourseId } from '../data/questionnaire';
import type { Questionnaire as Answers } from '../data/types';
import { getCourse, useStore } from '../state/AppStore';
import { colors, fonts, radius, space } from '../theme';
import { OneOnOne } from './OneOnOne';
import { Button, CoachPortrait, styles } from './ui';

const blank: Answers = { experience: '', usualScore: '', driverCarry: '', goal: '', practiceOften: '', practicePlace: 'Range', notes: '' };

function Choice({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected: on }}
      style={({ pressed }) => ({
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        borderWidth: 1, borderColor: on ? colors.accent : colors.border, backgroundColor: on ? colors.accentSoft : colors.surface,
        borderRadius: radius.md, paddingVertical: space(4), paddingHorizontal: space(4), opacity: pressed ? 0.85 : 1,
      })}
    >
      <Text style={{ color: colors.text, fontFamily: on ? fonts.semibold : fonts.body, fontSize: 16 }}>{label}</Text>
      {on ? <Ionicons name="checkmark-circle" size={20} color={colors.accent} /> : null}
    </Pressable>
  );
}

function Group({ label, options, value, onPick }: { label?: string; options: string[]; value: string; onPick: (v: string) => void }) {
  return (
    <View style={{ gap: space(2), marginBottom: space(5) }}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      {options.map((o) => <Choice key={o} label={o} on={value === o} onPress={() => onPick(o)} />)}
    </View>
  );
}

export function Questionnaire() {
  const { me, completeQuestionnaire } = useStore();
  const [a, setA] = useState<Answers>(me.questionnaire ?? blank);
  const [miss, setMiss] = useState(me.questionnaire ? me.typicalMiss : '');
  const [hcp, setHcp] = useState(me.questionnaire && me.handicap !== null ? String(me.handicap) : '');
  const [step, setStep] = useState(0);
  const set = (patch: Partial<Answers>) => setA((x) => ({ ...x, ...patch }));

  const steps: { title: string; sub?: string; ready: boolean; body: ReactNode }[] = [
    { title: 'How long have you played golf?', ready: !!a.experience,
      body: <Group options={OPTIONS.experience} value={a.experience} onPick={(v) => set({ experience: v })} /> },
    { title: 'What do you usually shoot?', sub: 'For 18 holes. A rough number is fine.', ready: !!a.usualScore,
      body: (
        <>
          <Group options={OPTIONS.usualScore} value={a.usualScore} onPick={(v) => set({ usualScore: v })} />
          <Text style={styles.label}>Handicap, if you have one</Text>
          <TextInput value={hcp} onChangeText={(t) => setHcp(t.replace(/[^0-9.+]/g, ''))} keyboardType="numeric" placeholder="e.g. 14" placeholderTextColor={colors.textMuted} style={styles.input} />
        </>
      ) },
    { title: "What's your most common miss?", ready: !!miss,
      body: <Group options={MISSES} value={miss} onPick={setMiss} /> },
    { title: 'How far do you carry your driver?', sub: 'Carry is where it lands, before it rolls.', ready: !!a.driverCarry,
      body: <Group options={OPTIONS.driverCarry} value={a.driverCarry} onPick={(v) => set({ driverCarry: v })} /> },
    { title: 'What do you want most?', ready: !!a.goal,
      body: <Group options={OPTIONS.goal} value={a.goal} onPick={(v) => set({ goal: v })} /> },
    { title: 'How do you practise?', ready: !!a.practiceOften,
      body: (
        <>
          <Group label="How often" options={OPTIONS.practiceOften} value={a.practiceOften} onPick={(v) => set({ practiceOften: v })} />
          <Group label="Where" options={OPTIONS.practicePlace} value={a.practicePlace} onPick={(v) => set({ practicePlace: v as Answers['practicePlace'] })} />
        </>
      ) },
    { title: `Anything ${COACH_NAME} should know?`, sub: 'Injuries, what you have tried, or what frustrates you most. Optional.', ready: true,
      body: <TextInput value={a.notes} onChangeText={(t) => set({ notes: t })} multiline placeholder="e.g. Sore lower back. I've had lessons for my slice before." placeholderTextColor={colors.textMuted} style={[styles.input, { minHeight: 120, textAlignVertical: 'top' }]} /> },
  ];

  const total = steps.length;
  const result = step >= total;
  const course = getCourse(startingCourseId(a, miss));
  const place = a.practicePlace === 'Home' ? 'home' : 'range';
  const drill = miss ? drillsFor(place, miss)[0] : undefined;

  const finish = (go: () => void) => {
    const n = hcp === '' ? null : Number(hcp.replace('+', '-'));
    completeQuestionnaire(a, miss, Number.isFinite(n) ? n : null);
    go();
  };

  const cur = steps[step];
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={{ padding: space(5), paddingBottom: space(10), width: '100%', maxWidth: 560, alignSelf: 'center' }} keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(3), marginBottom: space(6), minHeight: 44 }}>
          {step > 0 ? (
            <Pressable onPress={() => setStep(step - 1)} hitSlop={10} accessibilityLabel="Back">
              <Ionicons name="arrow-back" size={22} color={colors.text} />
            </Pressable>
          ) : null}
          <View style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.surfaceAlt }}>
            <View style={{ width: `${(Math.min(step, total) / total) * 100}%`, height: 4, borderRadius: 2, backgroundColor: colors.accent }} />
          </View>
          <Text style={styles.metaText}>{result ? 'Done' : `${step + 1} of ${total}`}</Text>
        </View>

        {step === 0 ? <Text style={[styles.muted, { marginBottom: space(2) }]}>Welcome to the Society. A few quick questions so {COACH_NAME} knows where your game is.</Text> : null}

        {!result ? (
          <>
            <Text style={[styles.title, { fontSize: 28, lineHeight: 34, marginBottom: cur.sub ? space(2) : space(6) }]}>{cur.title}</Text>
            {cur.sub ? <Text style={[styles.muted, { marginBottom: space(6) }]}>{cur.sub}</Text> : null}
            {cur.body}
            <Button label={step === total - 1 ? 'See my plan' : 'Next'} onPress={() => cur.ready && setStep(step + 1)} style={{ opacity: cur.ready ? 1 : 0.4, marginTop: space(2) }} />
          </>
        ) : (
          <>
            <View style={{ borderWidth: 1, borderColor: colors.hairline, borderRadius: radius.lg, padding: space(5), marginBottom: space(8), backgroundColor: colors.surface }}>
              <CoachPortrait size={52} caption="A note from your coach" />
              <Text style={[styles.body, { marginTop: space(4) }]}>{WELCOME_NOTE.replace('{name}', firstName(me.name))}</Text>
            </View>
            <Text style={[styles.title, { fontSize: 30, lineHeight: 36 }]}>Your starting plan</Text>
            <Text style={[styles.muted, { marginBottom: space(6) }]}>Built from your answers. You can change them any time in My Game › Settings.</Text>
            {[
              { k: 'Your focus', v: `Fix your ${miss.toLowerCase()}` },
              course ? { k: 'Start with', v: course.title, s: course.subtitle } : null,
              drill ? { k: 'First drill', v: drill.title, s: `${drill.minutes} min · ${drill.target}` } : null,
            ].filter(Boolean).map((r) => (
              <View key={r!.k} style={{ borderWidth: 1, borderColor: colors.hairline, borderRadius: radius.lg, padding: space(5), marginBottom: space(3), backgroundColor: colors.surface }}>
                <Text style={{ color: colors.accent, fontFamily: fonts.medium, fontSize: 13 }}>{r!.k}</Text>
                <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: 20, marginTop: space(1) }}>{r!.v}</Text>
                {r!.s ? <Text style={[styles.muted, { marginTop: 2 }]}>{r!.s}</Text> : null}
              </View>
            ))}
            {course ? <Button label={`Start ${course.title}`} icon="play" onPress={() => finish(() => router.navigate(`/course/${course.id}`))} style={{ marginTop: space(4) }} /> : null}
            <Button label="Go to the app" variant="ghost" onPress={() => finish(() => router.navigate('/'))} style={{ marginTop: space(3) }} />
            <OneOnOne title="Want Rati to coach you directly?" />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
