// Paying for a membership through Stripe Checkout.
// Website: the page goes to Stripe and comes back. iPhone (US App Store, which allows linking
// to your own checkout): Stripe opens in the browser, and the app re-checks the membership
// when the member returns. Android keeps its "coming soon" note until Google Play billing.
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';
import { supabase } from './supabase';

export type Plan = 'monthly' | 'yearly';

/** True where Stripe checkout is offered (website and iPhone, when connected to Supabase). */
export const webCheckoutAvailable = (Platform.OS === 'web' || Platform.OS === 'ios') && !!supabase;

async function openFrom(fn: string, body?: object) {
  if (!supabase) throw new Error('Not connected.');
  const { data, error } = await supabase.functions.invoke(fn, { body: body ?? {} });
  if (error || !data?.url) {
    let message = 'Something went wrong. Please try again.';
    try {
      const detail = await (error as { context?: Response })?.context?.json();
      if (detail?.error) message = detail.error;
    } catch {}
    throw new Error(data?.error ?? message);
  }
  if (Platform.OS === 'web') {
    window.location.assign(data.url);
  } else {
    // Resolves when the member closes the browser; the app re-checks membership on return.
    await WebBrowser.openBrowserAsync(data.url);
  }
}

/** Sends the signed-in member to Stripe to pay. */
export const startCheckout = (plan: Plan) => openFrom('create-checkout', { plan });

/** Opens Stripe's page to change card or cancel. */
export const openBillingPortal = () => openFrom('billing-portal');
