import { NextResponse, type NextRequest } from 'next/server';
import { adminError, requireAdmin } from '@/lib/admin-guard';
import { isSupabaseConfigured } from '@/lib/env';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  if (!isSupabaseConfigured()) return adminError(503, 'Supabase is not configured.');
  const { session, response } = await requireAdmin();
  if (!session || session.role !== 'admin') return response ?? adminError(403, 'Administrator access required.');

  const { getServerSupabase } = await import('@/lib/supabase/server');
  const client = await getServerSupabase();
  if (!client) return adminError(503, 'Supabase is not configured.');

  const limit = Math.min(Math.max(Number(request.nextUrl.searchParams.get('limit') ?? 200) || 200, 1), 500);
  const { data, error } = await client
    .from('activity_logs')
    .select('id, actor_id, action, resource, resource_id, details, created_at')
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) return adminError(500, 'Could not load activity logs.');
  return NextResponse.json({ data: data ?? [] });
}
