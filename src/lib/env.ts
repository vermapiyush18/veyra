const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabaseConfig = {
  url: supabaseUrl,
  anonKey: supabaseAnonKey,
};

export function isSupabaseConfigured(): boolean {
  return Boolean(
    supabaseUrl && supabaseAnonKey && /^https?:\/\//.test(supabaseUrl) && supabaseAnonKey.length > 40,
  );
}

export function isGoogleOAuthEnabled(): boolean {
  return process.env.NEXT_PUBLIC_GOOGLE_OAUTH_ENABLED === 'true';
}

function normalizeSiteUrl(value: string | undefined): string {
  const trimmed = value?.trim();
  if (!trimmed) return '';
  const withProtocol = trimmed.startsWith('http://') || trimmed.startsWith('https://')
    ? trimmed
    : `https://${trimmed}`;
  return withProtocol.replace(/\/$/, '');
}

/**
 * Resolve the canonical public site URL.
 * Priority:
 * 1. NEXT_PUBLIC_SITE_URL (explicit canonical domain)
 * 2. VERCEL_PROJECT_PRODUCTION_URL (Vercel production domain)
 * 3. VERCEL_URL (current deployment domain)
 * 4. localhost fallback for local dev
 */
const configuredSiteUrl =
  normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL) ||
  normalizeSiteUrl(process.env.VERCEL_PROJECT_PRODUCTION_URL) ||
  normalizeSiteUrl(process.env.VERCEL_URL) ||
  'http://localhost:3000';

export const SITE_URL = configuredSiteUrl;

/** Canonical brand name used for SEO/title fallbacks. */
export const BRAND_NAME = 'Veyra';
export const BRAND_DOMAIN = 'veyra.co.in';

export function getSiteOrigin(): string {
  if (process.env.NODE_ENV === 'production' && !normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL) && !normalizeSiteUrl(process.env.VERCEL_PROJECT_PRODUCTION_URL) && !normalizeSiteUrl(process.env.VERCEL_URL)) {
    throw new Error('A public site URL must be configured in production (NEXT_PUBLIC_SITE_URL).');
  }
  try {
    const origin = new URL(SITE_URL);
    if (origin.protocol !== 'https:' && origin.protocol !== 'http:') throw new Error('invalid protocol');
    return origin.origin;
  } catch {
    throw new Error('NEXT_PUBLIC_SITE_URL must be a valid HTTP origin.');
  }
}
