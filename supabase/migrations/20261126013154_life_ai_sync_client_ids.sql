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
