-- Phase 2 · Promo codes (spec §21.4)
-- Super-admins create discount codes in Management → Promo Codes; customers type them at checkout (court bookings and
-- class / event registration). Each code has its discount (% off with an optional cap, or a fixed ₱ amount), what it can be
-- used for, who can use it (everyone, or only customers signed in to an account), which days of the week it applies to (the day
-- played), an optional minimum spend, a validity window, a total usage limit, a per-customer limit and an active switch.
-- A use is recorded when the request is sent; it stops counting toward the limits once everything it paid for is rejected or unpaid.

create table promo_codes (
  id uuid primary key default gen_random_uuid(),
  branch_id text not null references branches(id) default 'qc',
  code text not null check (code ~ '^[A-Z0-9-]{3,20}$'),
  label text not null default '',                                  -- shown to customers, e.g. "Weekend 20% off"
  kind text not null check (kind in ('percent', 'amount')),
  value integer not null check (value > 0),                        -- % (1–100) or ₱
  max_discount integer check (max_discount > 0),                   -- percent codes only; null = no cap
  applies_to text not null default 'both' check (applies_to in ('court', 'class', 'both')),
  audience text not null default 'everyone' check (audience in ('everyone', 'accounts')),
  days integer[] check (days is null or (cardinality(days) between 1 and 6 and days <@ array[0,1,2,3,4,5,6])), -- 0 = Sun; null = every day
  min_spend integer check (min_spend > 0),
  starts_on date not null default ((now() at time zone 'Asia/Manila')::date),
  ends_on date check (ends_on is null or ends_on >= starts_on),    -- null = no end date
  max_uses integer check (max_uses > 0),                           -- how many times in total; null = unlimited
  per_customer integer not null default 1 check (per_customer between 1 and 99),
  active boolean not null default true,
  deleted boolean not null default false,
  created_by text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (kind <> 'percent' or value <= 100),
  check (kind = 'percent' or max_discount is null)
);
create unique index promo_codes_code_uq on promo_codes (branch_id, code) where not deleted;
alter table promo_codes enable row level security;

-- one row per use: an order of court bookings, or one class registration (both null for the moment between reserving the use
-- and the request being saved)
create table promo_redemptions (
  id uuid primary key default gen_random_uuid(),
  promo_id uuid not null references promo_codes(id),
  order_id uuid references orders(id),
  reg_id uuid references class_registrations(id),
  email text not null check (email = lower(email)),
  user_id text,
  discount integer not null check (discount >= 0),
  created_at timestamptz not null default now()
);
create index promo_redemptions_promo_idx on promo_redemptions (promo_id);
alter table promo_redemptions enable row level security;

-- uses with whether they still count (not every booking / the registration rejected or unpaid)
create view promo_uses with (security_invoker = true) as
select r.*,
  case
    when r.order_id is not null then exists (select 1 from bookings b where b.order_id = r.order_id and b.status not in ('rejected', 'unpaid'))
    when r.reg_id is not null then exists (select 1 from class_registrations c where c.id = r.reg_id and c.status not in ('rejected', 'unpaid'))
    else true
  end as live
from promo_redemptions r;

alter table orders add column promo_code text, add column discount integer not null default 0;
alter table bookings add column discount integer not null default 0;     -- the order's discount, spread over its bookings
alter table class_registrations add column promo_code text, add column discount integer not null default 0;

-- Reserve a use. The code's row is locked, so two customers can't both take the last use.
create function redeem_promo(p_promo uuid, p_email text, p_user text, p_discount integer)
returns uuid language plpgsql as $$
declare p promo_codes%rowtype; v_today date := (now() at time zone 'Asia/Manila')::date; v_id uuid;
begin
  select * into p from promo_codes where id = p_promo for update;
  if not found or p.deleted or not p.active or v_today < p.starts_on or (p.ends_on is not null and v_today > p.ends_on) then
    raise exception 'promo_unavailable' using errcode = 'P0001';
  end if;
  if p.max_uses is not null and (select count(*) from promo_uses where promo_id = p_promo and live) >= p.max_uses then
    raise exception 'promo_used_up' using errcode = 'P0001';
  end if;
  if (select count(*) from promo_uses where promo_id = p_promo and live
      and (email = lower(p_email) or (p_user is not null and user_id = p_user))) >= p.per_customer then
    raise exception 'promo_already_used' using errcode = 'P0001';
  end if;
  insert into promo_redemptions (promo_id, email, user_id, discount) values (p_promo, lower(p_email), p_user, p_discount) returning id into v_id;
  return v_id;
end $$;
revoke all on function redeem_promo from public, anon, authenticated;
