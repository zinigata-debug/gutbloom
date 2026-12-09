-- GutBloom: does this email already have an account?
--
-- Run this ONCE in the Supabase SQL editor (Dashboard → SQL Editor → New query →
-- paste → Run). Until you do, the app still works: the account screen falls back to
-- asking for a password without saying which case it is.
--
-- Why it exists: the sign-in screen asks for an email first, then either asks for a
-- password (known address) or offers to create an account (new address). Supabase
-- will not answer that question through the app's public key, so we answer it here.
--
-- What it exposes, stated plainly: anyone holding the app's public anon key can call
-- this and learn whether a given email address has a GutBloom account. Supabase's own
-- sign-up endpoint already reveals the same thing, so this is a convenience for an
-- attacker rather than a new disclosure — but it is a disclosure, and for a gut-health
-- app the fact that someone has an account is itself personal. It returns a bare
-- boolean, never a name, an id or any other column.

create or replace function public.email_has_account(check_email text)
returns boolean
language sql
security definer
set search_path = ''
stable
as $$
  select exists (
    select 1
    from auth.users u
    where lower(u.email) = lower(trim(check_email))
  );
$$;

-- Only the function may read auth.users; callers get the boolean and nothing else.
revoke all on function public.email_has_account(text) from public;
grant execute on function public.email_has_account(text) to anon, authenticated;

comment on function public.email_has_account(text) is
  'True when an account exists for this email. Called by the app before asking for a password. Returns a boolean only.';

-- Tell the API layer to pick the function up at once, instead of waiting for its
-- own refresh. Without this a fresh function can 404 for a while.
notify pgrst, 'reload schema';

-- Self-check: run the file and read this result. Both columns must be true.
-- exists_in_public = the function was created in THIS project.
-- anon_can_execute = the app's public key is allowed to call it.
-- If you get no row at all, the file did not run — check you are in the project
-- whose ref is fgpwifrdyhdigrqagnks (it appears in the dashboard URL).
select
  to_regprocedure('public.email_has_account(text)') is not null as exists_in_public,
  coalesce(has_function_privilege('anon', 'public.email_has_account(text)', 'execute'), false) as anon_can_execute;
