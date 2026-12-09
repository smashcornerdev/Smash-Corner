-- Phase 2 · Loyalty rewards (spec §21.3)
-- Super-admins create rewards in Management → Loyalty Rewards. Each reward is earned after a number of completed court bookings
-- (approved and its time has passed) made while signed in to a customer account, and gives free court hours, % off, a fixed ₱ off,
-- or free equipment rental on one court booking checkout. A reward can be earned once, or again every N completed bookings.
-- A use is recorded when the request is sent and is given back if every booking it took money off is rejected, unpaid or cancelled.

create table loyalty_rewards (
  id uuid primary key default gen_random_uuid(),
  branch_id text not null references branches(id) default 'qc',
  label text not null check (char_length(label) between 1 and 60),  -- shown to customers, e.g. "10-booking free hour"
  bookings_needed integer not null check (bookings_needed between 1 and 500),
  kind text not null check (kind in ('hours', 'percent', 'amount', 'equipment')),
  value integer check (value > 0),                                   -- hours, % (1–100) or ₱; null for free equipment
  max_discount integer check (max_discount > 0),                     -- percent rewards only; null = no cap
  repeats boolean not null default false,                            -- earned again every `bookings_needed` completed bookings
  active boolean not null default true,
  deleted boolean not null default false,
  created_by text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((kind = 'equipment') = (value is null)),
  check (kind <> 'percent' or value <= 100),
  check (kind <> 'hours' or value <= 15),
  check (kind = 'percent' or max_discount is null)
);
alter table loyalty_rewards enable row level security;

-- one row per use: an order of court bookings (null for the moment between reserving the use and the request being saved)
create table reward_redemptions (
  id uuid primary key default gen_random_uuid(),
  reward_id uuid not null references loyalty_rewards(id),
  user_id text not null,
  order_id uuid references orders(id),
  discount integer not null check (discount >= 0),
  created_at timestamptz not null default now()
);
create index reward_redemptions_reward_idx on reward_redemptions (reward_id);
create index reward_redemptions_user_idx on reward_redemptions (user_id);
alter table reward_redemptions enable row level security;

alter table orders add column reward_id uuid references loyalty_rewards(id), add column reward_label text,
  add column reward_discount integer not null default 0;
-- this booking's share of the reward; total = court_fee + equipment_fee − discount − reward_discount
alter table bookings add column reward_discount integer not null default 0;

-- uses with whether they still count: given back once every booking the reward took money off is rejected, unpaid or cancelled
create view reward_uses with (security_invoker = true) as
select r.*,
  case when r.order_id is null then true
    else exists (select 1 from bookings b where b.order_id = r.order_id and b.reward_discount > 0 and b.status not in ('rejected', 'unpaid', 'cancelled'))
  end as live
from reward_redemptions r;

-- completed court bookings of an account: made while signed in, approved, and the last hour has ended (Manila time)
create function loyalty_completed(p_user text) returns integer language sql stable as $$
  select count(*)::int from bookings b join orders o on o.id = b.order_id
  where o.user_id = p_user and b.status = 'approved'
    and ((b.date + make_interval(hours => (select max(h) from unnest(b.hours) h) + 1)) at time zone 'Asia/Manila') <= now()
$$;
revoke all on function loyalty_completed from public, anon, authenticated;

-- Reserve a use. The customer's row is locked, so two checkouts can't both take the same reward.
create function redeem_reward(p_reward uuid, p_user text, p_discount integer)
returns uuid language plpgsql as $$
declare r loyalty_rewards%rowtype; v_done integer; v_earned integer; v_used integer; v_id uuid;
begin
  perform 1 from customers where user_id = p_user for update;
  if not found then raise exception 'reward_unavailable' using errcode = 'P0001'; end if;
  select * into r from loyalty_rewards where id = p_reward;
  if not found or r.deleted or not r.active then raise exception 'reward_unavailable' using errcode = 'P0001'; end if;
  v_done := loyalty_completed(p_user);
  v_earned := case when r.repeats then v_done / r.bookings_needed when v_done >= r.bookings_needed then 1 else 0 end;
  select count(*) into v_used from reward_uses where reward_id = p_reward and user_id = p_user and live;
  if v_used >= v_earned then raise exception 'reward_used' using errcode = 'P0001'; end if;
  insert into reward_redemptions (reward_id, user_id, discount) values (p_reward, p_user, p_discount) returning id into v_id;
  return v_id;
end $$;
revoke all on function redeem_reward from public, anon, authenticated;
