-- Run once in a new Supabase project's SQL editor, or with supabase db push.
create table public.companion_buddies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  name text not null check (length(trim(name)) between 1 and 24),
  personality text not null check (length(personality) between 1 and 600),
  photo_path text not null check (photo_path like user_id::text || '/%'),
  state jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (id, user_id)
);
create table public.companion_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  buddy_id uuid not null,
  role text not null check (role in ('user', 'assistant')),
  content text not null default '' check (length(content) <= 4000),
  photo_path text check (photo_path like user_id::text || '/%'),
  reply_to uuid unique references public.companion_messages(id),
  created_at timestamptz not null default now(),
  foreign key (buddy_id, user_id) references public.companion_buddies(id, user_id) on delete cascade,
  check (length(trim(content)) > 0 or photo_path is not null)
);
create index on public.companion_messages (user_id, buddy_id, created_at);
create table public.companion_memories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  buddy_id uuid not null,
  content text not null check (length(trim(content)) between 1 and 500),
  created_at timestamptz not null default now(),
  foreign key (buddy_id, user_id) references public.companion_buddies(id, user_id) on delete cascade
);
create table public.companion_settings (
  user_id uuid primary key references auth.users on delete cascade default auth.uid(),
  background text not null default 'sunny' check (background in ('sunny', 'sage')),
  active_id uuid references public.companion_buddies on delete set null
);
-- Only the quota function may write this ledger. Counts attempts, including failures.
create table public.companion_chat_usage (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users on delete cascade,
  created_at timestamptz not null default now()
);
create index on public.companion_chat_usage (user_id, created_at);

alter table public.companion_buddies enable row level security;
alter table public.companion_messages enable row level security;
alter table public.companion_memories enable row level security;
alter table public.companion_settings enable row level security;
alter table public.companion_chat_usage enable row level security;
create policy own_buddies on public.companion_buddies for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy own_messages on public.companion_messages for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy own_memories on public.companion_memories for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy own_settings on public.companion_settings for all to authenticated using ((select auth.uid()) = user_id) with check (
  (select auth.uid()) = user_id and (active_id is null or exists(select 1 from public.companion_buddies b where b.id = active_id and b.user_id = (select auth.uid())))
);
grant select, insert, update, delete on public.companion_buddies, public.companion_messages, public.companion_memories, public.companion_settings to authenticated;
revoke all on public.companion_chat_usage from anon, authenticated;

create function public.reserve_companion_chat() returns boolean
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then return false; end if;
  perform pg_advisory_xact_lock(hashtextextended(uid::text, 0));
  if (select count(*) from public.companion_chat_usage where user_id = uid and created_at > now() - interval '24 hours') >= 80
     or (select count(*) from public.companion_chat_usage where user_id = uid and created_at > now() - interval '1 minute') >= 5 then
    return false;
  end if;
  insert into public.companion_chat_usage(user_id) values (uid);
  return true;
end $$;
revoke all on function public.reserve_companion_chat() from public, anon;
grant execute on function public.reserve_companion_chat() to authenticated;

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('companion-photos', 'companion-photos', false, 5242880, array['image/jpeg','image/png','image/webp']);
create policy own_photos_read on storage.objects for select to authenticated using (bucket_id = 'companion-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy own_photos_upload on storage.objects for insert to authenticated with check (bucket_id = 'companion-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy own_photos_delete on storage.objects for delete to authenticated using (bucket_id = 'companion-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Save the reply and friendship progress in one transaction. A retry never awards XP twice.
create function public.complete_companion_reply(message_id uuid, reply_text text)
returns public.companion_messages language plpgsql security invoker set search_path = '' as $$
declare msg public.companion_messages; buddy public.companion_buddies; result public.companion_messages; xp integer; level integer;
begin
  select * into msg from public.companion_messages where id = message_id and user_id = auth.uid() and role = 'user';
  if not found then raise exception 'Message not found'; end if;
  select * into buddy from public.companion_buddies where id = msg.buddy_id and user_id = auth.uid() for update;
  if not found then raise exception 'Buddy not found'; end if;
  select * into result from public.companion_messages where reply_to = message_id;
  if found then return result; end if;
  insert into public.companion_messages(user_id,buddy_id,role,content,reply_to)
  values(auth.uid(),msg.buddy_id,'assistant',reply_text,message_id) returning * into result;
  xp := coalesce((buddy.state->>'friendshipXP')::integer,0) + 4;
  level := coalesce((buddy.state->>'friendshipLevel')::integer,1);
  update public.companion_buddies set state = buddy.state || jsonb_build_object('friendshipXP',xp % 100,'friendshipLevel',level + xp / 100) where id = buddy.id;
  return result;
end $$;
revoke all on function public.complete_companion_reply(uuid,text) from public, anon;
grant execute on function public.complete_companion_reply(uuid,text) to authenticated;

create function public.limit_companion_memories() returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  perform 1 from public.companion_buddies where id = new.buddy_id for update;
  if (select count(*) from public.companion_memories where buddy_id = new.buddy_id) >= 50 then
    raise exception 'This buddy already has 50 saved memories';
  end if;
  return new;
end $$;
create trigger companion_memory_limit before insert on public.companion_memories for each row execute function public.limit_companion_memories();
