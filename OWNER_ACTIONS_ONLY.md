# OWNER ACTIONS ONLY

This file lists only actions that require owner approval, credentials, external dashboards, or production access. No production mutations were performed by the assistant. Do not treat any item here as completed.

## 1. Manual actions only

- **Supabase SQL / migrations (approval required):** Review and apply local migrations `0010_inquiry_service_selection.sql`, `0011_least_privilege_grants.sql`, and `0012_owner_readiness.sql` in order, with backup and postflight checks. `0010`–`0012` are local-only and not applied remotely by the assistant.
- **Supabase Auth (owner dashboard):** Verify email confirmations, redirect URLs, SMTP/custom SMTP if used, and keep public signup disabled. Confirm magic-link/password-reset flows use approved redirect URLs.
- **Google OAuth (owner dashboard/credentials):** Create/configure Google OAuth client, add Supabase provider credentials, configure redirect URIs, test consent screen, then set `NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED=true` only after live verification.
- **Resend/email (owner credentials):** Set `RESEND_API_KEY`, `INQUIRY_TO_EMAIL`, `INQUIRY_FROM_EMAIL` with a verified sender/domain. Send controlled test notifications only to owner-approved recipients.
- **Vercel/deploy (owner account):** Set environment variables, connect domain, deploy, verify HTTPS, redirects, and runtime behavior. Do not expose secrets in client code.
- **Content/admin operations (owner accounts/data):** Confirm/create admin through approved process only if needed (existing admin `pv9896246@gmail.com` must not be modified/duplicated). Create test client accounts with owner approval. Upload real content, team profiles, 3D models, and legal-reviewed text.
- **Live verification (owner-controlled):** Run credentialed browser/E2E tests for admin, client isolation, inbox delivery, Google OAuth, data requests, and attachment privacy using approved test data.

## 2. Exact SQL blocks to run, in order

**Preflight (read-only, run before any change):**

```sql
-- PRE-FLIGHT: confirm target project and current state
select current_database(), current_user, now();

select version
from supabase_migrations.schema_migrations
order by version;

select column_name
from information_schema.columns
where table_schema = 'public' and table_name = 'inquiries'
  and column_name in ('custom_requirement', 'privacy_consent_accepted', 'privacy_consent_accepted_at')
order by column_name;

select column_name
from information_schema.columns
where table_schema = 'public' and table_name = 'team_members'
  and column_name in ('slug','short_introduction','specializations','technologies','contributed_projects','professional_experience','education','social_links','model_path','original_model_path','model_settings')
order by column_name;

select id, public, file_size_limit, allowed_mime_types
from storage.buckets
where id in ('client-files','private-team-originals','team-3d-models','project-covers','project-gallery','project-videos','site-assets','blog-media','team-avatars')
order by id;
```

**Backup requirement before SQL:** Take/confirm a Supabase backup or PITR point before applying 0010–0012. Record backup timestamp and project ref in your change log.

**Apply migrations in order (SQL Editor, one migration at a time, review result):**

1. `supabase/migrations/0010_inquiry_service_selection.sql`
2. `supabase/migrations/0011_least_privilege_grants.sql`
3. `supabase/migrations/0012_owner_readiness.sql`

Use the exact file contents from the repository as the SQL to run. Do not combine with unrelated SQL. Do not run `supabase db push`, `supabase migration repair`, or `supabase db reset`.

**Postflight (read-only, run after each relevant migration / after all):**

```sql
-- POST-FLIGHT
select version
from supabase_migrations.schema_migrations
order by version;

select conname, pg_get_constraintdef(oid) as definition
from pg_constraint
where conrelid = 'public.inquiries'::regclass
  and conname in ('inquiries_custom_requirement_check');

select column_name, data_type, is_nullable
from information_schema.columns
where table_schema = 'public' and table_name = 'inquiries'
  and column_name in ('custom_requirement','privacy_consent_accepted','privacy_consent_accepted_at')
order by column_name;

select column_name
from information_schema.columns
where table_schema = 'public' and table_name = 'team_members'
  and column_name in ('slug','short_introduction','specializations','technologies','contributed_projects','professional_experience','education','social_links','model_path','original_model_path','model_settings')
order by column_name;

select id, public, file_size_limit, allowed_mime_types
from storage.buckets
where id = 'team-3d-models';

select policyname, cmd
from pg_policies
where schemaname = 'public' and tablename = 'inquiries'
order by policyname;

select policyname, cmd
from pg_policies
where schemaname = 'storage' and tablename = 'objects'
  and policyname ilike '%team-3d%'
order by policyname;
```

## 3. Backup and preflight checks

- Confirm target Supabase project ref/name before opening SQL Editor.
- Create/confirm backup or PITR restore point; record timestamp.
- Run preflight SQL and save results.
- Review migration files for environment fit; `0011` contains deliberate grant revocations/hardening.
- Apply during low-traffic window; have rollback/recovery owner available.
- After each migration, run postflight checks; stop if unexpected errors occur.
- If SQL Editor was used manually, migration history may not record versions the same way CLI migrations do; record what was applied manually.

## 4. Resend setup steps

1. Create/verify Resend account and domain/sender as required by Resend.
2. Generate API key in Resend dashboard (owner only); store securely in Vercel/Supabase env as appropriate, never in repo.
3. Set env vars: `RESEND_API_KEY`, `INQUIRY_TO_EMAIL`, `INQUIRY_FROM_EMAIL`, and ensure `NEXT_PUBLIC_SITE_URL` is correct production HTTPS origin.
4. Redeploy/restart app after env changes.
5. Submit a controlled test inquiry from approved test data; verify owner inbox receives notification and admin dashboard records inquiry.
6. Verify failure handling: app should not expose secrets; email failures should be logged/handled safely per existing implementation.

## 5. Supabase Auth/SMTP/Google setup steps

1. **Auth URLs:** In Supabase Auth settings, set Site URL to production origin and add redirect URLs for `/auth/callback`, admin/client login/reset flows as used by app.
2. **SMTP:** Configure Supabase SMTP/custom SMTP for auth emails if required; send test reset/magic-link email to owner-controlled mailbox.
3. **Public signup:** Keep public signup disabled unless explicitly approved; client workspace access should remain admin-issued/invite-controlled.
4. **Google provider:** In Google Cloud Console, create OAuth consent/configure OAuth client; add authorized redirect URI from Supabase Google provider settings. Add client ID/secret in Supabase Auth provider config (owner only).
5. **App flag:** Set `NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED=true` only after provider is configured and tested. Keep `false` until ready.
6. **Test:** Verify Google sign-in creates/uses expected account behavior; confirm new users default to safe role (`viewer`) and cannot access admin/client data without explicit assignment.

## 6. Vercel setup steps

1. Import/connect repo in Vercel (owner account). Do not commit `.env.local` or secrets.
2. Set environment variables (names only; values owner-supplied): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (server-only if required by existing server code), `RESEND_API_KEY`, `INQUIRY_TO_EMAIL`, `INQUIRY_FROM_EMAIL`, `NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED`, and any existing required vars.
3. Confirm build command `npm run build`, Node version compatible with project.
4. Deploy preview, verify, then promote to production.
5. Configure custom domain and HTTPS; verify canonical/OG/sitemap URLs use production origin.
6. Confirm security headers/CSP behavior in production response.

## 7. Post-deploy tests

- **Public site:** Home loads, Selected Work shows only published projects with working links; no empty placeholder team sections; `/team` shows published consented profiles only; `/team/[slug]` renders detail, 3D lazy load/fallback/reset/fullscreen where model exists.
- **Contact:** Submit valid inquiry with consent; verify DB row, consent timestamp, admin visibility, and owner email notification. Confirm required fields and validation errors.
- **Admin:** Login as existing admin; verify team CRUD, consent/publication gates, 3D upload to `team-3d-models`, media picker, inquiries, client files, 3D assets, activity log.
- **Client workspace:** Login as approved test client; verify only assigned conversations/files visible; upload/download allowed attachments; read receipts update; no internal admin notes exposed.
- **Auth:** Magic link/reset password (if enabled) and Google OAuth (if enabled) work with correct redirects; unauthorized users blocked from admin/client routes.
- **Security/privacy:** No service-role key in browser bundle; private buckets not public; signed URLs short-lived; no raw private storage paths exposed.

## 8. Expected success criteria

- Migrations `0010`–`0012` applied successfully and postflight checks match expected schema/policies/buckets.
- Public site shows real published content only; no broken links/placeholders presented as real profiles.
- Contact inquiries are stored with consent evidence and owner receives notifications.
- Admin can manage content/team/3D/assets and sees activity logs.
- Client users can access only their own workspace data; attachments/private files remain protected.
- Google OAuth, if enabled, works without granting unintended privileges.
- Vercel production deploy is stable over HTTPS with correct env configuration.

## 9. Recovery / rollback notes

- **Do not use destructive rollback**. No table/column drops, no data deletion, no `db reset`.
- If a migration fails, stop and capture exact SQL error, statement, and preflight/postflight outputs. Restore from backup/PITR only under owner-approved disaster recovery process.
- If `0011` grant changes cause access issues, use reviewed forward-fix SQL based on `0011` intent; do not blindly grant broad privileges.
- If Google OAuth or Resend misconfigured, disable feature flags/env values (`NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED=false`, remove/blank email envs only through approved env change) and redeploy.
- If deployment fails, roll back to previous Vercel deployment; keep DB state unchanged unless a specific forward fix is approved.
- Record all manual actions, timestamps, operator, and evidence.
