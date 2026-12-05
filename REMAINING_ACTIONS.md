# Remaining Actions

Local safe implementation and local verification are complete as of 2026-11-30. Items below require owner approval, credentials, external dashboards, or production access and were **not** executed by the assistant.

## Owner Approval / External Actions

- [ ] **Review/apply Supabase migrations 0010–0012** in SQL Editor with backup and postflight checks. Local-only; not applied remotely by assistant.
- [ ] **Configure Resend** (`RESEND_API_KEY`, `INQUIRY_TO_EMAIL`, `INQUIRY_FROM_EMAIL`) with verified sender/domain; verify real delivery to owner-approved recipient.
- [ ] **Configure Supabase Auth** redirect URLs, SMTP/magic-link/password-reset settings; keep public signup disabled.
- [ ] **Configure Google OAuth** in Google Cloud + Supabase provider settings; test live flow; set `NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED=true` only after verification.
- [ ] **Configure Vercel** env vars, deploy, domain/HTTPS, and production smoke checks.
- [ ] **Run credentialed live tests** with owner-approved test accounts/data: admin workflows, client isolation, attachment privacy, data requests, inquiry email delivery, Google login.
- [ ] **Content/legal review**: publish real approved content, team consent/profile data, 3D assets, and obtain counsel review for legal pages where needed.

## Explicit Non-Actions by Assistant

- No `supabase db push`, `supabase migration repair`, `supabase db reset`, or production SQL writes.
- No secrets/keys printed or written into docs.
- No production deploy, git remote push, or credential changes.
- No changes to existing admin `pv9896246@gmail.com`.
