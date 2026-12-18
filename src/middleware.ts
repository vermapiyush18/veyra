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

  // Website and workspace routes always open through Welcome on a fresh entry,
  // even when the browser still has a valid entry pass from an earlier visit.
  // Internal navigation and reloads keep using the pass. updateSession() still
  // verifies the Supabase session below — the pass alone is never enough.
  const isGated = isGatedSiteRoute(path);
  if ((isGated || isProtectedSiteRoute(path)) && isFreshWebsiteEntry(request)) {
    if (!isGated) {
      const redirect = redirectToWelcome(request);
      redirect.cookies.delete(ENTRY_COOKIE);
      return redirect;
    }

    const hasEntryPass = request.cookies.has(ENTRY_COOKIE);
    if (hasEntryPass) {
      // Validate any existing pass first so expired/forged passes are
      // cleared; a valid session keeps its refreshed Supabase cookies.
      const verified = await updateSession(request);
      if (verified.status >= 300 && verified.status < 400) return verified;
      const redirect = redirectToWelcome(request);
      verified.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
      return redirect;
    }
    return redirectToWelcome(request);
  }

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
