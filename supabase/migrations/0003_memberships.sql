-- Paid memberships, kept up to date by Stripe (the stripe-webhook function).
-- Members can see their own row; only the server (Stripe webhook) can change it.
create table public.memberships (
  user_id uuid primary key references auth.users (id) on delete cascade,
  status text not null default 'none', -- Stripe subscription status: active, trialing, past_due, canceled...
  plan text, -- monthly, yearly or founding_monthly
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  current_period_end timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.memberships enable row level security;

create policy "see own membership" on public.memberships for select to authenticated
  using (user_id = (select auth.uid()));

grant select on public.memberships to authenticated;
