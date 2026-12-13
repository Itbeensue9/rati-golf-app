import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { Chip, CourseCard, Screen, Title, styles } from '../../components/ui';
import { categories, courses, lessons } from '../../data/sample';
import { colors, space } from '../../theme';

export default function Library() {
  const params = useLocalSearchParams<{ cat?: string }>();
  const [cat, setCat] = useState<string>(params.cat ?? 'all');
  const [q, setQ] = useState('');
  const query = q.trim().toLowerCase();

  const shown = courses.filter((c) => {
    if (cat !== 'all' && c.categoryId !== cat) return false;
    if (!query) return true;
    const lessonText = c.lessonIds.map((id) => lessons.find((l) => l.id === id)?.title ?? '').join(' ');
    return `${c.title} ${c.subtitle} ${lessonText}`.toLowerCase().includes(query);
  });

  return (
    <Screen>
      <Title sub="Courses by category. New lessons added every week.">Library</Title>
      <TextInput placeholder="Search lessons (e.g. slice, tee height)" placeholderTextColor={colors.textMuted} value={q} onChangeText={setQ} style={styles.input} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: space(4) }}>
        <Chip label="All" active={cat === 'all'} onPress={() => setCat('all')} />
        {categories.map((c) => <Chip key={c.id} label={`${c.emoji} ${c.name}`} active={cat === c.id} onPress={() => setCat(c.id)} />)}
      </ScrollView>
      <View style={{ gap: space(3) }}>
        {shown.map((c) => <CourseCard key={c.id} course={c} wide />)}
        {shown.length === 0 ? <Text style={styles.muted}>No courses match yet.</Text> : null}
      </View>
    </Screen>
  );
}
