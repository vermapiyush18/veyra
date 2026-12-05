# Supabase security audit

## Scope

- Reviewed local migrations `0001`–`0011`, `supabase/manual/owner-actions.sql`, seed SQL, backup SQL and read-only production catalog output.
- No production SQL write, policy, role, storage, migration-history or data change was executed from this workspace.
- RLS policy coverage and static SQL are verified locally; live catalog state was queried with `supabase db query --remote --read-only` as `supabase_read_only_user`.

## Policy findings

- All 24 public application tables have RLS enabled in the migration chain.
- Public read policies exist for published/approved public content and are filtered by publication state.
- Private tables (`profiles`, `site_settings`, `inquiries`, `inquiry_notes`, `media_assets`, `rate_limit_events`, client-workspace tables, `data_requests`, `activity_logs`) have no anon `SELECT` policy.
- Signed-in visitor insertion into `inquiries` is intentionally blocked because `anon_insert_inquiries` is `to anon`; public visitors use the anon key.
- No missing production policy was identified from the supplied live output. The apparent anon `SELECT` policy miss was a query false negative: `pg_policies.cmd` values are uppercase, so `cmd = 'select'` misses them.

## Grant findings

- Migration files `0001`–`0010` did not contain explicit table-level `GRANT SELECT` statements for public content.
- `supabase/manual/owner-actions.sql` contains the minimum anon/authenticated `SELECT` grants for the 11 public content tables.
- Read-only production grant output showed no `SELECT`, `INSERT`, `UPDATE` or `DELETE` for `anon`/`authenticated` on inspected public tables; that means `SELECT` must be restored explicitly rather than inferred from RLS.
- Read-only production policy output confirmed uppercase `cmd` values and the expected public read/private-table policy shape.
- `supabase/migrations/0011_least_privilege_grants.sql` prepares the corrective least-privilege grant set. It has not been applied.

## 0011 corrective migration

- Grants `usage` on `public` to `anon` and `authenticated`.
- Enables RLS on `storage.objects` idempotently.
- Revokes broad table privileges from `public`, `anon` and `authenticated`, then grants back only what the application needs.
- Grants anon `SELECT` on the 11 public content tables and anon `INSERT` only on `inquiries` and `data_requests`.
- Grants authenticated `SELECT`, `INSERT`, `UPDATE` and `DELETE` only on managed application tables, excluding direct anon-equivalent profile mutation.
- Hardens `is_admin`, `is_content_editor` and `is_client` so the evaluated UUID must equal `auth.uid()`.
- Makes client-callable inquiry cleanup RPCs fail closed when `auth.uid()` is null while preserving delete-trigger cleanup through a revoked internal helper.
- Revokes direct execute access on internal trigger/rate-limit/validation functions and grants only the public/authenticated RPCs actually used by the app.

## Storage

- `client-files` is private. Admin/client read paths use short-lived signed URLs.
- A bucket marked public in `storage.buckets` cannot be changed to private by SQL policy; owner action in the Supabase Dashboard is required if it is currently public.
- Public asset reads are publish-aware through `public.is_published_asset`.

## Verification queries

Use `upper(cmd::text) = 'SELECT'` when checking policies. Check grants with `has_table_privilege('anon', 'public.<table>', 'SELECT')` and the same for `authenticated`, rather than relying only on `information_schema.role_table_grants` output.

## Owner decision required

- Review and apply `0010` and `0011` in order, or the reviewed owner script plus `0011`, only after confirming the production project and migration history.
- Do not reset, repair or push migrations. Do not change roles, users or storage buckets except the explicitly approved admin account action.

## Status

- Static audit and guard tests: **PASS**.
- Read-only production catalog diagnostics: **PASS**.
- Corrective migration prepared: **IMPLEMENTED / NOT APPLIED**.
- Production application and post-application live-role verification: **PENDING APPROVAL**.
