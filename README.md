# IVAF — Indian Visual Arts Foundation

Next.js platform for [ivaf.in](https://ivaf.in): landing page, distinction applications (Stripe), course/event/camp registrations (Razorpay), role-based auth, admin CMS, and galleries.

## Stack

- Next.js (App Router) + TypeScript + Tailwind
- Supabase (Auth, Postgres, Storage, RLS) — optional; demo mode works without it
- Stripe — international payments for distinction applications
- Razorpay — INR payments for courses, events, camps (skips when price is ₹0)

## Quick start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Demo auth (no Supabase)

1. Go to `/login`
2. Use `admin@ivaf.in`, `member@ivaf.in`, or `certified@ivaf.in` (any password), or the demo role buttons
3. Admin panel: `/admin`

### Production env

Copy `.env.example` to `.env.local` and fill Supabase, Stripe, and Razorpay keys. Apply `supabase/migrations/001_schema.sql` in your Supabase project.

## Key routes

| Route | Description |
|-------|-------------|
| `/` | Landing (preserved aesthetic) |
| `/distinctions` | Criteria + rewards |
| `/distinctions/apply` | Application form → Stripe |
| `/distinctions/success` | Locked submission preview |
| `/distinguished` | Verified awardees carousel |
| `/courses` `/events` `/camps` | Programs + Razorpay registration |
| `/members-gallery` `/behind-the-scenes` | Galleries |
| `/admin` | Auth-guarded CMS |

## Webhooks

- Stripe: `POST /api/webhooks/stripe`
- Razorpay: `POST /api/webhooks/razorpay`
