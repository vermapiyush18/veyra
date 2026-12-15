import type { NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';

export async function middleware(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  // Only routes that can read or establish a session need middleware. Public
  // marketing pages are rendered/cached without it, so they avoid the auth
  // round-trip (and the extra function invocation) entirely.
  matcher: [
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
