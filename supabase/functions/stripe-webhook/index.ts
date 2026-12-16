// Stripe tells us here when a membership starts, renews, changes or ends.
// Turn OFF "Verify JWT" for this function: Stripe signs its requests instead (checked below).
import { adminClient, stripe } from '../_shared/stripe.ts';

const enc = new TextEncoder();

/** Checks the Stripe-Signature header (HMAC-SHA256 of "timestamp.body"). */
async function verify(body: string, header: string | null, secret: string) {
  if (!header) return false;
  const parts = Object.fromEntries(header.split(',').map((p) => p.split('=') as [string, string]));
  const sigs = header.split(',').filter((p) => p.startsWith('v1=')).map((p) => p.slice(3));
  const t = Number(parts.t);
  if (!t || Math.abs(Date.now() / 1000 - t) > 300) return false;
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(`${t}.${body}`)));
  const expected = Array.from(mac, (b) => b.toString(16).padStart(2, '0')).join('');
  return sigs.some((s) => s.length === expected.length && timingSafeEqual(s, expected));
}

function timingSafeEqual(a: string, b: string) {
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Saves the latest state of a Stripe subscription to the memberships table. */
async function saveSubscription(sub: any) {
  const userId = sub.metadata?.user_id;
  if (!userId) return console.warn('Subscription without user_id', sub.id);
  const item = sub.items?.data?.[0];
  const periodEnd = item?.current_period_end ?? sub.current_period_end;
  const { error } = await adminClient().from('memberships').upsert({
    user_id: userId,
    status: sub.status,
    plan: sub.metadata?.plan ?? item?.price?.lookup_key ?? null,
    stripe_customer_id: typeof sub.customer === 'string' ? sub.customer : sub.customer?.id,
    stripe_subscription_id: sub.id,
    current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error(error.message);
}

Deno.serve(async (req) => {
  const secret = Deno.env.get('STRIPE_WEBHOOK_SECRET');
  const body = await req.text();
  if (!secret || !(await verify(body, req.headers.get('stripe-signature'), secret))) {
    return new Response('Bad signature', { status: 400 });
  }
  const event = JSON.parse(body);
  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const s = event.data.object;
        if (s.mode === 'subscription' && s.subscription) {
          await saveSubscription(await stripe(`subscriptions/${s.subscription}`));
        }
        break;
      }
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted':
        // Always re-read from Stripe so events arriving out of order can't save stale data.
        await saveSubscription(await stripe(`subscriptions/${event.data.object.id}`));
        break;
    }
    return new Response('ok');
  } catch (e) {
    console.error(e);
    return new Response('Error', { status: 500 }); // Stripe will retry.
  }
});
