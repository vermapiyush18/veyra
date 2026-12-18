import { safeSitePath } from './utils';

/**
 * Gateway routing vocabulary shared by middleware, route handlers and tests.
 *
 * `veyra_access` is a UX entry pass stored in a session-scoped httpOnly cookie.
 * It is NOT an auth credential: every gated website route requires BOTH a valid
 * Supabase user and this pass. Supabase auth cookies remain separate.
 */
export const ENTRY_COOKIE = 'veyra_access';

/** Public website roots that sit behind the Welcome gateway. */
export const GATED_ROUTE_ROOTS = [
  '/projects',
  '/services',
  '/about',
  '/team',
  '/process',
  '/blog',
  '/insights',
  '/contact',
  '/privacy',
  '/cookies',
  '/terms',
  '/data-requests',
] as const;

export function isGatedSiteRoute(pathname: string): boolean {
  if (pathname === '/') return true;
  return GATED_ROUTE_ROOTS.some((root) => pathname === root || pathname.startsWith(`${root}/`));
}

/**
 * Whitelist for a destination opened by `/enter` or carried from `/login` back
 * to `/welcome`. Only public website routes survive; auth, API, protected
 * workspaces and the gateway itself collapse to the root.
 */
export function safeEntryDestination(value: string | null | undefined): string {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return '/';
  const safe = safeSitePath(value);
  if (!safe) return '/';
  let pathname: string;
  try {
    pathname = new URL(safe, 'http://localhost').pathname;
  } catch {
    return '/';
  }
  const blocked = ['/welcome', '/login', '/auth', '/api', '/admin', '/client', '/profile', '/enter', '/exit'];
  if (blocked.some((root) => pathname === root || pathname.startsWith(`${root}/`))) return '/';
  return safe;
}

/** Build the Welcome URL that remembers a safe public destination. */
export function welcomeUrlForDestination(destination: string | null | undefined): string {
  const safe = safeEntryDestination(destination);
  return safe === '/' ? '/welcome' : `/welcome?next=${encodeURIComponent(safe)}`;
}

/**
 * Validate a post-authentication return to Welcome. Accepts `/welcome` and
 * `/welcome?next=<safe public route>`; anything else returns null.
 */
export function safeWelcomeReturn(value: string | null | undefined): string | null {
  if (!value) return null;
  if (value === '/welcome') return '/welcome';
  if (!value.startsWith('/welcome?')) return null;
  try {
    const parsed = new URL(value, 'http://localhost');
    if (parsed.origin !== 'http://localhost' || parsed.pathname !== '/welcome') return null;
    const destination = safeEntryDestination(parsed.searchParams.get('next'));
    return destination === '/' ? '/welcome' : `/welcome?next=${encodeURIComponent(destination)}`;
  } catch {
    return null;
  }
}
