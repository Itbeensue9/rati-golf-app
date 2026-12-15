// "Continue with Apple / Google" in the phone app.
// iPhone uses Apple's own sign-in sheet (required by the App Store when Google sign-in is offered).
// Everything else opens a secure browser window and comes back to the app.
import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';
import { supabase } from './supabase';

export type Provider = 'apple' | 'google';

WebBrowser.maybeCompleteAuthSession();

const failed = "Couldn't finish signing in. Please try again.";

export async function nativeAppleAvailable() {
  return Platform.OS === 'ios' && (await AppleAuthentication.isAvailableAsync());
}

async function signInWithAppleSheet(): Promise<string | null> {
  if (!supabase) return 'Sign-in is not connected yet.';
  const rawNonce = Crypto.randomUUID();
  const hashedNonce = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, rawNonce);
  try {
    const credential = await AppleAuthentication.signInAsync({
      requestedScopes: [AppleAuthentication.AppleAuthenticationScope.FULL_NAME, AppleAuthentication.AppleAuthenticationScope.EMAIL],
      nonce: hashedNonce,
    });
    if (!credential.identityToken) return failed;
    const { error } = await supabase.auth.signInWithIdToken({ provider: 'apple', token: credential.identityToken, nonce: rawNonce });
    return error ? error.message : null;
  } catch (e: unknown) {
    // The person closed the Apple sheet: not an error worth showing.
    if ((e as { code?: string })?.code === 'ERR_REQUEST_CANCELED') return null;
    return failed;
  }
}

export async function signInWithProvider(provider: Provider): Promise<string | null> {
  if (!supabase) return 'Sign-in is not connected yet.';
  if (provider === 'apple' && (await nativeAppleAvailable())) return signInWithAppleSheet();
  try {
    const redirectTo = Linking.createURL('auth-callback');
    const { data, error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo, skipBrowserRedirect: true } });
    if (error || !data?.url) return error?.message ?? failed;
    const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
    if (result.type !== 'success') return null; // closed the window
    const code = new URL(result.url).searchParams.get('code');
    if (!code) return failed;
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
    return exchangeError ? exchangeError.message : null;
  } catch {
    return "Couldn't reach the server. Check your connection and try again.";
  }
}
