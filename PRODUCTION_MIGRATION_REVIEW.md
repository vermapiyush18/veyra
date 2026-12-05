# Production Migration Review

Date: 2026-11-30  
Status: **LOCAL REVIEW COMPLETE; REMOTE APPLY PENDING OWNER APPROVAL**

## Scope

Reviewed local migrations `0001`–`0012`, migration guard tests, and owner manual SQL. No production SQL was executed by the assistant.

## Local Migration State

- Present locally: `0001_initial.sql` through `0012_owner_readiness.sql`.
- Remote state previously observed in prior cycle (read-only): `0001`–`0009` applied/present, `0010`–`0011` absent. `0012` is local-only and was not applied remotely by assistant.
- **Owner must re-verify remote migration state before applying anything.**

## 0010 — `0010_inquiry_service_selection.sql`

- Purpose: additive inquiry `custom_requirement` field and compatibility check.
- Risk: low/additive; check constraint may fail if bad legacy rows exist.
- Preflight: inspect existing `inquiries.custom_requirement`/constraint and rows violating check.
- Rollback: forward-fix only; no destructive rollback.

## 0011 — `0011_least_privilege_grants.sql`

- Purpose: least-privilege grants, RLS/storage hardening, admin-gated cleanup helpers, RPC/function grant tightening.
- Risk: medium; deliberate grant revocations can break paths relying on over-broad privileges.
- Preflight: review current grants/policies, ensure app code uses granted RPCs only.
- Postflight: verify public read, authenticated admin/editor/client behavior, and no unintended access.
- Rollback: forward-fix only; do not blanket-grant.

## 0012 — `0012_owner_readiness.sql`

- Purpose: inquiry privacy consent columns/policy/trigger enforcement; team profile/3D fields; `team-3d-models` bucket/policies; team slug/consent enforcement; client participant read-receipt update policy.
- Risk: medium; policy/trigger changes affect inquiry submission and team publication behavior. Bucket/policy creation must be reviewed in target environment.
- Preflight: confirm inquiries/team_members columns absent or compatible; confirm `team-3d-models` bucket absent/conflict state; backup.
- Postflight: verify inquiry insert with consent, team slug requirement, team 3D bucket policies, read-receipt updates by participant only.
- Rollback: forward-fix only; no drops/truncation/reset.

## Safety Notes

- All three migrations are designed to be additive/safety-oriented where possible; still require owner review.
- Do not use `supabase db push`, `supabase migration repair`, or `db reset`.
- Apply in order: 0010 -> 0011 -> 0012, with postflight checks after each.
- Record manual SQL Editor application because migration history may differ from CLI-applied history.
