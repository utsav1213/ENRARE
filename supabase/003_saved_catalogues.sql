-- ENRARE: lets customers save a catalogue without submitting it.
-- Paste this whole file into Supabase > SQL Editor and press Run, once.
-- It only adds one new, empty table. Nothing you already have is changed.

begin;

create table public.saved_catalogues (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers (id) on delete cascade,
  design_ids uuid[] not null check (cardinality(design_ids) between 1 and 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index saved_catalogues_customer_idx on public.saved_catalogues (customer_id, updated_at desc);
create index saved_catalogues_updated_idx on public.saved_catalogues (updated_at desc);

-- Locked like every other table: only our server gets in.
alter table public.saved_catalogues enable row level security;
revoke all on public.saved_catalogues from public, anon, authenticated;
grant select, insert, update, delete on public.saved_catalogues to service_role;

commit;
