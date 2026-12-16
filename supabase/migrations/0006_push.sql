-- Push notifications.
-- Each phone that allows notifications saves its Expo push token here.
-- When someone answers a question, the database itself sends a push to the person who asked
-- (through Expo's push service), so nobody has to run a separate server.
create extension if not exists pg_net with schema extensions;

create table public.push_tokens (
  token text primary key,
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  platform text not null default '',
  updated_at timestamptz not null default now()
);

alter table public.push_tokens enable row level security;

-- Members only ever see and change their own phones' tokens.
create policy "own push tokens" on public.push_tokens for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

grant select, insert, update, delete on public.push_tokens to authenticated;

-- When an answer is posted, push it to the question's author (not when you answer your own question).
create function public.push_new_answer() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  asker uuid;
  question text;
  who text;
  coach boolean;
  messages jsonb;
begin
  select p.author_id, p.title into asker, question from public.posts p where p.id = new.post_id;
  if asker is null or asker = new.author_id then
    return new;
  end if;
  select pr.name, pr.is_coach into who, coach from public.profiles pr where pr.id = new.author_id;

  select jsonb_agg(jsonb_build_object(
           'to', t.token,
           'title', case when coach then 'Coach Rati answered your question' else coalesce(who, 'A member') || ' answered your question' end,
           'body', question,
           'sound', 'default',
           'data', jsonb_build_object('href', '/post/' || new.post_id)))
    into messages
    from public.push_tokens t
   where t.user_id = asker;

  if messages is not null then
    perform net.http_post(
      url := 'https://exp.host/--/api/v2/push/send',
      body := messages,
      headers := '{"Content-Type": "application/json", "Accept": "application/json"}'::jsonb
    );
  end if;
  return new;
end $$;

create trigger answers_push_to_asker
  after insert on public.answers
  for each row execute function public.push_new_answer();
