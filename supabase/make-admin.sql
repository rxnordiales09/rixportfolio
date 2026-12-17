-- ==================================================================
-- MAKE rxnordiales09@gmail.com THE ONE AND ONLY ADMIN
-- Supabase → SQL Editor → New query → paste this whole file → Run.
-- Safe to run more than once. Does not create or change any login
-- account and does not touch Row Level Security.
-- ==================================================================

-- 1. Remove any other account from the admin list (keeps a single admin).
delete from public.admins
where user_id not in (
  select id from auth.users where lower(email) = 'rxnordiales09@gmail.com'
);

-- 2. Add your existing account to the admin list.
insert into public.admins (user_id)
select id from auth.users where lower(email) = 'rxnordiales09@gmail.com'
on conflict (user_id) do nothing;

-- 3. Check: should return exactly one row with your email.
select u.email, a.created_at as admin_since
from public.admins a
join auth.users u on u.id = a.user_id;
