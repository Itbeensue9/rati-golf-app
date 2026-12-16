import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { drillsFor } from '../data/drills';
import type { Drill } from '../data/types';
import { useIsDesktop } from '../hooks/useLayout';
import { useStore } from '../state/AppStore';
import { colors, fonts, radius, space } from '../theme';
import { Artwork, Button, SectionHeader, Segmented, styles } from './ui';

const eyebrow = { color: colors.accent, fontSize: 11, fontFamily: fonts.medium, letterSpacing: 2, textTransform: 'uppercase' as const };

function Meta({ drill }: { drill: Drill }) {
  return (
    <View style={[styles.row, { gap: space(4), flexWrap: 'wrap' }]}>
      <View style={[styles.row, { gap: 6 }]}>
        <Ionicons name="time-outline" size={15} color={colors.textMuted} />
        <Text style={styles.metaText}>{drill.minutes} min</Text>
      </View>
      <View style={[styles.row, { gap: 6, flexShrink: 1 }]}>
        <Ionicons name="locate-outline" size={15} color={colors.textMuted} />
        <Text style={styles.metaText} numberOfLines={1}>{drill.target}</Text>
      </View>
    </View>
  );
}

/** Train › Practice: a plan built from your typical miss, for the range or at home. */
export function PracticePlan() {
  const { me, completedDrillIds } = useStore();
  const desktop = useIsDesktop();
  const [place, setPlace] = useState<Drill['place']>(me.questionnaire?.practicePlace === 'Home' ? 'home' : 'range');
  const list = drillsFor(place, me.typicalMiss);
  const next = list.find((d) => !completedDrillIds.has(d.id)) ?? list[0];
  const rest = list.filter((d) => d.id !== next.id);
  const done = list.filter((d) => completedDrillIds.has(d.id)).length;

  return (
    <View>
      {/* Your focus comes from the "typical miss" you pick in My Game. */}
      <View style={[styles.row, { justifyContent: 'space-between', marginBottom: space(4) }]}>
        <View>
          <Text style={eyebrow}>Your focus</Text>
          <Text style={[styles.title, { fontSize: 26, marginTop: 4 }]}>Fix your {me.typicalMiss.toLowerCase()}</Text>
        </View>
        <Pressable onPress={() => router.navigate('/profile')} hitSlop={8}>
          <Text style={styles.link}>Change</Text>
        </Pressable>
      </View>

      <Segmented
        options={[{ id: 'range', label: 'At the range', icon: 'golf-outline' }, { id: 'home', label: 'At home', icon: 'home-outline' }]}
        value={place}
        onChange={setPlace}
        style={desktop ? { maxWidth: 420 } : undefined}
      />
      <Text style={[styles.metaText, { marginTop: space(3) }]}>{done} of {list.length} drills done</Text>

      {/* Next step: the one drill to do now. */}
      <Pressable onPress={() => router.push(`/drill/${next.id}`)} style={{ marginTop: space(4) }}>
        <Artwork style={{ borderRadius: radius.lg, padding: space(5), alignItems: 'stretch', justifyContent: 'flex-start' }}>
          <View style={[styles.row, { justifyContent: 'space-between' }]}>
            <Text style={eyebrow}>Next step</Text>
            {completedDrillIds.has(next.id) ? <Ionicons name="checkmark-circle" size={20} color={colors.accent} /> : null}
          </View>
          <Text style={{ color: colors.text, fontSize: 28, lineHeight: 34, fontFamily: fonts.display, marginTop: space(3) }}>{next.title}</Text>
          <Text style={[styles.muted, { color: '#CFC8BC', marginTop: space(2), marginBottom: space(4) }]} numberOfLines={2}>{next.summary}</Text>
          <Meta drill={next} />
          <Button label="Start drill" icon="play" onPress={() => router.push(`/drill/${next.id}`)} style={{ marginTop: space(5), alignSelf: desktop ? 'flex-start' : 'stretch', paddingHorizontal: space(8) }} />
        </Artwork>
      </Pressable>

      <SectionHeader title="More drills" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space(3) }}>
        {rest.map((d) => {
          const finished = completedDrillIds.has(d.id);
          return (
            <Pressable
              key={d.id}
              onPress={() => router.push(`/drill/${d.id}`)}
              style={({ pressed }) => [styles.card, { width: desktop ? '32.4%' : '48.3%', minHeight: 150, justifyContent: 'space-between', opacity: pressed ? 0.8 : 1 }]}
            >
              <View>
                <View style={[styles.row, { justifyContent: 'space-between' }]}>
                  <Text style={[styles.metaText, { color: colors.accent }]}>{d.minutes} min</Text>
                  {finished ? <Ionicons name="checkmark-circle" size={18} color={colors.accent} /> : null}
                </View>
                <Text style={[styles.rowTitle, { marginTop: space(2), fontSize: 15 }]} numberOfLines={2}>{d.title}</Text>
              </View>
              <Text style={[styles.metaText, { marginTop: space(3) }]} numberOfLines={2}>{d.target}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
