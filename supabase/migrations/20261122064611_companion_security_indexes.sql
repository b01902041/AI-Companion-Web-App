-- The private quota ledger is intentionally inaccessible through the Data API.
create schema companion_private;
revoke all on schema companion_private from public, anon;
grant usage on schema companion_private to authenticated;
alter function public.reserve_companion_chat() set schema companion_private;
create function public.reserve_companion_chat() returns boolean
language sql security invoker set search_path = '' as $$
  select companion_private.reserve_companion_chat();
$$;
revoke all on function public.reserve_companion_chat() from public, anon;
grant execute on function public.reserve_companion_chat() to authenticated;
create policy usage_ledger_private on public.companion_chat_usage
for all to authenticated using (false) with check (false);

create index companion_buddies_owner_idx on public.companion_buddies(user_id, created_at);
create index companion_messages_buddy_owner_idx on public.companion_messages(buddy_id, user_id, created_at, id);
create index companion_memories_owner_idx on public.companion_memories(user_id, buddy_id, created_at);
create index companion_memories_buddy_owner_idx on public.companion_memories(buddy_id, user_id);
create index companion_settings_active_buddy_idx on public.companion_settings(active_id);
