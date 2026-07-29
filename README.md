# IVAF — Indian Visual Arts Foundation

Next.js platform for [ivaf.in](https://ivaf.in): landing page, distinction applications (Stripe), course/event/camp registrations (Razorpay), role-based auth, admin CMS, and galleries.

**Product IA & flows:** see [`PRODUCT.md`](./PRODUCT.md) first — that file is the product source of truth for this repo.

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
npm install
npm run dev:clean
```

Layout:

| Path | App |
|------|-----|
| `explorex/360-photo-viewer` | Flutter (unchanged) |
| `explorex/interaction` | other branches |
| `explorex/ivaf-web` | IVAF Next.js |

Open **`ivaf-web` in Cursor locally** (File → Open Folder). Use a local agent there for fast UI feedback — not this cloud VM.

Then open [http://127.0.0.1:3000](http://127.0.0.1:3000).

### Demo auth (no keys needed)

1. Click **Sign in**
2. Use `admin@ivaf.in`, `member@ivaf.in`, or `certified@ivaf.in` (any password)
3. Admin: [/admin](http://localhost:3000/admin)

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
| `/distinguished` | Verified awardees |
| `/learn` | Courses + Sessions |
| `/events` | Tours/walks, exhibitions, other |
| `/gallery` `/behind-the-scenes` | Galleries |
| `/members` | Community directory |
| `/admin` | Auth-guarded CMS |
