// The connection to Supabase (accounts + saved data).
// If the two settings below are missing, the app runs in preview mode on sample data,
// exactly like the prototype. See .env.example and supabase/README.md.
import './storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const supabase: SupabaseClient | null =
  url && key
    ? createClient(url, key, {
        auth: {
          storage: localStorage,
          autoRefreshToken: true,
          persistSession: true,
          flowType: 'pkce',
          // On the website, finish an Apple/Google sign-in when the page comes back from it.
          detectSessionInUrl: Platform.OS === 'web',
        },
      })
    : null;

/** True when the app is connected to a real backend. */
export const isLive = !!supabase;

// On phones, only refresh the sign-in while the app is open.
if (supabase && Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}
