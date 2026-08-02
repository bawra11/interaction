# Graph Report - ivaf-web  (2026-08-01)

## Corpus Check
- 163 files · ~78,627 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 921 nodes · 2188 edges · 54 communities (46 shown, 8 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 12 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1d673e86`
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
- Photo.tsx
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
- PAGE_COPY
- Navbar.tsx
- useFormModals
- package.json
- verify-offline-payment.mjs
- typescript
- useFormModals
- migrate-images-to-storage.mjs
- database.types.ts
- GalleryLightbox.tsx
- @types/node
- DistinctionTags.tsx
- PhotoPlacementsControl.tsx

## God Nodes (most connected - your core abstractions)
1. `useAuth()` - 33 edges
2. `isServiceRoleConfigured()` - 33 edges
3. `createServiceClient()` - 28 edges
4. `listContentMembers()` - 25 edges
5. `withSyncedPublished()` - 23 edges
6. `Sb` - 22 edges
7. `isMemberOwnedSection()` - 22 edges
8. `normalizeMemberUsername()` - 21 edges
9. `upsertContentItem()` - 18 edges
10. `Photo()` - 17 edges

## Surprising Connections (you probably didn't know these)
- `AdminContentPage()` --calls--> `useAuth()`  [EXTRACTED]
  src/app/admin/content/page.tsx → src/components/AuthProvider.tsx
- `RootLayout()` --calls--> `getContentSite()`  [EXTRACTED]
  src/app/layout.tsx → src/lib/content-store.ts
- `ProgramsPage()` --calls--> `listContentPrograms()`  [EXTRACTED]
  src/app/programs/page.tsx → src/lib/content-store.ts
- `TripsPage()` --calls--> `listContentPrograms()`  [EXTRACTED]
  src/app/trips/page.tsx → src/lib/content-store.ts
- `MemberCoverPicker()` --calls--> `isMemberOwnedSection()`  [EXTRACTED]
  src/components/forms/ContentEntityForms.tsx → src/lib/types.ts

## Import Cycles
- None detected.

## Communities (54 total, 8 thin omitted)

### Community 0 - "ProgramDetail.tsx"
Cohesion: 0.11
Nodes (19): OpenLoginModal(), ProgramsPage(), RegisterPage(), TripsPage(), EventCard(), ExhibitionsListSection(), useFormModals(), CoastalListSection() (+11 more)

### Community 1 - "store.ts"
Cohesion: 0.22
Nodes (14): CampDetailPage(), generateStaticParams(), CourseDetailPage(), generateStaticParams(), EventDetailPage(), generateStaticParams(), generateStaticParams(), SessionDetailPage() (+6 more)

### Community 2 - "Photo.tsx"
Cohesion: 0.12
Nodes (8): CommonProps, MemberCoverPicker(), EntityFormMode, EntityFormShell(), Field(), CANONICAL_DISTINCTION_IDS, CommunityMemberKind, MEMBER_KINDS

### Community 3 - "compilerOptions"
Cohesion: 0.07
Nodes (26): dom, dom.iterable, esnext, next-env.d.ts, .next/types/**/*.ts, node_modules, **/*.ts, **/*.tsx (+18 more)

### Community 4 - "devDependencies"
Cohesion: 0.09
Nodes (23): autoprefixer, eslint, eslint-config-next, @eslint/eslintrc, devDependencies, autoprefixer, eslint, eslint-config-next (+15 more)

### Community 5 - "dependencies"
Cohesion: 0.10
Nodes (21): date-fns, idb, lucide-react, next, dependencies, date-fns, idb, lucide-react (+13 more)

### Community 6 - "coerceDistinctionTags"
Cohesion: 0.20
Nodes (25): assert(), chromeOptions(), clickElement(), findArticleByText(), OK_PNG, openLogin(), passwordGrant(), setInputValue() (+17 more)

### Community 7 - "MembersDirectory.tsx"
Cohesion: 0.14
Nodes (16): about, AWARD_IDS, deleteIn(), distinctionTypes, faqs, gallery, headers, insert() (+8 more)

### Community 8 - "AuthProvider.tsx"
Cohesion: 0.17
Nodes (8): AboutAccordion(), ContentModalsApi, FAQList(), GalleryFormScope, AboutAccordionItem, CommunityMember, FaqItem, GalleryItem

### Community 9 - "content-store.ts"
Cohesion: 0.09
Nodes (61): authErrorResponse(), DELETE(), deleteSchema, GET(), HEAD(), parseCollection(), POST(), PUT() (+53 more)

### Community 10 - "Local setup (Mac / explorex)"
Cohesion: 0.04
Nodes (46): Admin CMS (`/admin`), Auth & roles, Brand, Core product flows, Distinctions — removed, Explicit non-goals (current), Goonj Gufa product reference, Implementation status notes (+38 more)

### Community 11 - "eslint.config.mjs"
Cohesion: 0.40
Nodes (4): compat, __dirname, eslintConfig, __filename

### Community 12 - "Photo.tsx"
Cohesion: 0.17
Nodes (17): blankAbout(), blankFaq(), blankGallery(), blankMember(), blankProgram(), ContentModalsContext, ContentModalsProvider(), ContentModalState (+9 more)

### Community 21 - "index.ts"
Cohesion: 0.06
Nodes (53): POST(), schema, completeSchema, errorResponse(), POST(), prepareSchema, allowGuestUpload(), clientKey() (+45 more)

### Community 25 - "types.ts"
Cohesion: 0.06
Nodes (39): MemberEntityForm(), APPLICATION_STATUS_LABELS, APPLICATION_STATUSES, BTS_PHOTO_PLACEMENTS, CANONICAL_DISTINCTION_DESCRIPTIONS, CANONICAL_DISTINCTION_ICON_FILES, coerceDistinctionTags(), collectDistinctionTagSuggestions() (+31 more)

### Community 30 - "seed.ts"
Cohesion: 0.07
Nodes (27): PortfolioMarquee(), ABOUT_ACCORDION, BTS_GALLERY, COMMUNITY_MEMBERS, defaultPlacements(), DEMO_ADMIN, DEMO_VERIFIED_APPLICATIONS, DISTINCTION_TYPES (+19 more)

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
Cohesion: 0.48
Nodes (5): deriveGalleryItemFromMember(), hasPlacement(), isMemberOwnedSection(), isPublicMemberPhoto(), isVisibleOn()

### Community 37 - "useAuth"
Cohesion: 0.12
Nodes (16): scripts, build, dev, dev:clean, dev:https, dev:lan, dev:webpack, lint (+8 more)

### Community 38 - "PAGE_COPY"
Cohesion: 0.08
Nodes (38): BehindTheScenesPage(), GalleryPage(), JournalPage(), MembersPage(), MomentsPage(), TravelersPage(), Footer(), GalleryGrid() (+30 more)

### Community 44 - "package.json"
Cohesion: 0.33
Nodes (5): engines, node, name, private, version

### Community 46 - "verify-offline-payment.mjs"
Cohesion: 0.47
Nodes (5): createOfflinePaymentSubmission(), isHttpsUrl(), reapplyVerified, verified, verifyOfflinePayment()

### Community 47 - "typescript"
Cohesion: 0.19
Nodes (9): AdminMember, STATUS_FILTERS, DashboardProfilePanel(), TestimonialVisibilityList(), CANONICAL_DISTINCTION_LABELS, CanonicalDistinctionId, MEMBER_KIND_LABELS, MemberTestimonial (+1 more)

### Community 48 - "useFormModals"
Cohesion: 0.10
Nodes (51): DELETE(), deleteSchema, errorResponse(), GET(), PATCH(), patchSchema, looksLikeEmail(), POST() (+43 more)

### Community 49 - "migrate-images-to-storage.mjs"
Cohesion: 0.11
Nodes (11): args, dryRun, files, headers, MIME, missingPaths, pathMap, srcDir (+3 more)

### Community 50 - "database.types.ts"
Cohesion: 0.07
Nodes (37): AdminLayout(), adminLinks, ClaimAccountPage(), ResetPasswordPage(), DashboardLayout(), bebas, caveat, dmSans (+29 more)

### Community 54 - "GalleryLightbox.tsx"
Cohesion: 0.14
Nodes (18): AdminContentPage(), ContentAdminBody(), Tab, TABS, GalleriesAdminBody(), MembersAdminBody(), useCatalog(), useContentModals() (+10 more)

### Community 56 - "@types/node"
Cohesion: 0.08
Nodes (47): AdminRegistration, AdminRegistrationsPage(), paymentStep(), STATUS_FLOW, errorResponse(), PATCH(), schema, GET() (+39 more)

### Community 58 - "DistinctionTags.tsx"
Cohesion: 0.26
Nodes (11): CatalogApi, CatalogContext, CatalogProvider(), CatalogStatus, fetchCatalog(), CatalogDb, CatalogSnapshot, clearCatalogSnapshot() (+3 more)

### Community 62 - "PhotoPlacementsControl.tsx"
Cohesion: 0.22
Nodes (14): errorResponse(), photoSchema, PUT(), persistOwnerPhoto(), persistGalleryItem(), PhotoPlacementsControl(), GallerySection, isPhotoPlacement() (+6 more)

## Knowledge Gaps
- **259 isolated node(s):** `__filename`, `__dirname`, `compat`, `eslintConfig`, `nextConfig` (+254 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `useAuth()` connect `database.types.ts` to `Photo.tsx`, `PAGE_COPY`, `typescript`, `GalleryLightbox.tsx`, `@types/node`, `types.ts`?**
  _High betweenness centrality (0.014) - this node is a cross-community bridge._
- **Why does `withSyncedPublished()` connect `PhotoPlacementsControl.tsx` to `Photo.tsx`, `content-store.ts`, `Photo.tsx`, `typescript`, `index.ts`, `GalleryLightbox.tsx`, `types.ts`, `seed.ts`?**
  _High betweenness centrality (0.010) - this node is a cross-community bridge._
- **Why does `Database` connect `index.ts` to `useFormModals`, `content-store.ts`, `@types/node`, `database.types.ts`?**
  _High betweenness centrality (0.008) - this node is a cross-community bridge._
- **What connects `__filename`, `__dirname`, `compat` to the rest of the system?**
  _259 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `ProgramDetail.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.10685483870967742 - nodes in this community are weakly interconnected._
- **Should `Photo.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12280701754385964 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._