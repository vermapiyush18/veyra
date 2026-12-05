# Final Owner Handover

Date: 2026-11-30

## A. Completed local implementation

- **Contact form (final):** request type, full name, email, service required, custom requirement for `Other`, project description, required Privacy Policy consent, Send Inquiry. Honeypot retained; server-side validation/sanitization/rate-limit patterns retained.
- **Homepage:** focuses on Selected Work / published projects; no team section on homepage.
- **Team:** `/team` horizontal circular consent-gated portraits; `/team/[slug]` detail pages with lazy GLB/GLTF viewer, graceful fallback, reset/fullscreen, and approved detail sections. Only published + consented data shown.
- **Admin:** team profile/content fields, 3D model upload/signature/size validation, `team-3d-models` bucket support, activity log, client-files management, 3D assets view, mutation logging.
- **Client workspace:** private conversation access patterns retained; read-receipt endpoint/UI added; signed attachment flow retained; no internal notes exposed.
- **Auth/nav:** Client Login in header/footer/mobile; Start a Project CTA; no public admin Studio login. Google OAuth button conditional on `NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED=true`; server Supabase client configured for PKCE.
- **Security:** safe `next` path handling, CSRF/origin checks, validation/sanitization, RLS-aware design, no service-role key in client code, no raw private storage paths exposed.

## B. Database / migrations

- Local migrations present: `0001`–`0012`.
- **Not applied remotely by assistant:** `0010`, `0011`, `0012`.
- `0012_owner_readiness.sql` (local) includes inquiry consent columns/trigger/policy update, team profile/3D fields, `team-3d-models` bucket/policies, team slug/consent enforcement, client read-receipt RLS policy.
- Owner must review and apply 0010–0012 manually with backup/preflight/postflight. See `OWNER_ACTIONS_ONLY.md`.

## C. Verification (local)

- `npm run verify`: PASS (typecheck, lint 0 warnings/errors, tests 18 files/99 tests, build 33 static pages).
- `npm run audit`: PASS (0 vulnerabilities).
- `npm run audit:prod`: PASS (0 vulnerabilities).
- Limited local prod smoke: HTTP 200 for `/`, `/contact`, `/team`, `/privacy`, `/terms`, `/admin/login`, `/login`.

## D. Not verified / external

- Production migration apply/state for 0010–0012.
- Live Resend delivery.
- Supabase Auth SMTP/redirects/Google provider live behavior.
- Vercel production deploy/domain/HTTPS/env behavior.
- Credentialed E2E browser tests with owner-approved test accounts/data.

## E. Remaining owner actions

See `OWNER_ACTIONS_ONLY.md` for exact, ordered manual steps. Summary:

1. Backup + preflight + apply 0010–0012 + postflight in Supabase SQL Editor.
2. Configure Resend, Supabase Auth/SMTP/redirects, Google OAuth (optional), Vercel env/deploy/domain.
3. Run post-deploy credentialed tests and content/legal checks.

## F. Production readiness

**READY FOR OWNER CONFIGURATION / APPROVAL-GATED DEPLOYMENT**

All safe local work is complete and locally verified; production-side actions require owner credentials/approval.
