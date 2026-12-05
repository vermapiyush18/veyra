# Production Cutover Checklist

Date: 2026-11-30  
Use only with owner approval. Assistant did not perform production actions.

## Pre-Cutover

- [ ] Confirm target Supabase project ref and production environment.
- [ ] Take/confirm backup or PITR restore point; record timestamp.
- [ ] Run read-only preflight SQL from `OWNER_ACTIONS_ONLY.md`.
- [ ] Review `0010`, `0011`, `0012` SQL and expected impact.
- [ ] Confirm Vercel env vars/secrets are ready (values not in repo).

## Migration Apply (owner-approved, SQL Editor)

- [ ] Apply `0010_inquiry_service_selection.sql`; run postflight checks.
- [ ] Apply `0011_least_privilege_grants.sql`; run postflight checks.
- [ ] Apply `0012_owner_readiness.sql`; run postflight checks.
- [ ] Record manual application details and results.

## External Configuration

- [ ] Resend sender/domain/API key configured; test controlled delivery.
- [ ] Supabase Auth redirect URLs/Site URL configured.
- [ ] Supabase SMTP configured if using email auth flows; test.
- [ ] Google OAuth configured in Google + Supabase; keep app flag false until verified.
- [ ] Vercel env vars set; deploy; domain/HTTPS verified.

## Post-Deploy Verification

- [ ] Public pages load; selected work links work; no empty fake team sections.
- [ ] Team pages show only published+consented profiles; 3D viewer lazy loads/fallback works.
- [ ] Contact form submits with required consent; inquiry visible in admin; owner notification received.
- [ ] Admin login/workflows work (team, 3D upload, client files, activity, inquiries).
- [ ] `/login` and workspace isolation verified with approved test accounts; read receipts work.
- [ ] Google OAuth verified if enabled; feature flag enabled only after success.
- [ ] No secrets exposed; private files remain private.

## Sign-off

- [ ] Owner records completion evidence.
- [ ] Remaining risks documented (durable rate limiting, live E2E depth, provider config).
