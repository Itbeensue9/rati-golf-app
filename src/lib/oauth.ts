// "Continue with Apple / Google" on the website.
// The page goes to Apple or Google, then comes back and Supabase finishes the sign-in
// (detectSessionInUrl in supabase.ts).
import { supabase } from './supabase';

export type Provider = 'apple' | 'google';

export async function signInWithProvider(provider: Provider): Promise<string | null> {
  if (!supabase) return 'Sign-in is not connected yet.';
  const { error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo: window.location.origin },
  });
  return error ? error.message : null;
}

/** The native Apple button only exists on iPhone. */
export const nativeAppleAvailable = async () => false;
