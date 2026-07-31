# IVAF product reference

**Read this file before planning or changing product structure, navigation, flows, or page IA.**

Indian Visual Arts Foundation ([ivaf.in](https://ivaf.in)) - Next.js site for distinctions, learning, events, community members, and galleries, plus role-based admin CMS.

Last updated: 2026-07-31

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
| Gallery | `/gallery` | Published member photography (+ BTS link) |

Auth: Sign in / Sign out in nav. **Admin** → `/admin`; **My Profile** → `/dashboard` for other signed-in roles.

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

- `/gallery` - published member photos; link to `/behind-the-scenes`
- `/members` - community directory (distinguished → member order); detail at `/members/[username]`
- Applicants choose a unique lowercase username (for example `/members/bawra11`) for their shareable profile link. The linked account owner and admins can change it. Internal Supabase UUIDs map one-to-one to usernames and stay private. Legacy slug URLs are not supported.
- `/distinguished` and `/distinguished/[id]` - verified awardees
- `/members-gallery` - legacy redirect → `/members`
- Canonical collectible distinctions (same access level): **AIVF**, **FIVF**, **MIVF**, **Hon.IVAF**. A member may hold any combination.
- Members may also carry **external free-text distinctions** (e.g. AFIAP / EFIAP) that are not linked to the IVAF awards catalog or Applications. Those badges render at reduced opacity (0.8) on public surfaces and do not elevate kind/role to Distinguished.

### Legal / contact

- **No** dedicated Privacy, Terms, or Contact pages for now
- Footer contact block + `/#contact` is enough
- Privacy / Terms footer links may stay stubs (`#`) until legal copy exists

---

## Core product flows

### Distinction application

Browse pathways → apply (details + payment-slip upload when fee > 0) → upload portfolio images (max 2 MB,
images only, no video) directly to Supabase Storage under `members/{username}/` → draft
`gallery_items` rows are created with the public image URL → admin verifies payment → IVAF
reviews and publishes individual photos → admin certifies → public distinguished / member profile.

All distinction payments are offline. For a paid distinction, the applicant uploads a payment-slip
image (JPEG/PNG/WebP/GIF, **max 500 KB**) directly to Supabase Storage. Admin reviews that slip in
Supabase and uses **Mark as paid**. There is no Google Drive archive step.

On **apply**, the applicant enters a username:
- If signed out and the username already exists, open sign-in over the application and resume the preserved application after successful login.
- If the username is available, continue the guest application flow.
- An existing profile can only be reused by its authenticated owner.

An inactive `community_members` profile is created (or reused) and linked to the application. It stays hidden until certification.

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

Max file size **2 MB**. Allowed MIME: `image/jpeg`, `image/png`, `image/webp`, `image/gif`. Video is
not allowed. Uploads go **direct browser → Storage** (no Next.js file proxy). Captions, publish
state, sort order, and section stay in Postgres `gallery_items` (`image_url` is the Storage public
link). Optional `member_media_assets` rows track ownership/path for admin tooling.

Public catalog (members, published gallery, programs, FAQs, about, site, distinction types) is
fetched once on first visit (loader OK for several seconds), cached in browser **IndexedDB**, and
reused so routine browsing does not re-hit catalog APIs. Mutations (votes, admin CMS, uploads)
still use APIs and invalidate the local cache when needed.

On **award distinction**:
- Profile is activated and the awarded distinction is recorded on the member (peer awards, not a ladder).
- Member kind becomes `distinguished` when one or more awards are held.
- The linked auth account role becomes `distinguished` (admins are never auto-changed). Removing the last award demotes back to `member`.

Statuses: `draft` → `applied` → `paid` → `certified` (application lifecycle name kept for compatibility; UI says “Award distinction”).

### Program registration (courses, sessions, events)

Browse → detail → register with a payment-slip upload when `price_inr > 0` (max 500 KB, Supabase
Storage) → upload any required images via the same member Storage folder as distinctions → admin
verifies the slip in Supabase → registration confirmed. Zero-fee programs auto-confirm as paid
without proof.

All program payments are offline. Paid registrations require a Supabase-hosted payment-slip image
during submission. Admin reviews that slip and marks paid — no Google Drive archive.

Registration follows the same account ownership flow as distinction applications:
- The registrant chooses a unique username.
- A signed-out registrant must sign in if the username or email already belongs to an IVAF account.
- For a new guest, an inactive `community_members` profile and IVAF account are created, an
  email verification/password invite is sent immediately, and the registration is linked to that
  account before payment begins.
- Signed-in members reuse their existing profile, and all pending or confirmed registrations are
  shown under **Bills → Programme** beside distinction applications.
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

Sign-in methods: email/password plus Google and Facebook through Supabase Auth. All
identities resolve to the same `profiles` account and linked `community_members` record; a verified
email may claim an existing unlinked member only when its application/registration mapping is
unambiguous. Provider-specific duplicate member records must never be created.

| Role | Access |
|------|--------|
| Guest | Public site, apply/register flows |
| `member` | `/dashboard` (**My Profile**); apply/register; edit own safe profile fields |
| `distinguished` | All member privileges + collectible distinction badges (AIVF / FIVF / MIVF / Hon.IVAF) |
| `admin` | Full CMS at `/admin`; edit anything on the site |

Demo (no Supabase): removed - Supabase is required.

**ACL layers (all required):**
1. **Supabase RLS** - authoritative row/storage policies; ownership via linked `community_members.user_id`.
2. **Server actions / API routes** - every mutation checks auth + minimum role and/or linked-member ownership before writing (routing alone never authorizes).
3. **UI / middleware** - navigation convenience only.

**Member account:** the **member profile detail page** is the account surface. Linked owners can edit their own profile fields **except distinctions and avatar** (both stay admin-controlled). No separate “subscriptions” product.

### Member dashboard (`/dashboard`) — **My Profile**

- Signed-in `member` / `distinguished` only
- Entry label in nav: **My Profile**
- Single page (`/dashboard`): public member link at `/members/{username}`, username edit, portfolio uploads, plus **Applications** / **Registrations** status tabs (status-only for members from Applied / after submit; admins retain full CMS mutate access via ACL in `src/lib/submission-acl.ts` + API)
- Legacy `/dashboard/profile` and `/dashboard/bills` redirect here
- Legacy `/admin/*` redirects non-admins here
- Admins are a maintenance role and do not use member dashboard features

### Admin CMS (`/admin`)

- Applications (default), Registrations, Content, BTS (Galleries), Members - **admin only** (enforced in API/actions + RLS)
- **Applications** reviews distinction applications through draft → applied → paid → awarded.
- **Registrations** reviews programme enrolments through pending → paid only (no award step). Programme catalog create/edit lives under **Content → Programs**. Legacy `/admin/programs` redirects here.
- **Members** is the source of truth for community members: profiles (name, bio, avatar, location, testimonials, external distinctions), activity, usernames, Admin role assignment, and **member-owned photos**. Includes legacy members without login accounts. Distinguished is derived from awards (not freely set). Adding an email to an unlinked member creates and links a Supabase account and sends an invite.
- Award chips on Members list only awards granted via **Applications**. Tap to **show/hide** the badge on public UI (does not grant or revoke). Mapping is controlled from Applications. Distinguished status still counts held awards even when hidden. A member may hold **one or many** of AIVF · FIVF · MIVF · Hon.IVAF. Each **application** is still for a single pathway; remapping that pathway is admin-only and only while the application is `draft`.
- Admins can **delete** a member (profile, photos, awards, linked applications/registrations, Storage folder, and login account when present). Cannot delete your own admin account.
- **Galleries** manages **Behind the Scenes** (org) photos only. Public `/gallery` and member profiles read member-owned photos from the linked member - no separate Members/Gallery Content tabs.
- **Content** is non-member editorial CMS: Programs catalog fields, Distinction types, FAQs, About, Site settings.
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
- Member self-edit on profile page (except distinctions and avatar) - not built yet
- Archival Printing not seeded as a Session
- Dedicated Privacy / Terms / Contact pages intentionally deferred

**Assets:** Portfolio and BTS images are Storage objects under `members/{username}/` and `bts/`; `gallery_items.image_url` stores the public link. Other CMS media fields may still accept HTTPS URLs. No Google Drive portfolio sync.

Key code anchors:

- Nav: `src/lib/nav.ts`
- Copy: `src/lib/content/pages.ts`
- Programs seed: `src/lib/data/seed.ts` (`PROGRAMS`)
- Types: `src/lib/types.ts` (`Program`, roles, application statuses)
- README: local setup and demo auth only - **product truth lives here**

---

## When changing product

1. Update this file first (or in the same PR) if IA, flows, or naming change.
2. Then update nav, copy, seed, types, and routes to match.
3. Prefer reusing existing program registration + payment machinery over new checkout stacks.
