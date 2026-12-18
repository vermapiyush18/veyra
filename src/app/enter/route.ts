import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import {
  ENTRY_COOKIE,
  ENTRY_MAX_AGE_SECONDS,
  entryDestinationForRole,
  safeEntryDestination,
} from '@/lib/gateway';
import { getServerSupabase } from '@/lib/supabase/server';

/**
 * Verifies the Supabase session, records the authenticated-entry preference
 * for 15 days and opens the visitor's authorised destination.
 *
 * Role assignment is read from the server-side profile: studio roles open the
 * admin dashboard, clients open their private workspace, and viewers/unknown
 * roles stay on a safe public route. The httpOnly entry pass is not an auth
 * credential: every gated or protected route still verifies the Supabase user
 * on the server. Supabase auth cookies stay separate and untouched.
 */
export async function GET(request: NextRequest) {
  const requestedDestination = safeEntryDestination(request.nextUrl.searchParams.get('next'));

  const supabase = await getServerSupabase();
  const { data, error } = supabase
    ? await supabase.auth.getUser()
    : { data: { user: null }, error: null };

  if (!supabase || error || !data.user) {
    const url = new URL('/welcome', request.url);
    url.searchParams.set('auth', 'required');
    if (requestedDestination !== '/') url.searchParams.set('next', requestedDestination);
    const response = NextResponse.redirect(url);
    response.cookies.delete(ENTRY_COOKIE);
    return response;
  }

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', data.user.id)
    .maybeSingle();
  const role = profileError ? null : (profile?.role ?? 'viewer');
  const destination = entryDestinationForRole(role, requestedDestination);

  const response = NextResponse.redirect(new URL(destination, request.url));
  response.cookies.set(ENTRY_COOKIE, '1', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: ENTRY_MAX_AGE_SECONDS,
  });
  return response;
}
