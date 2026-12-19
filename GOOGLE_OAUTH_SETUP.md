# Google OAuth Setup

## Local code readiness
- Public sign-in shows "Continue with Google" only when `NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED=true`.
- Google sign-in uses Supabase OAuth redirect: `${origin}/auth/callback?next=<safe-next>`.
- Public registration is not enabled by app code; client accounts/workspaces are still admin-issued.

## Supabase configuration (owner action)
1. In Supabase Auth Providers, enable Google.
2. Add Google OAuth client ID/secret from Google Cloud Console.
3. In Google Cloud, configure authorized redirect URI to Supabase callback URL shown by Supabase.
4. In Supabase URL Configuration, set Site URL to the production HTTPS origin and add redirect URLs:
   - `https://<domain>/auth/callback`
   - `https://<domain>/auth/callback?next=/client/conversations`
   - `https://<domain>/auth/callback?next=/admin/reset-password` (if used)
5. Keep public sign-up policy aligned with business rule: no public self-service client workspace creation.

## Vercel/environment
- Set `NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED=true` only after Supabase Google provider is fully configured.
- Ensure canonical site URL is hardcoded in `src/lib/env.ts` (`SITE_URL`) as the exact production HTTPS origin.

## Verification
- With flag false/unconfigured: Google button hidden.
- With flag true and provider configured: invited/existing client can sign in and land on `/client/conversations` (or safe next path).
- Confirm no unauthorized user gains admin/client workspace access.
