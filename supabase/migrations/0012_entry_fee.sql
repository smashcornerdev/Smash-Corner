-- New prices + entry fee (spec §15, v7.53)
-- Tennis ₱1,100 / hour, pickleball ₱700 / hour, plus an entry fee for each player, charged once per booking.
-- The amount per player is ENTRY_FEE in supabase/functions/_shared/site.ts; the fee charged is saved on each booking.
-- Existing holds and bookings keep their price (entry_fee 0). Run this before deploying the website. Safe to run again.

alter table holds add column if not exists entry_fee integer not null default 0;
-- total = court_fee + entry_fee + equipment_fee − discount − reward_discount
alter table bookings add column if not exists entry_fee integer not null default 0;

update courts set rate = 1100 where type = 'tennis';
update courts set rate = 700 where type = 'pickle';

-- create_hold takes the entry fee. It is last with a default, so the website version before this one keeps working.
drop function if exists create_hold(text, text, date, integer[], integer, jsonb, integer, integer, integer, text, text, text, timestamptz, uuid);
create or replace function create_hold(
  p_session text, p_court text, p_date date, p_hours integer[], p_players integer,
  p_equipment jsonb, p_court_fee integer, p_equipment_fee integer, p_total integer,
  p_name text, p_email text, p_phone text, p_expires timestamptz, p_waitlist_id uuid, p_entry_fee integer default 0
) returns uuid language plpgsql as $$
declare v_id uuid; h integer;
begin
  delete from holds where expires_at <= now();
  if p_waitlist_id is not null then
    delete from slot_locks where waitlist_id = p_waitlist_id;
  end if;
  insert into holds (session_id, court_id, date, hours, players, equipment, court_fee, entry_fee, equipment_fee, total, name, email, phone, waitlist_id, expires_at)
  values (p_session, p_court, p_date, p_hours, p_players, p_equipment, p_court_fee, p_entry_fee, p_equipment_fee, p_total, p_name, p_email, p_phone, p_waitlist_id, p_expires)
  returning id into v_id;
  foreach h in array p_hours loop
    begin
      insert into slot_locks (court_id, date, hour, hold_id) values (p_court, p_date, h, v_id);
    exception when unique_violation then
      raise exception 'slot_taken' using errcode = 'P0001';
    end;
  end loop;
  return v_id;
end $$;
revoke all on function create_hold from public, anon, authenticated;

-- submit_cart copies the entry fee from the hold to the booking
create or replace function submit_cart(
  p_session text, p_name text, p_email text, p_phone text, p_free boolean
) returns uuid language plpgsql as $$
declare v_order uuid; r holds%rowtype; v_booking uuid;
begin
  delete from holds where expires_at <= now();
  if not exists (select 1 from holds where session_id = p_session) then
    raise exception 'cart_empty' using errcode = 'P0001';
  end if;
  insert into orders (name, email, phone, free) values (p_name, p_email, p_phone, p_free) returning id into v_order;
  for r in select * from holds where session_id = p_session order by date, hours[1] loop
    insert into bookings (order_id, court_id, date, hours, players, equipment, court_fee, entry_fee, equipment_fee, total, name, email, phone, waitlist_id)
    values (v_order, r.court_id, r.date, r.hours, r.players, r.equipment, r.court_fee, r.entry_fee, r.equipment_fee, r.total, r.name, r.email, r.phone, r.waitlist_id)
    returning id into v_booking;
    update slot_locks set booking_id = v_booking, hold_id = null where hold_id = r.id;
    if r.waitlist_id is not null then
      update waitlist set status = 'claimed' where id = r.waitlist_id;
    end if;
  end loop;
  delete from holds where session_id = p_session;
  return v_order;
end $$;
revoke all on function submit_cart from public, anon, authenticated;
