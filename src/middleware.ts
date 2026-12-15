import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';

const ENTRY_COOKIE = 'veyra_access';
const GATE_ROOTS = [
  '/',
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
];

function isGatedSiteRoute(path: string): boolean {
  if (path === '/') return true;
  return GATE_ROOTS.slice(1).some((root) => path === root || path.startsWith(`${root}/`));
}

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // The gateway is a UX entry pass, not an auth credential. It is stored in a
  // secure httpOnly cookie so it survives refresh and browser restarts. Auth
  // callbacks, APIs, static assets and the login surface are never gated.
  if (isGatedSiteRoute(path) && !request.cookies.has(ENTRY_COOKIE)) {
    const url = request.nextUrl.clone();
    url.pathname = '/welcome';
    const destination = `${path}${request.nextUrl.search}`;
    url.search = destination === '/' ? '' : `?next=${encodeURIComponent(destination)}`;
    return NextResponse.redirect(url);
  }

  return updateSession(request);
}

export const config = {
  // Public pages only need the lightweight cookie check above; updateSession
  // short-circuits before any Supabase round-trip for non-session routes.
  matcher: [
    '/',
    '/projects/:path*',
    '/services/:path*',
    '/about/:path*',
    '/team/:path*',
    '/process/:path*',
    '/blog/:path*',
    '/insights/:path*',
    '/contact/:path*',
    '/privacy/:path*',
    '/cookies/:path*',
    '/terms/:path*',
    '/data-requests/:path*',
    '/admin/:path*',
    '/client/:path*',
    '/profile/:path*',
    '/auth/:path*',
    '/api/:path*',
    '/login',
    '/login/:path*',
    '/welcome',
  ],
};
