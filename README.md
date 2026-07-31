# IVAF - Indian Visual Arts Foundation

Next.js platform for [ivaf.in](https://ivaf.in): landing page, distinction applications, course/event/camp registrations (offline payment), role-based auth, admin CMS, and galleries.

**Product IA & flows:** see [`PRODUCT.md`](./PRODUCT.md) first - that file is the product source of truth for this repo.

**Technical architecture** (Supabase clients, RLS, APIs, Storage): see [`TECHNICAL.md`](./TECHNICAL.md).

> **Wrong folder tip:** Do **not** run this from `360-photo-viewer` (Flutter). Use this `interaction` repo on branch `bawra_/ivaf-platform-95fc`.

## Local setup (Mac / explorex)

Run these **on your Mac** (this cloud agent cannot write to `/Users/explorex`). Repo is private, so use git clone - not a raw curl one-liner.

```bash
mkdir -p ~/Documents/dev/explorex
cd ~/Documents/dev/explorex

# once
git clone https://github.com/bawra11/interaction.git

cd interaction
git fetch origin bawra_/ivaf-platform-95fc
git worktree add ../ivaf-web bawra_/ivaf-platform-95fc

cd ../ivaf-web
npm install
npm run dev:clean
```

Layout:

| Path | App |
|------|-----|
| `explorex/360-photo-viewer` | Flutter (unchanged) |
| `explorex/interaction` | other branches |
| `explorex/ivaf-web` | IVAF Next.js |

Open **`ivaf-web` in Cursor locally** (File → Open Folder). Use a local agent there for fast UI feedback - not this cloud VM.

Then open [http://127.0.0.1:3000](http://127.0.0.1:3000).

### Supabase setup (required)

1. Copy `.env.example` → `.env.local`
2. Fill `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` from the **landing** project (`caanhgftfasnxlsmsmyy`)
3. Apply the schema with the CLI (`supabase db push`) or run `supabase/migrations/20260730182714_baseline.sql`. It is a full replace - it drops and rebuilds every app-owned object in `public` while leaving `auth.users` and storage objects intact.
4. Seed CMS content from local `.data/*.json` (optional if remote already seeded):

```bash
npm run seed:supabase
```

If DB rows still point at `/images/...`, migrate binaries into Storage and rewrite URLs:

```bash
npm run migrate:images
# or: npm run migrate:images -- --src /path/to/images
```

There is no `public/images` folder; media is served from Supabase Storage.
5. Start the app, **register** `admin@ivaf.in`, then promote that profile to `admin` in Supabase → Table Editor → `profiles`

Admin: [/admin](http://localhost:3000/admin)

### Social sign-in

The app supports Google, Facebook, and email/password. In Supabase Dashboard:

1. Open **Authentication → Providers** and enable Google and Facebook with each provider's client credentials.
2. Register Supabase's callback with each provider:
   `https://caanhgftfasnxlsmsmyy.supabase.co/auth/v1/callback`.
3. Under **Authentication → URL Configuration**, allow the app callbacks:
   `http://127.0.0.1:3000/auth/callback` and `https://ivaf.in/auth/callback`.
   Password recovery redirects through that callback to `/auth/reset`.

Supabase automatically links compatible verified identities with the same email; the database
migration also links an unambiguous existing IVAF member/application record.

### Troubleshoot `ERR_CONNECTION_REFUSED`

- Confirm the terminal shows `Local: http://localhost:3000`
- Confirm you’re in this repo: `ls package.json` should succeed
- Restart clean: `npm run dev:clean`

### Fast local run

```bash
cd ~/Documents/dev/explorex/ivaf-web
git pull origin bawra_/ivaf-platform-95fc
npm run dev:clean          # Turbopack edit loop
# or for snappiest click feedback while reviewing UI:
npm run local              # production build + start
```

- Register / Enroll / Join open modals immediately (no page navigation wait)
- Stay on `127.0.0.1:3000`; use `npm run dev:lan` only for phone testing

### Troubleshoot unstyled / white page

Styles come from Tailwind via `src/app/globals.css` → imported in `src/app/layout.tsx`, processed by `postcss.config.mjs` + `tailwind.config.ts`.

```bash
# must be in ivaf-web (or this branch), not 360-photo-viewer
pwd
ls src/app/globals.css postcss.config.mjs tailwind.config.ts
npm install
rm -rf .next
npm run dev
```

Hard-refresh the browser (Cmd+Shift+R). You should see a black background and a `<link rel="stylesheet" href="/_next/static/css/...">` in View Source.

### Production env

Copy `.env.example` → `.env.local` and fill Supabase. Link with `supabase link --project-ref caanhgftfasnxlsmsmyy`, then `supabase db push` and `npm run seed:supabase`.

## Stack

- Next.js (App Router) + TypeScript + Tailwind
- Supabase (auth, CMS, Storage media, applications, registrations)
- Direct browser → Storage image uploads (max 2 MB, images only) under `members/{username}/` and `bts/`
- Browser IndexedDB catalog cache for public members/gallery/programs content
- Offline payment slips for distinctions and programs (Supabase Storage, max 500 KB); admin verifies in-app — no Google Drive archive

Details: [`TECHNICAL.md`](./TECHNICAL.md).

## Key routes

| Route | Description |
|-------|-------------|
| `/` | Landing |
| `/distinctions` | Criteria + apply popup |
| `/distinguished` | Verified awardees |
| `/learn` | Courses + Sessions |
| `/events` | Tours/walks, exhibitions, other |
| `/gallery` `/behind-the-scenes` | Galleries |
| `/members` | Community directory |
| `/admin` | Admin-only CMS |
| `/dashboard` | Profile |
