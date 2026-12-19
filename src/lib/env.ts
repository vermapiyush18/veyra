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

/**
 * Canonical public site URL (hardcoded).
 * Change this single value when moving to a custom domain.
 */
export const SITE_URL = 'https://veyra-studio-phi.vercel.app';

/** Canonical brand name used for SEO/title fallbacks. */
export const BRAND_NAME = 'Veyra';
export const BRAND_DOMAIN = 'veyra.co.in';

export function getSiteOrigin(): string {
  try {
    const origin = new URL(SITE_URL);
    if (origin.protocol !== 'https:' && origin.protocol !== 'http:') throw new Error('invalid protocol');
    return origin.origin;
  } catch {
    throw new Error('SITE_URL must be a valid HTTP origin.');
  }
}
