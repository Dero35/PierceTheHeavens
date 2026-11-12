-- =====================================================================
-- Pierce The Heavens: security hardening (2026-11)
-- Run once in Supabase → SQL Editor. Safe to run again: every step checks
-- the current state first. It deletes no workouts, exercises or vault entries.
-- The last statement prints a report: paste it back if anything looks off.
-- =====================================================================

-- 1. Legacy "users" table: plaintext passwords from before Supabase Auth.
--    The app no longer uses it, but migrations/rls_policies.sql opened it to everyone
--    ("Allow all access…" + the public anon key). Lock it completely:
--    row level security on, no policies, no API access. The data stays (no FK cascades).
do $$
begin
  if to_regclass('public.users') is not null then
    execute 'alter table public.users enable row level security';
    execute 'drop policy if exists "Allow all access to legacy users table" on public.users';
    execute 'revoke all on table public.users from anon, authenticated';
  end if;
end $$;

-- 2. Vault: the app only reads it, but any signed-in user could create, edit or delete
--    entries (and sign-up is open). Keep read access only; manage entries here in the SQL editor
--    (the editor bypasses row level security).
do $$
begin
  if to_regclass('public.vault_entries') is not null then
    execute 'drop policy if exists "Authenticated users can create vault entries" on public.vault_entries';
    execute 'drop policy if exists "Authenticated users can update vault entries" on public.vault_entries';
    execute 'drop policy if exists "Authenticated users can delete vault entries" on public.vault_entries';
    if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'vault_entries' and cmd in ('SELECT', 'ALL')) then
      execute 'create policy "Anyone can view public vault entries" on public.vault_entries for select using (is_public = true)';
    end if;
    execute 'alter table public.vault_entries enable row level security';
  end if;
end $$;

-- 3. Workouts and exercises: row level security must be ON, otherwise the anon key
--    (public in the app) can read everyone's data. It is only switched on for a table
--    that already has its policies (migrations/rls_policies.sql), so nothing gets locked out.
do $$
declare
  t text;
begin
  foreach t in array array['workouts', 'exercises', 'nutrition_profiles', 'nutrition_entries'] loop
    if to_regclass('public.' || t) is not null then
      if exists (select 1 from pg_policies where schemaname = 'public' and tablename = t) then
        execute format('alter table public.%I enable row level security', t);
      else
        raise notice 'Table % has no policies, row level security NOT enabled. Run migrations/rls_policies.sql first.', t;
      end if;
    end if;
  end loop;
end $$;

-- 4. OPTIONAL: wipe the plaintext passwords in the legacy table (they're useless now,
--    logins go through Supabase Auth). Irreversible. Remove the two dashes to run it:
-- update public.users set password = 'removed';

-- Report: every table in "public", whether row level security is on, and its policies
select
  c.relname as "table",
  case when c.relrowsecurity then 'on' else 'OFF' end as "row level security",
  coalesce(string_agg(p.policyname || ' (' || p.cmd || ')', ', ' order by p.policyname), '— none —') as policies
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
left join pg_policies p on p.schemaname = n.nspname and p.tablename = c.relname
where n.nspname = 'public' and c.relkind = 'r'
group by c.relname, c.relrowsecurity
order by c.relname;
