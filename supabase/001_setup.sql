-- ENRARE database setup.
-- Paste this whole file into Supabase > SQL Editor and press Run, once.
-- It runs as one unit: if anything fails, nothing is changed.
--
-- Security: every table has Row Level Security on and NO policies, and the
-- public roles have no rights. Only our server, using the secret key, gets in.

begin;

-- Folders ------------------------------------------------------------------
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (name = btrim(name) and char_length(name) between 1 and 60),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
create unique index categories_name_key on public.categories (lower(name));

-- Designs (no prices, on purpose) --------------------------------------------
create table public.designs (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[A-Z0-9][A-Z0-9-]{1,19}$'),
  name text not null check (name = btrim(name) and char_length(name) between 1 and 100),
  category_id uuid not null references public.categories (id) on delete restrict,
  weight_9k numeric(7,2) not null check (weight_9k > 0),
  weight_14k numeric(7,2) not null check (weight_14k > 0),
  weight_18k numeric(7,2) not null check (weight_18k > 0),
  diamond_ct numeric(6,2) not null default 0 check (diamond_ct >= 0),
  image_path text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index designs_category_idx on public.designs (category_id);

-- Customers: created by the admin only. Passwords and link codes are stored
-- as one-way hashes, so nobody can read them back, not even from here. --------
create table public.customers (
  id uuid primary key default gen_random_uuid(),
  business_name text not null check (char_length(btrim(business_name)) between 1 and 120),
  mobile text not null unique check (mobile ~ '^[0-9]{10,15}$'),
  password_hash text not null,
  link_hash text not null unique,
  expires_at timestamptz,          -- empty means lifetime access
  revoked_at timestamptz,          -- filled in when the admin blocks access
  created_at timestamptz not null default now()
);

-- Logins in progress. Kept here so access can be cut off immediately. ---------
create table public.sessions (
  token_hash text primary key,
  role text not null check (role in ('admin', 'customer')),
  customer_id uuid references public.customers (id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  check ((role = 'customer') = (customer_id is not null))
);
create index sessions_customer_idx on public.sessions (customer_id);
create index sessions_expires_idx on public.sessions (expires_at);

-- Submitted selections. Items are a copy, so later design edits or deletions
-- never change what the customer submitted. -----------------------------------
create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  number bigint generated always as identity (start with 1001) unique,
  customer_id uuid references public.customers (id) on delete set null,
  business_name text not null,
  mobile text not null,
  items jsonb not null check (
    case when jsonb_typeof(items) = 'array'
      then jsonb_array_length(items) between 1 and 500 else false end
  ),
  created_at timestamptz not null default now()
);
create index submissions_customer_idx on public.submissions (customer_id);
create index submissions_created_idx on public.submissions (created_at desc);

-- Slows down password guessing ------------------------------------------------
create table public.login_attempts (
  id bigint generated always as identity primary key,
  key text not null check (char_length(key) <= 200),
  attempted_at timestamptz not null default now()
);
create index login_attempts_key_idx on public.login_attempts (key, attempted_at);

-- Records one attempt and says whether it is allowed. The lock stops someone
-- from getting extra guesses by sending many at the same moment.
create function public.allow_attempt(p_key text, p_max integer, p_minutes integer)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  used integer;
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_key, 0));
  delete from public.login_attempts
    where attempted_at < pg_catalog.now() - interval '1 day';
  select count(*) into used from public.login_attempts
    where key = p_key
      and attempted_at > pg_catalog.now() - pg_catalog.make_interval(mins => p_minutes);
  if used >= p_max then
    return false;
  end if;
  insert into public.login_attempts (key) values (p_key);
  return true;
end;
$$;

-- Lock everything -------------------------------------------------------------
alter table public.categories enable row level security;
alter table public.designs enable row level security;
alter table public.customers enable row level security;
alter table public.sessions enable row level security;
alter table public.submissions enable row level security;
alter table public.login_attempts enable row level security;

revoke all on public.categories, public.designs, public.customers,
  public.sessions, public.submissions, public.login_attempts
  from public, anon, authenticated;
revoke all on function public.allow_attempt(text, integer, integer)
  from public, anon, authenticated;

grant usage on schema public to service_role;
grant select, insert, update, delete on public.categories, public.designs,
  public.customers, public.sessions, public.submissions, public.login_attempts
  to service_role;
grant execute on function public.allow_attempt(text, integer, integer) to service_role;

-- Private photo folder "b2b" (already made): images only, 5 MB each ------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('b2b', 'b2b', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- The 8 starting folders ------------------------------------------------------
insert into public.categories (name, sort_order) values
  ('Ladies Ring', 1),
  ('Light Weight Ladies Ring', 2),
  ('Light Weight Necklace', 3),
  ('Small Nose Pin', 4),
  ('Nose Pin', 5),
  ('Light Bracelet', 6),
  ('Medium', 7),
  ('Heavy', 8);

commit;
