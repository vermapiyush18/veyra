import { NextResponse, type NextRequest } from 'next/server';
import { rejectCrossSite, requireAdmin } from '@/lib/admin-guard';
import { logAdminActivity } from '@/lib/activity';
import type { Database } from '@/lib/database.types';
import { getServerSupabase } from '@/lib/supabase/server';
import { firstZodError, studioMessageSchema } from '@/lib/validation';
import { stripControlCharacters } from '@/lib/sanitize';
import { isUuid } from '@/lib/uuid';

export const runtime = 'nodejs';

type MessageRow = Database['public']['Tables']['conversation_messages']['Row'];
type AttachmentRow = Pick<
  Database['public']['Tables']['message_attachments']['Row'],
  'id' | 'message_id' | 'path' | 'file_name' | 'mime_type' | 'size_bytes' | 'created_at'
>;

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { session, response } = await requireAdmin();
  if (!session) return response ?? errorResponse('Authentication required.', 401);
  if (session.role !== 'admin') return errorResponse('Administrator access required.', 403);

  const supabase = await getServerSupabase();
  if (!supabase) return errorResponse('Supabase is not configured.', 503);
  if (!isUuid(id)) return errorResponse('Invalid conversation id.', 400);

  const { data: conversation } = await supabase
    .from('client_conversations')
    .select('id')
    .eq('id', id)
    .maybeSingle();
  if (!conversation) return errorResponse('Conversation not found.', 404);

  const after = request.nextUrl.searchParams.get('after');
  let query = supabase
    .from('conversation_messages')
    .select('id, conversation_id, sender_id, body, is_internal, created_at, read_at')
    .eq('conversation_id', id)
    .order('created_at', { ascending: true })
    .limit(200);
  if (after && !Number.isNaN(Date.parse(after))) query = query.gte('created_at', after);

  const { data, error } = await query;
  if (error) return errorResponse('Could not load messages.', 500);

  const messages: MessageRow[] = data ?? [];
  if (messages.length === 0) return NextResponse.json({ data: [] });

  const { data: attachmentRows, error: attachmentError } = await supabase
    .from('message_attachments')
    .select('id, message_id, path, file_name, mime_type, size_bytes, created_at')
    .in('message_id', messages.map((message) => message.id))
    .order('created_at', { ascending: true });
  if (attachmentError) return errorResponse('Could not load attachments.', 500);

  const attachmentsByMessage = new Map<string, AttachmentRow[]>();
  for (const attachment of (attachmentRows ?? []) as AttachmentRow[]) {
    const list = attachmentsByMessage.get(attachment.message_id) ?? [];
    list.push(attachment);
    attachmentsByMessage.set(attachment.message_id, list);
  }

  const output = await Promise.all(messages.map(async (message) => {
    const attachments = await Promise.all((attachmentsByMessage.get(message.id) ?? []).map(async (attachment) => {
      const { data: signed } = await supabase.storage.from('client-files').createSignedUrl(attachment.path, 600, { download: attachment.file_name });
      return {
        id: attachment.id,
        message_id: attachment.message_id,
        file_name: attachment.file_name,
        mime_type: attachment.mime_type,
        size_bytes: attachment.size_bytes,
        created_at: attachment.created_at,
        url: signed?.signedUrl ?? null,
      };
    }));
    return { ...message, attachments };
  }));

  return NextResponse.json({ data: output });
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const crossSite = rejectCrossSite(request);
  if (crossSite) return crossSite;

  const { session, response } = await requireAdmin();
  if (!session) return response ?? errorResponse('Authentication required.', 401);
  if (session.role !== 'admin') return errorResponse('Administrator access required.', 403);

  const supabase = await getServerSupabase();
  if (!supabase) return errorResponse('Supabase is not configured.', 503);
  if (!isUuid(id)) return errorResponse('Invalid conversation id.', 400);

  const { data: conversation } = await supabase
    .from('client_conversations')
    .select('id, status')
    .eq('id', id)
    .maybeSingle();
  if (!conversation) return errorResponse('Conversation not found.', 404);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse('Invalid request body.', 400);
  }

  const parsed = studioMessageSchema.safeParse(body);
  if (!parsed.success) return errorResponse(firstZodError(parsed.error), 400);
  const message = stripControlCharacters(parsed.data.body).trim();
  if (!message) return errorResponse('A message is required.', 400);

  const { data, error } = await supabase.from('conversation_messages').insert({
    conversation_id: id,
    sender_id: session.userId,
    body: message,
    is_internal: parsed.data.is_internal,
  }).select('id, conversation_id, sender_id, body, is_internal, created_at, read_at').single();
  if (error || !data) return errorResponse('Could not send the message.', 500);

  if (!parsed.data.is_internal) {
    await supabase.from('client_conversations')
      .update({ status: 'waiting_on_client', updated_by: session.userId })
      .eq('id', id);
  }

  await logAdminActivity(
    supabase,
    session,
    parsed.data.is_internal ? 'conversation_note' : 'conversation_reply',
    'client_conversations',
    id,
  );

  return NextResponse.json({ data }, { status: 201 });
}
