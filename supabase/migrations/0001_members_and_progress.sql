-- Stripey Society: accounts, member progress and the community.
-- Run once in Supabase: SQL Editor > New query > paste > Run.
-- Row Level Security is on for every table: members can only change their own rows.

-- One profile per account, created automatically when someone signs up.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default 'New member',
  handicap numeric,
  typical_miss text not null default '',
  is_coach boolean not null default false,
  avatar_color text not null default '#C9A96E',
  created_at timestamptz not null default now()
);

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(nullif(split_part(new.email, '@', 1), ''), 'New member'));
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Lessons a member has watched.
create table public.lesson_progress (
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  lesson_id text not null,
  watched_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

-- Drills a member has finished, and the days they practised (for the streak).
create table public.drill_completions (
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  drill_id text not null,
  completed_at timestamptz not null default now(),
  primary key (user_id, drill_id)
);

create table public.practice_days (
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  day date not null,
  primary key (user_id, day)
);

-- Community: questions, answers and upvotes (the app switches to these in the next step).
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles (id) on delete cascade default auth.uid(),
  category_id text not null,
  title text not null,
  body text not null default '',
  has_swing_video boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.answers (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade default auth.uid(),
  body text not null,
  linked_lesson_id text,
  created_at timestamptz not null default now()
);

create table public.votes (
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  target_id uuid not null, -- a post or an answer
  primary key (user_id, target_id)
);

alter table public.profiles enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.drill_completions enable row level security;
alter table public.practice_days enable row level security;
alter table public.posts enable row level security;
alter table public.answers enable row level security;
alter table public.votes enable row level security;

-- Profiles: any signed-in member can see names; you can only edit your own, and never make yourself coach.
create policy "profiles readable" on public.profiles for select to authenticated using (true);
create policy "edit own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Only you, in the Supabase dashboard, can make someone the coach.
create function public.keep_coach_flag() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.is_coach is distinct from old.is_coach and current_user = 'authenticated' then
    new.is_coach := old.is_coach;
  end if;
  return new;
end $$;

create trigger profiles_keep_coach_flag
  before update on public.profiles
  for each row execute function public.keep_coach_flag();

-- Your own progress only.
create policy "own lesson progress" on public.lesson_progress for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own drills" on public.drill_completions for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own practice days" on public.practice_days for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Community: everyone signed in can read; you post, edit and delete as yourself.
create policy "posts readable" on public.posts for select to authenticated using (true);
create policy "write own posts" on public.posts for insert to authenticated with check (author_id = (select auth.uid()));
create policy "edit own posts" on public.posts for update to authenticated using (author_id = (select auth.uid()));
create policy "delete own posts" on public.posts for delete to authenticated using (author_id = (select auth.uid()));

create policy "answers readable" on public.answers for select to authenticated using (true);
create policy "write own answers" on public.answers for insert to authenticated with check (author_id = (select auth.uid()));
create policy "edit own answers" on public.answers for update to authenticated using (author_id = (select auth.uid()));
create policy "delete own answers" on public.answers for delete to authenticated using (author_id = (select auth.uid()));

create policy "votes readable" on public.votes for select to authenticated using (true);
create policy "own votes" on public.votes for insert to authenticated with check (user_id = (select auth.uid()));
create policy "remove own votes" on public.votes for delete to authenticated using (user_id = (select auth.uid()));

-- New Supabase projects no longer expose new tables to the app automatically,
-- so allow the signed-in app to reach these tables (the policies above still decide which rows).
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.lesson_progress, public.drill_completions, public.practice_days to authenticated;
grant select, insert, update, delete on public.posts, public.answers to authenticated;
grant select, insert, delete on public.votes to authenticated;
