-- GutBloom: anonymous crash reports.
--
-- Run this ONCE in the Supabase SQL editor. Until you do, the app still works —
-- crashReports.ts fails quietly and the recovery screen appears as normal; you just
-- do not get told about the crash.
--
-- The app writes one row when a screen fails to render. A row holds the error, the
-- component stack, the platform and the app version, and nothing else: no user id,
-- no email, no device identifier, nothing from the journal. Reports are anonymous by
-- design and cannot be joined back to an account, which keeps crash data out of
-- special-category health data.

create table if not exists public.crash_reports (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  message     text not null,
  stack       text,
  screen      text,
  platform    text,
  os_version  text,
  app_version text
);

comment on table public.crash_reports is
  'Anonymous crash reports from the app. No user id, no personal data, no journal content.';

alter table public.crash_reports enable row level security;

-- Anyone running the app may add a report. Nobody may read, change or delete one
-- through the API — crash reports are read in the dashboard, by you.
drop policy if exists "anyone may file a crash report" on public.crash_reports;
create policy "anyone may file a crash report"
  on public.crash_reports for insert
  to anon, authenticated
  with check (true);

revoke all on table public.crash_reports from anon, authenticated;
grant insert on table public.crash_reports to anon, authenticated;

-- Keep the table from growing forever: reports older than 90 days are of no use.
-- Run this by hand now and then, or attach it to a scheduled job later.
--   delete from public.crash_reports where created_at < now() - interval '90 days';

notify pgrst, 'reload schema';

-- Self-check: both columns must be true.
select
  to_regclass('public.crash_reports') is not null as table_exists,
  has_table_privilege('anon', 'public.crash_reports', 'insert') as anon_can_insert;
