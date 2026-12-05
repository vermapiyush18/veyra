import { NextResponse, type NextRequest } from 'next/server';
import { adminError, requireAdmin } from '@/lib/admin-guard';
import { isSupabaseConfigured } from '@/lib/env';
import { publicMediaUrl } from '@/lib/media';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  if (!isSupabaseConfigured()) return adminError(503, 'Supabase is not configured.');
  const { session, response } = await requireAdmin();
  if (!session) return response ?? adminError(401, 'Authentication required.');

  const { getServerSupabase } = await import('@/lib/supabase/server');
  const client = await getServerSupabase();
  if (!client) return adminError(503, 'Supabase is not configured.');

  const limit = Math.min(Math.max(Number(request.nextUrl.searchParams.get('limit') ?? 200) || 200, 1), 500);
  const { data, error } = await client
    .from('media_assets')
    .select('id, name, path, bucket, file_type, size_bytes, mime_type, uploaded_by, created_at')
    .in('bucket', ['team-3d-models', 'private-team-originals'])
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) return adminError(500, 'Could not load 3D assets.');

  const rows = (data ?? []).map((row) => {
    const publicBucket = row.bucket === 'team-3d-models';
    return {
      ...row,
      url: publicBucket ? publicMediaUrl(row.path, 'team-3d-models') : null,
    };
  });
  return NextResponse.json({ data: rows });
}
