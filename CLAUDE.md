# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Portfolio site for Rixon Ordiales (video editor & graphic designer) plus a private CMS at `/admin`. React 19 + Vite 8 + Tailwind CSS v4 (via `@tailwindcss/vite`, no `tailwind.config.js`) + React Router v8 + Supabase (auth, Postgres, storage). Plain JSX, no TypeScript. No test suite or linter is configured. The directory is not a git repo.

## Commands

```
npm run dev        # Vite dev server (SPA fallback, so /admin/* works)
npm run build      # production build -> dist/
npm run preview    # serve the built dist/
node scripts/make-placeholders.mjs   # regenerate SVG placeholder art into public/placeholders/
```

The project sits under `C:\xampp\htdocs` but is not served by XAMPP/PHP. `.env` (copy of `.env.example`) holds `VITE_SUPABASE_URL` and `VITE_SUPABASE_KEY` (the publishable/anon key only, never the service_role key). There is no local Supabase (no Docker/CLI), so data features need a real Supabase project. `ADMIN-SETUP.md` is the owner-facing setup guide.

## Architecture

**Two apps, one bundle entry.** `src/main.jsx` routes `/admin/*` to the lazily loaded `src/admin/AdminApp.jsx` (a separate chunk) and everything else to the public `App` wrapped in `ContentProvider`.

**Public site content comes from Supabase at runtime.** `src/lib/publicContent.js` calls the PostgREST API with plain `fetch` so the public bundle doesn't include supabase-js. It maps rows to the camelCase shape components use: `{ profile, site, socials, projects, services, testimonials }`. Components read that shape through `useContent()` (`src/content/ContentContext.jsx`). When `.env` is missing or the fetch fails, the site falls back to `src/data/site.js` + `src/data/projects.js`. Homepage stats come from `settings.stats` (jsonb list of `{ value, label }`). They're edited by `StatsPanel` on the Settings page, which saves only that column. `navLinks`, `processSteps`, `tools` and `reasons` in `site.js` are still static and are not in the CMS. Categories, social networks and tool presets live in `src/lib/config.js`. Social links are keys of the `settings.socials` jsonb column (not separate columns). Adding a network to `socialNetworks` plus a same-named icon in `Icon.jsx` wires it into both admin pages and the public icons, with no migration needed. Entries with a `message` label also get a Contact CTA button. The public site renders only `http(s)` links and hides empty ones.

**Security lives in the database, not the UI.** See `supabase/schema.sql`, which is idempotent and meant to be re-run. Schema changes to an existing database go in `supabase/migrations/NNN-*.sql`, which the owner pastes into the Supabase SQL Editor. Mirror each change in `schema.sql` too. Avoid apostrophes and semicolons in SQL comments, because the Supabase editor's statement splitter mis-parses them.
- The `public.admins` allow-list and the `public.is_admin()` security-definer function back every RLS policy. Anonymous users can read `profiles`/`settings` and only `published` rows of `projects`/`services`/`testimonials`. All writes, and all access to `media`, require `is_admin()`.
- The `media` storage bucket is public-read. Insert/update/delete on `storage.objects` require `is_admin()`.
- The admin's `RequireAdmin` (in `AdminApp.jsx`) and the Access Denied page are only UX gates. They call the same `is_admin()` RPC the policies use.

**Data model notes.**
- `profiles` and `settings` are single-row tables with `id = 1`, written with upsert. Shared fields (email, socials jsonb, availability, CTA) belong to `settings`. The About Me and Settings pages both edit them through `src/admin/lib/useSiteRows.js`.
- Each media reference is stored as `*_url` + `*_path` pairs (`projects.thumbnail_*`, `projects.video_*`, `testimonials.avatar_*`, `profiles.photo_*`). `*_path` is the storage path, or null for external YouTube/Vimeo links and seeded `/placeholders/*` art. `src/admin/lib/media.js` uses these paths to relink or unlink every reference when a library file is replaced or deleted. Keep its `REFERENCES` list in sync if you add a new media column.
- Only one project can be `featured`: a partial unique index enforces it, and the editor un-features the others before saving.
- RLS-blocked updates return 0 rows rather than an error. Use `run(query.select(), { expectRows: true })` from `src/admin/lib/supabase.js` for writes.

**Uploads** go through an XHR POST to `/storage/v1/object/media/<path>` (in `media.js`) to get progress events. Every upload also inserts a `media` row. Allowed formats and the size cap (`VITE_MAX_UPLOAD_MB`, default 50) are validated client-side and by the bucket's `allowed_mime_types`.

**Admin UI kit** is `src/admin/ui.jsx`: Btn, form fields, Switch, TagInput, native-`<dialog>` Modal, `useConfirm()`, `useToast()`. `MediaField` handles single-image/video fields with upload, replace, remove and library picker.

**Projects link out, they don't host video.** A portfolio card (and the Featured section's button) is an `<a target="_blank" rel="noopener noreferrer">` to `projects.project_url` (Drive, Dropbox, Frame.io…). There is no project modal or video player. When there's no valid `http(s)` link, the card renders without a link or "View Project". The `projects.video_url`/`video_path`/`role` columns still exist from the original schema but are no longer edited or shown.

**Styling** (`src/index.css`):
- Design tokens are defined in `@theme static` (`--color-bg`, `--color-card`, `--color-blue`, `--color-ink`/`ink-2`/`ink-3`, `--color-line`, …), which gives Tailwind utilities such as `bg-card`, `text-ink-2`, `border-line` and `ease-out-soft`. The site is dark-only, and the admin uses the same tokens.
- Component classes: `.container-x`, `.section-y`, `.card`/`.card-hover`, `.eyebrow`, `.heading-xl`/`.heading-lg`, `.text-accent`, `.grid-texture`, `dialog.admin-modal`.
- `<Reveal>` + `useReveal` handle scroll reveals.
- `Icon.jsx` is a hand-rolled SVG set keyed by name. Add a path there before using a new icon name. `serviceIcons` lists the icons the admin offers for services.

**Hosting**: this is an SPA. `vercel.json` and `public/_redirects` rewrite all paths to `index.html`.
