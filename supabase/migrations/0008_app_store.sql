-- What Apple and Google require before the app can be listed:
-- 1. Members can delete their account from inside the app.
-- 2. Members can report posts and answers, and block other members (community safety, App Store guideline 1.2).

-- 1. Delete my account. Removes the sign-in and, through the "on delete cascade" links,
--    the profile, progress, questionnaire, posts, answers, votes, check-ins and push tokens.
create function public.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- 2a. Reports. Members can file them; only the coach can read them (Table Editor > content_reports).
create table public.content_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references auth.users (id) on delete set null default auth.uid(),
  target_type text not null check (target_type in ('post', 'answer', 'drill_report')),
  target_id uuid not null,
  reason text not null default '',
  created_at timestamptz not null default now()
);

alter table public.content_reports enable row level security;

create policy "file a report" on public.content_reports for insert to authenticated
  with check (reporter_id = (select auth.uid()));
create policy "coach reads reports" on public.content_reports for select to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_coach));

grant insert, select on public.content_reports to authenticated;

-- The coach can remove anything that breaks the community rules.
create policy "coach removes posts" on public.posts for delete to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_coach));
create policy "coach removes answers" on public.answers for delete to authenticated
  using (exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_coach));
grant delete on public.posts, public.answers to authenticated;

-- 2b. Blocks. A member never sees posts, answers or check-ins from someone they blocked.
create table public.blocked_members (
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  blocked_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, blocked_id)
);

alter table public.blocked_members enable row level security;

create policy "own blocks" on public.blocked_members for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

grant select, insert, delete on public.blocked_members to authenticated;
