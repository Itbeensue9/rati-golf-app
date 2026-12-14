-- Waitlist for the stripeysociety.com coming-soon page.
-- Anyone can add their email; nobody can read the list from the website.
-- You see it in Supabase: Table Editor > waitlist (or export it as CSV).
create table public.waitlist (
  email text primary key check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and length(email) <= 254),
  source text not null default 'coming-soon' check (length(source) <= 40),
  created_at timestamptz not null default now()
);

alter table public.waitlist enable row level security;

create policy "anyone can join the waitlist" on public.waitlist
  for insert to anon, authenticated with check (true);

-- Allow adding to the waitlist only (no reading, editing or deleting from the website).
grant insert on public.waitlist to anon, authenticated;
