import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';

const ENTRY_COOKIE = 'veyra_access';

function isGatedSiteRoute(path: string): boolean {
  // Keep the homepage behind the welcome gateway. Public content pages are
  // directly accessible; auth-protected areas are handled by updateSession.
  return path === '/';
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
  // Only / needs the welcome-cookie gate. Public content pages stay directly
  // accessible; session/auth routes still go through updateSession.
  matcher: [
    '/',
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
