import { NextResponse, type NextRequest } from 'next/server';
import { getServerSupabase } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { safeWelcomeReturn } from '@/lib/gateway';
import { safeNextPath, safeSitePath } from '@/lib/utils';

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get('code');
  const nextParam = searchParams.get('next');
  const adminNext = safeNextPath(nextParam, '/admin');
  const clientNext = safeNextPath(nextParam, '/client');
  const loginNext = safeNextPath(nextParam, '/login');
  const siteNext = safeSitePath(nextParam);
  const loginPath = adminNext ? '/admin/login' : '/login';
  const welcomeNext = safeWelcomeReturn(nextParam);

  if (!isSupabaseConfigured()) {
    return NextResponse.redirect(`${origin}${loginPath}?error=not-configured`);
  }

  if (!code) {
    return NextResponse.redirect(`${origin}${loginPath}?error=missing-code`);
  }

  const supabase = await getServerSupabase();
  if (!supabase) return NextResponse.redirect(`${origin}${loginPath}?error=unavailable`);

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) return NextResponse.redirect(`${origin}${loginPath}?error=auth-failed`);

  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;
  if (!user) return NextResponse.redirect(`${origin}${loginPath}?error=auth-failed`);

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle();
  const role = profile?.role ?? 'viewer';

  // Every authentication journey returns to the premium gateway. ENTER is a
  // separate, explicit action, so signing in never opens the site directly.
  if (welcomeNext) return NextResponse.redirect(`${origin}${welcomeNext}`);

  if (adminNext) {
    if (role !== 'admin' && role !== 'editor') {
      const url = new URL('/admin/login', origin);
      url.searchParams.set('error', 'unauthorized');
      return NextResponse.redirect(url);
    }
    return NextResponse.redirect(`${origin}${adminNext}`);
  }

  if (clientNext) {
    if (role === 'client') return NextResponse.redirect(`${origin}${clientNext}`);
    const url = new URL('/login', origin);
    url.searchParams.set('error', role === 'viewer' ? 'workspace-pending' : 'unauthorized');
    return NextResponse.redirect(url);
  }

  if (loginNext) return NextResponse.redirect(`${origin}${loginNext}`);
  if (siteNext) return NextResponse.redirect(`${origin}${siteNext}`);

  return NextResponse.redirect(`${origin}/welcome`);
}
