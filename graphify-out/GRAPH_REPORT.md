# Graph Report - ivaf-web  (2026-08-01)

## Corpus Check
- 171 files · ~127,229 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 978 nodes · 2588 edges · 58 communities (50 shown, 8 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 14 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c3ff974e`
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
- Navbar.tsx
- PAGE_COPY
- useFormModals
- package.json
- app/layout.tsx
- verify-offline-payment.mjs
- typescript
- useFormModals
- migrate-images-to-storage.mjs
- database.types.ts
- GalleryLightbox.tsx
- @types/node
- DistinctionTags.tsx
- PhotoPlacementsControl.tsx
- DistinctionsCatalog.tsx

## God Nodes (most connected - your core abstractions)
1. `useAuth()` - 37 edges
2. `isServiceRoleConfigured()` - 36 edges
3. `createServiceClient()` - 34 edges
4. `Sb` - 34 edges
5. `listContentMembers()` - 24 edges
6. `withSyncedPublished()` - 24 edges
7. `normalizeMemberUsername()` - 24 edges
8. `isMemberOwnedSection()` - 22 edges
9. `useFormModals()` - 20 edges
10. `Photo()` - 19 edges

## Surprising Connections (you probably didn't know these)
- `RootLayout()` --calls--> `getContentSite()`  [EXTRACTED]
  src/app/layout.tsx → src/lib/content-store.ts
- `ProgramsPage()` --calls--> `listContentPrograms()`  [EXTRACTED]
  src/app/programs/page.tsx → src/lib/content-store.ts
- `FormModalsApi` --references--> `Program`  [EXTRACTED]
  src/components/FormModalsProvider.tsx → src/lib/types.ts
- `AdminApplicationsPage()` --calls--> `canUseAdminSubmissionControls()`  [EXTRACTED]
  src/app/admin/applications/page.tsx → src/lib/submission-acl.ts
- `AdminContentPage()` --calls--> `useAuth()`  [EXTRACTED]
  src/app/admin/content/page.tsx → src/components/AuthProvider.tsx

## Import Cycles
- None detected.

## Communities (58 total, 8 thin omitted)

### Community 0 - "ProgramDetail.tsx"
Cohesion: 0.22
Nodes (14): CampDetailPage(), generateStaticParams(), CourseDetailPage(), generateStaticParams(), EventDetailPage(), generateStaticParams(), generateStaticParams(), SessionDetailPage() (+6 more)

### Community 2 - "Photo.tsx"
Cohesion: 0.10
Nodes (29): blankAbout(), blankDistinction(), blankFaq(), blankGallery(), blankMember(), blankProgram(), ContentModalsApi, ContentModalsContext (+21 more)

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
Cohesion: 0.17
Nodes (39): assert(), chromeOptions(), clickElement(), findArticleByText(), OK_PNG, openLogin(), passwordGrant(), setInputValue() (+31 more)

### Community 7 - "MembersDirectory.tsx"
Cohesion: 0.14
Nodes (16): about, AWARD_IDS, deleteIn(), distinctionTypes, faqs, gallery, headers, insert() (+8 more)

### Community 8 - "AuthProvider.tsx"
Cohesion: 0.21
Nodes (12): ContentAdminBody(), Tab, TABS, GalleriesAdminBody(), MembersAdminBody(), useContentModals(), OwnMemberCard(), placementStatusLabel() (+4 more)

### Community 9 - "content-store.ts"
Cohesion: 0.06
Nodes (78): authErrorResponse(), DELETE(), deleteSchema, GET(), HEAD(), parseCollection(), POST(), PUT() (+70 more)

### Community 10 - "Local setup (Mac / explorex)"
Cohesion: 0.04
Nodes (45): Admin CMS (`/admin`), Auth & roles, Core product flows, Distinction application, Distinctions / Services, Explicit non-goals (current), Gallery & members, Implementation status notes (+37 more)

### Community 11 - "eslint.config.mjs"
Cohesion: 0.40
Nodes (4): compat, __dirname, eslintConfig, __filename

### Community 12 - "Photo.tsx"
Cohesion: 0.29
Nodes (6): Footer(), IMAGES, ImageToken, legacyObjectName(), legacyUrl(), SUPABASE_URL

### Community 21 - "index.ts"
Cohesion: 0.08
Nodes (46): POST(), schema, completeSchema, errorResponse(), POST(), prepareSchema, allowGuestUpload(), clientKey() (+38 more)

### Community 25 - "types.ts"
Cohesion: 0.08
Nodes (30): MemberEntityForm(), normalizeMember(), BTS_PHOTO_PLACEMENTS, CANONICAL_DISTINCTION_ICON_FILES, coerceDistinctionTags(), collectDistinctionTagSuggestions(), deriveMemberKindFromDistinctions(), distinctionTagLabel() (+22 more)

### Community 30 - "seed.ts"
Cohesion: 0.07
Nodes (30): persistOwnerPhoto(), PortfolioMarquee(), ABOUT_ACCORDION, BTS_GALLERY, COMMUNITY_MEMBERS, defaultPlacements(), DEMO_ADMIN, DEMO_VERIFIED_APPLICATIONS (+22 more)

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
Nodes (17): scripts, build, dev, dev:clean, dev:https, dev:lan, dev:webpack, lint (+9 more)

### Community 38 - "PAGE_COPY"
Cohesion: 0.20
Nodes (15): CatalogApi, CatalogContext, CatalogProvider(), CatalogStatus, fetchCatalog(), useCatalog(), MediaUploader(), PortfolioUploadSection() (+7 more)

### Community 39 - "Navbar.tsx"
Cohesion: 0.11
Nodes (16): OpenApplyModal(), inter, metadata, RootLayout(), OpenLoginModal(), RegisterPage(), FormModalsApi, FormModalsContext (+8 more)

### Community 41 - "Navbar.tsx"
Cohesion: 0.28
Nodes (12): Navbar(), Direction, PageTransition(), getNavIndex(), isGalleryPath(), isMembersPath(), isNavActive(), isProgramsPath() (+4 more)

### Community 42 - "PAGE_COPY"
Cohesion: 0.31
Nodes (7): ProgramsPage(), EventCard(), ExhibitionsListSection(), CoursesListSection(), SessionsListSection(), ToursListSection(), PAGE_COPY

### Community 44 - "package.json"
Cohesion: 0.33
Nodes (5): engines, node, name, private, version

### Community 45 - "app/layout.tsx"
Cohesion: 0.53
Nodes (4): BehindTheScenesPage(), GalleryPage(), GalleryGrid(), hasPlacement()

### Community 46 - "verify-offline-payment.mjs"
Cohesion: 0.47
Nodes (5): createOfflinePaymentSubmission(), isHttpsUrl(), reapplyVerified, verified, verifyOfflinePayment()

### Community 47 - "typescript"
Cohesion: 0.15
Nodes (12): AdminMember, STATUS_FILTERS, DashboardProfilePanel(), MembersGrid(), TestimonialVisibilityList(), CanonicalDistinctionId, CommunityMember, GalleryItem (+4 more)

### Community 48 - "useFormModals"
Cohesion: 0.07
Nodes (68): DELETE(), deleteSchema, errorResponse(), GET(), PATCH(), patchSchema, looksLikeEmail(), POST() (+60 more)

### Community 49 - "migrate-images-to-storage.mjs"
Cohesion: 0.11
Nodes (11): args, dryRun, files, headers, MIME, missingPaths, pathMap, srcDir (+3 more)

### Community 50 - "database.types.ts"
Cohesion: 0.08
Nodes (32): AdminApplication, AdminApplicationsPage(), ApplicationEditDraft, AdminContentPage(), AdminLayout(), adminLinks, ClaimAccountPage(), ResetPasswordPage() (+24 more)

### Community 54 - "GalleryLightbox.tsx"
Cohesion: 0.16
Nodes (13): DistinguishedGrid(), typeLabel(), GalleryGridItem, GalleryGridProps, GalleryLightbox(), GalleryLightboxItem, GalleryLightboxProps, HeroPhotoGrid() (+5 more)

### Community 56 - "@types/node"
Cohesion: 0.07
Nodes (65): AdminRegistration, AdminRegistrationsPage(), paymentStep(), STATUS_FLOW, authErrorResponse(), createDraftSchema, emptyableHttpsUrl, GET() (+57 more)

### Community 58 - "DistinctionTags.tsx"
Cohesion: 0.26
Nodes (11): useOptionalCatalog(), DistinctionBadgeIcon(), DistinctionBadgeIconInner(), DistinctionTags(), DistinctionTagsInput(), tagMatchesQuery(), useDistinctionTooltip(), CANONICAL_DISTINCTION_DESCRIPTIONS (+3 more)

### Community 62 - "PhotoPlacementsControl.tsx"
Cohesion: 0.27
Nodes (10): errorResponse(), photoSchema, PUT(), persistGalleryItem(), PhotoPlacementsControl(), GallerySection, PHOTO_PLACEMENT_LABELS, PhotoPlacement (+2 more)

### Community 63 - "DistinctionsCatalog.tsx"
Cohesion: 0.60
Nodes (3): DistinctionsPage(), DistinctionsCatalog(), getActiveDistinctionTypes()

## Knowledge Gaps
- **258 isolated node(s):** `__filename`, `__dirname`, `compat`, `eslintConfig`, `nextConfig` (+253 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `useAuth()` connect `database.types.ts` to `Photo.tsx`, `PAGE_COPY`, `AuthProvider.tsx`, `Navbar.tsx`, `typescript`, `useFormModals`, `@types/node`, `types.ts`?**
  _High betweenness centrality (0.015) - this node is a cross-community bridge._
- **Why does `withSyncedPublished()` connect `seed.ts` to `Photo.tsx`, `AuthProvider.tsx`, `content-store.ts`, `typescript`, `index.ts`, `types.ts`, `PhotoPlacementsControl.tsx`?**
  _High betweenness centrality (0.010) - this node is a cross-community bridge._
- **Why does `Sb` connect `content-store.ts` to `@types/node`, `index.ts`?**
  _High betweenness centrality (0.007) - this node is a cross-community bridge._
- **What connects `__filename`, `__dirname`, `compat` to the rest of the system?**
  _258 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Photo.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09743589743589744 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.08695652173913043 - nodes in this community are weakly interconnected._