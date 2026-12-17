-- ==================================================================
-- RIXON PORTFOLIO — DATABASE + STORAGE SETUP
-- ------------------------------------------------------------------
-- Run this whole file once in Supabase → SQL Editor → New query → Run.
-- It is safe to run again: it will not duplicate data or policies.
--
-- Security model
--   * Visitors (anon) can only READ published content.
--   * Only users listed in public.admins can write anything or upload.
--   * Every rule below is enforced by Postgres (Row Level Security) and
--     Supabase Storage policies — i.e. on the server, not in the browser.
-- ==================================================================


-- ------------------------------------------------------------------
-- Admin allow-list + helper
-- ------------------------------------------------------------------
create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
-- RLS on with no policies = nobody can read or change this table via the API.
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;


-- ------------------------------------------------------------------
-- Tables
-- ------------------------------------------------------------------

-- Single row (id = 1): the person behind the portfolio.
create table if not exists public.profiles (
  id         int primary key default 1 check (id = 1),
  name       text not null default '',
  short_name text not null default '',
  title      text not null default '',
  bio        text not null default '',
  photo_url  text not null default '',
  photo_path text,
  location   text not null default '',
  updated_at timestamptz not null default now()
);

-- Single row (id = 1): site-wide settings and contact details.
create table if not exists public.settings (
  id                int primary key default 1 check (id = 1),
  site_title        text not null default '',
  meta_description  text not null default '',
  email             text not null default '',
  phone             text not null default '',
  available         boolean not null default true,
  availability_text text not null default '',
  cta_text          text not null default '',
  footer_text       text not null default '',
  socials           jsonb not null default '{}'::jsonb,
  updated_at        timestamptz not null default now()
);
-- Homepage statistics (see migrations/001-portfolio-stats.sql).
alter table public.settings
  add column if not exists stats jsonb not null default '[
    {"value": "1+", "label": "Years editing"},
    {"value": "50+", "label": "Projects delivered"},
    {"value": "4+", "label": "Creative tools mastered"},
    {"value": "100%", "label": "Commitment to every cut"}
  ]'::jsonb;

create table if not exists public.projects (
  id             uuid primary key default gen_random_uuid(),
  title          text not null,
  category       text not null default 'video'
                 check (category in ('video', 'design', 'motion', 'creative')),
  client         text not null default '',
  role           text not null default '',
  year           text not null default '',
  description    text not null default '',
  tools          text[] not null default '{}',
  thumbnail_url  text not null default '',
  thumbnail_path text,
  video_url      text not null default '',
  video_path     text,
  project_url    text not null default '',
  featured       boolean not null default false,
  published      boolean not null default false,
  sort_order     int not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
-- At most one featured project.
create unique index if not exists projects_single_featured on public.projects (featured) where featured;

create table if not exists public.services (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  description text not null default '',
  icon        text not null default 'spark',
  tags        text[] not null default '{}',
  sort_order  int not null default 0,
  published   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.testimonials (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  company     text not null default '',
  role        text not null default '',
  quote       text not null default '',
  avatar_url  text not null default '',
  avatar_path text,
  sort_order  int not null default 0,
  published   boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Metadata only. The files themselves live in the `media` storage bucket.
create table if not exists public.media (
  id           uuid primary key default gen_random_uuid(),
  url          text not null,
  name         text not null,
  file_type    text not null check (file_type in ('image', 'video')),
  mime_type    text not null default '',
  size         bigint not null default 0,
  storage_path text not null unique,
  created_at   timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array['profiles', 'settings', 'projects', 'services', 'testimonials'] loop
    execute format('drop trigger if exists touch_updated_at on public.%I', t);
    execute format(
      'create trigger touch_updated_at before update on public.%I for each row execute function public.touch_updated_at()',
      t
    );
  end loop;
end $$;


-- ------------------------------------------------------------------
-- Row Level Security
-- ------------------------------------------------------------------
alter table public.profiles     enable row level security;
alter table public.settings     enable row level security;
alter table public.projects     enable row level security;
alter table public.services     enable row level security;
alter table public.testimonials enable row level security;
alter table public.media        enable row level security;

do $$
declare t text;
begin
  -- Profile + settings: public can read, admin can write.
  foreach t in array array['profiles', 'settings'] loop
    execute format('drop policy if exists "public read" on public.%I', t);
    execute format('create policy "public read" on public.%I for select using (true)', t);
  end loop;

  -- Content: public can read published rows, admin can read everything.
  foreach t in array array['projects', 'services', 'testimonials'] loop
    execute format('drop policy if exists "public read published" on public.%I', t);
    execute format(
      'create policy "public read published" on public.%I for select using (published or (select public.is_admin()))',
      t
    );
  end loop;

  -- Media library: admin only.
  drop policy if exists "admin read" on public.media;
  create policy "admin read" on public.media for select to authenticated using ((select public.is_admin()));

  -- Writes: admin only, everywhere.
  foreach t in array array['profiles', 'settings', 'projects', 'services', 'testimonials', 'media'] loop
    execute format('drop policy if exists "admin insert" on public.%I', t);
    execute format('drop policy if exists "admin update" on public.%I', t);
    execute format('drop policy if exists "admin delete" on public.%I', t);
    execute format(
      'create policy "admin insert" on public.%I for insert to authenticated with check ((select public.is_admin()))', t);
    execute format(
      'create policy "admin update" on public.%I for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))', t);
    execute format(
      'create policy "admin delete" on public.%I for delete to authenticated using ((select public.is_admin()))', t);
  end loop;
end $$;


-- ------------------------------------------------------------------
-- Storage bucket for images + videos
-- Files are publicly viewable by URL (the website needs that),
-- only the admin can upload, replace or delete.
-- ------------------------------------------------------------------
insert into storage.buckets (id, name, public, allowed_mime_types)
values (
  'media', 'media', true,
  array['image/png', 'image/jpeg', 'image/webp', 'video/mp4', 'video/webm', 'video/quicktime']
)
on conflict (id) do update
  set public = excluded.public,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "media admin select" on storage.objects;
drop policy if exists "media admin insert" on storage.objects;
drop policy if exists "media admin update" on storage.objects;
drop policy if exists "media admin delete" on storage.objects;

create policy "media admin select" on storage.objects for select to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));
create policy "media admin insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (select public.is_admin()));
create policy "media admin update" on storage.objects for update to authenticated
  using (bucket_id = 'media' and (select public.is_admin()))
  with check (bucket_id = 'media' and (select public.is_admin()));
create policy "media admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));


-- ------------------------------------------------------------------
-- Starter content (copied from the original site, only inserted once)
-- ------------------------------------------------------------------
insert into public.profiles (id, name, short_name, title, bio, location)
values (
  1, 'Rixon Ordiales', 'Rixon', 'Video Editor & Graphic Designer',
  'I’m Rixon, a freelance video editor and graphic designer focused on creating clean, engaging, and high-quality visual content. I combine editing, design, motion, and storytelling to help content look better and communicate more effectively.',
  'Remote · Working worldwide'
)
on conflict (id) do nothing;

insert into public.settings (id, site_title, meta_description, email, available, availability_text, cta_text, footer_text, socials)
values (
  1,
  'Rixon Ordiales — Video Editor & Graphic Designer',
  'Rixon Ordiales is a freelance video editor and graphic designer creating high-quality video edits, motion graphics, and design for brands, creators, and businesses.',
  'your@email.com',
  true,
  'Available for freelance projects',
  'Let’s turn your idea into content that looks professional, feels premium, and gets attention.',
  '© 2026 Rixon Ordiales. All rights reserved.',
  '{"instagram":"","facebook":"","linkedin":"","behance":"","tiktok":"","youtube":"","telegram":"","whatsapp":""}'::jsonb
)
on conflict (id) do nothing;

insert into public.services (title, description, icon, tags, sort_order)
select * from (values
  ('Video Editing', 'Short-form content, social media videos, advertisements, VSLs, YouTube content, and promotional videos.', 'film', array['Short-form', 'VSL', 'YouTube', 'Ads'], 1),
  ('Graphic Design', 'Social media graphics, advertisements, thumbnails, branding materials, and marketing visuals.', 'pen', array['Social', 'Thumbnails', 'Branding'], 2),
  ('Motion Graphics', 'Clean motion graphics, animated typography, transitions, UI animations, and visual effects.', 'motion', array['Kinetic type', 'Transitions', 'UI'], 3),
  ('Creative Content', 'Visual content designed around attention, storytelling, branding, and audience engagement.', 'spark', array['Storytelling', 'Hooks', 'Strategy'], 4)
) v(title, description, icon, tags, sort_order)
where not exists (select 1 from public.services);

-- Placeholder testimonials start as drafts so they never show publicly
-- until you replace them with real feedback and publish.
insert into public.testimonials (name, company, role, quote, sort_order, published)
select * from (values
  ('Client Name', 'Company', 'Marketing Lead', 'Rixon took our raw footage and turned it into an ad that actually holds attention. Pacing, captions, sound — everything felt intentional.', 1, false),
  ('Client Name', '', 'YouTube Creator', 'Fast turnaround, clear updates, and the thumbnails lifted our click-through noticeably. Easy to work with from brief to delivery.', 2, false),
  ('Client Name', 'Brand', 'Founder', 'Our social visuals finally look like one brand. Clean, consistent, and delivered in every format we needed.', 3, false)
) v(name, company, role, quote, sort_order, published)
where not exists (select 1 from public.testimonials);

insert into public.projects (title, category, client, role, year, description, tools, thumbnail_url, featured, published, sort_order)
select * from (values
  ('High-Converting VSL Edit', 'video', 'Placeholder Client', 'Video Editor', '2026', 'Video editing focused on strong pacing, clean motion graphics, visual storytelling, and retention.', array['Premiere Pro', 'After Effects', 'CapCut'], '/placeholders/vsl.svg', true, true, 1),
  ('Brand Launch Promo', 'video', 'Placeholder Brand', 'Video Editor', '2026', 'A 45-second launch film with rhythmic cuts, sound design, and a clean end-card system for paid social.', array['Premiere Pro', 'After Effects'], '/placeholders/promo.svg', false, true, 2),
  ('Short-Form Reels Series', 'video', 'Placeholder Creator', 'Short-form Editor', '2025', 'Vertical edits built around a three-second hook, dynamic captions, and fast visual rhythm.', array['CapCut', 'Premiere Pro'], '/placeholders/reels.svg', false, true, 3),
  ('YouTube Thumbnail System', 'design', 'Placeholder Channel', 'Graphic Designer', '2026', 'A repeatable thumbnail template set with bold type hierarchy designed to lift click-through.', array['Photoshop', 'Figma'], '/placeholders/thumbnails.svg', false, true, 4),
  ('Kinetic Typography Reel', 'motion', 'Personal Project', 'Motion Designer', '2025', 'Animated typography timed to voice-over, with eased transitions and a restrained colour palette.', array['After Effects', 'Illustrator'], '/placeholders/kinetic.svg', false, true, 5),
  ('Campaign Social Kit', 'design', 'Placeholder Business', 'Graphic Designer', '2025', 'Ad creatives and social posts across feed, story, and banner formats for a seasonal campaign.', array['Photoshop', 'Illustrator'], '/placeholders/campaign.svg', false, true, 6),
  ('Product UI Animation', 'motion', 'Placeholder SaaS', 'Motion Designer', '2026', 'Interface walkthrough animations that explain a product feature in under twenty seconds.', array['After Effects', 'Figma'], '/placeholders/ui-motion.svg', false, true, 7)
) v(title, category, client, role, year, description, tools, thumbnail_url, featured, published, sort_order)
where not exists (select 1 from public.projects);
