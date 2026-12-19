import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Image, Linking, Platform, Pressable, Text, View } from 'react-native';
import { Button, Screen, styles } from '../components/ui';
import { APP_NAME, COACH_NAME } from '../config';
import { startCheckout, webCheckoutAvailable, type Plan } from '../lib/billing';
import { isLive } from '../lib/supabase';
import { useStore } from '../state/AppStore';
import { colors, fonts, radius, space } from '../theme';

const perks = [
  'Every course, including the full Bomb Your Driver program',
  'New lessons added every week',
  'Post swing videos in the community',
  'Practice plans and drills for the range or at home',
  `Ask the community, with answers from ${COACH_NAME} and other members`,
];

// Website prices come from Stripe. Phone prices will come from the App Store / Play (RevenueCat).
const plans: { id: Plan; label: string; price: string; note: string }[] = [
  { id: 'yearly', label: 'Yearly', price: '$249 / year', note: 'Best value · save $99' },
  { id: 'monthly', label: 'Monthly', price: '$29 / month', note: 'Cancel anytime · Waitlist members pay $19 for life' },
];

export default function Paywall() {
  const { setTier, signedInEmail, tier } = useStore();
  const [plan, setPlan] = useState<Plan>('yearly');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const join = async () => {
    if (!isLive) {
      setTier('member');
      router.back();
      return;
    }
    if (!signedInEmail) {
      router.replace('/profile');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await startCheckout(plan);
      if (Platform.OS !== 'web') setBusy(false); // back from the browser
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };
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
      {tier === 'member' ? (
        <Text style={[styles.body, { textAlign: 'center' }]}>You're a member. Enjoy every lesson!</Text>
      ) : isLive && !webCheckoutAvailable ? (
        <Text style={[styles.muted, { textAlign: 'center' }]}>Memberships in the app are coming soon.</Text>
      ) : busy ? (
        <ActivityIndicator color={colors.accent} />
      ) : (
        <Button label={isLive && !signedInEmail ? 'Sign in to join' : 'Join now'} onPress={join} />
      )}
      {error ? <Text style={[styles.metaText, { textAlign: 'center', marginTop: space(3), color: colors.accent }]}>{error}</Text> : null}
      <Text style={[styles.metaText, { textAlign: 'center', marginTop: space(3) }]}>
        {isLive ? 'Secure payment by Stripe. Cancel anytime from your profile.' : 'Demo only. No real payment happens in this prototype.'}
      </Text>
      <Text style={[styles.metaText, { textAlign: 'center', marginTop: space(2) }]}>
        <Text style={{ textDecorationLine: 'underline' }} onPress={() => Linking.openURL('https://stripeysociety.com/terms')}>Terms</Text>
        {'  ·  '}
        <Text style={{ textDecorationLine: 'underline' }} onPress={() => Linking.openURL('https://stripeysociety.com/privacy')}>Privacy</Text>
      </Text>
    </Screen>
  );
}
