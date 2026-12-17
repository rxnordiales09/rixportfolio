-- ==================================================================
-- MIGRATION 001: editable Portfolio Statistics
-- Supabase → SQL Editor → New query → paste this whole file → Run.
-- Safe to run more than once.
--
-- Adds settings.stats: a list of four { value, label } pairs, filled with
-- the current homepage numbers. It lives in the existing settings row,
-- so the existing security rules already apply: anyone can read it,
-- only the admin can change it. Row Level Security is not touched.
-- ==================================================================
alter table public.settings
  add column if not exists stats jsonb not null default '[
    {"value": "1+", "label": "Years editing"},
    {"value": "50+", "label": "Projects delivered"},
    {"value": "4+", "label": "Creative tools mastered"},
    {"value": "100%", "label": "Commitment to every cut"}
  ]'::jsonb;

-- Check: should show the four stats.
select stats from public.settings where id = 1;
