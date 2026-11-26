-- LIFE AI cloud conversation storage.
-- Applied to project gilcezshivsvqcylbqoa on 2026-11-26.

create table if not exists public.life_ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'New chat',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists life_ai_conversations_user_updated_idx
  on public.life_ai_conversations (user_id, updated_at desc);

create table if not exists public.life_ai_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.life_ai_conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null check (char_length(content) <= 8000),
  created_at timestamptz not null default now()
);

create index if not exists life_ai_messages_conversation_created_idx
  on public.life_ai_messages (conversation_id, created_at asc);

alter table public.life_ai_conversations enable row level security;
alter table public.life_ai_messages enable row level security;

grant select, insert, update, delete on public.life_ai_conversations to authenticated;
grant select, insert, update, delete on public.life_ai_messages to authenticated;

drop policy if exists "Users manage their own LIFE AI conversations" on public.life_ai_conversations;
create policy "Users manage their own LIFE AI conversations"
  on public.life_ai_conversations
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage their own LIFE AI messages" on public.life_ai_messages;
create policy "Users manage their own LIFE AI messages"
  on public.life_ai_messages
  for all to authenticated
  using (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.life_ai_conversations c
      where c.id = conversation_id and c.user_id = (select auth.uid())
    )
  )
  with check (
    (select auth.uid()) = user_id
    and exists (
      select 1 from public.life_ai_conversations c
      where c.id = conversation_id and c.user_id = (select auth.uid())
    )
  );

alter table public.life_ai_conversations add column if not exists client_id text;
update public.life_ai_conversations set client_id = id::text where client_id is null;
alter table public.life_ai_conversations alter column client_id set not null;
create unique index if not exists life_ai_conversations_user_client_idx
  on public.life_ai_conversations(user_id, client_id);

alter table public.life_ai_messages add column if not exists client_id text;
update public.life_ai_messages set client_id = id::text where client_id is null;
alter table public.life_ai_messages alter column client_id set not null;
create unique index if not exists life_ai_messages_user_client_idx
  on public.life_ai_messages(user_id, client_id);
