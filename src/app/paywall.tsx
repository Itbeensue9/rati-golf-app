import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { Button, Screen, styles } from '../components/ui';
import { APP_NAME, COACH_NAME } from '../config';
import { useStore } from '../state/AppStore';
import { colors, fonts, radius, space } from '../theme';

const perks = [
  'Every course, including the full Bomb Your Driver program',
  'New lessons added every week',
  'Post swing videos in the community',
  'Practice plans and drills for the range or at home',
  `Ask the community, with answers from ${COACH_NAME} and other members`,
];

// Prices are placeholders. RevenueCat will show the real App Store / Play prices.
const plans = [
  { id: 'year', label: 'Yearly', price: '$249 / year', note: 'Best value · save $99' },
  { id: 'month', label: 'Monthly', price: '$29 / month', note: 'Cancel anytime' },
];

export default function Paywall() {
  const { setTier } = useStore();
  const [plan, setPlan] = useState('year');
  return (
    <Screen edges={['bottom']}>
      <Image source={require('../../assets/logo.png')} accessibilityLabel={APP_NAME} style={{ alignSelf: 'center', width: 260, height: 105, marginBottom: space(3) }} />
      <Text style={[styles.title, { textAlign: 'center' }]}>Join {APP_NAME}</Text>
      <Text style={[styles.muted, { textAlign: 'center', marginBottom: space(5) }]}>Hit it farther and straighter, with a coach's plan in your pocket.</Text>
      {perks.map((p) => (
        <View key={p} style={[styles.row, { marginBottom: space(3) }]}>
          <Ionicons name="checkmark-circle" size={20} color={colors.accent} />
          <Text style={[styles.body, { flex: 1 }]}>{p}</Text>
        </View>
      ))}
      <View style={{ gap: space(3), marginVertical: space(5) }}>
        {plans.map((p) => (
          <Pressable key={p.id} onPress={() => setPlan(p.id)} style={{ borderRadius: radius.md, borderWidth: 2, borderColor: plan === p.id ? colors.accent : colors.border, backgroundColor: colors.surface, padding: space(4) }}>
            <Text style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: 16 }}>{p.label} · {p.price}</Text>
            <Text style={styles.metaText}>{p.note}</Text>
          </Pressable>
        ))}
      </View>
      <Button label="Start 7-day free trial" onPress={() => { setTier('member'); router.back(); }} />
      <Text style={[styles.metaText, { textAlign: 'center', marginTop: space(3) }]}>Demo only. No real payment happens in this prototype.</Text>
    </Screen>
  );
}
