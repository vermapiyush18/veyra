import { NextResponse, type NextRequest } from 'next/server';
import { adminError, rejectCrossSite, requireAdmin } from '@/lib/admin-guard';
import { logAdminActivity } from '@/lib/activity';
import { isSupabaseConfigured } from '@/lib/env';
import { isUuid } from '@/lib/uuid';

export const runtime = 'nodejs';

type FileRow = {
  id: string;
  path: string;
  file_name: string;
  mime_type: string;
  size_bytes: number;
  created_at: string;
};

export async function GET(request: NextRequest) {
  if (!isSupabaseConfigured()) return adminError(503, 'Supabase is not configured.');
  const { session, response } = await requireAdmin();
  if (!session || session.role !== 'admin') return response ?? adminError(403, 'Administrator access required.');

  const { getServerSupabase } = await import('@/lib/supabase/server');
  const client = await getServerSupabase();
  if (!client) return adminError(503, 'Supabase is not configured.');

  const limit = Math.min(Math.max(Number(request.nextUrl.searchParams.get('limit') ?? 200) || 200, 1), 500);
  const [messages, inquiries] = await Promise.all([
    client.from('message_attachments')
      .select('id, conversation_id, path, file_name, mime_type, size_bytes, created_at')
      .order('created_at', { ascending: false })
      .limit(limit),
    client.from('inquiry_attachments')
      .select('id, inquiry_id, path, file_name, mime_type, size_bytes, created_at')
      .order('created_at', { ascending: false })
      .limit(limit),
  ]);
  if (messages.error || inquiries.error) return adminError(500, 'Could not load client files.');

  const withUrls = async (rows: FileRow[]) => Promise.all(rows.map(async (row) => {
    const { data } = await client.storage.from('client-files').createSignedUrl(row.path, 600, { download: row.file_name });
    return { ...row, url: data?.signedUrl ?? null };
  }));

  return NextResponse.json({
    data: {
      message: await withUrls((messages.data ?? []) as FileRow[]),
      inquiry: await withUrls((inquiries.data ?? []) as FileRow[]),
    },
  });
}

export async function DELETE(request: NextRequest) {
  const crossSite = rejectCrossSite(request);
  if (crossSite) return crossSite;
  if (!isSupabaseConfigured()) return adminError(503, 'Supabase is not configured.');
  const { session, response } = await requireAdmin();
  if (!session || session.role !== 'admin') return response ?? adminError(403, 'Administrator access required.');

  const kind = request.nextUrl.searchParams.get('kind');
  const id = request.nextUrl.searchParams.get('id');
  if ((kind !== 'message' && kind !== 'inquiry') || !id || !isUuid(id)) return adminError(400, 'Invalid file reference.');

  const { getServerSupabase } = await import('@/lib/supabase/server');
  const client = await getServerSupabase();
  if (!client) return adminError(503, 'Supabase is not configured.');

  const table = kind === 'message' ? 'message_attachments' : 'inquiry_attachments';
  const { data, error } = await client.from(table).select('path').eq('id', id).maybeSingle();
  if (error) return adminError(500, 'Could not load the file record.');
  if (!data) return adminError(404, 'File record not found.');

  const removed = await client.storage.from('client-files').remove([String(data.path)]);
  if (removed.error) return adminError(500, 'Could not remove the stored file.');
  const { error: deleteError } = await client.from(table).delete().eq('id', id);
  if (deleteError) return adminError(500, 'Could not remove the file record.');

  await logAdminActivity(client, session, 'client_file_delete', table, id, {});
  return NextResponse.json({ ok: true });
}
