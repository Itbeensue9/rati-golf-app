-- Drill check-ins: members say whether a drill worked for them and share a tip.
-- Everyone signed in can read them; you add and remove your own.
create table public.drill_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade default auth.uid(),
  drill_id text not null,
  worked boolean not null,
  body text not null default '',
  created_at timestamptz not null default now()
);

alter table public.drill_reports enable row level security;

create policy "drill reports readable" on public.drill_reports for select to authenticated using (true);
create policy "write own drill reports" on public.drill_reports for insert to authenticated with check (user_id = (select auth.uid()));
create policy "delete own drill reports" on public.drill_reports for delete to authenticated using (user_id = (select auth.uid()));

grant select, insert, delete on public.drill_reports to authenticated;
