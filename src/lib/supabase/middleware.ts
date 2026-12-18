import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { isSupabaseConfigured, supabaseConfig } from '@/lib/env';
import {
  ENTRY_COOKIE,
  isGatedSiteRoute,
  safeEntryDestination,
  safeWelcomeReturn,
  welcomeUrlForDestination,
} from '@/lib/gateway';
import type { Database } from '@/lib/database.types';
import { safeNextPath } from '@/lib/utils';

function withNoIndex(response: NextResponse): NextResponse {
  response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return response;
}

export async function updateSession(request: NextRequest): Promise<NextResponse> {
  let response = NextResponse.next({ request });
  let refreshedCookies: Array<{ name: string; value: string; options: CookieOptions }> = [];
  const path = request.nextUrl.pathname;
  const isPathIn = (prefix: string) => path === prefix || path.startsWith(`${prefix}/`);
  const isApiRoute = path === '/api' || path.startsWith('/api/');
  const isAuthPage =
    path === '/login' ||
    path.startsWith('/login/') ||
    path === '/client/login' ||
    path === '/admin/login' ||
    path === '/admin/reset-password';
  const isPrivatePath =
    isPathIn('/admin') ||
    isPathIn('/client') ||
    isPathIn('/auth') ||
    isPathIn('/profile');
  const isProtectedPath =
    !isApiRoute &&
    !isAuthPage &&
    (isPathIn('/admin') || isPathIn('/client') || isPathIn('/profile'));
  const isGatedRoute = isGatedSiteRoute(path);
  const isWelcome = path === '/welcome';
  const isEnter = path === '/enter';

  // Gated public routes, auth pages, APIs, private areas and the gateway
  // itself verify/refresh the Supabase session. Login and Welcome are exempt
  // from auth-required redirects but still refresh cookies when present.
  const needsSession =
    isPrivatePath || isAuthPage || isApiRoute || isWelcome || isEnter || isGatedRoute;

  const applyRefreshedCookies = (target: NextResponse): NextResponse => {
    refreshedCookies.forEach(({ name, value, options }) => target.cookies.set(name, value, options));
    return target;
  };

  const redirectTo = (pathname: string, search = '', noIndex = false): NextResponse => {
    const url = request.nextUrl.clone();
    url.pathname = pathname;
    url.search = search;
    const target = NextResponse.redirect(url);
    applyRefreshedCookies(target);
    return noIndex ? withNoIndex(target) : target;
  };

  const redirectToWelcome = (): NextResponse => {
    const welcome = welcomeUrlForDestination(`${path}${request.nextUrl.search}`);
    const queryIndex = welcome.indexOf('?');
    const pathname = queryIndex === -1 ? welcome : welcome.slice(0, queryIndex);
    const search = queryIndex === -1 ? '' : welcome.slice(queryIndex);
    return redirectTo(pathname, search, isPrivatePath);
  };

  if (!needsSession) return response;

  const redirectToEnterAuth = (): NextResponse => {
    const destination = safeEntryDestination(request.nextUrl.searchParams.get('next'));
    const search =
      destination === '/'
        ? '?auth=required'
        : `?auth=required&next=${encodeURIComponent(destination)}`;
    const target = redirectTo('/welcome', search);
    target.cookies.delete(ENTRY_COOKIE);
    return target;
  };

  if (!isSupabaseConfigured()) {
    if (isEnter) return redirectToEnterAuth();
    if (isProtectedPath || isGatedRoute) {
      const target = redirectToWelcome();
      target.cookies.delete(ENTRY_COOKIE);
      return target;
    }
    return isPrivatePath ? withNoIndex(response) : response;
  }

  const supabase = createServerClient<Database>(supabaseConfig.url!, supabaseConfig.anonKey!, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        refreshedCookies = cookiesToSet;
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let cachedRole: string | null | undefined;
  const loadRole = async (userId: string): Promise<string | null> => {
    if (cachedRole !== undefined) return cachedRole;
    const { data, error } = await supabase.from('profiles').select('role').eq('id', userId).maybeSingle();
    cachedRole = error ? null : (data?.role ?? null);
    return cachedRole;
  };
  const isStudioRole = (role: string | null) => role === 'admin' || role === 'editor';
  const isClientRole = (role: string | null) => role === 'client';

  // The website is never served on a bare gateway cookie: a verified Supabase
  // user is required. Unsigned requests are sent back to the Welcome gate.
  if (isGatedRoute && !user) {
    const target = redirectToWelcome();
    target.cookies.delete(ENTRY_COOKIE);
    return target;
  }

  // /enter verifies the visitor before setting the gateway pass. Unsigned
  // requests open Welcome with the authentication gate already raised.
  if (isEnter && !user) return redirectToEnterAuth();

  if (!user && isProtectedPath) {
    const target = redirectToWelcome();
    target.cookies.delete(ENTRY_COOKIE);
    return target;
  }

  // Signed-in visitors returning from authentication always land on Welcome,
  // including when Welcome remembers a public destination.
  const isResetRequest = path === '/login' && request.nextUrl.searchParams.get('mode') === 'reset';
  const welcomeReturn = safeWelcomeReturn(request.nextUrl.searchParams.get('next'));

  if ((path === '/login' || path === '/client/login') && welcomeReturn && user) {
    const destination = new URL(welcomeReturn, request.nextUrl.origin);
    return redirectTo(destination.pathname, destination.search);
  }

  const isProtectedAdminRoute = isPathIn('/admin') && !isAuthPage;
  const isProtectedClientRoute = isPathIn('/client') && !isAuthPage;

  if (isProtectedAdminRoute && user && !isStudioRole(await loadRole(user.id))) {
    return redirectTo('/admin/login', '?error=unauthorized', true);
  }

  if (isProtectedClientRoute && user) {
    const role = await loadRole(user.id);
    if (!isClientRole(role)) {
      return redirectTo('/login', `?error=${role === 'viewer' ? 'workspace-pending' : 'unauthorized'}`, true);
    }
  }

  if ((path === '/login' || path === '/client/login') && user && !isResetRequest) {
    const role = await loadRole(user.id);
    if (isStudioRole(role)) {
      const next = safeNextPath(request.nextUrl.searchParams.get('next'), '/admin') ?? '/admin';
      const destination = new URL(next, request.nextUrl.origin);
      return redirectTo(destination.pathname, destination.search, true);
    }
    if (isClientRole(role)) {
      const next = safeNextPath(request.nextUrl.searchParams.get('next'), '/client') ?? '/client/conversations';
      const destination = new URL(next, request.nextUrl.origin);
      return redirectTo(destination.pathname, destination.search, true);
    }
    return redirectTo('/', '?auth=signed-in', true);
  }

  if (path === '/admin/login' && user && isStudioRole(await loadRole(user.id))) {
    const next = safeNextPath(request.nextUrl.searchParams.get('next'), '/admin') ?? '/admin';
    const destination = new URL(next, request.nextUrl.origin);
    return redirectTo(destination.pathname, destination.search, true);
  }

  // An unsigned visitor cannot keep an authenticated-entry preference from an
  // expired or revoked session.
  if (!user && (isWelcome || isAuthPage) && request.cookies.has(ENTRY_COOKIE)) {
    response.cookies.delete(ENTRY_COOKIE);
  }

  return isPrivatePath ? withNoIndex(response) : response;
}
