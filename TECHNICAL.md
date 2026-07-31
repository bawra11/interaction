# IVAF technical reference

**Read this file for backend, Supabase, ACL, Storage, and API architecture.**  
Product IA, flows, and naming live in [`PRODUCT.md`](./PRODUCT.md). Local setup lives in [`README.md`](./README.md).

Last updated: 2026-08-01

---

## Stack

| Layer | Choice |
|-------|--------|
| App | Next.js App Router + TypeScript + Tailwind |
| Auth / DB / Storage | Supabase (Auth, Postgres + RLS, Storage) |
| Server data access | `src/lib/store.ts`, `src/lib/content-store.ts` via `src/lib/supabase/db.ts` |
| Public catalog cache | Browser IndexedDB (`src/lib/local-db.ts`) fed by `/api/catalog` |
| Payments | Offline slips only (no Razorpay/Stripe) |

Demo / no-Supabase mode is removed. Supabase is required.

---

## Documentation map

| Doc | Owns |
|-----|------|
| [`PRODUCT.md`](./PRODUCT.md) | IA, nav, user journeys, roles (product intent), ACL *intent* |
| **This file** | Client selection, RLS, API surface, Storage paths, privileged service-role list |
| [`README.md`](./README.md) | Clone, env, seed, run commands |

When product decisions change, update `PRODUCT.md` first (or in the same change). When security/API/client patterns change, update this file in the same change.

---

## Client selection (security foundation)

Shared resolver: [`src/lib/supabase/db.ts`](src/lib/supabase/db.ts).

```text
resolveDb(opts):
  1. opts.client     → use caller’s client (e.g. AuthContext.supabase)
  2. opts.service    → requireServiceDb()  (bypasses RLS)
  3. opts.anon       → anon key only (no cookie session)
  4. default         → session cookie if present, else anon
```

**Never** auto-fall back to the service role for normal reads/writes.

| Helper | Role |
|--------|------|
| `getRequestDb()` | Session → anon |
| `requireServiceDb()` | Explicit service role; throws if unset |
| `createAnonClient()` / `createServiceClient()` | [`src/lib/supabase/admin.ts`](src/lib/supabase/admin.ts) |
| `requireUser` / `requireAdmin` / `requireLinkedMember` | [`src/lib/supabase/auth.ts`](src/lib/supabase/auth.ts) |

Auth helpers also expose `getDbClient()` (= request DB) and `getServiceDb()` (= explicit service).

Stores accept optional `DbOpts`:

- [`src/lib/store.ts`](src/lib/store.ts) — applications / registrations (`StoreDbOpts`)
- [`src/lib/content-store.ts`](src/lib/content-store.ts) — CMS / catalog (`ContentDbOpts`)
- [`src/lib/media/register.ts`](src/lib/media/register.ts) — gallery + `member_media_assets` rows after Storage upload

---

## ACL layers (all required)

Matches product intent in `PRODUCT.md`:

1. **Supabase RLS** — authoritative row and Storage policies; ownership via linked `community_members.user_id` / `current_member_id()`.
2. **API routes** — every mutation checks auth + minimum role and/or ownership (`submission-acl.ts`, `requireAdmin`, etc.). Routing alone never authorizes.
3. **UI / middleware** — navigation convenience only (`src/middleware.ts`, `src/lib/supabase/middleware.ts`).

### Service role — privileged only

Use `{ service: true }` / `requireServiceDb()` **only** for:

| Flow | Where |
|------|--------|
| Guest distinction apply (open-app check + insert) | `/api/distinctions/apply` |
| Guest / provisioned program registration insert | `/api/registrations` POST |
| Member provisioning, invite, email lookup | `src/lib/member-provisioning.ts` |
| Self-serve username claim (create inactive `community_members`) | `PUT /api/members/me/username` → `claimOrUpdateOwnMemberUsername` |
| Owner directory cover update | `PATCH /api/members/me` (`avatar_url`) after validating URL is one of the owner’s gallery photos |
| Certify / award distinction | `certifyDistinctionApplication` |
| Hard-delete member (+ Storage / auth user) | `deleteCommunityMember` |
| Admin draft application create (null `user_id`) | `/api/admin/applications` POST |
| Guest payment-slip signed upload URL | `/api/payments/slip` (`mode: "signed"`) |
| Success-page confirmation reads (guest may lack session) | `/distinctions/success`, `/registration/success` |
| Admin uploading media into another member’s folder | `/api/media` complete when `user_id !== admin` |
| Username → email for password login / reset | `/api/auth/resolve-login` |
| Seed / scripts | `npm run seed:supabase`, etc. |

Owner PATCH (reapply, draft edits), votes, username, catalog, and own media metadata use **session** (or anon for public reads) so RLS is real.

---

## RLS highlights

Baseline: `supabase/migrations/20260730182714_baseline.sql`  
Harden (close open inserts + owner gallery writes): `supabase/migrations/20260731200000_harden_rls_service_boundary.sql`  
Gallery placements: `supabase/migrations/20260731220000_gallery_placements.sql` (`gallery_items.placements text[]`; `published` synced from non-empty placements)

| Table | Insert (post-harden) | Notes |
|-------|----------------------|--------|
| `distinction_applications` | `auth.uid() = user_id` **or** `is_admin()` | Guests insert only via service-role API |
| `registrations` | same | same |
| `gallery_items` | admin **or** owner of `member_id` | Members may insert/update/delete own portfolio drafts; public visibility is `placements` + active member |
| `application_images` | owner (user or linked member) or admin | Full owner manage policy for replace flows |

Open anon policies `Anyone insert applications/registrations … with check (true)` are **dropped**. Public select policies for active members, published gallery, programs, FAQs, about, site, and active distinction types remain. App-layer filters in `content-store.ts` (`isVisibleOn` / placement getters) further restrict catalog and page data: `profile`, `gallery`, `behind_the_scenes`, `hero`.

Storage (gallery bucket):

- Public read of objects
- Members upload/update/delete under `members/{own_username}/`
- Admins manage gallery objects
- Authenticated upload under `payments/` for slips; guests use API-issued signed upload URLs

---

## Storage paths

| Scope | Path | Max | Who |
|-------|------|-----|-----|
| Member portfolio | `members/{username}/{id}.{ext}` | 2 MB, images only | Linked member or admin |
| Behind the Scenes | `bts/{id}.{ext}` | 2 MB, images only | Admin |
| Legacy seed / brand | `legacy/{sanitized-filename}` | 2 MB, images only | One-time `npm run migrate:images` |
| Payment slips | `payments/{id}.{ext}` | 500 KB, images only | Authenticated direct upload, or guest signed URL |

Bucket: `gallery` (public). Postgres `gallery_items.image_url` / avatars / programme covers / distinction certificate / payment columns store the public HTTPS URL. Seed tokens in `src/lib/content/images.ts` mostly resolve to `legacy/`. Distinction **badge icons** are static SVGs in `public/images/` (`AIVF.svg` · `FIVF.svg` · `MIVF.svg` · `HIVF.svg` · `other_distinctions.svg`), not Storage PNGs. No Google Drive archive step.

Constants / helpers: `src/lib/media/constants.ts`, `paths.ts`, `payment-slip.ts`, `register.ts`. Migration: `scripts/migrate-images-to-storage.mjs`.

Upload pattern: browser → Storage (no Next.js file proxy). `/api/media` prepare returns a path; complete registers DB rows. `/api/payments/slip` prepare returns either:

- `mode: "authenticated"` — path only; client uploads with session
- `mode: "signed"` — token + path for guests (`intent: "apply" | "register"` required; in-process rate limit ~10 / 15 min / IP)

---

## API surface

| Route | Auth / client | Notes |
|-------|---------------|--------|
| `GET /api/catalog` | **anon** (`{ anon: true }`) | Aggregates public catalog for IndexedDB (active members; gallery + BTS placement-filtered photos) |
| `POST /api/gallery/vote` | Session + linked member | RLS on `gallery_votes` |
| `GET/PUT /api/members/me/username` | Session (`member`+); **service** create/update | Claim username (creates inactive member) or rename |
| `GET/PATCH /api/members/me` | Session (`member`+); GET uses **service** lookup; PATCH session for profile fields, **service** for cover | Own member card; cover must be an owned upload URL |
| `PUT /api/members/me/photos` | Session linked member | Owner upsert portfolio photo / placements (no delete) |
| `GET /api/members/me/media` | Session (`member`+); **service** lookup | Own media; empty when no linked member yet |
| `GET /api/members/username` | Mixed | Availability / conflict checks |
| `POST /api/auth/resolve-login` | **anon** + **service** lookup | Maps email-or-username → auth email for password sign-in / reset |
| `POST /api/media` | Session; service only for admin→other member | prepare + complete |
| `POST /api/payments/slip` | Auth **or** guest intent + rate limit | Signed URL only for guests |
| `POST /api/distinctions/apply` | Optional session; **service** for insert / open check | Invite + provision |
| `GET/POST/PATCH /api/registrations` | GET/PATCH session ACL; POST **service** insert | Guest register + admin cancel |
| `GET/POST/PATCH /api/admin/applications` | Admin/member ACL; service for draft create / certify path | Owner PATCH uses session |
| `PATCH /api/admin/offline-payments` | Admin session | Verify slip → paid / status advance |
| `GET/PATCH/DELETE /api/admin/members` | Admin; service for provision/delete | PATCH: role, username, active, email invite, cover, award visibility, **external_distinctions**, **testimonial_visibility** |
| `GET/POST/PATCH /api/members/testimonials` | Session linked member; service | GET own quote for a portfolio; POST one quote per author→portfolio (upsert); PATCH show/hide by owner/admin |
| `GET/PUT/POST/DELETE /api/admin/content` | Admin session | CMS via content-store |
| `GET /api/distinctions/types` | Public / session | Distinction catalog types |

Submission ACL helpers: [`src/lib/submission-acl.ts`](src/lib/submission-acl.ts)  
Offline payment helpers: [`src/lib/offline-payment-service.ts`](src/lib/offline-payment-service.ts)

---

## Data modules

| Module | Responsibility |
|--------|----------------|
| `src/lib/store.ts` | `distinction_applications`, `registrations`, application images |
| `src/lib/content-store.ts` | Members, gallery, programs, distinction types, FAQs, about, site, votes |
| `src/lib/member-provisioning.ts` | Find/create applicant member, invite, award, certify, delete |
| `src/lib/local-db.ts` | IndexedDB snapshot for public catalog |
| `src/lib/types.ts` | Domain types, roles, status labels |
| `src/lib/supabase/database.types.ts` | Generated / maintained DB types |

---

## Auth & identity (technical)

- Roles on `profiles.role`: `member` → `distinguished` → `admin` (`hasMinimumRole` in `types.ts`)
- Linked public profile: `community_members.user_id` ↔ `auth.users` / `profiles.id`
- Username: unique lowercase; public URL `/members/{username}`; UUID stays private
- Password sign-in / reset accept email **or** username (`POST /api/auth/resolve-login` → `profiles.email`)
- Guest apply/register: inactive member + Auth invite email; link before dashboard visibility
- Self-serve sign-up / social auth creates `profiles` only; `community_members` is created when the user claims a username (`claimOrUpdateOwnMemberUsername`) or via apply/register / admin invite — not gated on those flows
- Claim / callback / reset: `src/app/auth/callback/route.ts`, `src/app/auth/claim/page.tsx`, `src/app/auth/reset/page.tsx`
- Migrations covering linking: `20260730225605_auth_identity_member_linking.sql`, legacy placeholder linking, harden trigger permissions

---

## Application & registration status (technical)

**Distinction application:**  
`draft` → `applied` → `processed` → `certified` | `rejected`  
Reapply: `rejected` → (verify reapply fee) → `draft` → member Reapply → `processed`

**Registration:**  
`pending` → `confirmed` (paid/zero-fee) | `cancelled` (admin anytime)

Payment statuses: `pending` | `paid` | `failed` | `skipped` | `refunded`  
Verify path: admin reviews Storage slip → `PATCH /api/admin/offline-payments`.

---

## Catalog / caching

1. Browser calls `GET /api/catalog` (anon-backed aggregation).
2. Response includes `version` (hash) + snapshot payload.
3. Client stores snapshot in IndexedDB; invalidates on mutations as needed.
4. SSR pages may still call content-store with session/anon; public lists respect RLS.

---

## Environment

| Variable | Use |
|----------|-----|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser + anon/session server clients |
| `SUPABASE_SERVICE_ROLE_KEY` | Privileged server only — never expose to client |

See `.env.example`. Apply migrations with `supabase db push` (or dashboard). Seed: `npm run seed:supabase`.

---

## Edge cases to preserve

- Guest apply with existing email → `409 ACCOUNT_EXISTS` (must sign in)
- Open application for same distinction → `409 APPLICATION_EXISTS`
- Signed-in applicant/registrant must use account email
- Owner may update applications via `user_id` **or** `member_id = current_member_id()`
- Anon PostgREST must **not** insert applications/registrations directly
- Unauthenticated slip prepare without `intent` → `401`
- Admin cannot delete own admin account
- Distinctions stay admin-controlled on member profiles (product rule)
- Directory cover (`avatar_url`) may be set by the linked owner from their own uploaded photos
- Gallery photo delete is admin-only; owners may insert/update but not delete
- Owner photo `image_url` is immutable after upload (caption/placements still editable)

---

## Non-goals (technical)

- Supabase Edge Functions for these flows (Next API + RLS is enough for current scale)
- Proxying media bytes through Next.js
- Integrated card/checkout gateways for distinctions or programs
- Restoring open anon insert policies

---

## When changing technical architecture

1. Prefer extending `resolveDb` / existing stores over new ad-hoc service clients.
2. If adding a mutation that must bypass RLS, document it in the **Service role — privileged only** table above.
3. Ship RLS changes as a numbered migration under `supabase/migrations/`.
4. Keep `PRODUCT.md` ACL wording in sync if the privileged-service list or product-visible security model changes.
5. After code changes, run `graphify update .` (repo knowledge graph).
