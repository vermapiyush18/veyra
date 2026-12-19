# Deployment guide

No deployment was performed from this workspace.

## Preconditions

- `npm run verify` passes locally.
- `npm run audit && npm run audit:prod` reports zero vulnerabilities.
- Owner has reviewed and applied approved Supabase migrations in order with backup/postflight:
  - `0010_inquiry_service_selection.sql`
  - `0011_least_privilege_grants.sql`
  - `0012_owner_readiness.sql`
- Public content reads work with the anon key and RLS/grants are verified post-migration.
- Admin role, auth redirect URLs, public signup setting, SMTP/Google OAuth decisions are verified.
- Legal pages have owner/counsel review.
- Real content has replaced starter/draft placeholders.

## Supabase

1. Confirm the target project reference in the Dashboard header.
2. Apply only reviewed SQL. Do not reset, repair or push migrations.
3. Confirm `0010`–`0012` are recorded/applied as intended (CLI migration history or documented manual SQL Editor application).
4. Verify RLS remains enabled on all public tables and `storage.objects`.
5. Verify `client-files` is private in Dashboard storage settings; SQL cannot correct a published bucket flag.
6. Keep public signup disabled.
7. Keep `SUPABASE_SERVICE_ROLE_KEY` out of Vercel and out of client-side code.

## Vercel

1. Import the repository with the Next.js preset.
2. Set Node.js to `22.x` explicitly.
3. Add only runtime variables listed in `ENVIRONMENT_VARIABLES.md`.
4. Redeploy after changing `NEXT_PUBLIC_*` values because they are build-inlined.
5. Set `SITE_URL (hardcoded in src/lib/env.ts)` to the exact HTTPS origin with no trailing slash.
6. Add Supabase redirect URLs for `<ORIGIN>/auth/callback`, `<ORIGIN>/auth/callback?next=/admin/reset-password` and `<ORIGIN>/auth/callback?next=/client/conversations`.
7. If using a custom domain, add it before final auth and email verification.

## Rollback note

There is no destructive database rollback script. `0011`/`0012` include deliberate security/RLS behavior; any change should be reviewed and reapplied as a new forward migration. Application rollback means redeploying the previous known-good build while preserving database state.

## Post-deployment QA

- Public routes, contact form, data request form and legal pages.
- Admin login, role gates, inquiry attachments, notes, export and deep links.
- Client magic link, conversation replies, internal-note leakage and private attachments.
- Mobile layout at 375px and browser console cleanliness.
- Controlled Resend notifications to an owner-controlled mailbox.
- Confirm no real customer data was used during testing.

## Status

- Local build and route smoke checks: **PASS**.
- Deployment: **BLOCKED** pending owner approvals.
