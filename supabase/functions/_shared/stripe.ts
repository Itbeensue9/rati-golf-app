// Small helpers shared by the Stripe functions. No Stripe SDK needed: we call the REST API directly.
import { createClient } from 'npm:@supabase/supabase-js@2';

export const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

/** Calls the Stripe API with form-encoded params. Throws on errors. */
export async function stripe(path: string, params?: Record<string, string>, method = params ? 'POST' : 'GET') {
  const key = Deno.env.get('STRIPE_SECRET_KEY');
  if (!key) throw new Error('STRIPE_SECRET_KEY is not set');
  const url = `https://api.stripe.com/v1/${path}`;
  const res = await fetch(method === 'GET' && params ? `${url}?${new URLSearchParams(params)}` : url, {
    method,
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: method === 'POST' && params ? new URLSearchParams(params) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error?.message ?? `Stripe error ${res.status}`);
  return data;
}

/** A Supabase client with full access (bypasses Row Level Security). Server only. */
export function adminClient() {
  const url = Deno.env.get('SUPABASE_URL')!;
  let key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  const keys = Deno.env.get('SUPABASE_SECRET_KEYS');
  if (keys) key = JSON.parse(keys).default ?? key;
  return createClient(url, key, { auth: { persistSession: false } });
}

/** The signed-in user who called this function, or null. */
export async function callerFrom(req: Request) {
  const token = req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return null;
  const { data } = await adminClient().auth.getUser(token);
  return data.user ?? null;
}

/** Where to send people back to after Stripe. Only our own site is allowed. */
export function returnUrl(origin: string | null, path: string) {
  const allowed = ['https://stripeysociety.com', 'https://www.stripeysociety.com'];
  const base = origin && (allowed.includes(origin) || origin.endsWith('.stripeysociety.pages.dev')) ? origin : allowed[0];
  return `${base}${path}`;
}
