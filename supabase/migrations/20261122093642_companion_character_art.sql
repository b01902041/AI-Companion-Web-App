alter table public.companion_buddies
  add column art_path text check (art_path is null or art_path like user_id::text || '/%'),
  add column art_status text not null default 'pending' check (art_status in ('pending','processing','ready','failed')),
  add column art_job uuid,
  add column art_started_at timestamptz;

create table companion_private.image_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index image_usage_user_time on companion_private.image_usage(user_id,created_at);
revoke all on companion_private.image_usage from public,anon,authenticated;

create function companion_private.claim_character_art(buddy_id uuid, job_id uuid)
returns text language plpgsql security definer set search_path = '' as $$
declare b public.companion_buddies; uid uuid := auth.uid();
begin
  if uid is null then raise exception 'Authentication required'; end if;
  perform pg_advisory_xact_lock(hashtextextended(uid::text,42));
  select * into b from public.companion_buddies where id=buddy_id and user_id=uid for update;
  if not found then return 'missing'; end if;
  if b.art_path is not null then return 'ready'; end if;
  if b.art_status='processing' and b.art_started_at > now()-interval '10 minutes' then return 'busy'; end if;
  if (select count(*) from companion_private.image_usage where user_id=uid and created_at>now()-interval '1 hour') >= 3
    or (select count(*) from companion_private.image_usage where user_id=uid and created_at>now()-interval '24 hours') >= 10 then return 'limit'; end if;
  insert into companion_private.image_usage(user_id) values(uid);
  update public.companion_buddies set art_status='processing',art_job=job_id,art_started_at=now() where id=buddy_id;
  return 'claimed';
end $$;
revoke all on function companion_private.claim_character_art(uuid,uuid) from public,anon;
grant execute on function companion_private.claim_character_art(uuid,uuid) to authenticated;
create function public.claim_character_art(buddy_id uuid,job_id uuid)
returns text language sql security invoker set search_path = '' as $$
  select companion_private.claim_character_art(buddy_id,job_id);
$$;
revoke all on function public.claim_character_art(uuid,uuid) from public,anon;
grant execute on function public.claim_character_art(uuid,uuid) to authenticated;
