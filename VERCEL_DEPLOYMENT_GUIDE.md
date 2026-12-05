# Vercel Deployment Guide

Owner action required. No deployment was performed by the assistant.

## Preconditions

- Local verification passes (`npm run verify`, audits clean).
- Supabase migrations 0010–0012 reviewed/applied by owner with backup/postflight, or explicitly deferred with risk accepted.
- Resend/Auth/Google configuration decisions made.
- `.env.local` and secrets are not committed.

## Steps

1. Import project into Vercel (owner account).
2. Configure environment variables (values owner-supplied): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`, `SUPABASE_SERVICE_ROLE_KEY` if required by server runtime, `RESEND_API_KEY`, `INQUIRY_TO_EMAIL`, `INQUIRY_FROM_EMAIL`, `NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED`.
3. Use Node/runtime compatible with Next.js 15 build; build command `npm run build`.
4. Deploy preview first; verify auth callbacks, contact form, admin/client login, team pages, and headers.
5. Promote to production, attach domain, verify HTTPS and canonical URLs.
6. Run post-deploy tests in `OWNER_ACTIONS_ONLY.md`.

## Rollback

- Roll back to previous Vercel deployment for app issues. Do not run destructive DB rollback.
