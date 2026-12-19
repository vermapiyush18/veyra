# Environment variables

Names only. No values are stored in this document.

## Vercel / runtime

| Variable | Purpose | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Public by design; build-inlined. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key | Public by design; never use service role here. |
| `SITE_URL (hardcoded in src/lib/env.ts)` | Canonical origin | Exact HTTPS origin, no trailing slash; build-inlined. |
| `RESEND_API_KEY` | Owner notifications | Server-side only; optional. |
| `INQUIRY_TO_EMAIL` | Notification recipient | Owner-controlled mailbox only. |
| `INQUIRY_FROM_EMAIL` | Notification sender | Must be a verified Resend sender. |
| `TRUST_PROXY_HEADERS` | Rate-limit proxy trust | Optional; set only to `true` behind a trusted reverse proxy. Do not enable on an untrusted host. |

`VERCEL_URL` and `NODE_ENV` are platform-provided. Do not set them manually.

## Local bootstrap and testing only

| Variable | Purpose | Notes |
| --- | --- | --- |
| `SUPABASE_URL` | Bootstrap scripts | Falls back to `NEXT_PUBLIC_SUPABASE_URL`. |
| `SUPABASE_SERVICE_ROLE_KEY` | Bootstrap scripts | Never deploy; never prefix with `NEXT_PUBLIC_`. |
| `ADMIN_EMAIL` | First-admin bootstrap | Local only. |
| `ADMIN_PASSWORD` | First-admin bootstrap | Local only; owner-controlled. |
| `ADMIN_FULL_NAME` | First-admin bootstrap | Local only. |
| `CLIENT_EMAIL` | Client bootstrap | Local only. |
| `CLIENT_FULL_NAME` | Client bootstrap | Local only. |
| `CLIENT_PASSWORD` | Client bootstrap | Local only; optional. |

## Rate-limit trust model

- Vercel runtime uses `x-vercel-forwarded-for` only when `VERCEL=1`.
- Cloudflare uses `cf-connecting-ip` only when `cf-ray` is present.
- `x-real-ip` is used only when `TRUST_PROXY_HEADERS=true`.
- Other client-supplied forwarding headers are ignored.

## Never commit

`.env.local`, service-role credentials, bootstrap passwords, Resend keys and any production token must not be added to Git, GitHub, client-side variables or documentation.
