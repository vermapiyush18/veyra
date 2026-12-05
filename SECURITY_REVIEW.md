# Security Review

## Implemented controls
- **Auth/access**: Supabase SSR sessions, middleware role checks, admin/client guards, safe `next` path validation, no public admin nav, no public client self-registration.
- **CSRF/origin**: mutating admin/client/data-request routes reject cross-site requests via origin checks.
- **Validation/sanitization**: Zod schemas, control-char stripping, HTML sanitization, inquiry consent required, team slug/consent enforced in DB trigger/policy.
- **Storage/privacy**: private buckets for client files/private originals; signed short-lived download URLs; raw storage paths not exposed to client UI; `team-3d-models` public only for published+consented member models.
- **DB hardening**: RLS enabled, least-privilege migration 0011 prepared, 0012 adds read-receipt policy constrained to participant/non-internal/not-self; triggers enforce consent/rate limits/team publication rules.
- **Headers/CSP**: security headers including `X-Frame-Options: DENY`, CSP with Supabase origin derived from env; no service-role key in client code.

## Known limitations / owner actions
- `0010`–`0012` local-only; owner must review/apply in production with backup/postflight.
- Process-local rate limiting is not durable across instances; use platform/edge rate limiting for stronger abuse protection.
- Real Resend/Supabase SMTP/Google OAuth delivery and production auth redirects require owner configuration and live verification.
- Privacy-request status uses token gate; proving email ownership requires working outbound email.
- No live penetration test or credentialed production E2E was run by agent.
