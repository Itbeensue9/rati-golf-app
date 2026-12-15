// Starts a Stripe Checkout for the signed-in member and returns its URL.
// Body: { plan: 'monthly' | 'yearly' }. Waitlist members get the founding price on monthly automatically.
import { adminClient, callerFrom, cors, json, returnUrl, stripe } from '../_shared/stripe.ts';

// Founding offer: $19/month for life, for waitlist members only, first 100, until Jan 31 (Chicago time).
const FOUNDING_LIMIT = 100;
const FOUNDING_ENDS = new Date('2027-02-01T06:00:00Z');

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const user = await callerFrom(req);
    if (!user?.email) return json({ error: 'Please sign in first.' }, 401);
    const { plan } = await req.json().catch(() => ({ plan: 'monthly' }));
    const db = adminClient();

    // Founding price ($19/month for life) for anyone who joined the waitlist.
    let lookupKey = plan === 'yearly' ? 'yearly' : 'monthly';
    if (lookupKey === 'monthly' && Date.now() < FOUNDING_ENDS.getTime()) {
      const { data } = await db.from('waitlist').select('email').ilike('email', user.email.replace(/[\\%_]/g, (c) => '\\' + c)).maybeSingle();
      const { count } = await db.from('memberships').select('user_id', { count: 'exact', head: true })
        .eq('plan', 'founding_monthly').in('status', ['active', 'trialing', 'past_due']);
      if (data && (count ?? 0) < FOUNDING_LIMIT) lookupKey = 'founding_monthly';
    }
    const prices = await stripe('prices', { 'lookup_keys[]': lookupKey, active: 'true' }, 'GET');
    const price = prices.data?.[0];
    if (!price) throw new Error(`No Stripe price with lookup key ${lookupKey}`);

    // Reuse the member's Stripe customer if they've paid before.
    const { data: existing } = await db.from('memberships').select('stripe_customer_id, status').eq('user_id', user.id).maybeSingle();
    if (existing && ['active', 'trialing', 'past_due'].includes(existing.status)) {
      return json({ error: 'You already have a membership.' }, 409);
    }

    const origin = req.headers.get('origin');
    const params: Record<string, string> = {
      mode: 'subscription',
      'line_items[0][price]': price.id,
      'line_items[0][quantity]': '1',
      client_reference_id: user.id,
      'subscription_data[metadata][user_id]': user.id,
      'subscription_data[metadata][plan]': lookupKey,
      allow_promotion_codes: 'true',
      success_url: returnUrl(origin, '/?joined=1'),
      cancel_url: returnUrl(origin, '/paywall'),
    };
    if (existing?.stripe_customer_id) params.customer = existing.stripe_customer_id;
    else params.customer_email = user.email;

    const session = await stripe('checkout/sessions', params);
    return json({ url: session.url, plan: lookupKey });
  } catch (e) {
    console.error(e);
    return json({ error: 'Could not start checkout. Please try again.' }, 500);
  }
});
