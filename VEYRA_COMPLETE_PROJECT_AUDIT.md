# VEYRA STUDIO — Complete Project Audit

**Prepared:** 2026-12-14  
**Repository:** `/home/piyush-verma/VEYRA_STUDIO`  
**Mode:** Read-only audit  
**Deliverable:** This Markdown file was the only repository file created. No source, configuration, dependency, database, migration, authentication, storage, Git, or deployment changes were made.  
**Working tree preserved:** The four pre-existing uncommitted files were not edited, staged, committed, reverted, or removed.

---

## 0. Executive verdict

**The codebase is healthy and materially stronger than several older reports imply, but the project is not “complete” in the Phase 0–5 blueprint sense and is not ready for an unqualified launch.**

What is genuinely working:

- The public marketing site renders on the current production build.
- Anonymous access is public; `/admin`, `/client`, and `/profile` are protected.
- Public signup is removed from the UI and disabled on the hosted Supabase project.
- The security architecture is unusually thorough for this project size: role-gated middleware, origin checks, validation, consent-gated team publication, private originals, signed attachment URLs, storage signature checks, rate limits, and RLS-oriented migrations.
- `typecheck`, lint, all 107 unit tests, the production audit gate, and the production build pass.
- The new visual direction (“The Quiet Instrument”) is visible and coherent across the main public pages.

What prevents a “complete” verdict:

1. **Hosted site settings are mostly blank.** Sixteen of twenty-two public settings fields are empty strings, including `description`, `tagline`, `email`, all social links, `footer_text`, and all SEO fields. The homepage hero paragraph, page intros, contact methods, footer contact area, meta description, and social metadata are therefore incomplete.
2. **No publicly published team profiles exist.** The team index correctly shows an empty state, but the signature team 3D experience cannot be seen or tested. The existing viewer is still the older portrait-first, below-the-fold 4:3 implementation, not the Phase 3 model-first stage.
3. **The homepage 3D aperture scene is not implemented.** The current homepage is an editorial shell without the planned WebGL moment. Unused Phase 0 crystal components remain but are not the blueprint scene.
4. **There are verified delivery defects:** the entire main content is hidden behind a loading skeleton when JavaScript is disabled; desktop CLS measures 0.14 against a 0.05 target; unknown detail URLs return HTTP 200 with a 404-looking page; and the public content model is dynamically rendered with `Cache-Control: no-store`.
5. **Hosted security, credentialed workflows, email delivery, and production deployment remain unverified.** These are not code failures; they are verification and owner-action items.

**Launch posture:** `APPROVAL-GATED — CONTENT, TEAM 3D, HOSTED VERIFICATION, AND DELIVERY HARDENING PENDING`

**Recommended next step:** Approve the creative direction and the four working-tree design changes, provide content/credentials, then authorize Phase 2 only after the owner decisions in §17.

---

## 1. Scope, method, and limits

### 1.1 What was reviewed

- Git history and working-tree state.
- Full application inventory: 44 page routes, 21 API routes, 13 migrations, 19 test files, 21 root documentation files, and the existing backup directory.
- Phase 0 access/security behavior and Phase 1 design-foundation implementation.
- Public site, design system, logo, header, footer, page transitions, 404/error states.
- Authentication, middleware, admin/client guards, RBAC, storage, RLS-oriented migrations.
- Inquiry, attachment, data-request, notification, admin, and client-conversation workflows.
- Team publication consent and 3D viewer implementation.
- SEO, metadata, sitemap, robots, structured data, security headers.
- Automated checks, local production-runtime checks, responsive behavior, accessibility baseline, performance measurements.
- Hosted Supabase public surface and hosted Auth settings, read-only.

### 1.2 How it was verified

- Source inspection and cross-checking claims against current files.
- `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run audit`, `npm run audit:prod`.
- Local production server on `http://localhost:3107` built from the current `.next` output.
- Headless Google Chrome via the Chrome DevTools Protocol at 360, 390, 768, 1024, 1280, 1440, and 1920 px widths.
- HTTP route/status/header checks with `curl`.
- Read-only Supabase anon queries and the public settings RPC.
- JavaScript-disabled navigation, mobile-menu focus/Escape test, project-filter interaction, contact-form validation.
- Screenshots at desktop and mobile widths for the main public routes.

### 1.3 What was not performed

- No credentialed admin, editor, or client login.
- No real inquiry, data request, message, attachment, upload, or database write.
- No email delivery test.
- No real team profile or 3D model runtime test.
- No production Vercel/Supabase dashboard verification.
- No Lighthouse, WebPageTest, screen-reader, or real-device test.
- No Firefox or Safari test.
- No legal sufficiency review.
- No generated or invented content, data, accounts, or assets.

These gaps are called out explicitly rather than inferred as passed.

---

## 2. Current repository state

| Item | State |
|---|---|
| Branch | `main` |
| Commits | `f48d466 Initial commit`, `8b0d235 version 2` |
| Remote | `origin/main` → GitHub |
| Working tree | Four modified files, no new repository files before this report |
| Uncommitted files | `src/app/icon.svg`, `src/components/brand/Logo.tsx`, `src/components/design/Aperture.tsx`, `src/components/projects/ProjectFilters.tsx` |
| Nature of uncommitted work | New V monogram / aperture logo treatment and a small responsive project-filter change |
| Backups | 39 files under `backups/`; additional tracked `.bak` files under `src/app/login/` |
| Documentation | 21 root Markdown files; several predate the current tree |
| Source inventory | 186 files, 173 TypeScript/TSX files, ~17,242 lines |
| Tests | 19 Vitest files, 107 tests |
| Migrations | 13 SQL migrations (`0001`–`0013`) |

**Important:** the current screenshots and checks include the uncommitted logo/filter changes. A deployment from Git `HEAD` would not include them. They must not be lost. This audit deliberately left them untouched.

Older documents contain stale statements such as “not a git repository,” “18 files, 99 tests,” and “migrations 0001–0012.” The current tree is a Git repository with 19 files/107 tests and migration `0013`. Those documents should not be used as current status without reconciliation.

---

## 3. Automated verification results

| Check | Result | Evidence |
|---|---|---|
| TypeScript | **PASS** | `npm run typecheck` completed without errors |
| Lint | **PASS** | `npm run lint` completed with no warnings/errors; Next.js lint-deprecation notice only |
| Unit tests | **PASS** | 19 files, 107 tests passed |
| Production build | **PASS** | `npm run build` completed successfully on Next.js 15.5.29 |
| Production dependency audit | **PASS** | `npm run audit:prod`: 0 vulnerabilities |
| Full dependency audit gate | **PASS at high/critical threshold** | No high/critical findings; 6 dev-only advisories (5 moderate, 1 low) remain |
| CI definition | **PRESENT** | `.github/workflows/verify.yml`: Node 22, `npm ci`, `npm run audit`, `npm run verify` |
| CI run evidence | **NOT VERIFIED** | No remote GitHub Actions result was inspected |
| Console errors | **NONE** on normal public routes | One expected 404 resource error on the 404 route |
| Horizontal overflow | **NONE detected** | 360–1920 px; scroll width equals viewport width on tested routes |

The six dev-only advisories are in the ESLint dependency chain (`glob`, `rimraf`, `flat-cache`, `file-entry-cache`) plus `minimatch` under a TypeScript-ESLint dependency. They are not production runtime dependencies. `npm audit fix` would require a breaking ESLint upgrade; that is a Phase 6 maintenance decision, not a launch blocker.

---

## 4. Application inventory

### 4.1 Public site

| Route | Current behavior |
|---|---|
| `/` | 200; editorial homepage with hero, studio, selected work, capabilities, values, process, technology, testimonials empty state, insights empty state, closing CTA |
| `/about` | 200; studio dossier |
| `/projects` | 200; intro, filters, project cards |
| `/projects/[slug]` | 200 for the one published project; detailed case-study template |
| `/services` | 200; numbered service directory, 8 published services |
| `/services/[slug]` | 200; service detail |
| `/team` | 200; empty-state index (no publicly published profiles) |
| `/team/[slug]` | Not reachable with current public data; template supports portrait, model, history, contributions |
| `/process` | 200; process narrative |
| `/blog` | 200; empty-state archive |
| `/blog/[slug]` | Published template exists; no published article to test |
| `/contact` | 200; inquiry form and contact-method empty state |
| `/privacy`, `/cookies`, `/terms`, `/data-requests` | 200; legal/privacy templates and data-request form |
| `/welcome` | 200; optional access gateway |
| `/login` | 200; sign-in, forgot-password, reset modes; no signup UI |
| `/admin/login`, `/admin/reset-password` | 200 / reset template |
| `/client/login` | 307 to `/login` by design |
| `/insights` | 308 to `/blog` by design |
| Unknown top-level route | 404 with branded not-found page |
| Unknown dynamic detail route | **200 with 404-looking content** (see §13) |

### 4.2 Protected surfaces

- `/admin` and all admin dashboard pages redirect unauthenticated visitors to `/welcome?next=...`.
- `/client` and client conversation pages redirect unauthenticated visitors to `/welcome?next=...`.
- `/profile` redirects unauthenticated visitors to `/welcome?next=...`.
- `/admin/*` and `/client/*` enforce role checks after sign-in.
- `/auth/callback` exists for PKCE exchanges and uses safe next-path handling.

### 4.3 APIs

21 API route files cover admin resources, admin upload, admin conversations, admin inquiry export/attachments, client conversations/messages/attachments/read receipts, public inquiries, inquiry attachments, and data-request submit/status.

Unauthenticated admin/client API requests returned JSON 401/403 rather than page redirects. Public GETs to write-only inquiry/data-request endpoints returned 405. This is correct behavior.

### 4.4 Database and storage

- 13 migrations: initial schema, storage, public functions, security fixes, editor relations, editor hardening, client workspace, final hardening, storage/conversation hardening, inquiry service selection, least-privilege grants, owner readiness, taxonomy seed.
- Storage buckets: project covers/gallery/videos, team avatars/models/private originals, blog media, site assets, client files.
- Private originals are normalized to `null` in public data and are restricted to administrators in the upload route.
- Storage object policies are defined in migrations for published team models, client files, and inquiry attachments.

### 4.5 Hosted public data snapshot

Read-only anon queries on 2026-12-14 returned:

| Dataset | Publicly visible result |
|---|---|
| Published projects | 1 (`Tavryne Code`) |
| Published services | 8 |
| Public team profiles | 0 |
| Published blog posts | 0 |
| Approved testimonials | 0 |
| Project categories | 10 seeded |
| Technologies | 0 |
| Service categories | 0 |
| Blog categories | 0 |

These are content-readiness findings, not route failures.

---

## 5. Phase 0 verification

Phase 0 was the “unblock” phase: public access, signup policy, guards, migrations, dependencies, and documentation truth.

| Phase 0 item | Verdict | Evidence and caveat |
|---|---|---|
| Public homepage and core marketing routes return 200 | **PASS** | `/`, `/about`, `/projects`, `/services`, `/team`, `/process`, `/blog`, `/contact`, legal pages, `/welcome`, `/login` |
| Admin/client/profile remain protected | **PASS** | 307 redirects to `/welcome?next=...`; middleware role checks inspected |
| Public signup removed and disabled | **PASS** | No signup UI in current login/header/welcome; hosted Supabase Auth reports `disable_signup: true`; Google provider disabled |
| Migration guard tests | **PASS** | `src/lib/migration-guards.test.ts` passes within the 107-test suite |
| Dependency high/critical gate | **PASS** | 0 production vulnerabilities; 0 high/critical advisories; dev-only moderate/low remain |
| Documentation truth-up | **PARTIAL** | Several root reports are stale on Git state, test counts, migration range, and completion level |
| Hosted migration/RLS/grants verification | **BLOCKED** | No authorized service-role/dashboard access used; public behavior is consistent, but applied policy state cannot be certified from the anon key |

**Phase 0 verdict: SUBSTANTIALLY COMPLETE, with hosted verification blocked and documentation drift remaining.**

---

## 6. Phase 1 verification

Phase 1 was the design foundation: tokens, typography, logo, header/footer, motion primitives, media primitives, buttons, page transitions, and 404.

| Phase 1 item | Verdict | Evidence and caveat |
|---|---|---|
| Obsidian/mercury/bone/ember palette and CSS tokens | **PASS** | `globals.css`, Tailwind tokens; rendered pages use the palette consistently |
| Self-hosted Satoshi, Instrument Serif, IBM Plex Mono | **PASS** | Local WOFF2 files; preload Link headers observed; `display: swap` |
| Architectural V monogram / elliptical aperture | **PASS in working tree** | New logo is visible in header/footer; four related files are uncommitted |
| Editorial header with desktop nav, profile area, Start a project CTA | **PASS** | Desktop and mobile screenshots; active-section underline |
| Full-screen mobile navigation with focus trap, Escape, scroll lock | **PASS** | Dialog role/modal, focus entered inside, Escape closed it and returned focus to the trigger |
| Footer with closing statement, navigation, connect, legal, oversized mark | **PASS, content incomplete** | Structure and visual treatment work; direct email/social links are absent because settings are blank |
| Motion primitives (`Reveal`, `StaggerGroup`, reduced-motion behavior) | **PASS, delivery caveat** | Reduced motion is respected; however initial SSR opacity:0 hides content until hydration |
| Page veil, custom 404, error/global-error pages | **PASS** | Page veil is CSS-driven; custom 404 renders; root error boundaries exist |
| Responsive baseline | **PASS** | No horizontal overflow at 360, 390, 768, 1024, 1280, 1440, 1920; mobile menu works |
| Accessibility baseline | **PARTIAL** | Landmarks, skip link, labels, focus-visible, reduced motion, contrast pass; no-JS, 3D keyboard access, heading order, and duplicate SVG IDs need work |
| Formal Lighthouse/screen-reader/real-device sign-off | **NOT PERFORMED** | No such tooling or devices were available |

**Phase 1 verdict: DESIGN FOUNDATION SUBSTANTIALLY COMPLETE; formal acceptance sign-off not earned.** The main gaps are not visual taste; they are progressive enhancement, accessibility edge cases, and the uncommitted logo state.

---

## 7. Design, logo, header, and footer assessment

### 7.1 Overall visual verdict

The current site successfully executes the “Quiet Instrument” direction: near-black obsidian fields, bone typography, mercury hairlines, restrained ember accents, large editorial serif italics, technical mono labels, architectural spacing, and a single aperture motif. It reads as a studio, not a generic agency template.

The strongest screens are the homepage hero, project detail, service detail, login, and 404. The project index and team index are visually clean but sparse because of missing content.

### 7.2 Logo

- The working-tree logo is an architectural V built from two strokes, enclosed by an elliptical aperture, with a small ember signal point.
- It is visibly consistent with the header/footer wordmark and the favicon (`src/app/icon.svg`).
- It is a clear improvement over the older aperture-only mark and aligns with the blueprint’s “V + aperture” concept.
- **Risk:** the logo and related aperture changes are uncommitted. If the repository is deployed from `HEAD` or reset, the current brand work is lost.
- **Owner action:** review and approve, then commit these four files before any deployment.

### 7.3 Header

- Transparent-over-hero and solid-on-scroll treatment; 76 px desktop bar.
- Desktop nav: Work, Services, Studio, Team, Process, Blog; active underline in ember.
- Sign-in and Start a project actions; no signup entry.
- Mobile: full-screen editorial menu with dialog semantics, focus trap, Escape close, body scroll lock, and focus restoration.
- Announcement bar support exists and is currently disabled by settings.
- Minor: the public header’s auth state is resolved client-side after hydration, so the “Sign in” action is absent in a no-JavaScript render.

### 7.4 Footer

- Oversized “Let’s shape something worth building.” closing statement.
- Navigate column, Connect column, legal links, copyright, and small mark.
- The footer’s introductory copy falls back through `footer_text` and `description`, both currently blank in hosted settings; the rendered footer is therefore more sparse than designed.
- Direct email, phone, WhatsApp, and social links are absent because settings are blank. The “Connect” column is reduced to “Start a conversation.”
- The layout remains visually balanced, but the owner must publish real contact details for the footer to do its conversion job.

### 7.5 Typography and contrast

- Satoshi provides the contemporary sans voice; Instrument Serif italic supplies the editorial emphasis; IBM Plex Mono carries technical labels.
- Key text tokens measured against the obsidian background:

| Token | Approx. contrast on `#050607` |
|---|---|
| Bone `#F4F0E8` | 17.8:1 |
| Mercury 200 `#C9D0D7` | 13.0:1 |
| Mercury 300 `#AEB7C0` | 10.0:1 |
| Ash `#9BA3AC` | 8.0:1 |
| Mercury 500 `#7E8995` | 5.7:1 |
| Ember 400 `#DD7A47` | 6.7:1 |

All primary and secondary text combinations sampled pass WCAG AA for normal text. The only typographic concern is extremely small brand microcopy, such as the `0.46rem` “STUDIO” wordmark; it is decorative but below comfortable reading size.

### 7.6 Page-level visual notes

| Page | Assessment |
|---|---|
| Home | Strong editorial hero and section rhythm; hero paragraph is empty; selected work has one project; testimonials/insights show empty states |
| About | Strong oversized manifesto hero; body intro depends on empty `description`; the page needs real studio narrative |
| Projects | Clear intro and filter rail; large whitespace before results; one project card is not the intended editorial chapter index |
| Project detail | Strong case-study layout and metadata; content is still sparse and media depends on the project record |
| Services | Numbered directory works; 8 services render; public copy refers to the “studio content system,” which reads as internal tooling language |
| Service detail | Strong detail template; the same internal “Published service entry…” line appears in the hero |
| Team | Good empty state, but no profiles means no portrait rail and no 3D |
| Process | Editorial process narrative; static rather than the planned pinned signal path |
| Blog | Good empty state; no published articles |
| Contact | Strong split layout; direct-contact panel explicitly says details are not published; form validation and labels work |
| Login | Cohesive, restrained, no signup; mobile layout simplifies cleanly |
| 404 | Strong branded “out of frame” page with useful recovery links |
| Welcome | Clear optional gateway; currently indexable and not linked prominently |

---

## 8. Feature status matrix

Classification meanings used here:

- **COMPLETE AND VERIFIED** — implemented, exercised in the current build, and observed working.
- **IMPLEMENTED BUT NOT VERIFIED** — source and/or tests exist, but end-to-end/credentialed/runtime proof was unavailable.
- **PARTIALLY IMPLEMENTED** — a working subset exists, or the implementation diverges materially from the Phase 1–5 target.
- **NOT IMPLEMENTED** — no working implementation found.
- **BLOCKED** — cannot be verified without missing data, credentials, or owner access.
- **NEEDS OWNER ACTION** — depends on content, configuration, legal review, approval, or deployment.

| Feature | Status | Evidence / gap |
|---|---|---|
| Brand tokens, typography, editorial components | **COMPLETE AND VERIFIED** | Rendered across public pages; contrast sampled; fonts load |
| Logo, header, footer, mobile menu | **COMPLETE AND VERIFIED** | Visual/runtime checks; four brand files uncommitted |
| Page transitions, 404, error boundaries | **COMPLETE AND VERIFIED** | Page veil and branded 404 observed; error files present |
| Homepage editorial shell | **PARTIALLY IMPLEMENTED** | All major sections render; empty settings and missing 3D/content weaken it |
| Homepage aperture 3D scene | **NOT IMPLEMENTED** | No WebGL scene on home; unused CrystalHero/CrystalScene remain |
| Project index and filters | **PARTIALLY IMPLEMENTED** | Search/clear/empty-state verified; still a card grid, not the planned chapter index |
| Project detail | **IMPLEMENTED BUT NOT VERIFIED** | One project rendered; gallery/media variety and external links not exercised beyond source |
| Services index/detail | **COMPLETE AND VERIFIED** | Eight services and one detail route rendered; public copy needs cleanup |
| Team index “illuminated ring” lineup | **PARTIALLY IMPLEMENTED** | Horizontal card rail exists; no illuminated circles and no published data |
| Team profile + 3D viewer | **PARTIALLY IMPLEMENTED** | Portrait-first page; below-fold 4:3 viewer with old lighting; no runtime model |
| Team consent gate and private originals | **IMPLEMENTED BUT NOT VERIFIED** | App filters and migration policies inspected; hosted RLS not certified |
| Blog/insights archive and article | **PARTIALLY IMPLEMENTED** | Routes and empty states render; no published article |
| Testimonials | **PARTIALLY IMPLEMENTED** | Approved-only query and empty state exist; no approved data |
| Contact/inquiry form | **IMPLEMENTED BUT NOT VERIFIED** | Validation/honeypot/consent and accessible errors observed; no real submission |
| Inquiry attachments and owner email | **IMPLEMENTED BUT NOT VERIFIED** | Tokenized post-submit upload and Resend path exist; no delivery test |
| Data requests | **IMPLEMENTED BUT NOT VERIFIED** | Submit/status/reference-token flow exists; no real request |
| Public route protection | **COMPLETE AND VERIFIED** | 307 redirects for `/admin`, `/client`, `/profile`; public routes remain 200 |
| Signup and OAuth policy | **COMPLETE AND VERIFIED** | No signup UI; hosted `disable_signup: true`; Google provider disabled |
| Admin authentication/RBAC | **IMPLEMENTED BUT NOT VERIFIED** | Middleware/guards/roles inspected; no credentialed sign-in |
| Admin content CRUD | **IMPLEMENTED BUT NOT VERIFIED** | Generic resource manager and schemas exist; no end-to-end edit/publish test |
| Admin media/3D upload | **IMPLEMENTED BUT NOT VERIFIED** | MIME/signature/size checks and private-original restrictions inspected; no upload |
| Client workspace/conversations | **IMPLEMENTED BUT NOT VERIFIED** | Polling, signed attachments, read receipts, role guard inspected; no client session |
| Admin inquiry pipeline/CSV | **IMPLEMENTED BUT NOT VERIFIED** | List/detail/notes/attachments/export exist; CSV formula escaping inspected |
| SEO metadata/sitemap/robots/JSON-LD | **PARTIALLY IMPLEMENTED** | Routes exist; blank settings produce no meta description/OG image; production origin unverified |
| Security headers/CSP | **COMPLETE AND VERIFIED** | CSP, nosniff, DENY, Referrer-Policy, Permissions-Policy, HSTS observed |
| Hosted Supabase schema/RLS/grants | **BLOCKED** | Public behavior consistent; no authorized policy-level inspection |
| Performance | **PARTIALLY IMPLEMENTED** | No long tasks >50 ms in headless; desktop CLS 0.14; dynamic/no-store; ~254 KB JS |
| Accessibility | **PARTIALLY IMPLEMENTED** | Strong baseline; no-JS, 3D keyboard, heading order, duplicate IDs remain |
| Automated testing/CI | **PARTIALLY IMPLEMENTED** | 107 unit tests and CI config; no component/E2E/visual/a11y/coverage gate |
| Production deployment | **NEEDS OWNER ACTION** | No production environment/domain/env verification |
| Public content readiness | **NEEDS OWNER ACTION** | 16/22 settings blank; no team/testimonials/posts/technologies |
| Legal review | **NEEDS OWNER ACTION** | Legal pages render; legal sufficiency not assessed |
| Documentation/repo hygiene | **NEEDS OWNER ACTION** | Stale reports and tracked backups |

---

## 9. Security review

### 9.1 Verified controls

| Area | Finding |
|---|---|
| Route protection | `/admin`, `/client`, `/profile` gated; APIs use explicit JSON auth failures |
| Role enforcement | Admin/editor/client roles checked in middleware, server guards, and admin resource actions |
| Editor restrictions | Editors cannot delete, cannot manage settings/inquiries/data requests/service categories, and cannot set team consent/testimonial approval fields |
| CSRF/origin checks | Mutating routes use same-origin checks in production; missing Origin is rejected in production |
| Input validation | Zod schemas for inquiries, data requests, conversations, admin resources, settings; safe URL validation |
| Sanitization | Control-character stripping; `sanitize-html` available; JSON-LD escapes `<`, `>`, `&` |
| Rate limiting | In-memory per-instance limits plus database triggers for inquiry/data-request abuse |
| Attachment validation | MIME allowlists, magic-byte signatures, size caps, UUID-shaped storage paths |
| Storage privacy | Private team originals admin-only; public team models gated by published-profile policy; client files signed for 600 seconds |
| CSV export | Formula-injection prefix protection and quote escaping |
| Secrets | Service-role key absent from `src`; `.env.local` ignored; only anon key is public by design |
| Auth policy | Hosted signup disabled; email autoconfirm off; Google provider off |
| Headers | CSP, `X-Content-Type-Options`, `X-Frame-Options: DENY`, Referrer-Policy, Permissions-Policy, production HSTS |

### 9.2 Residual risks and unverified items

- **Hosted RLS/policies are not certified.** Migrations and migration-guard tests are strong evidence, but a policy can be absent or altered in the hosted project. The anon key cannot prove this.
- **Credentialed role isolation is unverified.** Admin/editor/client boundaries are clear in source, but must be penetration-tested with real sessions.
- **CSP uses `'unsafe-inline'` for scripts and styles.** This is common for Next.js but weaker than a nonce/hash policy. It is a hardening item, not an observed vulnerability.
- **Rate limiting is per server instance in the app layer.** Database triggers cover inquiry/data-request submission, but client-message/attachment limits are not durable across serverless instances.
- **Email delivery is unverified.** Resend is optional; real owner-recipient delivery and failure handling were not exercised.
- **No independent vulnerability scan was run** beyond `npm audit`. No high/critical dependency findings were present; six dev-only low/moderate advisories remain.
- **No legal/privacy review** was performed.

**Security verdict: STRONG SOURCE-LEVEL POSTURE; HOSTED AND CREDENTIALED VERIFICATION PENDING.** No critical or high-severity implementation flaw was found in this read-only review.

---

## 10. Business workflow assessment

### 10.1 Inquiry workflow

Implemented in source:

1. Public form with request type, full name, email, service, custom requirement, project description, privacy consent, honeypot, and optional post-submit attachment.
2. Client-side React Hook Form validation and server-side Zod validation.
3. Origin check, IP-based rate limit, duplicate suppression, and database-level rate-limit trigger.
4. Private inquiry record, upload token, attachment record, signed admin download.
5. Owner notification through Resend when configured; failure does not block the saved inquiry.
6. Admin list/detail, status/priority updates, notes, attachments, CSV export.

What was verified:

- Empty-submit validation produced six native-invalid controls and five accessible alert messages.
- Service options rendered (10 `<option>` entries including placeholder/Other).
- Public GET returns 405; unauthenticated admin access returns 401/403.
- Honeypot and consent requirements are present.

What was not verified:

- A real inquiry write.
- Owner email delivery.
- Admin/editor handling of the resulting record.
- Attachment upload/download.
- Status transitions and CSV content.

**Status: IMPLEMENTED BUT NOT VERIFIED.**

### 10.2 Client workspace

- Client conversations list/thread, 15-second polling, message send, read receipts, signed client-file attachments, and no internal-message exposure by policy.
- `requireClient()` requires an authenticated profile with role `client`.
- Client API routes check conversation ownership and use RLS/session clients.

**Status: IMPLEMENTED BUT NOT VERIFIED.** No client account or conversation was available.

### 10.3 Data requests

- Submit access/correction/deletion/portability/objection requests.
- Generates a reference code and hashed lookup token; status lookup requires the token.
- Admin status updates and owner notification.
- Public GET 405 and status rate limits observed.

**Status: IMPLEMENTED BUT NOT VERIFIED.**

### 10.4 Admin operations

- Dashboard counts, project/service/team/insight/testimonial/taxonomy/settings managers.
- Media library, 3D asset inventory, client files, conversations, inquiries, data requests, activity log.
- Generic `ResourceManager` with schema validation and resource-specific authorization.

**Status: IMPLEMENTED BUT NOT VERIFIED.**

### 10.5 Not present / out of scope

No payments, invoicing, CRM, proposal e-signature, or analytics product was found. Their absence is not treated as a defect because they are outside the current blueprint.

---

## 11. Team 3D deep dive

### 11.1 Current implementation

- Team index: horizontal card rail (`TeamCards`), portrait-first cards, arrow controls, snap scrolling, keyboard-scrollable region.
- Team profile: portrait and biography first; 3D section below, in a 4:3 rounded panel.
- Viewer: dynamic import, IntersectionObserver lazy load, load/reset/fullscreen buttons, error boundary, reduced-motion auto-rotate disable, OrbitControls drag/zoom.
- Scene: ambient/directional/point lights, OrbitControls, auto-rotation; lighting colors include `#4da3ff`, `#7650f5`, and `#a992ff`.
- Publication: public queries require `visibility = 'published'` and `consent_confirmed = true`; private original paths are normalized to `null`.

### 11.2 Gaps against the Phase 3 blueprint

| Requirement | Current state |
|---|---|
| Illuminated circular ring lineup on team index | Not implemented; cards remain |
| Model-first 60/40 profile stage | Not implemented; portrait first, 3D below fold |
| Keyboard rotate/zoom, `R` reset, `F` fullscreen | Not implemented; only visible buttons and pointer OrbitControls |
| Visible “Drag to rotate” prompt and live status | Partial description text; no dedicated overlay/live status |
| Reduce/disable auto-rotation | Implemented via wrapper `useReducedMotion` |
| Pause rendering when offscreen | Not implemented; IntersectionObserver only triggers initial load |
| Quality tiers / device capability fallback | Not implemented |
| DPR cap 1.5 desktop / 1 mobile | Not implemented; current `dpr={[1, 1.75]}` for all devices |
| Model budget 4 MB / mobile LOD 1.5 MB | Not enforced; upload limit is 50 MB and no triangle/LOD validation |
| Static poster fallback | No poster asset; error boundary and empty state only |
| One WebGL context on the index | Satisfied (index is CSS/HTML) |
| Consent and private originals | Implemented in application logic and migration policies |

### 11.3 Runtime status

**BLOCKED.** There are no publicly published team profiles and no published model. The team page correctly renders an empty state. No real 3D runtime, model load, control behavior, frame budget, or mobile fallback could be tested without inventing data or bypassing consent.

**Overall status: PARTIALLY IMPLEMENTED — functional Phase 0 viewer, not Phase 3 signature experience.**

---

## 12. SEO, metadata, and public discoverability

Present:

- Canonical metadata helper and `metadataBase`.
- Per-page titles/descriptions for public routes.
- Open Graph/Twitter card support when an OG image exists.
- JSON-LD for Organization, Project, Article, and Person.
- `robots.txt` with admin/API/client/auth disallow rules.
- Sitemap with static pages plus published projects/services/posts.
- Intentional `/insights` → `/blog` 308 redirects.

Defects and gaps:

| Issue | Evidence | Impact |
|---|---|---|
| Empty meta description | Homepage HTML has no `<meta name="description">`; hosted `seo_description` and `description` are empty | Weak search snippets |
| Generic home title | `<title>VEYRA STUDIO</title>`; hosted `seo_title` empty | Weak search result branding |
| No OG image | `og_image_path` empty; no local OG asset or generated image route | Social shares lack a visual card |
| Canonical/sitemap point to localhost locally | `NEXT_PUBLIC_SITE_URL` currently resolves to `http://localhost:3000` | Must be replaced with the production HTTPS origin before launch |
| Unknown detail routes return 200 | `/blog/foo`, `/projects/foo`, `/services/foo`, `/team/foo` | Soft 404s; noindex mitigates but HTTP semantics are wrong |
| `/welcome` is indexable | `<meta name="robots" content="index, follow">`; not in sitemap | Unnecessary indexable access page |
| Public service copy references internal systems | “studio content system” and “Published service entry…” | Reads like backend copy, not client-facing copy |

The sitemap currently contains the 12 static pages, one project, and eight service routes, with the static `lastModified` date `2026-11-29`. It excludes `/login`, `/welcome`, legal-adjacent auth pages, and internal routes. That routing choice is reasonable, but `/welcome` should be `noindex`.

**SEO status: PARTIALLY IMPLEMENTED — infrastructure is good; metadata and content are not launch-ready.**

---

## 13. Performance, rendering, and accessibility measurements

### 13.1 Measured page performance

Local production build, hosted Supabase, headless Chrome, no network/CPU throttling:

| Viewport | LCP | CLS | Long tasks >50 ms | Horizontal overflow |
|---|---:|---:|---|---|
| 360 × 844 | 1,508 ms | 0.0000 | none | none |
| 390 × 844 | 2,080 ms | 0.0000 | none | none |
| 768 × 1000 | 1,484 ms | 0.1400 | none | none |
| 1024 × 1000 | 1,872 ms | 0.1400 | none | none |
| 1280 × 1000 | 2,368 ms | 0.1406 | none | none |
| 1440 × 1000 | 1,272 ms | 0.1405 | none | none |
| 1920 × 1000 | 1,664 ms | 0.1403 | none | none |

These are not Lighthouse scores and not real-device results. They are useful directional evidence:

- LCP is inside the 2.5 s target in this local run, but desktop values are volatile and the hero is artificially delayed by hydration.
- CLS is far above the blueprint’s 0.05 target on every desktop/tablet width. The PerformanceObserver attributed the shift to the footer moving when the streamed loading shell was replaced by the full page.
- No long tasks over 50 ms were recorded in this environment; do not interpret that as a TBT/INP guarantee on mid-range phones.

### 13.2 Bundle/transfer observations

First-load transfer on the homepage in a fresh Chrome profile:

| Resource class | Approx. transfer |
|---|---:|
| JavaScript | 254 KB |
| Fonts (5 WOFF2 files) | 143 KB |
| CSS | 13 KB |
| HTML | 46 KB |

The blueprint target was roughly 180 KB of public JS before the dynamic 3D chunk. The current homepage is roughly 254 KB JS transfer. Fonts are preloaded via HTTP `Link` headers, which is good. `three` is not loaded on the homepage or project/team index. 3D is dynamically imported on team profiles only.

### 13.3 Rendering architecture defect

Every public page calls `getSettings()` → `getServerSupabase()` → Next.js `cookies()`. This forces dynamic rendering and produces:

`Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate`

Consequences:

- Public pages cannot be served from a static/ISR cache.
- Every page pays middleware auth lookup plus Supabase settings/data latency.
- TTFB observed between roughly 265 ms and 1,105 ms locally depending on route/warmth.
- The route-level `loading.tsx` shell is streamed first; the real page content is delivered in a hidden streamed container and swapped in after hydration.
- That swap is the likely cause of the measured 0.14 CLS and the hidden no-JS state.

This is the single highest-leverage engineering issue in the project: it affects performance, resilience, SEO, and CLS at once, and it is fixable without changing the public design.

### 13.4 No-JavaScript behavior

With JavaScript disabled in Chrome:

| Route | What renders |
|---|---|
| `/` | Header/footer + “ALIGNING SIGNAL” loading skeleton; no hero, no `<h1>`, no main content |
| `/team` | Header/footer + loading skeleton; no team content |
| `/contact` | Header/footer + loading skeleton; no form |

The full content exists in the HTML in a `hidden` streamed container (`div hidden id="S:0"`), but the loading skeleton is what a no-JS user sees indefinitely. The same failure mode would affect a browser where hydration fails or a crawler that does not execute JavaScript. The homepage HTML also contains 29 server-rendered elements with `opacity:0` from `Reveal`, including above-the-fold hero content, further delaying visible LCP until hydration.

This is a progressive-enhancement defect, not just a no-JS edge case. The marketing site should render readable primary content without JavaScript.

### 13.5 Accessibility baseline

Passing or present:

- Skip-to-content link, `<main id="main-content">`, header/nav/footer landmarks.
- One `<h1>` on tested public pages.
- Form labels, required indicators, `aria-describedby`, `aria-invalid`, `role="alert"` errors.
- Visible `:focus-visible` outline.
- `prefers-reduced-motion` handling in CSS and Framer Motion.
- Mobile menu dialog semantics, focus trap, Escape, scroll lock, focus restoration.
- No missing image `alt` attributes in tested pages.
- All sampled text tokens pass AA contrast.
- No horizontal overflow at tested widths.

Gaps:

| Gap | Evidence |
|---|---|
| Main content unavailable without JS | §13.4 |
| Hero/LCP delayed by initial opacity:0 | 29 SSR nodes; LCP H1 after hydration |
| 3D canvas not keyboard operable | Pointer-only OrbitControls; no key handlers; generic `<div aria-label>` without a role |
| Heading order skip on `/projects` | H1 → ProjectCard H3 with no H2 |
| Duplicate SVG gradient IDs | Multiple `ApertureField`/`ApertureMark`/`SignalRing` instances repeat `veyra-*` IDs |
| No form error summary/focus management | Inline alerts are present; focus is not moved to the first invalid field |
| Tiny brand wordmark | `0.46rem` “STUDIO” microcopy |
| No screen-reader/real-device audit | Not performed |

**Accessibility status: PARTIALLY IMPLEMENTED — strong baseline, not acceptance-ready.**

### 13.6 Soft 404 behavior

| URL | HTTP status | Rendered content |
|---|---:|---|
| `/nonexistent-page` | 404 | Branded 404 |
| `/blog/foo` | **200** | Branded 404 page, title “Article not found” |
| `/projects/foo` | **200** | Branded 404 page, title “Project not found” |
| `/services/foo` | **200** | Branded 404 page, title “Service not found” |
| `/team/foo` | **200** | Branded 404 page, title “Profile not found” |

The not-found UI and `noindex` metadata are good, but the HTTP status is wrong. This is consistent with `notFound()` being called after the route-level loading boundary has already streamed a 200 response. It should be fixed before launch; search engines should receive a true 404 for missing detail pages.

---

## 14. Prioritized defect register

### P0 — launch blockers / must be resolved before launch approval

| ID | Finding | Evidence | Owner |
|---|---|---|---|
| P0-1 | Public settings are mostly blank | 16/22 RPC fields empty; empty hero paragraph, no contact details, no meta description | Owner + code fallback decision |
| P0-2 | No publicly published team profiles or 3D model | Team page empty state; 0 public profiles; viewer not runtime-tested | Owner content/consent + Phase 3 |
| P0-3 | Hosted RLS/grants and credentialed roles unverified | Only anon surface inspected; no admin/client sessions | Owner/authorized tester |
| P0-4 | Production deployment, domain, and email delivery unverified | No production access; local site URL is localhost; Resend not exercised | Owner |
| P0-5 | No-JavaScript main content hidden and desktop CLS 0.14 | §13.3–13.4 | Phase 2 engineering |

### P1 — should be fixed in Phase 2–4 before a public launch

| ID | Finding | Evidence |
|---|---|---|
| P1-1 | Public pages dynamically rendered with `no-store` | Cookie-bound public Supabase client |
| P1-2 | Unknown detail routes return 200 | `/blog/foo`, `/projects/foo`, `/services/foo`, `/team/foo` |
| P1-3 | 3D viewer lacks keyboard controls, offscreen pause, quality tiers, poster fallback, and Phase 1 palette | `TeamModelScene.tsx`, `TeamModelViewer.tsx` |
| P1-4 | Project index remains a card grid, not the editorial chapter index | `ProjectFilters.tsx`, `ProjectCard.tsx` |
| P1-5 | No OG image and no meta description on the homepage | Hosted settings + absence of OG asset |
| P1-6 | Team index is a card rail, not the illuminated ring lineup | `TeamCards.tsx` |
| P1-7 | Testimonials/insights/blog/team empty states dominate the public site | Hosted content counts |
| P1-8 | No component/E2E/visual/accessibility test gate | Vitest is node/unit only |

### P2 — polish and maintainability

| ID | Finding | Evidence |
|---|---|---|
| P2-1 | Public pages use internal “studio content system” copy | Services index/detail |
| P2-2 | Raw Zod messages appear in form errors | “Too small: expected string …” on empty contact submit |
| P2-3 | `/projects` skips H2 before project-card H3 | Heading-level audit |
| P2-4 | Duplicate SVG gradient IDs | Repeated `veyra-aperture-*`, `veyra-signal-arc`, `veyra-field-*` |
| P2-5 | `/welcome` is indexable | `index, follow`; not in sitemap |
| P2-6 | Tracked backups and stale status reports | 39 backup files; docs with old counts |
| P2-7 | Unused CrystalHero/CrystalScene and ScrollProgress; GSAP only used by the unused progress component | Source search |
| P2-8 | Tiny `0.46rem` wordmark | Logo component |
| P2-9 | No error-summary/focus move on invalid form submit | Contact form behavior |

---

## 15. Content and configuration readiness

### 15.1 Hosted site settings

The public settings RPC returned 22 fields. Non-empty fields were only `studio_name`, `theme_accent`, `insights_enabled`, `announcement_enabled`, and `testimonials_enabled`.

Empty fields included:

`email`, `phone`, `address`, `tagline`, `description`, `footer_text`, `seo_title`, `seo_description`, `logo_path`, `og_image_path`, all four social links, `whatsapp_number`, and `announcement_text`.

This directly causes:

- Empty hero description on `/`.
- Empty intro copy on `/about`, `/projects`, `/services`, `/team`, and `/contact`.
- No email/phone/WhatsApp/address/social links in contact and footer.
- No meta description or social description.
- Generic homepage title.
- No social share image.

The `theme_accent` value is the older blue `#4da3ff`, while the current design system uses ember `#DD7A47`; the field is not referenced by public components, so this is a settings inconsistency rather than a live visual defect.

### 15.2 Content inventory

| Content | Public count | Readiness |
|---|---:|---|
| Projects | 1 | Sparse; one case study |
| Services | 8 | Good seed; copy needs cleanup |
| Team profiles | 0 | Blocks the signature experience |
| Testimonials | 0 | Empty section |
| Blog posts | 0 | Empty archive |
| Technologies | 0 | Home falls back to static capability list |
| Categories | 10 project categories | Seeded |
| Service/blog categories | 0 | Admin taxonomy needs setup |

### 15.3 Content recommendation

- Fill all public settings through the admin Settings screen, including SEO and OG fields.
- Publish at least one approved team profile with a consent-confirmed model before claiming the team 3D experience is live.
- Publish 2–3 real case studies, 3–6 testimonials, and 2–4 articles only when approved content exists.
- Replace internal “content system” copy with client-facing language.
- Add a proper 1200×630 OG image and a default social card.
- Treat blank settings as missing in code for narrative fields, so `DEFAULT_SETTINGS` can provide safe copy without masking intentionally blank contact details.

---

## 16. Owner actions

These require owner approval, credentials, content, or external dashboards. They were not performed by this audit.

### 16.1 Brand and repository

- [ ] Review and approve the uncommitted logo/aperture/filter changes.
- [ ] Commit the four working-tree files after approval; do not deploy from a tree that omits them.
- [ ] Decide whether to keep the tracked `.bak` files and `backups/` directory or move them out of the release branch.
- [ ] Reconcile stale root reports (`PROJECT_STATUS.md`, `FINAL_PROJECT_COMPLETION_REPORT.md`, handover docs) with the current Git/test/migration state.

### 16.2 Content

- [ ] Populate `studio_name`, `tagline`, `description`, `email`, `phone`, `address`, social links, WhatsApp, footer text, SEO title, SEO description, and OG image.
- [ ] Publish approved project media and at least one additional case study.
- [ ] Publish approved team profiles with consent confirmation and optimized 3D models.
- [ ] Publish approved testimonials and articles.
- [ ] Seed technologies, service categories, and blog categories if the admin UI depends on them.
- [ ] Replace internal “studio content system” copy with public-facing language.

### 16.3 Supabase / Auth / storage

- [ ] Verify that migrations `0010`–`0013` are applied in the hosted project; do not assume from the local files.
- [ ] Verify RLS policies, grants, storage policies, and private-original behavior with an authorized admin session.
- [ ] Verify Auth Site URL, redirect allowlist, SMTP, password reset, and email templates.
- [ ] Keep public signup disabled and Google OAuth disabled until deliberately configured and tested.
- [ ] Verify inquiry/data-request rate-limit triggers and attachment policies.

### 16.4 Email and deployment

- [ ] Configure Resend API key, verified sender, and owner recipient in the deployment environment.
- [ ] Send a controlled test inquiry and confirm owner delivery, attachment notification, and failure behavior.
- [ ] Set `NEXT_PUBLIC_SITE_URL` to the production HTTPS origin in Vercel; redeploy after metadata changes.
- [ ] Add Supabase URL/anon key and Resend variables to Vercel; never add the service-role key.
- [ ] Deploy and verify canonical URLs, sitemap, robots, OG metadata, security headers, auth redirects, and 404 statuses in production.
- [ ] Confirm domain/HTTPS and run a production smoke test.

### 16.5 Credentialed QA

- [ ] Provide owner-approved admin, editor, and client test accounts.
- [ ] Test admin CRUD, editor restrictions, testimonial approval, team consent, media/3D upload, inquiry handling, CSV export, and activity logs.
- [ ] Test client conversation isolation, signed attachments, read receipts, and internal-message hiding.
- [ ] Test inquiry submission, attachment upload/download, data-request submit/status, and owner notifications.
- [ ] Test password reset and any enabled OAuth flow.

### 16.6 Legal and launch

- [ ] Obtain legal review of privacy, cookies, terms, and data-request copy.
- [ ] Confirm the public/private access decision: public marketing site, optional `/welcome`, protected `/admin`, `/client`, `/profile`.
- [ ] Approve the Phase 2–5 roadmap and the launch gate.

---

## 17. Phase 2–5 roadmap

This roadmap assumes the existing “Quiet Instrument” direction and preserves the working backend. It does not rebuild working auth, inquiry, admin, or client flows. Phase 2–5 are sequential where dependencies require it; Phase 4 can proceed in parallel with Phase 3 content work.

### Phase 2 — Finish the home experience and fix public delivery

**Objective:** Make the public site fast, resilient, content-complete, and visually finished before adding the signature 3D work.

**Scope**

1. **Content truth and fallbacks**
   - Populate the blank public settings fields.
   - Treat empty narrative fields as missing so defaults can supply safe copy; do not invent contact details.
   - Replace internal service copy.
   - Add a real OG image and verify social metadata.
2. **Rendering and performance**
   - Separate public read access from the cookie-bound auth client so marketing pages can be static/ISR.
   - Remove the public `no-store` behavior where safe.
   - Rework or remove the route-level loading shell so initial HTML contains visible primary content and the footer does not jump after hydration.
   - Ensure hero H1/paragraph are visible without JavaScript; keep reveal motion as enhancement.
   - Fix true 404 statuses for missing detail pages.
   - Reduce public JS toward the 180 KB target and keep 3D dynamically imported.
3. **Home design completion**
   - Decide whether the planned aperture 3D scene is in scope. If yes, implement the procedural monolith/aperture scene with a static poster fallback, reduced-motion path, offscreen pause, and no pointer-follow. If no, remove the promise from the blueprint and stop treating the missing scene as a defect.
   - Complete selected-work/proof/journal sections with approved content.
4. **Verification**
   - Add a no-JS smoke test, 404-status tests, and a basic performance budget check.

**Exit criteria**

- No blank public settings fields.
- Primary content visible with JavaScript disabled.
- CLS ≤ 0.05; LCP ≤ 2.5 s on the target profile.
- Public JS at or near ≤ 180 KB before the 3D chunk.
- Canonicals, sitemap, robots, meta description, and OG image correct on the production origin.
- Missing detail URLs return HTTP 404.
- No horizontal overflow 360–1920 px.

**Dependencies:** owner content; decision on home 3D scope; production origin.

---

### Phase 3 — Deliver the signature team experience

**Objective:** Turn the team section into the memorable Phase 3 experience without weakening consent or privacy.

**Scope**

1. **Publish the first real profile**
   - Obtain written consent and an approved portrait.
   - Upload an optimized GLB; record scale/camera settings.
   - Verify private originals never resolve publicly.
2. **Team index**
   - Replace the card rail with the illuminated circular lineup (CSS/SVG rings, index numbers, names/roles, 3D markers).
   - Keep drag/snap/arrow/keyboard operation and reduced-motion behavior.
   - No WebGL on the index.
3. **Team profile**
   - Make the model the primary desktop/mobile stage, not a below-fold 4:3 panel.
   - Move bio/socials/contributions into the supporting column.
   - Add drag to rotate, pinch/scroll zoom, arrow-key rotation, `R` reset, `F` fullscreen, visible instructions, and live load/status announcements.
   - Pause rendering offscreen and when the tab is hidden; dispose on navigation.
   - Add a static poster/reduced-motion fallback and a clear no-WebGL state.
4. **Quality tiers**
   - DPR cap 1.5 desktop / 1 mobile.
   - Mobile LOD; target 1.5–4 MB model budget; reject or warn on oversized uploads.
   - Keep one active WebGL context.

**Exit criteria**

- A consent-approved profile is publicly visible.
- Team index works with mouse, touch, keyboard, and reduced motion.
- Profile model is primary on mobile and desktop.
- Keyboard reset/fullscreen work; instructions and status are accessible.
- Offscreen rendering stops; no model or private path leaks.
- Runtime performance is measured on at least one integrated-GPU desktop and one mid-range phone.

**Dependencies:** owner-provided profile, consent, portrait, and optimized model; Phase 2 delivery model stable.

---

### Phase 4 — Complete work and service storytelling

**Objective:** Make the portfolio and service offer feel as considered as the homepage, using the existing CMS.

**Scope**

1. **Project index**
   - Replace the card-only grid with the editorial chapter index: index, title, category/year, media, and clear case-study entry.
   - Keep search/category/technology filters and empty states; make the filter rail sticky on desktop where useful.
   - Fix the H1→H3 heading skip.
2. **Case studies**
   - Strengthen the existing detail template with cinematic cover treatment, chapter navigation, 5/7 narrative rhythm, gallery, results, and related work.
   - Preserve external-link safety and JSON-LD.
   - Ensure missing slugs return 404.
3. **Services**
   - Keep the numbered directory; add related work only where a real relationship exists.
   - Replace internal system copy with client-facing scope language.
   - Verify all eight services and detail routes with real content.
4. **Media**
   - Add approved project screenshots/photography with fixed crops, alt text, and no heavy filters.
   - Verify image fallbacks and empty states.

**Exit criteria**

- Project index matches the editorial direction, not a generic card grid.
- All CMS states render: zero projects, one project, many projects, missing slug.
- Filters work by keyboard and touch; clear/reset works.
- Case-study metadata, canonical, JSON-LD, and external links are correct.
- All service copy is public-facing and complete.

**Dependencies:** approved project media and copy; Phase 2 rendering/404 fixes.

---

### Phase 5 — Finish studio pages, conversion, and access alignment

**Objective:** Bring the remaining public surfaces to the same standard and remove the last placeholder experiences.

**Scope**

1. **About**
   - Complete the studio dossier with factual narrative, principles, timeline, capabilities, and team link.
   - Remove empty paragraphs caused by blank settings.
2. **Process**
   - Implement the seven-stage signal path on desktop and a clean stacked sequence on mobile.
   - Add active-stage expansion without scroll hijacking; preserve reduced motion.
3. **Insights**
   - Complete the editorial archive and article template with real approved content.
   - Preserve sanitization, reading width, author/date, and related posts.
4. **Contact and conversion**
   - Publish direct contact details and response expectations only when factually true.
   - Improve form error copy; add an error summary/focus move.
   - Keep consent, honeypot, attachment token flow, and accessible alerts.
5. **Legal, welcome, auth, errors**
   - Complete legal review.
   - Make `/welcome` noindex and clearly secondary.
   - Keep login/admin/client shells token-aligned without changing working auth behavior.
   - Verify 404/error pages and data-request status UX.
6. **Content/SEO**
   - Finalize titles, descriptions, OG images, sitemap, and canonical URLs.

**Exit criteria**

- Every public route has complete, approved copy and no placeholder states.
- About/process/insights/contact/legal/auth/welcome are visually and functionally aligned.
- Forms pass keyboard, validation, and screen-reader checks.
- Legal pages are approved.
- No indexable access page or internal copy remains.

**Dependencies:** owner content, legal review, Phase 2 metadata/rendering fixes.

---

### Phase 6 — Pre-launch hardening gate (after Phases 2–5)

This is the gate, not a feature phase.

- [ ] Credentialed admin/editor/client E2E tests.
- [ ] Cross-browser checks (Chrome, Firefox, Safari) and real iOS/Android devices.
- [ ] Lighthouse/WebPageTest on the target profile; LCP ≤ 2.5 s, CLS ≤ 0.05, TBT ≤ 200 ms.
- [ ] Keyboard-only and screen-reader audit.
- [ ] Hosted RLS/grants/storage-policy verification.
- [ ] Email delivery and failure-path test.
- [ ] Production smoke test: routes, auth redirects, 404 statuses, canonical/sitemap/robots, headers, OG cards.
- [ ] Backup/rollback plan and owner sign-off.

**Do not launch on the strength of local unit tests alone.**

---

## 18. Recommended sequence and decision gate

1. **Owner approves the audit and creative direction.**
2. **Owner approves and commits the four working-tree brand/filter files.**
3. **Owner supplies content, contact details, SEO/OG assets, and at least one consent-approved team profile/model.**
4. **Phase 2 starts:** content fallbacks, rendering/performance repair, no-JS visibility, 404 status, homepage 3D decision, metadata.
5. **Phase 3 starts when model/content is ready:** team lineup and model-first profile.
6. **Phase 4 and Phase 5 proceed in parallel where content allows.**
7. **Phase 6 hardening gate runs last.**
8. **Only then:** production launch approval.

### Decisions requested from the owner

- [ ] Confirm the public marketing site is intentionally public, with `/welcome` optional and `/admin`, `/client`, `/profile` protected.
- [ ] Approve “The Quiet Instrument” and the uncommitted V monogram/aperture logo.
- [ ] Decide whether the homepage aperture 3D scene is required for launch or can be deferred.
- [ ] Provide a content owner and approved source material for settings, projects, team, testimonials, articles, and legal copy.
- [ ] Provide authorized test accounts and hosted Supabase/Vercel access for verification.
- [ ] Authorize Phase 2 implementation.

**This audit stops here. No Phase 2 work, source change, commit, migration, deployment, or content write was performed.**
