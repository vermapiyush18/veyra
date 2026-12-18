# VEYRA STUDIO

Premium creative technology studio website and Supabase-powered CMS. Built with Next.js 15 App Router, TypeScript, Tailwind CSS, Framer Motion, GSAP ScrollTrigger and React Three Fiber.

## Repository guides

- [Contributing](CONTRIBUTING.md) — setup, scope rules, and verification gates
- [Security policy](SECURITY.md) — how to report vulnerabilities privately
- [Code of conduct](CODE_OF_CONDUCT.md) — community standards
- [License](LICENSE) — proprietary, all rights reserved

## 1. Architecture

```
src/app/(site)/          Public website (header/footer layout)
src/app/admin/           Separate CMS (own layout, server-side auth guard)
src/app/api/             Server-side API routes (inquiries + admin CRUD/upload)
src/components/          Brand, layout, motion, 3D, project and admin components
src/lib/                 Env, Supabase clients, data access, types, validation, SEO
supabase/migrations/     Versioned SQL schema, RLS, storage policies, public RPCs
supabase/seed/           Optional draft-only starter taxonomy and services
scripts/create-admin.mjs First-administrator bootstrap (service role, local only)
```

Authorization model:

- Browser uses the Supabase anon key only.
- Server routes/components use `@supabase/ssr` cookie sessions and RLS. All admin writes run with the signed-in administrator's session; no service-role key is used at runtime in the application.
- `public.is_admin()` checks `profiles.role = 'admin'`; `public.is_content_editor()` checks `IN ('admin','editor')`. Both are `SECURITY DEFINER` helpers used only by RLS policies (migration `0004`). Migration `0011` prepares stricter helpers that also require the evaluated UUID to equal `auth.uid()`.
- `getAdminSession()` performs a second server-side check before rendering any dashboard page or handling an API request. Middleware also rejects authenticated users without an admin/editor profile.
- Editors may create and edit content and project relations; only admins may delete records, access inquiries/notes/profiles/settings or manage private originals.
- New auth users receive `role = 'viewer'` by default. Public signup must remain disabled.

## 2. Implemented features

Public site:

- Cinematic homepage: custom chrome V monogram, lazy-loaded WebGL crystal scene with mouse parallax, reduced-motion/WebGL/static fallback, editorial sections, project and service previews, process, capabilities, team, testimonials, insights and contact CTA.
- Pages: Home, About, Services + service detail, Projects + case study, Team, Process, Blog/Insights + article (canonical `/blog`, legacy `/insights` alias), Contact, Privacy, Cookies, Data requests, Terms, custom root error boundaries, sitemap.xml and robots.txt.
- Private client workspace: unified account sign-in at `/login`, invitation/assignment-based client access, conversation list, threaded messages and private attachments for explicitly issued client accounts.
- Portfolio filtering by search, category and technology; responsive cards; image gallery with keyboard-dismissible lightbox; safe external live-site and GitHub links.
- Contact and consultation inquiry flow with full validation, honeypot, route- and database-level rate limits, duplicate detection, attachment registration, success/error states and optional email notification.
- Privacy/data-request submissions return a one-time reference and lookup token; token-gated status checks are available without exposing another person's request.
- Page-specific metadata, canonical URLs, Open Graph/Twitter tags, JSON-LD, semantic HTML, skip link, focus states and reduced-motion support.

Admin CMS (`/admin`):

- Supabase Auth sign-in, sign-out, password reset and protected routes.
- Overview with database-derived counts and recent records.
- Projects: create/edit/delete, publish/unpublish, feature, reorder, cover/thumbnail, gallery upload and metadata, plus a draft preview page.
- Media library: upload, preview, search, copy path, delete with storage cleanup, file type/size validation.
- Services, team, testimonials, insights, categories, technologies, insight categories: full CRUD, publication controls and ordering.
- Inquiries: search, status/priority filter, detail view, uploaded attachment review/download, status and priority changes, add/edit/delete internal notes and formula-safe CSV export.
- Client conversations: list, open/reply, internal studio-only notes, attachment review, status updates and recent-activity logging; clients cannot set internal flags.
- Service categories and privacy/data requests: managed as restricted admin resources.
- Website settings: brand, contact details, WhatsApp, social links, announcement bar, visibility switches, SEO defaults and footer copy.
- Team profiles keep original photographs in a private bucket; public display requires both `visibility = published` and `consent_confirmed = true`.

Security and quality:

- Zod validation on all API writes; blog HTML sanitized server-side with `sanitize-html`.
- Input length limits matching database constraints; controlled characters stripped from inquiries.
- Upload allowlists, magic-byte/text validation, size limits and path namespacing by administrator ID; private client files use a separate non-public bucket.
- Server-side admin/client role guards, strict origin checks on mutations, editor-only field sanitization and short-lived signed attachments with safe download names.
- Local in-process rate limits on public forms and authenticated client actions, backed by database-side rate limits for submissions.
- Content Security Policy and other secure response headers configured in `next.config.mjs`.
- Admin activity logging covers inquiry notes/status changes, conversation updates and privacy-request status changes; write failures are surfaced and logged safely.
- No fabricated projects, testimonials, client logos, statistics, founders or awards. Empty states say when content is pending.

## 3. Database schema and migrations

Apply in order:

1. `supabase/migrations/0001_initial.sql` — tables, constraints, indexes, timestamps, RLS policies, admin helper and new-user trigger.
2. `supabase/migrations/0002_storage.sql` — storage buckets and object policies.
3. `supabase/migrations/0003_public_functions.sql` — SECURITY DEFINER helpers for safe public settings and rate-limit reservations.
4. `supabase/migrations/0004_security_and_schema_fixes.sql` — blog-category ordering, admin/editor role split, tightened RLS, consent/approval/inquiry triggers, storage hardening.
5. `supabase/migrations/0005_editor_relation_deletes.sql` — creates editor DELETE on project media/technologies needed by the project edit flow; top-level deletes remain admin-only.
6. `supabase/migrations/0006_editor_access_and_hardening.sql` — editor SELECT on draft content, editor delete on public storage objects, `pg_temp` search-path hardening, server-side inquiry throttling/duplicate handling, admin-only consent/approval audit columns.
7. `supabase/migrations/0007_client_workspace.sql` — client role, service categories, inquiry priority, private conversations/messages/attachments, data requests, activity log and private storage policies.
8. `supabase/migrations/0008_final_security_hardening.sql` — idempotent hardening of attachment registration, data-request submission, email-hash rate limits, privacy status lookup and privileged RLS policies.
9. `supabase/migrations/0009_final_storage_and_conversation_hardening.sql` — idempotent publish-aware public asset access, client-file privacy, conversation message constraints and inquiry storage cleanup.
10. `supabase/migrations/0010_inquiry_service_selection.sql` — adds `inquiries.custom_requirement` for the contact form's Other service option. Existing records remain valid. Requires owner approval before production application.
11. `supabase/migrations/0011_least_privilege_grants.sql` — prepares least-privilege table/function grants, `storage.objects` RLS, caller-bound role helpers, admin-gated cleanup RPCs and a trigger-safe internal cleanup helper. Requires owner review because it deliberately revokes broad privileges.
12. Optional: `supabase/seed/001_starter_content.sql` — draft-only service catalogue and taxonomy. Review and publish through the admin dashboard.

`0001` is not re-runnable; `0003`–`0011` are idempotent.
 Apply `0002` once only: re-running it restores older storage bucket settings and policies. No migration drops tables, columns or user data. `0003` contains a bounded retention cleanup of expired `rate_limit_events` at runtime.

`supabase/manual/owner-actions.sql` is the owner-reviewed script for applying the `0010` schema correction and restoring minimum public `SELECT` grants. `0011` is a separate corrective migration for broader least-privilege hardening. Neither has been executed from this workspace. See `SUPABASE_SECURITY_AUDIT.md` before applying.

Tables: `profiles`, `site_settings`, `project_categories`, `technologies`, `projects`, `project_media`, `project_technologies`, `services`, `team_members`, `testimonials`, `blog_categories`, `blog_posts`, `inquiries`, `inquiry_notes`, `media_assets`, `rate_limit_events`, `service_categories`, `client_conversations`, `conversation_participants`, `conversation_messages`, `message_attachments`, `inquiry_attachments`, `data_requests`, `activity_logs`.

Public visitors can read only published/approved public rows. Inquiries, notes, profiles, media registry, rate-limit events and site settings are never publicly selectable. Storage buckets:

| Bucket | Access |
| --- | --- |
| `project-covers` | Public read, editor/admin write and delete |
| `project-gallery` | Public read, editor/admin write and delete |
| `project-videos` | Public read, editor/admin write and delete |
| `team-avatars` | Public read, editor/admin write and delete |
| `private-team-originals` | Admin only |
| `blog-media` | Public read, editor/admin write and delete |
| `site-assets` | Public read, editor/admin write and delete |
| `client-files` | Private; conversation/data-request participant read and upload, admin full access |

Storage object URLs are not publication-aware; do not publish a draft image path and assume it is protected by row RLS. Keep unpublished media out of public buckets or use private storage for sensitive originals.

## 4. Setup

### Local development

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`. Without Supabase credentials the website renders with default service copy, honest empty states for other collections, and clearly reports that the inquiry/auth system is not configured.

### Supabase

1. Create a free Supabase project.
 2. SQL Editor → run migrations `0001_initial.sql` through `0009_final_storage_and_conversation_hardening.sql` in order. After review, run `supabase/manual/owner-actions.sql` to add the `0010` column/check and minimum public `SELECT` grants. After separate review, run `0011_least_privilege_grants.sql` for least-privilege hardening. Confirm the target project before applying anything, and never reset or drop the database.
3. Authentication → Providers → Email: disable public signups. Enable email confirmation if desired. Configure SMTP before using password reset.
4. Authentication → URL Configuration → set Site URL to the exact production origin and allowlist `<ORIGIN>/auth/callback`, `<ORIGIN>/auth/callback?next=/admin/reset-password`, and `<ORIGIN>/auth/callback?next=/client/conversations` (plus narrowly scoped preview-origin equivalents if used). `<ORIGIN>/admin/reset-password` is the post-exchange destination, not the `redirectTo` value. Replace `<ORIGIN>` with the real Vercel or custom HTTPS origin; do not leave placeholders.
5. Fill `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `NEXT_PUBLIC_SITE_URL` in `.env.local` and in Vercel. Never put `SUPABASE_SERVICE_ROLE_KEY` in a `NEXT_PUBLIC_` variable or in Vercel.
6. Optionally run the draft seed SQL and publish the services you actually offer.
7. Set site details in `/admin/settings`. No email or WhatsApp number is invented by the application.

### First administrator

```bash
SUPABASE_URL=https://YOUR.project.supabase.co \
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY \
ADMIN_EMAIL=you@example.com \
ADMIN_PASSWORD='a-strong-password' \
ADMIN_FULL_NAME='Your Name' \
node scripts/create-admin.mjs
```

The script uses the service role locally to create the auth user and set `profiles.role = 'admin'`. `ADMIN_PASSWORD` must be at least 12 characters and is applied only when the account is first created; re-running with the same email leaves an existing password unchanged. Never commit credentials or put the service-role key in a `NEXT_PUBLIC_` variable. Sign in at `/admin/login` afterwards.

### Client accounts

```bash
SUPABASE_URL=https://YOUR.project.supabase.co \
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY \
CLIENT_EMAIL=client@example.com \
CLIENT_FULL_NAME='Client Name' \
node scripts/create-client.mjs
```

The script creates or reuses an auth user, sets `profiles.role = 'client'` and leaves an existing password unchanged. If `CLIENT_PASSWORD` is omitted, a strong random password is generated locally and never printed; the client signs in only through a magic link. Create the conversation in `/admin/conversations` after the account exists.

### Owner email notifications

Set `RESEND_API_KEY`, `INQUIRY_TO_EMAIL` and `INQUIRY_FROM_EMAIL` in Vercel. `INQUIRY_TO_EMAIL` is the studio owner's destination address; `INQUIRY_FROM_EMAIL` must be a verified Resend sender. Leave all three empty to disable notifications. Saved inquiries, client messages and attachments succeed even if email is unconfigured or temporarily fails; safe diagnostics are logged server-side and transient failures are retried. Notifications are deduplicated by inquiry/message/attachment id and never include private storage URLs. Real delivery must be verified with a controlled test recipient before launch.

### Deployment (free tier)

1. Push the repository to GitHub.
2. Import into Vercel; framework preset Next.js, Node.js 22.
3. Add the environment variables above (omit service-role/admin variables in Vercel — the bootstrap script is local only).
4. Set `NEXT_PUBLIC_SITE_URL=https://your-app.vercel.app` (or a custom domain you own).
5. Deploy. A provider subdomain such as `veyra-studio.vercel.app` may be used if available. No domain or paid plan is purchased here.
6. The `.github/workflows/verify.yml` workflow uses SHA-pinned actions and a pinned runner; it runs `npm ci`, the full `npm run audit` gate and `npm run verify` on push/pull request. `.github/dependabot.yml` checks npm and GitHub Actions weekly. After changing site settings that affect metadata, redeploy so statically generated metadata is refreshed.

## 5. Commands and verification

```bash
npm run dev        # local development
npm run typecheck  # TypeScript strict check
npm run lint       # Next.js ESLint
npm test           # Vitest unit tests
npm run audit      # full dependency audit at high/critical threshold
npm run audit:prod # production-only dependency audit
npm run build      # production build
npm run verify     # typecheck, lint, tests and build in sequence
npm start          # serve the production build
```

Measured in this workspace:

- `npm run typecheck` — passed.
- `npm run lint` — passed with no ESLint warnings or errors; Next.js prints its CLI deprecation notice.
- `npm test` — 99 tests passed across 18 files.
- `npm run audit` — passed with 0 vulnerabilities.
- `npm run build` — passed with Next.js 15.5.29; 33 static pages generated and all app routes compiled.
- Local production-server smoke checks passed for all public and auth-landing routes on `127.0.0.1:3100`.
- Headless Chrome smoke checks passed with no console errors: contact catalogue, required attributes, `Other` conditional field and validation, mobile layout, and key public/auth pages.
- Safe mocked inquiry submissions were verified in the browser for both `Project inquiry` and `Consultation request`; no live database write or email delivery was performed.
- Full visual regression, Lighthouse and live Supabase/auth/email flows still require manual launch checks.
- The target project reported `permission denied for table` on public content reads; RLS policies exist, but table-level `SELECT` grants for `anon`/`authenticated` must be confirmed in the target Supabase project. `0011` prepares the corrective grant set. No production SQL was run from this workspace.

## 6. Integrations requiring credentials

- Supabase URL, anon key and (for admin/client bootstrap only) service-role key.
- Resend owner notifications are implemented for new inquiries, consultation requests, privacy requests, workspace messages/replies, workspace attachments and inquiry attachments using `RESEND_API_KEY`, `INQUIRY_TO_EMAIL` and `INQUIRY_FROM_EMAIL`. Without these the submission is still saved and visible in the CMS; no email is sent. Privacy-request status is token-gated locally, but proving ownership of the submitted email requires working outbound email.
- Supabase outbound email is functionally required for password-reset and client magic-link flows. Configure custom SMTP for reliable production delivery; the built-in Supabase email service is rate-limited.
- Optional custom domain/DNS (not required and not purchased here).

## 7. Known limitations

- The target Supabase project was not positively identifiable from its URL, and no service-role/admin credentials were available. SQL migrations were reviewed and guarded by tests but not executed against a live Postgres instance; database, storage and auth flows should be exercised once credentials are supplied.
- Full visual regression and Lighthouse testing were not available; headless smoke checks ran, but no performance score is claimed.
- Privacy-request status lookup protects access with a one-time lookup token; it does not by itself prove control of the submitted email address.
- Inquiry and privacy-request throttling now run inside database triggers keyed by normalized email hashes, with route-level limits as a second layer. It is suitable for a free-tier launch, but a dedicated edge rate-limit service would be stronger against distributed abuse.
- Team avatars are static uploaded images. A `model_url` can be supplied for an interactive GLB/GLTF viewer workflow; the site labels it honestly instead of claiming a static image is a 3D model.
- Editorial content is authored as HTML in the CMS and sanitized server-side; it is not a full WYSIWYG editor.
- Rich media is stored in Supabase Storage, so large video files are subject to project-level and bucket limits.
- Privacy, Cookies, Data requests and Terms pages are clearly marked starter templates that should be reviewed by the studio operator and qualified local counsel before launch. No Indian company identity, GSTIN, registered address or grievance officer is invented by the application.
- Client conversations, magic-link sign-in, private attachment URLs, token-gated privacy status and migrations `0007`–`0008` have been built and locally verified but have not been exercised against a live Supabase project or SMTP provider.
- Email notification code and failure paths are unit tested, but no real Resend delivery has been verified; a controlled owner test recipient is required before launch.

## 8. Owner launch guide

The single consolidated owner guide is `PROJECT_STATUS.md` section 14. Execute it in order; none of these production actions were performed from this workspace.

 1. Supabase: review and execute `supabase/manual/owner-actions.sql` in the intended project after the read-only preflight checks, then separately review `supabase/migrations/0011_least_privilege_grants.sql` for least-privilege hardening. Confirm the 11 public `SELECT` grants and RLS flags afterward. Do not reset, drop, repair, or push migrations.
2. Access: verify `pv9896246@gmail.com` in `auth.users`/`public.profiles`; promote to `admin` with `full_name = 'Piyush Verma'` only with explicit approval. Keep public signup disabled.
3. Resend: create/verify the sending domain, create an API key, set `RESEND_API_KEY`, `INQUIRY_TO_EMAIL` (owner-controlled recipient), and `INQUIRY_FROM_EMAIL` (verified sender) in Vercel. Real delivery is not claimed until an email is received.
4. Vercel runtime variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`, plus the three Resend variables if notifications are enabled. Never deploy `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_URL`, `ADMIN_*`, or `CLIENT_*` variables.
5. Auth URLs: allowlist `<ORIGIN>/auth/callback`, `<ORIGIN>/auth/callback?next=/admin/reset-password`, and `<ORIGIN>/auth/callback?next=/client/conversations`.
6. Verify with the browser checklist in `PROJECT_STATUS.md` section 14.7 using only owner-controlled test data.
 7. Deploy only after the database, access, email, legal/content, and live-verification gates pass.

## 9. Operations documentation

- `PROJECT_STATUS.md` — consolidated status and exact owner launch checklist.
- `SUPABASE_SECURITY_AUDIT.md` — policy/grant audit and corrective migration rationale.
- `DEPLOYMENT_GUIDE.md` — deployment preconditions, Vercel setup and rollback note.
- `EMAIL_SETUP_GUIDE.md` — Resend configuration and notification events.
- `ENVIRONMENT_VARIABLES.md` — variable names, locations and trust model.
- `TEST_REPORT.md` — current verification evidence.
- `REMAINING_ACTIONS.md` — external and owner-owned actions still open.
