import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Chip, CourseRow, Screen, SearchBar, TopBar, UnderlineTabs, styles } from '../../components/ui';
import { categories, courses, lessons } from '../../data/sample';
import { space } from '../../theme';

type View_ = 'courses' | 'new';

export default function Library() {
  const params = useLocalSearchParams<{ cat?: string }>();
  const [tab, setTab] = useState<View_>('courses');
  const [cat, setCat] = useState<string>(params.cat ?? 'all');
  const [q, setQ] = useState('');
  const query = q.trim().toLowerCase();

  let shown = courses.filter((c) => {
    if (cat !== 'all' && c.categoryId !== cat) return false;
    if (!query) return true;
    const lessonText = c.lessonIds.map((id) => lessons.find((l) => l.id === id)?.title ?? '').join(' ');
    return `${c.title} ${c.subtitle} ${lessonText}`.toLowerCase().includes(query);
  });
  if (tab === 'new') shown = [...shown].reverse();

  return (
    <Screen>
      <TopBar action="Ask a question" onAction={() => router.push('/ask')} />
      <UnderlineTabs tabs={[{ id: 'courses', label: 'All courses' }, { id: 'new', label: 'Newest' }]} value={tab} onChange={setTab} />
      <SearchBar value={q} onChangeText={setQ} placeholder="Search lessons" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: space(2), flexGrow: 0 }}>
        <Chip label="All" active={cat === 'all'} onPress={() => setCat('all')} />
        {categories.map((c) => <Chip key={c.id} label={c.name} active={cat === c.id} onPress={() => setCat(c.id)} />)}
      </ScrollView>
      <View>
        {shown.map((c) => <CourseRow key={c.id} course={c} />)}
        {shown.length === 0 ? <Text style={[styles.muted, { marginTop: space(4) }]}>No courses match yet.</Text> : null}
      </View>
    </Screen>
  );
}
