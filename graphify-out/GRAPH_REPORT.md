# Graph Report - ivaf-web  (2026-07-31)

## Corpus Check
- 153 files · ~336,588 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 830 nodes · 2046 edges · 53 communities (45 shown, 8 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 14 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `72edc852`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- ProgramDetail.tsx
- store.ts
- Photo.tsx
- compilerOptions
- devDependencies
- dependencies
- coerceDistinctionTags
- MembersDirectory.tsx
- AuthProvider.tsx
- content-store.ts
- Local setup (Mac / explorex)
- eslint.config.mjs
- ContentEntityForms.tsx
- next.config.ts
- postcss.config.mjs
- bootstrap-mac.sh
- setup-explorex-local.sh
- setup-local.sh
- index.ts
- tailwind.config.ts
- types.ts
- seed.ts
- dev-https.mjs
- offline-payment-service.ts
- ContentModalsProvider.tsx
- MySubmissionsPanel.tsx
- useAuth
- applications/page.tsx
- MemberDetail.tsx
- createServiceClient
- resolveCanonicalDistinctionId
- useFormModals
- package.json
- registrations/route.ts
- verify-offline-payment.mjs
- eslint-config-next
- eslint-config-next
- GalleryItem
- database.types.ts

## God Nodes (most connected - your core abstractions)
1. `useAuth()` - 33 edges
2. `createServiceClient()` - 33 edges
3. `isServiceRoleConfigured()` - 26 edges
4. `normalizeMemberUsername()` - 21 edges
5. `useFormModals()` - 20 edges
6. `listContentMembers()` - 19 edges
7. `requireAdmin()` - 18 edges
8. `Photo()` - 17 edges
9. `db()` - 17 edges
10. `PAGE_COPY` - 16 edges

## Surprising Connections (you probably didn't know these)
- `AdminContentPage()` --calls--> `useAuth()`  [EXTRACTED]
  src/app/admin/content/page.tsx → src/components/AuthProvider.tsx
- `BehindTheScenesPage()` --calls--> `getBehindTheScenesGallery()`  [EXTRACTED]
  src/app/behind-the-scenes/page.tsx → src/lib/content-store.ts
- `GalleryPage()` --calls--> `getPublishedMemberGallery()`  [EXTRACTED]
  src/app/gallery/page.tsx → src/lib/content-store.ts
- `RootLayout()` --calls--> `getContentSite()`  [EXTRACTED]
  src/app/layout.tsx → src/lib/content-store.ts
- `ProgramsPage()` --calls--> `listContentPrograms()`  [EXTRACTED]
  src/app/programs/page.tsx → src/lib/content-store.ts

## Import Cycles
- None detected.

## Communities (53 total, 8 thin omitted)

### Community 0 - "ProgramDetail.tsx"
Cohesion: 0.22
Nodes (14): CampDetailPage(), generateStaticParams(), CourseDetailPage(), generateStaticParams(), EventDetailPage(), generateStaticParams(), generateStaticParams(), SessionDetailPage() (+6 more)

### Community 1 - "store.ts"
Cohesion: 0.08
Nodes (57): DELETE(), deleteSchema, errorResponse(), GET(), PATCH(), patchSchema, POST(), schema (+49 more)

### Community 2 - "Photo.tsx"
Cohesion: 0.13
Nodes (15): AboutEntityForm(), CommonProps, DistinctionTypeEntityForm(), entityResetKey(), FaqEntityForm(), GalleryItemEntityForm(), ProgramEntityForm(), SiteEntityForm() (+7 more)

### Community 3 - "compilerOptions"
Cohesion: 0.07
Nodes (26): dom, dom.iterable, esnext, next-env.d.ts, .next/types/**/*.ts, node_modules, **/*.ts, **/*.tsx (+18 more)

### Community 4 - "devDependencies"
Cohesion: 0.09
Nodes (23): autoprefixer, eslint, @eslint/eslintrc, devDependencies, autoprefixer, eslint, @eslint/eslintrc, postcss (+15 more)

### Community 5 - "dependencies"
Cohesion: 0.10
Nodes (21): date-fns, idb, lucide-react, next, dependencies, date-fns, idb, lucide-react (+13 more)

### Community 6 - "coerceDistinctionTags"
Cohesion: 0.21
Nodes (22): adminCancelVerify(), adminMarkPaid(), assert(), clickElement(), fillByLabel(), findRegistrationCard(), GUEST, main() (+14 more)

### Community 7 - "MembersDirectory.tsx"
Cohesion: 0.14
Nodes (16): about, AWARD_IDS, deleteIn(), distinctionTypes, faqs, gallery, headers, insert() (+8 more)

### Community 8 - "AuthProvider.tsx"
Cohesion: 0.21
Nodes (11): AdminContentPage(), ContentAdminBody(), Tab, TABS, GalleriesAdminBody(), MembersAdminBody(), useContentModals(), ContentViewMode (+3 more)

### Community 9 - "content-store.ts"
Cohesion: 0.06
Nodes (73): authErrorResponse(), DELETE(), deleteSchema, GET(), HEAD(), parseCollection(), POST(), PUT() (+65 more)

### Community 10 - "Local setup (Mac / explorex)"
Cohesion: 0.07
Nodes (28): Admin CMS (`/admin`), Auth & roles, Core product flows, Distinction application, Distinctions / Services, Explicit non-goals (current), Gallery & members, Implementation status notes (+20 more)

### Community 11 - "eslint.config.mjs"
Cohesion: 0.40
Nodes (4): compat, __dirname, eslintConfig, __filename

### Community 12 - "ContentEntityForms.tsx"
Cohesion: 0.24
Nodes (13): Footer(), Navbar(), Direction, PageTransition(), getNavIndex(), isGalleryPath(), isMembersPath(), isNavActive() (+5 more)

### Community 21 - "index.ts"
Cohesion: 0.05
Nodes (41): BehindTheScenesPage(), OpenApplyModal(), DistinctionsPage(), DistinguishedPage(), GalleryPage(), OpenLoginModal(), ProgramsPage(), RegisterPage() (+33 more)

### Community 25 - "types.ts"
Cohesion: 0.11
Nodes (19): coerceDistinctionTags(), collectDistinctionTagSuggestions(), distinctionTagLabel(), EVENT_CATEGORIES, EventCategory, MediaScope, MEMBER_OWNED_SECTIONS, MemberDistinctionLegacy (+11 more)

### Community 30 - "seed.ts"
Cohesion: 0.08
Nodes (24): ABOUT_ACCORDION, BTS_GALLERY, COMMUNITY_MEMBERS, DEMO_ADMIN, DEMO_VERIFIED_APPLICATIONS, DISTINCTION_TYPES, FAQS, getCommunityMember() (+16 more)

### Community 32 - "dev-https.mjs"
Cohesion: 0.22
Nodes (6): cert, certDir, child, ip, key, root

### Community 34 - "offline-payment-service.ts"
Cohesion: 0.33
Nodes (7): findUserByEmail(), headers, main(), rest(), SELENIUM_USERS, upsertUser(), url

### Community 35 - "ContentModalsProvider.tsx"
Cohesion: 0.43
Nodes (7): assert(), BIG_JPG, main(), OK_PNG, openLogin(), signIn(), waitCatalogReady()

### Community 36 - "MySubmissionsPanel.tsx"
Cohesion: 0.60
Nodes (3): deriveGalleryItemFromMember(), isMemberOwnedSection(), isPublicMemberPhoto()

### Community 37 - "useAuth"
Cohesion: 0.13
Nodes (15): scripts, build, dev, dev:clean, dev:https, dev:lan, dev:webpack, lint (+7 more)

### Community 38 - "applications/page.tsx"
Cohesion: 0.06
Nodes (65): AdminRegistration, AdminRegistrationsPage(), paymentStep(), STATUS_FLOW, authErrorResponse(), createDraftSchema, emptyableHttpsUrl, GET() (+57 more)

### Community 39 - "MemberDetail.tsx"
Cohesion: 0.27
Nodes (10): blankAbout(), blankDistinction(), blankFaq(), blankGallery(), blankMember(), blankProgram(), ContentModalsContext, ContentModalsProvider() (+2 more)

### Community 41 - "createServiceClient"
Cohesion: 0.39
Nodes (6): DistinctionTags(), DistinctionTagsInput(), tagMatchesQuery(), MembersGrid(), CommunityMember, isCanonicalDistinctionTag()

### Community 42 - "resolveCanonicalDistinctionId"
Cohesion: 0.29
Nodes (5): AdminMember, STATUS_FILTERS, CanonicalDistinctionId, USER_ROLE_LABELS, UserRole

### Community 44 - "package.json"
Cohesion: 0.33
Nodes (5): engines, node, name, private, version

### Community 45 - "registrations/route.ts"
Cohesion: 0.06
Nodes (48): AdminApplication, AdminApplicationsPage(), ApplicationEditDraft, AdminLayout(), adminLinks, ClaimAccountPage(), DashboardLayout(), inter (+40 more)

### Community 46 - "verify-offline-payment.mjs"
Cohesion: 0.60
Nodes (4): createOfflinePaymentSubmission(), isHttpsUrl(), verified, verifyOfflinePayment()

### Community 47 - "eslint-config-next"
Cohesion: 0.29
Nodes (11): CatalogApi, CatalogContext, CatalogProvider(), CatalogStatus, fetchCatalog(), CatalogDb, CatalogSnapshot, clearCatalogSnapshot() (+3 more)

### Community 49 - "GalleryItem"
Cohesion: 0.22
Nodes (7): AboutAccordion(), ContentModalsApi, FAQList(), GalleryFormScope, AboutAccordionItem, FaqItem, GalleryItem

### Community 50 - "database.types.ts"
Cohesion: 0.14
Nodes (24): completeSchema, errorResponse(), POST(), prepareSchema, POST(), prepareSchema, MEDIA_ALLOWED_MIME, MEDIA_EXT_BY_MIME (+16 more)

## Knowledge Gaps
- **217 isolated node(s):** `__filename`, `__dirname`, `compat`, `eslintConfig`, `nextConfig` (+212 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `useAuth()` connect `registrations/route.ts` to `store.ts`, `Photo.tsx`, `applications/page.tsx`, `AuthProvider.tsx`, `content-store.ts`, `resolveCanonicalDistinctionId`, `ContentEntityForms.tsx`?**
  _High betweenness centrality (0.015) - this node is a cross-community bridge._
- **Why does `createServiceClient()` connect `store.ts` to `content-store.ts`, `database.types.ts`, `applications/page.tsx`?**
  _High betweenness centrality (0.012) - this node is a cross-community bridge._
- **Why does `Program` connect `index.ts` to `ProgramDetail.tsx`, `Photo.tsx`, `MemberDetail.tsx`, `AuthProvider.tsx`, `content-store.ts`, `registrations/route.ts`, `eslint-config-next`, `GalleryItem`, `types.ts`, `seed.ts`?**
  _High betweenness centrality (0.009) - this node is a cross-community bridge._
- **What connects `__filename`, `__dirname`, `compat` to the rest of the system?**
  _217 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `store.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.0824016563146998 - nodes in this community are weakly interconnected._
- **Should `Photo.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1341991341991342 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._