import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';
import {
  ENTRY_COOKIE,
  isFreshWebsiteEntry,
  isGatedSiteRoute,
  isProtectedSiteRoute,
  welcomeUrlForDestination,
} from '@/lib/gateway';

function redirectToWelcome(request: NextRequest): NextResponse {
  const path = request.nextUrl.pathname;
  const welcome = welcomeUrlForDestination(`${path}${request.nextUrl.search}`);
  const url = request.nextUrl.clone();
  const parsed = new URL(welcome, request.url);
  url.pathname = parsed.pathname;
  url.search = parsed.search;
  return NextResponse.redirect(url);
}

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Protected workspaces open through Welcome on a fresh entry. Public marketing
  // and legal pages remain publicly accessible (no login gate).
  const isGated = isGatedSiteRoute(path);
  const isProtected = isProtectedSiteRoute(path);

  if (isProtected && isFreshWebsiteEntry(request)) {
    const redirect = redirectToWelcome(request);
    redirect.cookies.delete(ENTRY_COOKIE);
    return redirect;
  }

  // Keep legacy support: if a gated route is ever re-enabled, require a pass.
  if (isGated && !request.cookies.has(ENTRY_COOKIE)) return redirectToWelcome(request);

  return updateSession(request);
}

export const config = {
  // Public pages are gated above and verified in updateSession(); auth, API
  // and private workspaces retain their own session refresh and role guards.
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
    '/enter',
    '/login',
    '/login/:path*',
    '/welcome',
  ],
};
