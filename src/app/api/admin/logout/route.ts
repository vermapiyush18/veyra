import { NextResponse, type NextRequest } from 'next/server';
import { rejectCrossSite } from '@/lib/admin-guard';
import { getAdminSession } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/env';
import { getServerSupabase } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const crossSite = rejectCrossSite(request);
  if (crossSite) return crossSite;
  if (!isSupabaseConfigured()) return NextResponse.json({ ok: true });
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: true });
  const supabase = await getServerSupabase();
  if (supabase) await supabase.auth.signOut();
  return NextResponse.json({ ok: true });
}
