# IVAF — Indian Visual Arts Foundation

Next.js platform for [ivaf.in](https://ivaf.in): landing page, distinction applications (Stripe), course/event/camp registrations (Razorpay), role-based auth, admin CMS, and galleries.

> **Wrong folder tip:** Do **not** run this from `360-photo-viewer` (Flutter). Use this `interaction` repo on branch `bawra_/ivaf-platform-95fc`.

## Local setup (Mac / explorex)

Run these **on your Mac** (this cloud agent cannot write to `/Users/explorex`). Repo is private, so use git clone — not a raw curl one-liner.

```bash
mkdir -p ~/Documents/dev/explorex
cd ~/Documents/dev/explorex

# once
git clone https://github.com/bawra11/interaction.git

cd interaction
git fetch origin bawra_/ivaf-platform-95fc
git worktree add ../ivaf-web bawra_/ivaf-platform-95fc

cd ../ivaf-web
bash scripts/setup-explorex-local.sh
# or: npm run setup && npm run dev
```

Layout:

| Path | App |
|------|-----|
| `explorex/360-photo-viewer` | Flutter (unchanged) |
| `explorex/interaction` | other branches |
| `explorex/ivaf-web` | IVAF Next.js |

Open [http://localhost:3000](http://localhost:3000). In Cursor, open **`ivaf-web`**, not `360-photo-viewer`.

### Demo auth (no keys needed)

1. Click **Sign in**
2. Use `admin@ivaf.in`, `member@ivaf.in`, or `certified@ivaf.in` (any password)
3. Admin: [/admin](http://localhost:3000/admin)

### Troubleshoot `ERR_CONNECTION_REFUSED`

- Confirm the terminal shows `Local: http://localhost:3000`
- Confirm you’re in this repo: `ls package.json` should succeed
- Restart clean: `npm run dev:clean`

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

Copy `.env.example` → `.env.local` and fill Supabase / Stripe / Razorpay. Apply `supabase/migrations/001_schema.sql`.

## Stack

- Next.js (App Router) + TypeScript + Tailwind
- Supabase (optional — demo mode without it)
- Stripe (distinctions) · Razorpay (courses/events/camps)

## Key routes

| Route | Description |
|-------|-------------|
| `/` | Landing |
| `/distinctions` | Criteria + apply popup |
| `/distinguished` | Verified awardees carousel |
| `/courses` `/events` `/camps` | Registration popups |
| `/members-gallery` `/behind-the-scenes` | Galleries |
| `/admin` | Auth-guarded CMS |
