import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Image, Pressable, Text, TextInput, View } from 'react-native';
import { APP_NAME, COACH_NAME } from '../config';
import { useStore } from '../state/AppStore';
import { colors, fonts, radius, space } from '../theme';

/**
 * Desktop sign-in page. DEMO: any email signs you in. In the real app this sends a
 * one-time sign-in link (or uses Apple/Google) through the account backend, so the
 * same membership works on phone and computer.
 */
export function SignIn() {
  const { signIn } = useStore();
  const [email, setEmail] = useState('');
  const ok = /.+@.+\..+/.test(email.trim());
  const go = () => ok && signIn(email);
  return (
    <View style={{ flex: 1, flexDirection: 'row', backgroundColor: colors.bg }}>
      <View style={{ flex: 1.1, alignItems: 'center', justifyContent: 'center', padding: space(12), backgroundColor: '#0D0D0D', borderRightWidth: 1, borderRightColor: colors.border }}>
        <Image source={require('../../assets/logo.png')} accessibilityLabel={APP_NAME} style={{ width: 420, height: 170 }} />
        <Text style={{ fontFamily: fonts.displayItalic, color: colors.textMuted, fontSize: 22, marginTop: space(8), textAlign: 'center' }}>
          Courses, community and answers from {COACH_NAME}.
        </Text>
      </View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: space(12) }}>
        <View style={{ width: '100%', maxWidth: 400 }}>
          <Text style={{ fontFamily: fonts.display, color: colors.text, fontSize: 36 }}>Welcome back</Text>
          <Text style={{ fontFamily: fonts.body, color: colors.textMuted, fontSize: 15, marginTop: space(2), marginBottom: space(8) }}>
            Sign in with the same account you use on your phone.
          </Text>
          <Text style={{ fontFamily: fonts.medium, color: colors.textMuted, fontSize: 13, marginBottom: space(2) }}>Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            onSubmitEditing={go}
            placeholder="you@example.com"
            placeholderTextColor={colors.textMuted}
            autoCapitalize="none"
            keyboardType="email-address"
            style={{ borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: space(4), color: colors.text, fontFamily: fonts.body, fontSize: 16, backgroundColor: colors.surface }}
          />
          <Pressable onPress={go} disabled={!ok} style={{ marginTop: space(4), borderRadius: 999, backgroundColor: ok ? colors.accent : colors.surfaceAlt, paddingVertical: space(4), alignItems: 'center' }}>
            <Text style={{ fontFamily: fonts.semibold, fontSize: 16, color: ok ? colors.bg : colors.textMuted }}>Email me a sign-in link</Text>
          </Pressable>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(3), marginVertical: space(6) }}>
            <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
            <Text style={{ fontFamily: fonts.body, color: colors.textMuted, fontSize: 13 }}>or</Text>
            <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
          </View>
          {(['logo-apple', 'logo-google'] as const).map((icon) => (
            <Pressable key={icon} onPress={() => signIn(icon === 'logo-apple' ? 'apple-account@example.com' : 'google-account@example.com')}
              style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: space(2), borderWidth: 1, borderColor: colors.border, borderRadius: 999, paddingVertical: space(3), marginBottom: space(3) }}>
              <Ionicons name={icon} size={18} color={colors.text} />
              <Text style={{ fontFamily: fonts.medium, color: colors.text, fontSize: 15 }}>Continue with {icon === 'logo-apple' ? 'Apple' : 'Google'}</Text>
            </Pressable>
          ))}
          <Text style={{ fontFamily: fonts.body, color: colors.textMuted, fontSize: 12, marginTop: space(4) }}>
            Preview only: any email signs you in. Real accounts come with the backend.
          </Text>
        </View>
      </View>
    </View>
  );
}
