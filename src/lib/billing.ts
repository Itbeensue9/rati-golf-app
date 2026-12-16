// Paying for a membership on the website, through Stripe Checkout.
// Phones will use App Store / Google Play billing instead (coming with RevenueCat).
import { Platform } from 'react-native';
import { supabase } from './supabase';

export type Plan = 'monthly' | 'yearly';

/** True where Stripe checkout is offered (the website, when connected to Supabase). */
export const webCheckoutAvailable = Platform.OS === 'web' && !!supabase;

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
  window.location.assign(data.url);
}

/** Sends the signed-in member to Stripe to pay. */
export const startCheckout = (plan: Plan) => openFrom('create-checkout', { plan });

/** Opens Stripe's page to change card or cancel. */
export const openBillingPortal = () => openFrom('billing-portal');
