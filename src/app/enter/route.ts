import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { ENTRY_COOKIE, safeEntryDestination } from '@/lib/gateway';
import { getServerSupabase } from '@/lib/supabase/server';

/**
 * Marks the gateway as passed and opens the public website.
 *
 * The completion pass is a SESSION cookie: it exists only for the lifetime of
 * the current browsing session so a genuinely new browser session starts at
 * the Welcome Experience again. It is not an auth credential — only a
 * verified Supabase user can set it here, and every gated route still verifies
 * that user on each request. Supabase auth cookies stay separate and untouched.
 */
export async function GET(request: NextRequest) {
  const destination = safeEntryDestination(request.nextUrl.searchParams.get('next'));

  const supabase = await getServerSupabase();
  const { data, error } = supabase
    ? await supabase.auth.getUser()
    : { data: { user: null }, error: null };

  if (!supabase || error || !data.user) {
    const url = new URL('/welcome', request.url);
    url.searchParams.set('auth', 'required');
    if (destination !== '/') url.searchParams.set('next', destination);
    const response = NextResponse.redirect(url);
    response.cookies.delete(ENTRY_COOKIE);
    return response;
  }

  const response = NextResponse.redirect(new URL(destination, request.url));
  response.cookies.set(ENTRY_COOKIE, '1', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    // No maxAge/expires: this is a browser-session cookie, not a persistent one.
  });
  return response;
}
