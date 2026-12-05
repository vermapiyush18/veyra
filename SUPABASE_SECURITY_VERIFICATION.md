# Supabase Security Verification

## Read-only checks (safe)
- Migration history: confirm `0001`-`0012` present after owner applies local-only migrations.
- RLS: all public tables enabled; `storage.objects` enabled.
- Policies: `team-3d-models` public read only for published+consented members; `client-files` private; client read receipts limited to participants and non-internal messages.
- Grants: anon/authenticated have minimum required table/function privileges; no broad write grants.
- Triggers: inquiry consent/rate limit/team consent triggers present and valid.
- Storage buckets: `team-3d-models` public, 50MB, GLB/GLTF MIME types; private buckets not public.

## SQL to run in SQL Editor (read-only)
Use `supabase/manual/owner-actions.sql` diagnostics sections and add checks for:
- `select column_name from information_schema.columns where table_name='inquiries' and column_name in ('privacy_consent_accepted','privacy_consent_accepted_at');`
- `select id, public, file_size_limit, allowed_mime_types from storage.buckets where id='team-3d-models';`
- `select policyname, cmd, qual from pg_policies where schemaname='storage' and tablename='objects' and policyname like '%team_3d_models%';`

## Do not run from CLI/agent
- No `db push`, `migration repair`, `db reset`, GRANT/REVOKE, policy DDL, DELETE/UPDATE, or auth/storage setting changes.
