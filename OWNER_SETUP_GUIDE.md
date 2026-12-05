# Owner Setup Guide

This guide is for owner-only external configuration. The assistant did not perform production mutations.

## 1. Supabase migrations (approval required)

- Review and apply in SQL Editor, in order, with backup/preflight/postflight: `0010_inquiry_service_selection.sql`, `0011_least_privilege_grants.sql`, `0012_owner_readiness.sql`.
- Do not run `supabase db push`, `supabase migration repair`, or `supabase db reset`.
- Confirm remote target project before running any SQL. Record what was applied.

## 2. Supabase Auth / SMTP

- Set Site URL and redirect URLs for production (`/auth/callback`, admin/client flows as used).
- Configure SMTP/custom SMTP if password reset/magic links are needed; test with owner-controlled mailbox.
- Keep public signup disabled. Existing admin `pv9896246@gmail.com` must not be modified.

## 3. Google OAuth (optional)

- Configure Google OAuth client and Supabase Google provider.
- Set `NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED=true` only after live verification. Keep `false` until ready.
- Verify new users receive safe default role and cannot access privileged data.

## 4. Resend

- Set `RESEND_API_KEY`, `INQUIRY_TO_EMAIL`, `INQUIRY_FROM_EMAIL` with verified sender/domain.
- Test controlled inquiry notification delivery.

## 5. Vercel

- Set required env vars (see `ENVIRONMENT_VARIABLES.md`), deploy, configure domain/HTTPS.
- Verify production routes, headers, auth callbacks, and contact/admin/client flows.

## 6. Final verification

- Run post-deploy checks from `OWNER_ACTIONS_ONLY.md` and `PRODUCTION_CUTOVER_CHECKLIST.md`.
- Use only owner-approved test accounts/data.
