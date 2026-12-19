-- Welcome questionnaire: every new member answers it once after signing up.
-- The answers can hold private things (injuries, notes for the coach), so they live in
-- their own table that only the member and the coach can read, not on the public profile.
alter table public.profiles add column onboarded_at timestamptz;

-- Members who joined before this change have already set up their profile.
update public.profiles set onboarded_at = created_at where onboarded_at is null;

create table public.member_questionnaires (
  user_id uuid primary key references auth.users (id) on delete cascade default auth.uid(),
  answers jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.member_questionnaires enable row level security;

create policy "own questionnaire" on public.member_questionnaires for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "coach reads questionnaires" on public.member_questionnaires for select to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_coach));

grant select, insert, update on public.member_questionnaires to authenticated;
