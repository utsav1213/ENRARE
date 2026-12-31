-- ENRARE: remembers the gold type (9K, 14K or 18K) of each design in a saved catalogue.
-- Paste this whole file into Supabase > SQL Editor and press Run, once.
-- It only adds one new column. Nothing you already have is changed.

begin;

-- In the same order as design_ids. Empty for catalogues saved before this change.
alter table public.saved_catalogues
  add column purities text[] not null default '{}'
    constraint saved_catalogues_purities_check check (
      purities <@ array['9K', '14K', '18K']
      and cardinality(purities) in (0, cardinality(design_ids))
    );

commit;
