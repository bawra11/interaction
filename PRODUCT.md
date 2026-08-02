# Goonj Gufa product reference

**Read this file before planning or changing product structure, navigation, flows, or page IA.**

**Goonj Gufa** — outdoor adventure / travel storytelling platform. Tagline: **Stories That Stay.**

White-label evolution of the former IVAF (Indian Visual Arts Foundation) codebase. Distinctions are **removed**. Community and bookable offerings are renamed for travel.

**Technical architecture** (Supabase clients, RLS, API surface, Storage, privileged service-role list): see [`TECHNICAL.md`](./TECHNICAL.md). Local-only setup for now; production Supabase comes later on a **separate** database.

Last updated: 2026-08-01

---

## Brand

| Item | Value |
|------|-------|
| Public name | **Goonj Gufa** |
| Tagline | **Stories That Stay.** |
| Primary look | Green patch identity (grass / forest green field, white type, scout-badge motif) |
| Base theme | Blended deep-forest atmosphere (not solid black) — soft washes of green, olive, indigo, navy, yellow, and orange |
| Accents | Brand hex palette (yellow, orange, olive, indigo, navy) for CTAs and category chips |
| Motif | Soft rounded concave hexagons; script + bold condensed titles for trip sections |
| Wordmarks | Serif “Goonj” (infinity oo) and “Gufa” marks for logo lockups |

IVAF naming, logos, distinction badges (AIVF / FIVF / MIVF / Hon.IVAF), and arts-foundation copy are **fully replaced** — not dual-themed.

---

## Primary visitor goals

1. **Browse and register for trips**
2. **Browse travelers** and the **journal**
3. Secondary: moments / story surfaces, account profile

Do not bury Trips, Travelers, or Journal in the first viewport or nav hierarchy.

---

## Target information architecture

### Primary nav (target)

| Tab | Route | Role |
|-----|-------|------|
| Home | `/` | Brand + discovery CTAs |
| Trips | `/trips` | Five themed trip sections (see below) |
| Travelers | `/travelers` | Community directory |
| Journal | `/journal` | Traveler photos with journal placement |

Auth: Sign in / Sign out in nav (after sign-in, stay on the current public page / home — do not
auto-forward to `/dashboard`). **Profile** → `/dashboard` for signed-in `traveler` / `admin`
when linked to a `community_travelers` row (legacy table name may still be `community_members` until schema rename). **Admin** → `/admin` for admins.

Brand story lives on the **Home** page (about accordion + CTA to Travelers). No dedicated `/about` route or primary-nav tab.

### Trips (`/trips`) — single page, stacked sections

Each section has a **color theme** and a two-line title (script descriptor + bold condensed keyword), matching brand boards:

| Order | Section title | Hash | Legacy kind mapping | Theme (approx.) |
|------:|---------------|------|---------------------|-----------------|
| 1 | peek into **PEAKS** | `#peaks` | former Courses (`kind: course`) | Sky blue field |
| 2 | kingdom of **SKY** | `#sky` | former Services / Sessions (`session`, or `event` + `other`) | Chartreuse / lime field |
| 3 | highest **HIGHS** | `#highs` | former Tours & Walk (`kind: camp`) | Peach / apricot field |
| 4 | **EMERALD** excitement | `#emerald` | former Exhibitions (`event` + `exhibition`) | Mint / seafoam field |
| 5 | **COASTAL** curiosity | `#coastal` | **new** (`event` + `event_category: "coastal"` or dedicated kind) | Teal / ocean field |

Legacy redirects (temporary until cleaned up): `/programs`, `/learn`, `/events`, `/courses`, `/sessions`, `/camps` → `/trips` with the matching hash. Old IVAF hashes (`#courses`, `#sessions`, `#tours`, `#exhibitions`) map to `#peaks`, `#sky`, `#highs`, `#emerald`.

**Nav emphasis is Trips.**

### Distinctions — removed

- No `/distinctions`, apply flow, payment-slip-for-award, Applications admin, or collectible badges
- No `distinguished` role; hierarchy is **`traveler` → `admin`**
- No public `/distinguished` surfaces
- Do not leave dead Distinction CTAs, marketing bullets, or badge chips

### Journal & travelers

- `/journal` — traveler photos with the **journal** placement (and active traveler). Legacy `/gallery` redirects here.
- `/moments` — org photos with the **moments** placement (**Moments Behind the Stories**; former Behind the Scenes). Legacy `/behind-the-scenes` redirects here.
- `/travelers` — community directory; detail at `/travelers/[username]` shows photos with the **profile** placement. Legacy `/members` redirects.
- Directory **cover** (`avatar_url`) is selected from that traveler’s uploaded photos by the traveler on **Profile** or by an admin on **Travelers**.
- Home hero marquee uses photos with the **hero** placement (plus static hero seeds)
- Admin (Travelers + Moments) sets placements per photo via multi-select. Empty placements = admin-only draft
- **Defaults on upload / new photo:** traveler photos → **Profile + Journal**; Moments photos → **no placements** (draft). Hero stays opt-in.
- Inactive travelers hide **all** of their photos from every public surface
- Travelers choose a unique lowercase username (e.g. `/travelers/bawra11`) for their shareable profile link
- Self-serve claimed profiles start **inactive** until an admin activates them
- Public traveler profile layout: back + location, name/bio, photo meta, gallery grid, horizontal **From travelers** testimonials, then back link
- **Testimonials:** any linked traveler can submit one quote to another traveler’s portfolio (one per author→portfolio)

### Legal / contact

- **No** dedicated Privacy, Terms, or Contact pages for now
- Footer contact block + `/#contact` is enough
- Privacy / Terms footer links may stay stubs (`#`) until legal copy exists

---

## Core product flows

### Trip registration

Browse → detail → register with a payment-slip upload when `price_inr > 0` (max 500 KB, Supabase
Storage when wired) → upload any required images via the traveler Storage folder → admin
verifies the slip → registration confirmed. Zero-fee trips auto-confirm as paid
without proof. Admins may **cancel** any trip registration at any time (`cancelled`).

Registration account ownership:
- The registrant chooses a unique username.
- A signed-out registrant must sign in if the username or email already belongs to an account.
- For a new guest, an inactive traveler profile and account are created, invite email sent, registration linked.
- Signed-in travelers reuse their existing profile; pending/confirmed registrations show under **Profile** (trip registrations).

Trip `kind` mapping:

| Product surface | Kind / category |
|-----------------|-----------------|
| Trips → Peaks | `course` |
| Trips → Sky | `session`, or `event` + `event_category: "other"` |
| Trips → Highs | `camp` (URLs may still use `/camps/[slug]` until renamed) |
| Trips → Emerald | `event` + `event_category: "exhibition"` |
| Trips → Coastal | `event` + `event_category: "coastal"` |

### Auth & roles

Hierarchy (lowest → highest): **`traveler` → `admin`**.

Sign-in methods: email/password (email **or** traveler username when the value is not an
email), plus Google and Facebook through Supabase Auth (when configured). Email accounts can
use **Forgot password?** → `/auth/reset`.

| Role | Access |
|------|--------|
| Guest | Public site, trip register flows |
| `traveler` | `/dashboard` (**Profile**); claim username; register; edit own safe profile fields |
| `admin` | Full CMS at `/admin`; **Admin** in nav; **Profile** when linked to a traveler row |

**ACL layers (all required when Supabase is live):**
1. **Supabase RLS** — authoritative row/storage policies
2. **Server actions / API routes** — every mutation checks auth + role/ownership
3. **UI / middleware** — navigation convenience only

### Traveler dashboard (`/dashboard`) — **Profile**

- Claim or edit username, edit name/bio/location/cover, upload photos, set placements
- **Registrations** status for that traveler’s own trip enrolments (no distinction Applications)
- Legacy `/dashboard/profile` and `/dashboard/bills` redirect here

### Admin CMS (`/admin`)

- **Registrations**, **Content**, **Moments** (Galleries), **Travelers** — admin only
- **No Applications** tab (distinctions removed)
- **Registrations** reviews trip enrolments (pending → paid; cancel anytime). Trip catalog create/edit under **Content → Trips**
- **Travelers** is source of truth for community profiles, activity, usernames, Admin role assignment, traveler-owned photos, testimonials
- **Moments** manages Moments Behind the Stories (org) photos and placements (moments page / hero)
- **Content**: Trips catalog, FAQs, About, Site settings (no Distinction types)
- `/admin` redirects to `/admin/registrations` (or Content) — not Applications
- Payments: trips use the shared offline-payment service with Storage payment slips when wired

---

## Interaction conventions

**Single-CTA bounded areas are fully tappable.** When a card, row, or other bounded area has exactly one call to action, the whole area is the touch target — `.tap-area` utility on the CTA inside a `relative` container.

---

## Explicit non-goals (current)

- Distinctions / awards / Applications
- Dedicated Privacy / Terms / Contact pages
- Dedicated About Us primary-nav page (`/about` redirects to Home)
- Putting Peaks / Sky / Highs / Emerald / Coastal as separate primary nav tabs
- Dual IVAF + Goonj Gufa theming in one deploy

---

## Seed & data

- Remove IVAF photography / distinctions seed content
- Ship **travel-related placeholders** for trips, travelers, journal, FAQs, about, and site settings
- Local setup only until a separate Supabase project is provisioned

---

## Implementation status notes

**Target (2026-08-01):** Product renamed to Goonj Gufa; distinctions removed (routes, apply APIs, admin Applications, badges, catalog types); Programs → Trips (five sections); Members → Travelers; Gallery → Journal; BTS → Moments Behind the Stories; full brand replace; travel placeholder seed.

Key code anchors:

- Nav: `src/lib/nav.ts`
- Copy: `src/lib/content/pages.ts`
- Trips seed: `src/lib/data/seed.ts`
- Types: `src/lib/types.ts`
- DB client selection / ACL: [`TECHNICAL.md`](./TECHNICAL.md) and `src/lib/supabase/db.ts`
- README: local setup only — **product truth lives here**; **technical truth lives in TECHNICAL.md**

---

## When changing product

1. Update this file first (or in the same PR) if IA, flows, or naming change.
2. If security, API, RLS, or client-selection behavior changes, update [`TECHNICAL.md`](./TECHNICAL.md) in the same change.
3. Then update nav, copy, seed, types, and routes to match.
4. Prefer reusing existing trip registration + payment machinery over new checkout stacks.
