import type { NextRequest } from 'next/server';
import { safeSitePath } from './utils';

/**
 * Gateway routing vocabulary shared by middleware, route handlers and tests.
 *
 * `veyra_access` is a UX entry pass stored in an httpOnly cookie for up to 15
 * days after an authenticated entry. It is NOT an auth credential: every gated
 * or protected route requires a valid Supabase user, validated on the server.
 * Supabase auth cookies remain separate.
 */
export const ENTRY_COOKIE = 'veyra_access';

/** Lifetime of the authenticated-entry pass: 15 days, in seconds. */
export const ENTRY_MAX_AGE_SECONDS = 60 * 60 * 24 * 15;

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

/** Protected workspaces that also open through Welcome on a fresh entry. */
export const PROTECTED_ROUTE_ROOTS = ['/admin', '/client', '/profile'] as const;

export function isProtectedSiteRoute(pathname: string): boolean {
  if (
    pathname === '/admin/login' ||
    pathname === '/admin/reset-password' ||
    pathname === '/client/login'
  ) {
    return false;
  }
  return PROTECTED_ROUTE_ROOTS.some((root) => pathname === root || pathname.startsWith(`${root}/`));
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
 * Where an authenticated visitor goes after completing the Welcome threshold.
 * Studio roles open the admin dashboard, clients open their private workspace,
 * and viewers (or unknown roles) stay on a safe public destination because they
 * have no private workspace.
 */
export function entryDestinationForRole(
  role: string | null | undefined,
  requestedDestination?: string | null,
): string {
  if (role === 'admin' || role === 'editor') return '/admin';
  if (role === 'client') return '/client/conversations';
  return safeEntryDestination(requestedDestination);
}

/**
 * Distinguishes a fresh website entry (typed URL, bookmark, external link or
 * new tab) from internal navigation, Next.js client transitions and reloads.
 * Uses Fetch Metadata where available, with Referer and Next router headers as
 * fallbacks. This is a routing/UX signal only; authentication is verified
 * separately from the Supabase session on the server.
 */
export function isFreshWebsiteEntry(
  request: Pick<NextRequest, 'headers' | 'nextUrl'>,
): boolean {
  const { headers } = request;
  const isClientTransition =
    headers.get('rsc') === '1' ||
    headers.has('next-router-state-tree') ||
    headers.get('accept')?.includes('text/x-component') === true;
  if (isClientTransition) return false;

  const destination = headers.get('sec-fetch-dest');
  if (destination && destination !== 'document') return false;
  const mode = headers.get('sec-fetch-mode');
  if (mode && mode !== 'navigate') return false;

  const referer = headers.get('referer');
  if (referer) {
    try {
      if (new URL(referer).origin === request.nextUrl.origin) return false;
    } catch {
      // A malformed referrer is not evidence of internal navigation.
    }
  }

  const site = headers.get('sec-fetch-site');
  if (site === 'same-origin') return false;

  return true;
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
