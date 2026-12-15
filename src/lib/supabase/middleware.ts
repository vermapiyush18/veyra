import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { isSupabaseConfigured, supabaseConfig } from '@/lib/env';
import type { Database } from '@/lib/database.types';
import { safeNextPath, safeSitePath } from '@/lib/utils';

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

  // Public marketing routes never read the session. Skipping the Supabase auth
  // round-trip keeps their TTFB low and lets them be cached at the edge.
  // APIs, auth pages, utility pages and private areas still refresh sessions.
  const needsSession = isPrivatePath || isAuthPage || isApiRoute || path === '/welcome';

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
    const next = safeSitePath(`${path}${request.nextUrl.search}`);
    return redirectTo('/welcome', next ? `?next=${encodeURIComponent(next)}` : '', isPrivatePath);
  };

  if (!needsSession) return response;

  if (!isSupabaseConfigured()) {
    return isProtectedPath ? redirectToWelcome() : isPrivatePath ? withNoIndex(response) : response;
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

  if (!user && isProtectedPath) return redirectToWelcome();

  // The welcome gateway is the universal entrance, including for signed-in
  // visitors. Only the explicit ENTER action opens the website.
  const isResetRequest = path === '/login' && request.nextUrl.searchParams.get('mode') === 'reset';
  const welcomeReturn = request.nextUrl.searchParams.get('next') === '/welcome';

  if ((path === '/login' || path === '/client/login') && welcomeReturn && user) {
    return redirectTo('/welcome');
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

  return isPrivatePath ? withNoIndex(response) : response;
}
