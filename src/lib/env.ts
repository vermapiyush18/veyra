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
  if (!trimmed) return 'http://localhost:3000';
  return trimmed.startsWith('http') ? trimmed.replace(/\/$/, '') : `https://${trimmed.replace(/\/$/, '')}`;
}

const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || process.env.VERCEL_URL;

export const SITE_URL = normalizeSiteUrl(configuredSiteUrl);

/** Canonical brand name used for SEO/title fallbacks. */
export const BRAND_NAME = 'Veyra';
export const BRAND_DOMAIN = 'veyra.co.in';

export function getSiteOrigin(): string {
  if (process.env.NODE_ENV === 'production' && !process.env.NEXT_PUBLIC_SITE_URL?.trim()) {
    throw new Error('NEXT_PUBLIC_SITE_URL must be set in production.');
  }
  try {
    const origin = new URL(SITE_URL);
    if (origin.protocol !== 'https:' && origin.protocol !== 'http:') throw new Error('invalid protocol');
    return origin.origin;
  } catch {
    throw new Error('NEXT_PUBLIC_SITE_URL must be a valid HTTP origin.');
  }
}
