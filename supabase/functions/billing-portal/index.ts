// Opens Stripe's customer portal so a member can update their card or cancel.
import { adminClient, callerFrom, cors, json, returnUrl, stripe } from '../_shared/stripe.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const user = await callerFrom(req);
    if (!user) return json({ error: 'Please sign in first.' }, 401);
    const { data } = await adminClient().from('memberships').select('stripe_customer_id').eq('user_id', user.id).maybeSingle();
    if (!data?.stripe_customer_id) return json({ error: 'No membership found.' }, 404);
    const session = await stripe('billing_portal/sessions', {
      customer: data.stripe_customer_id,
      return_url: returnUrl(req.headers.get('origin'), '/profile'),
    });
    return json({ url: session.url });
  } catch (e) {
    console.error(e);
    return json({ error: 'Could not open billing. Please try again.' }, 500);
  }
});
