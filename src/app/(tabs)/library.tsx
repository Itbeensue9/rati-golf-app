import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { PracticePlan } from '../../components/PracticePlan';
import { Chip, CourseCard, CourseRow, Screen, SearchBar, TopBar, UnderlineTabs, styles } from '../../components/ui';
import { categories, courses, lessons } from '../../data/sample';
import { useIsDesktop } from '../../hooks/useLayout';
import { space } from '../../theme';

type View_ = 'courses' | 'practice';

/** Train: the course library, plus a practice plan for the range or home. */
export default function Train() {
  const params = useLocalSearchParams<{ cat?: string; view?: string }>();
  const [tab, setTab] = useState<View_>(params.view === 'practice' ? 'practice' : 'courses');
  const [cat, setCat] = useState<string>(params.cat ?? 'all');
  const [q, setQ] = useState('');
  const query = q.trim().toLowerCase();
  const desktop = useIsDesktop();

  // Links like "Practice today" on My Game open this tab on Practice.
  useEffect(() => {
    if (params.view === 'practice' || params.view === 'courses') setTab(params.view);
  }, [params.view]);
  useEffect(() => {
    if (params.cat) { setCat(params.cat); setTab('courses'); }
  }, [params.cat]);

  const shown = courses.filter((c) => {
    if (cat !== 'all' && c.categoryId !== cat) return false;
    if (!query) return true;
    const lessonText = c.lessonIds.map((id) => lessons.find((l) => l.id === id)?.title ?? '').join(' ');
    return `${c.title} ${c.subtitle} ${lessonText}`.toLowerCase().includes(query);
  });

  return (
    <Screen tabBar>
      <TopBar action="Ask a question" onAction={() => router.push('/ask')} />
      <Text style={[styles.title, { marginBottom: space(4) }]}>Train</Text>
      <UnderlineTabs tabs={[{ id: 'courses', label: 'Courses' }, { id: 'practice', label: 'Practice' }]} value={tab} onChange={setTab} />
      {tab === 'practice' ? (
        <PracticePlan />
      ) : (
        <>
          <SearchBar value={q} onChangeText={setQ} placeholder="Search lessons" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: space(2), flexGrow: 0 }}>
            <Chip label="All" active={cat === 'all'} onPress={() => setCat('all')} />
            {categories.map((c) => <Chip key={c.id} label={c.name} active={cat === c.id} onPress={() => setCat(c.id)} />)}
          </ScrollView>
          {/* Phone: a list. Computer: a grid of course cards. */}
          <View style={desktop ? { flexDirection: 'row', flexWrap: 'wrap', columnGap: space(6), rowGap: space(8), marginTop: space(4) } : undefined}>
            {shown.map((c) => (desktop ? <CourseCard key={c.id} course={c} gridItem width="31.7%" /> : <CourseRow key={c.id} course={c} />))}
            {shown.length === 0 ? <Text style={[styles.muted, { marginTop: space(4) }]}>No courses match yet.</Text> : null}
          </View>
        </>
      )}
    </Screen>
  );
}
