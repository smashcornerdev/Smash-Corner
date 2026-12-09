-- Phase 2 · Customer accounts (spec §21.1)
-- Customers sign in with Clerk (the same Clerk instance as the admins). Booking as a guest still works.
-- `customers` keeps what Clerk doesn't: the mobile number and the name used on bookings.
-- Orders, class registrations and waitlist entries made while signed in carry the Clerk user id;
-- guest records made with the account's verified email are matched by email.

create table customers (
  user_id text primary key,                            -- Clerk user id
  email text not null check (email = lower(email)),    -- Clerk's verified primary email (kept in sync on sign-in)
  name text not null default '',
  phone text not null default '',
  created_at timestamptz not null default now(),       -- "member since" (the Clerk account's creation time)
  updated_at timestamptz not null default now()
);
create index customers_email_idx on customers (email);
alter table customers enable row level security;

alter table orders add column user_id text;
alter table class_registrations add column user_id text;
alter table waitlist add column user_id text;
create index orders_user_idx on orders (user_id) where user_id is not null;
create index class_regs_user_idx on class_registrations (user_id) where user_id is not null;
create index waitlist_user_idx on waitlist (user_id) where user_id is not null;
