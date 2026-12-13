import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Button, Chip, Screen, styles } from '../components/ui';
import { categories } from '../data/sample';
import { useStore } from '../state/AppStore';
import { colors, fonts, radius, space } from '../theme';

export default function Ask() {
  const params = useLocalSearchParams<{ cat?: string; lesson?: string }>();
  const { addPost, me } = useStore();
  const [title, setTitle] = useState(params.lesson ? `Question about "${params.lesson}"` : '');
  const [body, setBody] = useState('');
  const [cat, setCat] = useState(params.cat ?? (me.typicalMiss === 'Hook' ? 'hook' : 'slice'));
  const [video, setVideo] = useState(false);
  const ok = title.trim().length > 4;

  return (
    <Screen edges={['bottom']}>
      <Text style={styles.label}>Your question</Text>
      <TextInput value={title} onChangeText={setTitle} placeholder="e.g. Why does my driver slice?" placeholderTextColor={colors.textMuted} style={styles.input} />
      <Text style={styles.label}>Details</Text>
      <TextInput multiline value={body} onChangeText={setBody} placeholder="What happens, what you've tried, your usual miss" placeholderTextColor={colors.textMuted} style={[styles.input, { minHeight: 110, textAlignVertical: 'top' }]} />
      <Text style={styles.label}>Category</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: space(4) }}>
        {categories.map((c) => <Chip key={c.id} label={c.name} active={cat === c.id} onPress={() => setCat(c.id)} />)}
      </ScrollView>
      <Pressable onPress={() => setVideo((v) => !v)} style={{ borderWidth: 1.5, borderStyle: 'dashed', borderColor: video ? colors.accent : '#3A3630', borderRadius: radius.md, padding: space(5), alignItems: 'center', marginBottom: space(5) }}>
        <Ionicons name={video ? 'checkmark-circle' : 'videocam-outline'} size={32} color={colors.accent} />
        <Text style={{ color: colors.text, fontFamily: fonts.semibold, marginTop: space(2) }}>{video ? 'Swing video attached' : 'Add a swing video (optional)'}</Text>
        <Text style={styles.metaText}>Face-on or down-the-line works best</Text>
      </Pressable>
      <View style={{ opacity: ok ? 1 : 0.5 }}>
        <Button label="Post question" icon="send" onPress={() => {
          if (!ok) return;
          const id = addPost({ title: title.trim(), body: body.trim(), categoryId: cat, hasSwingVideo: video });
          router.replace(`/post/${id}`);
        }} />
      </View>
    </Screen>
  );
}
