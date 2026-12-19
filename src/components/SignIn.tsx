import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Image, Pressable, Text, TextInput, View } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { APP_NAME, COACH_NAME, PRIVACY_URL, REVIEW_EMAIL, TERMS_URL } from '../config';
import { useIsDesktop } from '../hooks/useLayout';
import { signInWithProvider } from '../lib/oauth';
import { isLive, supabase } from '../lib/supabase';
import { useStore } from '../state/AppStore';
import { colors, fonts, radius, space } from '../theme';

/**
 * Sign-in page. Live mode: we email a 6-digit code and you type it in, which works the
 * same on phone and computer, or Continue with Apple / Google. Preview mode: any email signs you in.
 * One account means the same membership and progress on every device.
 */
export function SignIn() {
  const { signIn, sendCode, verifyCode } = useStore();
  const desktop = useIsDesktop();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const emailOk = /.+@.+\..+/.test(email.trim());
  const codeOk = /^\d{6}$/.test(code.trim());
  // The App Store reviewer's demo account signs in with a password; everyone else gets a code.
  const [password, setPassword] = useState('');
  const isReview = isLive && email.trim().toLowerCase() === REVIEW_EMAIL;
  const submitPassword = () =>
    password && !busy &&
    run(async () => {
      if (!supabase) return 'Sign-in is not connected yet.';
      const { error } = await supabase.auth.signInWithPassword({ email: REVIEW_EMAIL, password });
      return error ? 'That password did not work.' : null;
    });

  const run = async (task: () => Promise<string | null>, onOk?: () => void) => {
    setBusy(true);
    setError(null);
    const err = await task();
    setBusy(false);
    if (err) setError(err);
    else onOk?.();
  };
  const submitEmail = () => {
    if (!emailOk || busy) return;
    if (!isLive) return signIn(email);
    run(() => sendCode(email), () => setCodeSent(true));
  };
  const continueWith = (provider: 'apple' | 'google') => {
    if (busy) return;
    if (!isLive) return signIn(`${provider}-account@example.com`);
    run(() => signInWithProvider(provider));
  };
  const submitCode = () => codeOk && !busy && run(() => verifyCode(email, code));

  const input = { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: space(4), color: colors.text, fontFamily: fonts.body, fontSize: 16, backgroundColor: colors.surface } as const;
  const primary = (label: string, enabled: boolean, onPress: () => void) => (
    <Pressable onPress={onPress} disabled={!enabled || busy} style={{ marginTop: space(4), borderRadius: 999, backgroundColor: enabled ? colors.accent : colors.surfaceAlt, paddingVertical: space(4), alignItems: 'center' }}>
      {busy ? <ActivityIndicator color={colors.bg} /> : <Text style={{ fontFamily: fonts.semibold, fontSize: 16, color: enabled ? colors.bg : colors.textMuted }}>{label}</Text>}
    </Pressable>
  );

  const form = (
    <View style={{ width: '100%', maxWidth: 400 }}>
      {!desktop ? <Image source={require('../../assets/logo.png')} accessibilityLabel={APP_NAME} style={{ width: 260, height: 105, alignSelf: 'center', marginBottom: space(10) }} /> : null}
      <Text style={{ fontFamily: fonts.display, color: colors.text, fontSize: desktop ? 36 : 30 }}>{codeSent ? 'Check your email' : 'Welcome back'}</Text>
      <Text style={{ fontFamily: fonts.body, color: colors.textMuted, fontSize: 15, marginTop: space(2), marginBottom: space(8) }}>
        {codeSent ? `We sent a 6-digit code to ${email.trim()}.` : 'Sign in with the same account on your phone and computer.'}
      </Text>
      {!codeSent ? (
        <>
          <Text style={{ fontFamily: fonts.medium, color: colors.textMuted, fontSize: 13, marginBottom: space(2) }}>Email</Text>
          <TextInput value={email} onChangeText={setEmail} onSubmitEditing={submitEmail} placeholder="you@example.com" placeholderTextColor={colors.textMuted}
            autoCapitalize="none" autoComplete="email" keyboardType="email-address" style={input} />
          {isReview ? (
            <>
              <Text style={{ fontFamily: fonts.medium, color: colors.textMuted, fontSize: 13, marginTop: space(4), marginBottom: space(2) }}>Password</Text>
              <TextInput value={password} onChangeText={setPassword} onSubmitEditing={submitPassword} secureTextEntry autoCapitalize="none" autoComplete="password" style={input} />
              {primary('Sign in', !!password, submitPassword)}
            </>
          ) : (
            primary(isLive ? 'Email me a sign-in code' : 'Continue', emailOk, submitEmail)
          )}
        </>
      ) : (
        <>
          <Text style={{ fontFamily: fonts.medium, color: colors.textMuted, fontSize: 13, marginBottom: space(2) }}>Code</Text>
          <TextInput value={code} onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, 6))} onSubmitEditing={submitCode} placeholder="123456" placeholderTextColor={colors.textMuted}
            keyboardType="number-pad" autoComplete="one-time-code" textContentType="oneTimeCode" style={{ ...input, fontSize: 22, letterSpacing: 6 }} />
          {primary('Sign in', codeOk, submitCode)}
          <Pressable onPress={() => { setCodeSent(false); setCode(''); setError(null); }} style={{ marginTop: space(4), alignItems: 'center' }}>
            <Text style={{ fontFamily: fonts.medium, color: colors.accent, fontSize: 14 }}>Use a different email or send a new code</Text>
          </Pressable>
        </>
      )}
      {error ? <Text style={{ fontFamily: fonts.body, color: colors.error, fontSize: 14, marginTop: space(4) }}>{error}</Text> : null}
      {!codeSent ? (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(3), marginVertical: space(6) }}>
            <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
            <Text style={{ fontFamily: fonts.body, color: colors.textMuted, fontSize: 13 }}>or</Text>
            <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
          </View>
          {(['logo-apple', 'logo-google'] as const).map((icon) => (
            <Pressable key={icon} disabled={busy} onPress={() => continueWith(icon === 'logo-apple' ? 'apple' : 'google')}
              style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: space(2), borderWidth: 1, borderColor: colors.border, borderRadius: 999, paddingVertical: space(3), marginBottom: space(3) }}>
              <Ionicons name={icon} size={18} color={colors.text} />
              <Text style={{ fontFamily: fonts.medium, color: colors.text, fontSize: 15 }}>Continue with {icon === 'logo-apple' ? 'Apple' : 'Google'}</Text>
            </Pressable>
          ))}
          <Text style={{ fontFamily: fonts.body, color: colors.textMuted, fontSize: 12, lineHeight: 18, marginTop: space(5) }}>
            By continuing you agree to the{' '}
            <Text style={{ color: colors.accent }} onPress={() => WebBrowser.openBrowserAsync(TERMS_URL).catch(() => {})}>Terms of Service</Text>
            , including the community rules, and the{' '}
            <Text style={{ color: colors.accent }} onPress={() => WebBrowser.openBrowserAsync(PRIVACY_URL).catch(() => {})}>Privacy Policy</Text>.
          </Text>
          {!isLive ? (
            <Text style={{ fontFamily: fonts.body, color: colors.textMuted, fontSize: 12, marginTop: space(4) }}>
              Preview only: any email signs you in. Real accounts start once Supabase is connected.
            </Text>
          ) : null}
        </>
      ) : null}
    </View>
  );

  if (!desktop) {
    return <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', padding: space(6) }}>{form}</View>;
  }
  return (
    <View style={{ flex: 1, flexDirection: 'row', backgroundColor: colors.bg }}>
      <View style={{ flex: 1.1, alignItems: 'center', justifyContent: 'center', padding: space(12), backgroundColor: '#0D0D0D', borderRightWidth: 1, borderRightColor: colors.border }}>
        <Image source={require('../../assets/logo.png')} accessibilityLabel={APP_NAME} style={{ width: 420, height: 170 }} />
        <Text style={{ fontFamily: fonts.displayItalic, color: colors.textMuted, fontSize: 22, marginTop: space(8), textAlign: 'center' }}>
          Courses, community and answers from {COACH_NAME}.
        </Text>
      </View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: space(12) }}>{form}</View>
    </View>
  );
}
