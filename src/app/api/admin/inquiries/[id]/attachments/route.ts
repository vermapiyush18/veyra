import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-guard';
import type { Database } from '@/lib/database.types';
import { getServerSupabase } from '@/lib/supabase/server';
import { isUuid } from '@/lib/uuid';

export const runtime = 'nodejs';

type AttachmentRow = Pick<
  Database['public']['Tables']['inquiry_attachments']['Row'],
  'id' | 'path' | 'file_name' | 'mime_type' | 'size_bytes' | 'created_at'
>;

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { session, response } = await requireAdmin();
  if (!session) return response ?? errorResponse('Authentication required.', 401);
  if (session.role !== 'admin') return errorResponse('Administrator access required.', 403);
  if (!isUuid(id)) return errorResponse('Invalid inquiry id.', 400);

  const supabase = await getServerSupabase();
  if (!supabase) return errorResponse('Supabase is not configured.', 503);

  const { data, error } = await supabase
    .from('inquiry_attachments')
    .select('id, path, file_name, mime_type, size_bytes, created_at')
    .eq('inquiry_id', id)
    .order('created_at', { ascending: true })
    .limit(100);
  if (error) return errorResponse('Could not load inquiry attachments.', 500);

  const attachments = await Promise.all(((data ?? []) as AttachmentRow[]).map(async (attachment) => {
    const { data: signed } = await supabase.storage.from('client-files').createSignedUrl(attachment.path, 600, {
      download: attachment.file_name,
    });
    const { path: _path, ...visible } = attachment;
    return { ...visible, url: signed?.signedUrl ?? null };
  }));

  return NextResponse.json({ data: attachments });
}
