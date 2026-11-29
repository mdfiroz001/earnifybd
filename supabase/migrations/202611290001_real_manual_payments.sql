-- EARNIFY BD production users, balances and manual bKash/Nagad payments
create extension if not exists pgcrypto;

create table if not exists public.earnify_users (
  telegram_user_id bigint primary key,
  username text,
  first_name text,
  balance_coins numeric(20,4) not null default 0 check (balance_coins >= 0),
  locked_coins numeric(20,4) not null default 0 check (locked_coins >= 0),
  lifetime_earned numeric(20,4) not null default 0 check (lifetime_earned >= 0),
  referral_code text not null unique,
  referred_by bigint references public.earnify_users(telegram_user_id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.earnify_transactions (
  id uuid primary key default gen_random_uuid(),
  telegram_user_id bigint not null references public.earnify_users(telegram_user_id),
  kind text not null check (kind in ('deposit','withdrawal','mining','task','bonus','referral','quiz','game','admin_adjustment')),
  status text not null default 'pending' check (status in ('pending','approved','rejected','completed')),
  coins numeric(20,4) not null default 0,
  fiat_amount numeric(14,2),
  payment_method text check (payment_method in ('bkash','nagad')),
  sender_number text,
  receiver_number text,
  transaction_code text,
  note text,
  metadata jsonb not null default '{}'::jsonb,
  reviewed_by bigint,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create unique index if not exists earnify_payment_code_unique on public.earnify_transactions(lower(transaction_code)) where transaction_code is not null;
create index if not exists earnify_transactions_user_idx on public.earnify_transactions(telegram_user_id, created_at desc);
create index if not exists earnify_transactions_pending_idx on public.earnify_transactions(status, kind, created_at desc);

create table if not exists public.earnify_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
insert into public.earnify_settings(key,value) values
 ('payment', '{"bkash":"01321690069","nagad":"01618632605","minDeposit":200,"minWithdrawal":100,"coinsPerTaka":1000,"withdrawalChargePercent":10}'::jsonb),
 ('features', '{"tasks":true,"mining":true,"bonus":true,"referral":true,"games":true,"quiz":true,"premium":false}'::jsonb)
on conflict (key) do update set value=excluded.value, updated_at=now();

create table if not exists public.earnify_admin_audit (
  id bigint generated always as identity primary key,
  admin_telegram_id bigint not null,
  action text not null,
  transaction_id uuid,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.earnify_users enable row level security;
alter table public.earnify_transactions enable row level security;
alter table public.earnify_settings enable row level security;
alter table public.earnify_admin_audit enable row level security;
revoke all on public.earnify_users, public.earnify_transactions, public.earnify_settings, public.earnify_admin_audit from anon, authenticated;
grant all on public.earnify_users, public.earnify_transactions, public.earnify_settings, public.earnify_admin_audit to service_role;

create or replace function public.create_withdrawal_request(p_user_id bigint, p_coins numeric, p_fiat_amount numeric, p_method text, p_receiver text, p_note text default null)
returns uuid language plpgsql security definer set search_path=public as $$
declare u public.earnify_users; v_id uuid;
begin
  if p_coins <= 0 or p_fiat_amount < 100 or p_method not in ('bkash','nagad') then raise exception 'Invalid withdrawal request'; end if;
  update public.earnify_users set balance_coins=balance_coins-p_coins, locked_coins=locked_coins+p_coins, updated_at=now()
    where telegram_user_id=p_user_id and balance_coins >= p_coins returning * into u;
  if not found then raise exception 'Insufficient available balance'; end if;
  insert into public.earnify_transactions(telegram_user_id,kind,status,coins,fiat_amount,payment_method,receiver_number,note)
    values(p_user_id,'withdrawal','pending',p_coins,p_fiat_amount,p_method,p_receiver,p_note) returning id into v_id;
  return v_id;
end; $$;
revoke all on function public.create_withdrawal_request(bigint,numeric,numeric,text,text,text) from public,anon,authenticated;
grant execute on function public.create_withdrawal_request(bigint,numeric,numeric,text,text,text) to service_role;

create or replace function public.review_manual_payment(p_transaction_id uuid, p_admin_id bigint, p_approve boolean, p_note text default null)
returns jsonb language plpgsql security definer set search_path=public as $$
declare t public.earnify_transactions; u public.earnify_users; result jsonb;
begin
  select * into t from public.earnify_transactions where id=p_transaction_id for update;
  if not found then raise exception 'Transaction not found'; end if;
  if t.status <> 'pending' then raise exception 'Transaction already reviewed'; end if;
  if t.kind='deposit' and p_approve then
    update public.earnify_users set balance_coins=balance_coins+t.coins, lifetime_earned=lifetime_earned+t.coins, updated_at=now() where telegram_user_id=t.telegram_user_id returning * into u;
  elsif t.kind='withdrawal' and p_approve then
    update public.earnify_users set locked_coins=greatest(0,locked_coins-t.coins), updated_at=now() where telegram_user_id=t.telegram_user_id returning * into u;
  elsif t.kind='withdrawal' and not p_approve then
    update public.earnify_users set locked_coins=greatest(0,locked_coins-t.coins), balance_coins=balance_coins+t.coins, updated_at=now() where telegram_user_id=t.telegram_user_id returning * into u;
  end if;
  update public.earnify_transactions set status=case when p_approve then 'approved' else 'rejected' end, note=coalesce(p_note,note), reviewed_by=p_admin_id, reviewed_at=now() where id=t.id returning * into t;
  insert into public.earnify_admin_audit(admin_telegram_id,action,transaction_id,payload) values(p_admin_id,case when p_approve then 'approve_payment' else 'reject_payment' end,t.id,jsonb_build_object('note',p_note));
  return jsonb_build_object('transaction',to_jsonb(t),'user',to_jsonb(u));
end; $$;
revoke all on function public.review_manual_payment(uuid,bigint,boolean,text) from public,anon,authenticated;
grant execute on function public.review_manual_payment(uuid,bigint,boolean,text) to service_role;
