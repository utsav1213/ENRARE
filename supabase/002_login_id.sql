-- ENRARE: lets customers log in with a login ID as well as their mobile number.
-- Paste this whole file into Supabase > SQL Editor and press Run, once.
-- Existing customers get an ID by themselves. Nothing else about them changes.

begin;

-- The IDs are random, not 1, 2, 3, so nobody can guess the next one. An ID always
-- has a letter in it, so it can never be mistaken for a mobile number.
alter table public.customers
  add column login_id text not null
    default 'ENR' || lpad(floor(random() * 1000000)::integer::text, 6, '0')
    constraint customers_login_id_key unique
    constraint customers_login_id_check check (login_id ~ '^[A-Z0-9]{4,20}$' and login_id ~ '[A-Z]');

commit;
