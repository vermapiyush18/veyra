import { NextResponse, type NextRequest } from 'next/server';
import { rejectCrossSite } from '@/lib/admin-guard';
import { requireClient } from '@/lib/client-guard';
import type { Database } from '@/lib/database.types';
import { SITE_URL } from '@/lib/env';
import { sendOwnerNotification } from '@/lib/email';
import { consumeRateLimit } from '@/lib/rate-limit';
import { stripControlCharacters } from '@/lib/sanitize';
import { isUuid } from '@/lib/uuid';
import { clientMessageSchema, firstZodError } from '@/lib/validation';

export const runtime = 'nodejs';

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

type MessageRow = Database['public']['Tables']['conversation_messages']['Row'];
type AttachmentRow = Pick<
  Database['public']['Tables']['message_attachments']['Row'],
  'id' | 'message_id' | 'path' | 'file_name' | 'mime_type' | 'size_bytes' | 'created_at'
>;

async function withSignedUrls(
  client: NonNullable<Awaited<ReturnType<typeof requireClient>>['client']>,
  messages: MessageRow[],
  attachmentsByMessage: Map<string, AttachmentRow[]>,
): Promise<Array<Record<string, unknown>>> {
  return Promise.all(messages.map(async (message) => {
    const attachments = await Promise.all((attachmentsByMessage.get(message.id) ?? []).map(async (attachment) => {
      const { data } = await client.storage.from('client-files').createSignedUrl(attachment.path, 600, { download: attachment.file_name });
      return {
        id: attachment.id,
        message_id: attachment.message_id,
        file_name: attachment.file_name,
        mime_type: attachment.mime_type,
        size_bytes: attachment.size_bytes,
        created_at: attachment.created_at,
        url: data?.signedUrl ?? null,
      };
    }));
    return { ...message, attachments };
  }));
}

async function ownedConversation(
  client: NonNullable<Awaited<ReturnType<typeof requireClient>>['client']>,
  conversationId: string,
  userId: string,
) {
  if (!isUuid(conversationId)) return null;
  const { data } = await client
    .from('client_conversations')
    .select('id, status, subject')
    .eq('id', conversationId)
    .eq('client_user_id', userId)
    .maybeSingle();
  return data;
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { session, client, response } = await requireClient();
  if (!session || !client) return response ?? errorResponse('Client access required.', 403);
  if (!consumeRateLimit(`client-messages-read:${session.userId}`, 120, 60 * 60 * 1000)) {
    return errorResponse('Too many requests. Please try again later.', 429);
  }

  const conversation = await ownedConversation(client, id, session.userId);
  if (!conversation) return errorResponse('Conversation not found.', 404);

  const after = request.nextUrl.searchParams.get('after');
  let query = client
    .from('conversation_messages')
    .select('id, conversation_id, sender_id, body, is_internal, created_at, read_at')
    .eq('conversation_id', id)
    .eq('is_internal', false)
    .order('created_at', { ascending: true })
    .limit(200);
  if (after && !Number.isNaN(Date.parse(after))) query = query.gte('created_at', after);

  const { data, error } = await query;
  if (error) return errorResponse('Could not load messages.', 500);

  const messages: MessageRow[] = data ?? [];
  if (messages.length === 0) return NextResponse.json({ data: [] });

  const { data: attachmentRows, error: attachmentError } = await client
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

  return NextResponse.json({ data: await withSignedUrls(client, messages, attachmentsByMessage) });
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const crossSite = rejectCrossSite(request);
  if (crossSite) return crossSite;

  const { session, client, response } = await requireClient();
  if (!session || !client) return response ?? errorResponse('Client access required.', 403);
  if (!consumeRateLimit(`client-messages-write:${session.userId}`, 60, 60 * 60 * 1000)) {
    return errorResponse('Too many messages. Please try again later.', 429);
  }

  const conversation = await ownedConversation(client, id, session.userId);
  if (!conversation) return errorResponse('Conversation not found.', 404);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse('Invalid request body.', 400);
  }

  const parsed = clientMessageSchema.safeParse(body);
  if (!parsed.success) return errorResponse(firstZodError(parsed.error), 400);
  const message = stripControlCharacters(parsed.data.body).trim();
  if (!message) return errorResponse('A message is required.', 400);

  const { data, error } = await client.from('conversation_messages').insert({
    conversation_id: id,
    sender_id: session.userId,
    body: message,
    is_internal: false,
  }).select('id, conversation_id, sender_id, body, is_internal, created_at, read_at').single();
  if (error || !data) return errorResponse('Could not send the message.', 500);

  const { error: statusError } = await client.rpc('mark_conversation_waiting_on_studio', {
    target_conversation_id: id,
  });
  if (statusError && process.env.NODE_ENV === 'development') {
    console.warn('[client messages] status update failed', statusError.message);
  }

  const { data: profile } = await client
    .from('profiles')
    .select('full_name')
    .eq('id', session.userId)
    .maybeSingle();

  await sendOwnerNotification(
    {
      type: 'conversation_message',
      id: data.id,
      data: {
        conversationId: id,
        messageId: data.id,
        clientName: stripControlCharacters(profile?.full_name ?? '') || session.email || 'Client',
        clientEmail: session.email,
        subject: conversation.subject,
        preview: message,
        sentAt: data.created_at,
        isReply: true,
      },
    },
    { siteUrl: SITE_URL },
  );

  return NextResponse.json({ data }, { status: 201 });
}
