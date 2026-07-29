# IVAF product reference

**Read this file before planning or changing product structure, navigation, flows, or page IA.**

Indian Visual Arts Foundation ([ivaf.in](https://ivaf.in)) — Next.js site for distinctions, learning, events, community members, and galleries, plus role-based admin CMS.

Last updated: 2026-07-29

---

## Primary visitor goals

1. **Apply for distinctions** (main conversion)
2. **Browse members** and the **gallery**
3. Secondary: Programs (courses, sessions, tours / exhibitions / other)

Do not redesign the first viewport or nav hierarchy in a way that buries distinctions, members, or gallery.

---

## Target information architecture

### Primary nav (target)

| Tab | Route | Role |
|-----|-------|------|
| Home | `/` | Brand + discovery CTAs |
| Distinction | `/distinctions` | Distinction pathways + apply |
| Gallery | `/gallery` | Published member photography (+ BTS link) |
| Programs | `/programs` | Courses, Services, Tours & Walk, Exhibitions |
| Members | `/members` | Community directory |

Auth: Sign in / Sign out in nav. Admin/Dashboard link when signed in with elevated role.

Foundation story lives on the **Home** page (about accordion + CTA to Members). No dedicated `/about` route or primary-nav tab.

### Programs (`/programs`) — single page, stacked sections

Order:

1. **Courses** — structured education (e.g. Basic Photography, Street & Documentary)
2. **Services** *(section id `#sessions`)* — ongoing / bookable offerings:
   - Mentorship, portfolio review — `kind: session`
   - Other gatherings — `kind: event` + `event_category: "other"`
3. **Tours & Walk** *(section id `#tours`)* — photography tours / walks (legacy camps) — `kind: camp`
4. **Exhibitions** — openings and shows (e.g. Faces of Resilience) — `kind: event` + `event_category: "exhibition"`

Legacy `/learn` and `/events` redirect into `/programs` (hashes: `#courses`, `#sessions`, `#tours`, `#exhibitions`). Old `#other` lands on `#sessions`. Standalone `/camps` redirects to `/programs#tours`. **Nav emphasis is Programs**.

### Distinctions / Services

- Catalog + apply at `/distinctions` (modal and/or `/distinctions/apply`)
- Payment: **Stripe** → `/distinctions/success`
- Admin reviews applications → certified → appear under Distinguished / Members (`kind: distinguished`)
- Distinction **highlights** (Portfolio Reviews, Mentorship, Exhibition Curation, Archival Printing) that are real bookable offers should surface under **Sessions** (and/or Events when they are exhibition-timed), not as dead marketing-only bullets long term.

### Gallery & members

- `/gallery` — published member photos; link to `/behind-the-scenes`
- `/members` — directory by kind (honorary → distinguished → member → visiting); detail at `/members/[slug]`
- `/distinguished` and `/distinguished/[id]` — verified awardees (also filterable via members)
- `/members-gallery` — legacy redirect → `/members`

### Legal / contact

- **No** dedicated Privacy, Terms, or Contact pages for now
- Footer contact block + `/#contact` is enough
- Privacy / Terms footer links may stay stubs (`#`) until legal copy exists

---

## Core product flows

### Distinction application

Browse pathways → apply (portfolio + details) → Stripe checkout → success → admin certify → public distinguished / member profile.

Statuses: `draft` → `applied` → `paid` → `certified`.

### Program registration (courses, sessions, events)

Browse → detail → register → **Razorpay** if `price_inr > 0`, else skip payment → `/registration/success`.

Program `kind` mapping:

| Product surface | Kind / category |
|-----------------|-----------------|
| Programs → Courses | `course` |
| Programs → Services | `session`, or `event` + `event_category: "other"` |
| Programs → Tours & Walk | `camp` (URLs may still use `/camps/[slug]`) |
| Programs → Exhibitions | `event` + `event_category: "exhibition"` |

### Auth & roles

| Role | Access |
|------|--------|
| Guest | Public site, apply/register flows |
| `member` / `certified` | Dashboard + My submissions; apply for distinctions |
| `admin` | Full CMS |

Demo (no Supabase): `admin@ivaf.in`, `member@ivaf.in`, `certified@ivaf.in` (any password).

**Member account:** the **member profile detail page** is the account surface. Members can edit their own profile fields **except distinctions** (distinction tags / certification stay admin-controlled). No separate “subscriptions” product.

### Admin CMS (`/admin`)

- Overview, Content, Applications, Programs, Galleries, Users (admin)
- My submissions (member / certified / admin)
- Payments reminder: Distinctions → Stripe; programs → Razorpay

---

## Explicit non-goals (current)

- Dedicated Privacy / Terms / Contact pages
- Dedicated About Us primary-nav page (`/about` redirects to Home)
- Putting Courses or Camps as their own primary nav tabs
- Separate Learn and Events primary nav tabs (merged into Programs)
- Treating Exhibition Curation / Mentorship / Reviews as marketing-only forever — they are intended to become **bookable** under Sessions (and timed shows under Exhibitions)

---

## Implementation status notes

**Aligned (2026-07-29):** Primary nav uses a single **Programs** tab at `/programs` with sections Courses, Services (`#sessions`), Tours & Walk (`#tours`), and Exhibitions. Legacy `/learn` and `/events` redirect there. Mentorship + portfolio review are seeded as `kind: "session"` (monthly critique and exhibition curation removed from public catalog). `/camps` redirects to `/programs#tours`. Program CMS form supports session kind + event category. Local JSON store migrates legacy critique events and merges new seed Sessions.

**Still outstanding vs this doc:**
- Member self-edit on profile page (except distinctions) — not built yet
- Archival Printing not seeded as a Session
- CMS still persists to `.data/*.json` (Supabase schema updated for `session` + `event_category`, not wired as live write path)
- Dedicated Privacy / Terms / Contact pages intentionally deferred

**Assets:** Canonical photo library lives at `/Users/explorex/Documents/dev/ivaf/images`. Copy into `public/images` (full set synced). Prefer those files over inventing new stock. Tokens: `src/lib/content/images.ts`.

Key code anchors:

- Nav: `src/lib/nav.ts`
- Copy: `src/lib/content/pages.ts`
- Programs seed: `src/lib/data/seed.ts` (`PROGRAMS`)
- Types: `src/lib/types.ts` (`Program`, roles, application statuses)
- README: local setup and demo auth only — **product truth lives here**

---

## When changing product

1. Update this file first (or in the same PR) if IA, flows, or naming change.
2. Then update nav, copy, seed, types, and routes to match.
3. Prefer reusing existing program registration + payment machinery over new checkout stacks.
