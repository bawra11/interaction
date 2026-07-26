# IVAF — Indian Visual Arts Foundation

Next.js platform for [ivaf.in](https://ivaf.in): landing page, distinction applications (Stripe), course/event/camp registrations (Razorpay), role-based auth, admin CMS, and galleries.

> **Wrong folder tip:** Do **not** run this from `360-photo-viewer` (Flutter). Use this `interaction` repo on branch `bawra_/ivaf-platform-95fc`.

## Local setup

```bash
# clone (once)
git clone https://github.com/bawra11/interaction.git
cd interaction
git checkout bawra_/ivaf-platform-95fc

# setup + run
npm run setup
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

If you already have the repo:

```bash
cd /path/to/interaction
git fetch origin
git checkout bawra_/ivaf-platform-95fc
git pull origin bawra_/ivaf-platform-95fc
npm run setup
npm run dev
```

### Demo auth (no keys needed)

1. Click **Sign in**
2. Use `admin@ivaf.in`, `member@ivaf.in`, or `certified@ivaf.in` (any password)
3. Admin: [/admin](http://localhost:3000/admin)

### Troubleshoot `ERR_CONNECTION_REFUSED`

- Confirm the terminal shows `Local: http://localhost:3000`
- Confirm you’re in this repo: `ls package.json` should succeed
- Restart clean: `npm run dev:clean`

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
