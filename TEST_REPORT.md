# Test Report

Date: 2026-11-30
Workspace: `/home/piyush-verma/VEYRA_STUDIO` (not a git repository)

## Commands Run (latest pass)

| Command | Result | Notes |
|---|---|---|
| `npm run verify` | PASS | Runs typecheck, lint, test, build |
| `npm run typecheck` | PASS | `tsc --noEmit` |
| `npm run lint` | PASS | `next lint --max-warnings=0`; no ESLint warnings/errors; Next lint deprecation notice only |
| `npm test` | PASS | Vitest: **18 test files passed, 99 tests passed** |
| `npm run build` | PASS | Next.js 15.5.29 production build; **33 static pages generated**; routes compiled successfully |
| `npm run audit` | PASS | 0 vulnerabilities |
| `npm run audit:prod` | PASS | 0 vulnerabilities |

## Local Smoke Checks (available)

- Production server started locally on port `3101` after build.
- HTTP 200: `/`, `/contact`, `/team`, `/privacy`, `/terms`, `/admin/login`, `/login`.
- Home HTML contained `Sign in`; route compilation/build succeeded for login/team/contact/admin/client pages.
- No authenticated admin/client/browser E2E flow was executed against live credentials. No real email/OAuth delivery tested.

## Coverage/Guards Present

- Validation: inquiry/contact schema, privacy consent required, custom requirement rules, safe paths, UUID/media/url guards.
- API: inquiry submission/notification behavior, admin guards, client conversation read receipts, client file/admin activity/3D asset routes.
- Migrations: guard tests cover 0001–0012 sequence, idempotency/safety patterns, 0012 privacy consent/team 3D/read-receipt tokens, RPC grant expectations.
- UI/security: sanitization, CSP/security headers, origin checks/CSRF patterns, signed attachment handling.

## Not Verified (external/owner-required)

- Production Supabase migration application/state for 0010–0012.
- Live Resend delivery to owner inbox.
- Supabase Auth SMTP/magic link/password reset in production.
- Google OAuth provider configuration and live end-to-end sign-in.
- Vercel production deployment/domain/HTTPS/runtime env behavior.
- Credentialed browser E2E with real/approved test accounts, including client isolation and admin workflows on production data.

## Status

**LOCALLY TESTED: PASS. PRODUCTION VERIFIED: PENDING OWNER ACTION.**
