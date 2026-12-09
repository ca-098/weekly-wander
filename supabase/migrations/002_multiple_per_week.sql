-- ============================================================
-- Weekly Wander: allow more than one adventure per week
-- Paste into Supabase → SQL Editor → Run (once).
-- ============================================================

-- Remove the old "one per week" rules
alter table public.weekly_picks drop constraint if exists weekly_picks_user_id_week_start_key;
alter table public.logs         drop constraint if exists logs_user_id_week_start_key;

-- New rule: the same adventure can only be added (and logged) once per week
alter table public.weekly_picks drop constraint if exists weekly_picks_user_activity_week_key;
alter table public.weekly_picks
  add constraint weekly_picks_user_activity_week_key unique (user_id, activity_id, week_start);

alter table public.logs drop constraint if exists logs_user_activity_week_key;
alter table public.logs
  add constraint logs_user_activity_week_key unique (user_id, activity_id, week_start);

-- Check: should list the two new constraints and NOT the old ones
select conname from pg_constraint
where conrelid in ('public.weekly_picks'::regclass, 'public.logs'::regclass) and contype = 'u';
