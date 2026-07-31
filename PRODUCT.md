# IVAF product reference

**Read this file before planning or changing product structure, navigation, flows, or page IA.**

Indian Visual Arts Foundation ([ivaf.in](https://ivaf.in)) - Next.js site for distinctions, learning, events, community members, and galleries, plus role-based admin CMS.

**Technical architecture** (Supabase clients, RLS, API surface, Storage, privileged service-role list): see [`TECHNICAL.md`](./TECHNICAL.md).

Last updated: 2026-08-01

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
| Programs | `/programs` | Courses, Services, Tours & Walk, Exhibitions |
| Members | `/members` | Community directory |
| Gallery | `/gallery` | Member photos with gallery placement |

Auth: Sign in / Sign out in nav (after sign-in, stay on the current public page / home — do not
auto-forward to `/dashboard`). **Profile** → `/dashboard` for signed-in `member` / `distinguished`,
and for `admin` only when linked to a `community_members` row. **Admin** → `/admin` for admins.

Foundation story lives on the **Home** page (about accordion + CTA to Members). No dedicated `/about` route or primary-nav tab.

### Programs (`/programs`) - single page, stacked sections

Order:

1. **Courses** - structured education (e.g. Basic Photography, Street & Documentary)
2. **Services** *(section id `#sessions`)* - ongoing / bookable offerings:
   - Mentorship, portfolio review - `kind: session`
   - Other gatherings - `kind: event` + `event_category: "other"`
3. **Tours & Walk** *(section id `#tours`)* - photography tours / walks (legacy camps) - `kind: camp`
4. **Exhibitions** - openings and shows (e.g. Faces of Resilience) - `kind: event` + `event_category: "exhibition"`

Legacy `/learn` and `/events` redirect into `/programs` (hashes: `#courses`, `#sessions`, `#tours`, `#exhibitions`). Old `#other` lands on `#sessions`. Standalone `/camps` redirects to `/programs#tours`. **Nav emphasis is Programs**.

### Distinctions / Services

- Catalog + apply at `/distinctions` (modal and/or `/distinctions/apply`)
- No integrated distinction payment; after submission, IVAF contacts the applicant directly
- Admin reviews applications → awards a distinction → member collects that award and appears as Distinguished when they hold one or more of **AIVF · FIVF · MIVF · Hon.IVAF**
- Distinction **highlights** (Portfolio Reviews, Mentorship, Exhibition Curation, Archival Printing) that are real bookable offers should surface under **Sessions** (and/or Events when they are exhibition-timed), not as dead marketing-only bullets long term.

### Gallery & members

- `/gallery` - member photos with the **gallery** placement (and active member)
- `/behind-the-scenes` - org photos with the **behind_the_scenes** placement
- `/members` - community directory (distinguished → member order); detail at `/members/[username]` shows photos with the **profile** placement
- Directory **cover** (`avatar_url`) is selected from that member’s uploaded photos (same Storage URLs as portfolio) by the member on **Profile** or by an admin on **Members**. If unset, the directory card may fall back to the first photo.
- Home hero marquee uses photos with the **hero** placement (plus static hero seeds)
- Admin (Members + BTS) sets placements per photo via multi-select. Empty placements = admin-only draft (nowhere public)
- **Defaults on upload / new photo:** member photos → **Profile + Gallery**; BTS photos → **no placements** (draft, nowhere public). Hero stays opt-in.
- Inactive members hide **all** of their photos from every public surface
- Members choose a unique lowercase username (for example `/members/bawra11`) for their shareable profile link — from **Profile** (`/dashboard`) after sign-up, or during distinction apply / programme register. An account does **not** need an application or registration to claim a username or get a `community_members` row. Username changes happen on **Profile** (owner) or Admin → Members — **not** on the public `/members/[username]` page, which is read-only. Internal Supabase UUIDs map one-to-one to usernames and stay private. Legacy slug URLs are not supported.
- Self-serve claimed profiles start **inactive** (visible in Admin → Members, hidden from public `/members` and public profile URLs) until an admin activates them, or until a distinction award activates them via the existing certify path.
- `/distinguished` and `/distinguished/[id]` - verified awardees
- `/members-gallery` - legacy redirect → `/members`
- Canonical collectible distinctions (same access level): **AIVF**, **FIVF**, **MIVF**, **Hon.IVAF**. A member may hold any combination. Public and admin chips render the circular badge icons from static SVGs (`public/images/AIVF.svg` · `FIVF.svg` · `MIVF.svg` · `HIVF.svg` for Hon.IVAF). External free-text distinctions collapse into a single **OTHER** count badge (`public/images/other_distinctions.svg`; hover lists labels); they do not elevate kind/role to Distinguished.
- Members may also carry **external free-text distinctions** (e.g. AFIAP / EFIAP) that are not linked to the IVAF awards catalog or Applications. Those appear as the OTHER count badge on public surfaces and do not elevate kind/role to Distinguished.
- Public member profile (`/members/[username]`) layout: back + location row, name/bio with awards on the right, photo meta row, 3-column profile gallery (middle column taller when enough photos), horizontal **From members** testimonials, then back link. Read-only except other signed-in linked members may leave a testimonial (not on their own page).
- **Testimonials:** any linked member can submit one quote to another member’s portfolio (one per author→portfolio). New testimonials **show by default**. Portfolio owner (Profile) or admin (Members card) can hide/show each quote.

### Legal / contact

- **No** dedicated Privacy, Terms, or Contact pages for now
- Footer contact block + `/#contact` is enough
- Privacy / Terms footer links may stay stubs (`#`) until legal copy exists

---

## Core product flows

### Distinction application

Browse pathways → apply once per distinction type (details + payment-slip upload when fee > 0) →
upload portfolio images (max 2 MB, images only, no video) directly to Supabase Storage under
`members/{username}/` → `gallery_items` rows are created with **Profile + Gallery** placements by default
(Hero remains opt-in). Inactive members still hide all photos from public surfaces until certification → admin
verifies payment (**Processed**) → admin **Accept** (Awarded) or **Reject**.

BTS uploads (`bts/`) default to empty placements (admin-only draft) until an admin selects BTS page and/or Hero.

All distinction payments are offline. For a paid distinction, the applicant uploads a payment-slip
image (JPEG/PNG/WebP/GIF, **max 500 KB**) directly to Supabase Storage. Admin reviews that slip in
Supabase and verifies payment (application moves to **Processed**). There is no Google Drive archive
step.

Each distinction type has `fee_usd` (initial apply) and `reapply_fee_usd` (subsidised reapply after
rejection). One application row is reused for that member + pathway; a second apply for the same
type is blocked while the application is still open (`draft` / `applied` / `processed` /
`rejected`).

**Reject → reapply:** when Rejected, the member uploads a new slip for `reapply_fee_usd`. Admin
verifies that payment and the application returns to **Draft**. The member updates photos/info,
then presses **Reapply**, which moves the application to **Processed** (skips Applied). Admin may
Accept or Reject again.

On **apply**, the applicant enters a username:
- If signed out and the username already exists, open sign-in over the application and resume the preserved application after successful login.
- If the username is available, continue the guest application flow.
- An existing profile can only be reused by its authenticated owner.

An inactive `community_members` profile is created (or reused) and linked to the application. It stays hidden from the public Members directory until certification (or until an admin activates the member). Applying is one path to create a member row — not the only path; signed-in accounts can also claim a username from **Profile** (`/dashboard`) without applying.

For a new guest applicant, submission also creates an IVAF account and immediately sends a
Supabase invite email to verify the address and set a password. The account, member profile, and
application are linked before the application is shown under **Bills → Distinctions**, so the
applicant can track its status while review is pending. If the email or username already belongs to
an account, the applicant must sign in and submit as that account owner.

Portfolio and BTS images live only in the public Supabase Storage `gallery` bucket:

| Scope | Object path | Who uploads |
|-------|-------------|-------------|
| Member portfolio | `members/{username}/{id}.{ext}` | Linked member (own folder) or admin |
| Behind the Scenes | `bts/{id}.{ext}` | Admin only |
| Legacy seed / brand | `legacy/{filename}` | One-time migrate (`npm run migrate:images`) |

Max file size **2 MB**. Allowed MIME: `image/jpeg`, `image/png`, `image/webp`, `image/gif`. Video is
not allowed. Uploads go **direct browser → Storage** (no Next.js file proxy). Captions, placements,
derived publish flag, sort order, and section stay in Postgres `gallery_items` (`image_url` is the
Storage public link). Optional `member_media_assets` rows track ownership/path for admin tooling.
There is **no** gallery media under `public/images` — CMS and seed gallery URLs are Supabase Storage HTTPS links. Distinction badge SVGs (`AIVF.svg` · `FIVF.svg` · `MIVF.svg` · `HIVF.svg` · `other_distinctions.svg`) are the exception and live in `public/images/`.

Public catalog (active members, gallery-placement photos, BTS-placement photos, programs, FAQs,
about, site, distinction types) is
fetched once on first visit (loader OK for several seconds), cached in browser **IndexedDB**, and
reused so routine browsing does not re-hit catalog APIs. Mutations (votes, admin CMS, uploads)
still use APIs and invalidate the local cache when needed.

On **award distinction**:
- Profile is activated and the awarded distinction is recorded on the member (peer awards, not a ladder).
- Member kind becomes `distinguished` when one or more awards are held.
- The linked auth account role becomes `distinguished` (admins are never auto-changed). Removing the last award demotes back to `member`.

Statuses: `draft` → `applied` → `processed` → `certified` (UI: Awarded) or `rejected`. Reapply
cycle: `rejected` → (verify reapply fee) → `draft` → (member Reapply) → `processed`.

### Program registration (courses, sessions, events)

Browse → detail → register with a payment-slip upload when `price_inr > 0` (max 500 KB, Supabase
Storage) → upload any required images via the same member Storage folder as distinctions → admin
verifies the slip in Supabase → registration confirmed. Zero-fee programs auto-confirm as paid
without proof. Admins may **cancel** any programme registration at any time (`cancelled`).

All program payments are offline. Paid registrations require a Supabase-hosted payment-slip image
during submission. Admin reviews that slip and marks paid — no Google Drive archive.

Registration follows the same account ownership flow as distinction applications:
- The registrant chooses a unique username.
- A signed-out registrant must sign in if the username or email already belongs to an IVAF account.
- For a new guest, an inactive `community_members` profile and IVAF account are created, an
  email verification/password invite is sent immediately, and the registration is linked to that
  account before payment begins.
- Signed-in members reuse their existing profile (or claim a username from the dashboard if they
  signed up without one), and all pending or confirmed registrations are shown under
  **Bills → Programme** beside distinction applications.
- Member Storage portfolio uploads reuse the same `members/{username}/` folder as distinctions.

Program `kind` mapping:

| Product surface | Kind / category |
|-----------------|-----------------|
| Programs → Courses | `course` |
| Programs → Services | `session`, or `event` + `event_category: "other"` |
| Programs → Tours & Walk | `camp` (URLs may still use `/camps/[slug]`) |
| Programs → Exhibitions | `event` + `event_category: "exhibition"` |

### Auth & roles

Hierarchy (lowest → highest): **`member` → `distinguished` → `admin`**.

Sign-in methods: email/password (email **or** member username / userID when the value is not an
email), plus Google and Facebook through Supabase Auth. Email accounts can
use **Forgot password?** in the sign-in modal (email or username); the recovery email opens
`/auth/reset` (via `/auth/callback`) to set a new password. All
identities resolve to the same `profiles` account. A linked `community_members` record is created when the user claims a username (dashboard), applies/registers, or an admin invites/links them — not only on apply/register. A verified
email may claim an existing unlinked member only when its application/registration mapping is
unambiguous. Provider-specific duplicate member records must never be created.

| Role | Access |
|------|--------|
| Guest | Public site, apply/register flows |
| `member` | `/dashboard` (**Profile** nav); claim username / member profile without apply/register; apply/register; edit own safe profile fields |
| `distinguished` | All member privileges + collectible distinction badges (AIVF / FIVF / MIVF / Hon.IVAF) |
| `admin` | Full CMS at `/admin`; **Admin** in nav; **Profile** only when linked to a `community_members` row |

Demo (no Supabase): removed - Supabase is required.

**ACL layers (all required):**
1. **Supabase RLS** - authoritative row/storage policies; ownership via linked `community_members.user_id`.
2. **Server actions / API routes** - every mutation checks auth + minimum role and/or linked-member ownership before writing (routing alone never authorizes). **Service role is explicit and privileged-only** (guest apply/register provisioning, invite, certify/award, hard delete, guest payment-slip signed URLs, success-page confirmation reads) — never the default for catalog or owner mutations.
3. **UI / middleware** - navigation convenience only.

**Member account:** the **Profile** page (`/dashboard`) is the account surface. Linked owners can edit their own profile fields **except distinctions** (admin-controlled). Owners pick directory **cover** from their uploaded photos. Owners may upload photos and set placements, but **cannot delete or replace** a photo’s media file once uploaded (admin-only delete/replace).

### Member dashboard (`/dashboard`) — **Profile**

- Signed-in `member` / `distinguished` / `admin`
- Entry label in nav: **Profile** (admins also keep **Admin**; unlinked maintenance admins see Admin only)
- Single page (`/dashboard`): claim or edit username (creates an inactive `community_members` row if missing), **Admin-style own member card** (edit name/bio/location/cover, upload photos, set placements, read-only awards; **no photo delete**), public member link once active, plus **Applications** / **Registrations** status tabs showing **only that member’s own** submissions (members edit in Draft / Rejected reapply; full CMS lists stay under Admin)
- Legacy `/dashboard/profile` and `/dashboard/bills` redirect here
- Legacy `/admin/*` redirects non-admins here
- Admins use **Admin** for CMS maintenance and **Profile** only when linked to a community member

### Admin CMS (`/admin`)

- Applications (default), Registrations, Content, BTS (Galleries), Members - **admin only** (enforced in API/actions + RLS)
- **Applications** reviews distinction applications through draft → applied → processed → awarded / rejected (with reapply).
- **Registrations** reviews programme enrolments through pending → paid, and can cancel anytime (no award step). Programme catalog create/edit lives under **Content → Programs**. Legacy `/admin/programs` redirects here.
- **Members** is the source of truth for community members: profiles (name, bio, avatar/cover, location, testimonials, external distinctions), activity, usernames, Admin role assignment, and **member-owned photos**. Includes legacy members without login accounts. Distinguished is derived from awards (not freely set). Adding an email to an unlinked member creates and links a Supabase account and sends an invite. **Cover photo** is picked from that member’s uploaded photos on the Members card (or edit form) — not a free-form URL upload. **External free-text distinctions** (e.g. AFIAP) are edited inline on the Members card Awards section (and in the member edit form); they do not come from Applications.
- Award chips on Members list only awards granted via **Applications**. Tap to **show/hide** the badge on public UI (does not grant or revoke). Mapping is controlled from Applications. Distinguished status still counts held awards even when hidden. A member may hold **one or many** of AIVF · FIVF · MIVF · Hon.IVAF. Each **application** is still for a single pathway; remapping that pathway is admin-only and only while the application is `draft`.
- Admins can **delete** a member (profile, photos, awards, linked applications/registrations, Storage folder, and login account when present). Cannot delete your own admin account.
- **Galleries** manages **Behind the Scenes** (org) photos only, including placement chips (BTS page / hero). Public `/gallery` and member profiles read member-owned photos from Members admin (placement chips: Profile / Gallery / Hero).
- **Content** is non-member editorial CMS: Programs catalog fields, Distinction types, FAQs, About, Site settings. Programme cover images are **selected from existing BTS photos only** (no upload on the programme form).
- No Overview and no member My Profile (that stays on `/dashboard`)
- `/admin` redirects to `/admin/applications`
- Non-admins are redirected to `/dashboard`
- Payments: distinctions and programs use the shared offline-payment service. Payment slips upload
  to Supabase Storage (max 500 KB); admin verifies those slips in Supabase. No Google Drive media
  or archive URLs in any payment flow.

---

## Interaction conventions

**Single-CTA bounded areas are fully tappable.** When a card, row, or other bounded area has exactly one call to action, the whole area is the touch target for it - not just the button or link. Implemented with the `.tap-area` utility (`src/app/globals.css`) on the CTA inside a `relative` container. Do not duplicate the same action as several triggers inside one card; keep one CTA and let the area carry it. Areas with two or more distinct actions (for example a row with both a payment-slip link and a View link) keep per-element targets.

---

## Explicit non-goals (current)

- Dedicated Privacy / Terms / Contact pages
- Dedicated About Us primary-nav page (`/about` redirects to Home)
- Putting Courses or Camps as their own primary nav tabs
- Separate Learn and Events primary nav tabs (merged into Programs)
- Treating Exhibition Curation / Mentorship / Reviews as marketing-only forever - they are intended to become **bookable** under Sessions (and timed shows under Exhibitions)

---

## Implementation status notes

**Aligned (2026-07-31):** Auth hierarchy is `member → distinguished → admin`. Collectible awards are AIVF / FIVF / MIVF / Hon.IVAF. ACL is enforced in RLS and API/actions (not routing alone). CMS, applications, registrations persist to Supabase. Distinctions and programs use the shared offline-payment service with **Supabase Storage payment slips (max 500 KB)** — no Google Drive archives. Member/BTS images upload direct to Supabase Storage (2 MB, images only) with Postgres gallery metadata and IndexedDB catalog cache. Seed via `npm run seed:supabase` from `.data/*.json`.

**Still outstanding vs this doc:**
- Dedicated Privacy / Terms / Contact pages intentionally deferred

**Validated against ivaf.in (2026-07-31):** Contact, about accordion, marquee, FAQs, courses (features/copy), portfolio authors, and distinction service highlights match live. Sessions now include Mentorship, Portfolio Review, Exhibition Curation, and Archival Printing.

**Assets:** Gallery, avatar, programme, certificate, logo, and award images are Supabase Storage public URLs under the `gallery` bucket (`members/`, `bts/`, `legacy/`). Distinction **badge icons** are static SVGs in `public/images/` (`AIVF.svg` · `FIVF.svg` · `MIVF.svg` · `HIVF.svg` · `other_distinctions.svg`). Programme covers are picked from BTS. Member directory covers are picked from that member’s uploaded photos. No Google Drive portfolio sync.

Key code anchors:

- Nav: `src/lib/nav.ts`
- Copy: `src/lib/content/pages.ts`
- Programs seed: `src/lib/data/seed.ts` (`PROGRAMS`)
- Types: `src/lib/types.ts` (`Program`, roles, application statuses)
- DB client selection / ACL implementation: [`TECHNICAL.md`](./TECHNICAL.md) and `src/lib/supabase/db.ts`
- README: local setup only - **product truth lives here**; **technical truth lives in TECHNICAL.md**

---

## When changing product

1. Update this file first (or in the same PR) if IA, flows, or naming change.
2. If security, API, RLS, or client-selection behavior changes, update [`TECHNICAL.md`](./TECHNICAL.md) in the same change.
3. Then update nav, copy, seed, types, and routes to match.
4. Prefer reusing existing program registration + payment machinery over new checkout stacks.
