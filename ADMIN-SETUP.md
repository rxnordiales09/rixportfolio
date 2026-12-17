# Admin Dashboard — One-time Setup

You only do this once. After that, everything (projects, videos, profile,
services, testimonials, settings) is managed at **`/admin`**. No code needed.

## 1. Create a free Supabase project
1. Go to <https://supabase.com>, sign up, click **New project**.
2. Pick a name (e.g. `rixon-portfolio`), set a database password (save it somewhere), choose the region closest to you, and click **Create**.

## 2. Create the database
1. In your project, open **SQL Editor** → **New query**.
2. Open `supabase/schema.sql` from this folder, copy everything, paste it in, click **Run**.
   You should see "Success". This creates the tables, the security rules and the `media` storage bucket, and copies in your current site content.

## 3. Turn off public sign-ups
**Authentication → Sign In / Providers** → switch **off** "Allow new users to sign up" → **Save**.
(Even if someone did sign up, the database would still refuse them, but this closes the door completely.)

## 4. Create your admin account
1. **Authentication → Users → Add user → Create new user**.
2. Enter your email and a strong password, tick **Auto Confirm User**, click **Create user**.
3. Back in **SQL Editor**, open `supabase/make-admin.sql`, change `your@email.com` to the email you just used, and **Run**. It should list your email.

## 5. Connect the website
1. **Project Settings → API Keys** (or the **Connect** button at the top). Copy the **Project URL** and the **publishable** key (`sb_publishable_…`, or the legacy **anon public** key).
2. In this folder, copy `.env.example` to a new file named `.env` and paste them in:
   ```
   VITE_SUPABASE_URL=https://xxxxxxxx.supabase.co
   VITE_SUPABASE_KEY=sb_publishable_xxxxxxxx
   ```
   ⚠️ Never use the **secret** / **service_role** key here.
3. Restart the dev server (`npm run dev`) and open <http://localhost:5173/admin>.

## 6. Video size limit
Supabase's Free plan accepts files up to **50 MB**. Check **Storage → Settings → Upload file size limit**.
If you upgrade and raise the limit, set the same number in `.env` as `VITE_MAX_UPLOAD_MB`.
For longer videos, upload them to YouTube or Vimeo and paste the link in the project's video field instead.

## Going live (hosting)
- Add the same two `VITE_SUPABASE_…` values as environment variables on your host (Vercel, Netlify, Cloudflare Pages…), then deploy.
- The site is a single-page app: `/admin/...` must be served `index.html`. `vercel.json` (Vercel) and `public/_redirects` (Netlify / Cloudflare Pages) already handle this.
- You only redeploy when the *code* changes — new projects and edits appear instantly.

## Everyday use
Login → **Portfolio** → **+ Add Project** → upload thumbnail → upload video (or paste a YouTube link) → title & description → switch on **Published** → **Save & Publish**. Refresh your website: it's there.
