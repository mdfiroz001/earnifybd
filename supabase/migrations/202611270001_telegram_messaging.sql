-- EARNIFY BD Telegram messaging infrastructure
create table if not exists public.telegram_bot_users (
  telegram_user_id bigint primary key,
  chat_id bigint not null,
  username text,
  first_name text,
  is_blocked boolean not null default false,
  started_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.telegram_notification_queue (
  id bigint generated always as identity primary key,
  telegram_user_id bigint,
  chat_id bigint not null,
  event_key text,
  message text not null check (char_length(message) between 1 and 4096),
  status text not null default 'pending' check (status in ('pending','sending','sent','failed')),
  attempts integer not null default 0,
  next_attempt_at timestamptz not null default now(),
  last_error text,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);
create index if not exists telegram_queue_pending_idx
  on public.telegram_notification_queue(status, next_attempt_at, id);
create index if not exists telegram_queue_user_idx
  on public.telegram_notification_queue(telegram_user_id, created_at desc);

create table if not exists public.telegram_broadcast_jobs (
  id bigint generated always as identity primary key,
  admin_telegram_id bigint not null,
  message text not null check (char_length(message) between 1 and 4096),
  recipient_count integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.telegram_event_log (
  id bigint generated always as identity primary key,
  telegram_user_id bigint,
  event_key text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- These tables are accessed only by trusted Edge Functions using service_role.
alter table public.telegram_bot_users enable row level security;
alter table public.telegram_notification_queue enable row level security;
alter table public.telegram_broadcast_jobs enable row level security;
alter table public.telegram_event_log enable row level security;
revoke all on public.telegram_bot_users, public.telegram_notification_queue,
  public.telegram_broadcast_jobs, public.telegram_event_log from anon, authenticated;
grant all on public.telegram_bot_users, public.telegram_notification_queue,
  public.telegram_broadcast_jobs, public.telegram_event_log to service_role;

-- Claim pending notifications safely; concurrent workers won't claim the same row.
create or replace function public.claim_telegram_notifications(p_limit integer default 25)
returns setof public.telegram_notification_queue
language plpgsql security definer set search_path = public
as $$
begin
  return query
  with picked as (
    select id from public.telegram_notification_queue
    where status = 'pending' and next_attempt_at <= now() and attempts < 5
    order by id
    for update skip locked
    limit greatest(1, least(p_limit, 100))
  )
  update public.telegram_notification_queue q
  set status = 'sending', attempts = attempts + 1
  from picked where q.id = picked.id
  returning q.*;
end;
$$;
revoke all on function public.claim_telegram_notifications(integer) from public, anon, authenticated;
grant execute on function public.claim_telegram_notifications(integer) to service_role;

-- Call this from trusted reward/payment/task RPCs only AFTER the business action commits.
create or replace function public.enqueue_telegram_event(
  p_telegram_user_id bigint,
  p_event_key text,
  p_message text,
  p_payload jsonb default '{}'::jsonb
) returns bigint
language plpgsql security definer set search_path = public
as $$
declare v_chat_id bigint; v_id bigint;
begin
  if p_event_key is null or length(p_event_key) > 80 or p_message is null
     or length(p_message) < 1 or length(p_message) > 4096 then
    raise exception 'Invalid Telegram event';
  end if;
  select chat_id into v_chat_id from public.telegram_bot_users
   where telegram_user_id = p_telegram_user_id and not is_blocked;
  insert into public.telegram_event_log(telegram_user_id,event_key,payload)
  values(p_telegram_user_id,p_event_key,coalesce(p_payload,'{}'::jsonb));
  if v_chat_id is null then return null; end if;
  insert into public.telegram_notification_queue(telegram_user_id,chat_id,event_key,message)
  values(p_telegram_user_id,v_chat_id,p_event_key,p_message) returning id into v_id;
  return v_id;
end;
$$;
revoke all on function public.enqueue_telegram_event(bigint,text,text,jsonb) from public, anon, authenticated;
grant execute on function public.enqueue_telegram_event(bigint,text,text,jsonb) to service_role;


-- Queue a broadcast for every currently registered, non-blocked user in one DB operation.
create or replace function public.enqueue_telegram_broadcast(p_admin_telegram_id bigint, p_message text)
returns integer
language plpgsql security definer set search_path = public
as $$
declare v_count integer;
begin
  if p_message is null or length(p_message) < 1 or length(p_message) > 4096 then
    raise exception 'Invalid broadcast message';
  end if;
  insert into public.telegram_notification_queue(telegram_user_id,chat_id,event_key,message)
  select telegram_user_id,chat_id,'admin_broadcast',p_message
  from public.telegram_bot_users where not is_blocked;
  get diagnostics v_count = row_count;
  insert into public.telegram_broadcast_jobs(admin_telegram_id,message,recipient_count)
  values(p_admin_telegram_id,p_message,v_count);
  return v_count;
end;
$$;
revoke all on function public.enqueue_telegram_broadcast(bigint,text) from public, anon, authenticated;
grant execute on function public.enqueue_telegram_broadcast(bigint,text) to service_role;
