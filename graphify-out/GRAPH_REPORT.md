# Graph Report - ivaf-web  (2026-08-01)

## Corpus Check
- 171 files · ~87,446 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 978 nodes · 2584 edges · 65 communities (57 shown, 8 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 14 edges (avg confidence: 0.5)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6fe298b0`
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
- slip/route.ts
- GalleryLightbox.tsx
- normalizeMemberUsername
- @types/node
- AuthProvider.tsx
- DistinctionTags.tsx
- database.types.ts
- register.ts
- applications/page.tsx
- PhotoPlacementsControl.tsx
- DistinctionsCatalog.tsx
- PortfolioUploadSection.tsx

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
10. `Photo()` - 20 edges

## Surprising Connections (you probably didn't know these)
- `AdminContentPage()` --calls--> `useAuth()`  [EXTRACTED]
  src/app/admin/content/page.tsx → src/components/AuthProvider.tsx
- `RootLayout()` --calls--> `getContentSite()`  [EXTRACTED]
  src/app/layout.tsx → src/lib/content-store.ts
- `ProgramsPage()` --calls--> `listContentPrograms()`  [EXTRACTED]
  src/app/programs/page.tsx → src/lib/content-store.ts
- `MemberCoverPicker()` --calls--> `isMemberOwnedSection()`  [EXTRACTED]
  src/components/forms/ContentEntityForms.tsx → src/lib/types.ts
- `AdminApplicationsPage()` --calls--> `useAuth()`  [EXTRACTED]
  src/app/admin/applications/page.tsx → src/components/AuthProvider.tsx

## Import Cycles
- None detected.

## Communities (65 total, 8 thin omitted)

### Community 0 - "ProgramDetail.tsx"
Cohesion: 0.22
Nodes (14): CampDetailPage(), generateStaticParams(), CourseDetailPage(), generateStaticParams(), EventDetailPage(), generateStaticParams(), generateStaticParams(), SessionDetailPage() (+6 more)

### Community 2 - "Photo.tsx"
Cohesion: 0.11
Nodes (15): AboutEntityForm(), CommonProps, DistinctionTypeEntityForm(), entityResetKey(), FaqEntityForm(), MemberCoverPicker(), ProgramEntityForm(), SiteEntityForm() (+7 more)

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
Cohesion: 0.24
Nodes (8): AdminContentPage(), ContentAdminBody(), Tab, TABS, ContentViewMode, SortableContentBoard(), SortableItem, ViewModeToggle()

### Community 9 - "content-store.ts"
Cohesion: 0.07
Nodes (69): authErrorResponse(), DELETE(), deleteSchema, GET(), HEAD(), parseCollection(), POST(), PUT() (+61 more)

### Community 10 - "Local setup (Mac / explorex)"
Cohesion: 0.04
Nodes (45): Admin CMS (`/admin`), Auth & roles, Core product flows, Distinction application, Distinctions / Services, Explicit non-goals (current), Gallery & members, Implementation status notes (+37 more)

### Community 11 - "eslint.config.mjs"
Cohesion: 0.40
Nodes (4): compat, __dirname, eslintConfig, __filename

### Community 12 - "Photo.tsx"
Cohesion: 0.40
Nodes (5): IMAGES, ImageToken, legacyObjectName(), legacyUrl(), SUPABASE_URL

### Community 21 - "index.ts"
Cohesion: 0.15
Nodes (19): allowGuestUpload(), clientKey(), guestUploadHits, POST(), prepareSchema, MediaUploader(), Props, UploadResult (+11 more)

### Community 25 - "types.ts"
Cohesion: 0.08
Nodes (26): normalizeMember(), BTS_PHOTO_PLACEMENTS, coerceDistinctionTags(), collectDistinctionTagSuggestions(), distinctionTagLabel(), EVENT_CATEGORIES, EventCategory, isPublicMemberPhoto() (+18 more)

### Community 30 - "seed.ts"
Cohesion: 0.07
Nodes (28): PortfolioMarquee(), ABOUT_ACCORDION, BTS_GALLERY, COMMUNITY_MEMBERS, defaultPlacements(), DEMO_ADMIN, DEMO_VERIFIED_APPLICATIONS, DISTINCTION_TYPES (+20 more)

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
Cohesion: 0.29
Nodes (11): CatalogApi, CatalogContext, CatalogProvider(), CatalogStatus, fetchCatalog(), CatalogDb, CatalogSnapshot, clearCatalogSnapshot() (+3 more)

### Community 39 - "Navbar.tsx"
Cohesion: 0.15
Nodes (12): OpenApplyModal(), OpenLoginModal(), RegisterPage(), FormModalsApi, FormModalsContext, ModalState, useFormModals(), ProgramRow() (+4 more)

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
Cohesion: 0.27
Nodes (7): inter, metadata, RootLayout(), Footer(), FormModalsProvider(), Shell(), SiteInfo

### Community 46 - "verify-offline-payment.mjs"
Cohesion: 0.47
Nodes (5): createOfflinePaymentSubmission(), isHttpsUrl(), reapplyVerified, verified, verifyOfflinePayment()

### Community 47 - "typescript"
Cohesion: 0.17
Nodes (13): GalleriesAdminBody(), AdminMember, MembersAdminBody(), STATUS_FILTERS, useContentModals(), DashboardProfilePanel(), OwnMemberCard(), placementStatusLabel() (+5 more)

### Community 48 - "useFormModals"
Cohesion: 0.07
Nodes (80): DELETE(), deleteSchema, errorResponse(), GET(), PATCH(), patchSchema, looksLikeEmail(), POST() (+72 more)

### Community 49 - "migrate-images-to-storage.mjs"
Cohesion: 0.11
Nodes (11): args, dryRun, files, headers, MIME, missingPaths, pathMap, srcDir (+3 more)

### Community 50 - "database.types.ts"
Cohesion: 0.17
Nodes (11): AdminLayout(), adminLinks, DashboardLayout(), AddMemberTestimonial(), ExistingTestimonial, SocialAuthProvider, useAuth(), LoginForm() (+3 more)

### Community 53 - "slip/route.ts"
Cohesion: 0.14
Nodes (18): AboutAccordion(), blankAbout(), blankDistinction(), blankFaq(), blankGallery(), blankMember(), blankProgram(), ContentModalsApi (+10 more)

### Community 54 - "GalleryLightbox.tsx"
Cohesion: 0.18
Nodes (11): DistinguishedGrid(), typeLabel(), GalleryLightbox(), GalleryLightboxItem, GalleryLightboxProps, HeroPhotoGrid(), PhotoCredit, usePrefersReducedMotion() (+3 more)

### Community 55 - "normalizeMemberUsername"
Cohesion: 0.28
Nodes (10): DistinctionApplyForm(), ProgramRegisterForm(), PaymentSlipUploader(), Props, PendingButton(), PendingButtonProps, UsernameEditor(), memberRow() (+2 more)

### Community 56 - "@types/node"
Cohesion: 0.07
Nodes (73): AdminRegistration, AdminRegistrationsPage(), paymentStep(), STATUS_FLOW, authErrorResponse(), createDraftSchema, emptyableHttpsUrl, GET() (+65 more)

### Community 57 - "AuthProvider.tsx"
Cohesion: 0.24
Nodes (9): ClaimAccountPage(), ResetPasswordPage(), AuthContext, AuthProvider(), AuthState, createClient(), isSupabaseConfigured(), requireSupabaseConfig() (+1 more)

### Community 58 - "DistinctionTags.tsx"
Cohesion: 0.24
Nodes (10): useOptionalCatalog(), DistinctionBadgeIconInner(), distinctionIconUrl(), DistinctionTagsInput(), tagMatchesQuery(), useDistinctionTooltip(), CANONICAL_DISTINCTION_DESCRIPTIONS, CANONICAL_DISTINCTION_ICON_FILES (+2 more)

### Community 59 - "database.types.ts"
Cohesion: 0.24
Nodes (6): GET(), safeNextPath(), Database, Json, config, middleware()

### Community 60 - "register.ts"
Cohesion: 0.36
Nodes (10): publicMediaUrl(), nextSortOrder(), placementsForPublished(), registerBtsMedia(), registerMemberMedia(), registerUploadedMedia(), resolvePlacements(), titleFromFilename() (+2 more)

### Community 61 - "applications/page.tsx"
Cohesion: 0.22
Nodes (7): AdminApplication, AdminApplicationsPage(), ApplicationEditDraft, APPLICATION_STATUS_LABELS, APPLICATION_STATUSES, CANONICAL_DISTINCTION_IDS, CANONICAL_DISTINCTION_LABELS

### Community 62 - "PhotoPlacementsControl.tsx"
Cohesion: 0.20
Nodes (15): errorResponse(), photoSchema, PUT(), persistOwnerPhoto(), GalleryItemEntityForm(), persistGalleryItem(), PhotoPlacementsControl(), GallerySection (+7 more)

### Community 63 - "DistinctionsCatalog.tsx"
Cohesion: 0.47
Nodes (4): DistinctionsPage(), DistinctionsCatalog(), DistinctionBadgeIcon(), getActiveDistinctionTypes()

### Community 64 - "PortfolioUploadSection.tsx"
Cohesion: 0.67
Nodes (3): useCatalog(), PortfolioUploadSection(), Props

## Knowledge Gaps
- **257 isolated node(s):** `__filename`, `__dirname`, `compat`, `eslintConfig`, `nextConfig` (+252 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `useAuth()` connect `database.types.ts` to `PortfolioUploadSection.tsx`, `Photo.tsx`, `AuthProvider.tsx`, `Navbar.tsx`, `typescript`, `useFormModals`, `normalizeMemberUsername`, `@types/node`, `AuthProvider.tsx`, `applications/page.tsx`?**
  _High betweenness centrality (0.015) - this node is a cross-community bridge._
- **Why does `withSyncedPublished()` connect `PhotoPlacementsControl.tsx` to `Photo.tsx`, `AuthProvider.tsx`, `content-store.ts`, `typescript`, `slip/route.ts`, `types.ts`, `register.ts`, `seed.ts`?**
  _High betweenness centrality (0.010) - this node is a cross-community bridge._
- **Why does `Sb` connect `@types/node` to `useFormModals`, `content-store.ts`, `register.ts`?**
  _High betweenness centrality (0.007) - this node is a cross-community bridge._
- **What connects `__filename`, `__dirname`, `compat` to the rest of the system?**
  _257 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Photo.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Should `devDependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.08695652173913043 - nodes in this community are weakly interconnected._