import { NextResponse, type NextRequest } from 'next/server';
import { rejectCrossSite } from '@/lib/admin-guard';
import { requireClient } from '@/lib/client-guard';
import { SITE_URL } from '@/lib/env';
import { sendOwnerNotification } from '@/lib/email';
import { stripControlCharacters } from '@/lib/sanitize';
import { conversationStartSchema, firstZodError } from '@/lib/validation';

export const runtime = 'nodejs';

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function GET() {
  const { session, client, response } = await requireClient();
  if (!session || !client) return response ?? errorResponse('Client access required.', 403);

  const { data, error } = await client
    .from('client_conversations')
    .select('id, subject, status, created_at, updated_at')
    .eq('client_user_id', session.userId)
    .order('updated_at', { ascending: false });

  if (error) return errorResponse('Could not load conversations.', 500);
  return NextResponse.json({ data: data ?? [] });
}

export async function POST(request: NextRequest) {
  const crossSite = rejectCrossSite(request);
  if (crossSite) return crossSite;

  const { session, client, response } = await requireClient();
  if (!session || !client) return response ?? errorResponse('Client access required.', 403);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse('Invalid request body.', 400);
  }

  const parsed = conversationStartSchema.safeParse(body);
  if (!parsed.success) return errorResponse(firstZodError(parsed.error), 400);

  const subject = stripControlCharacters(parsed.data.subject).trim();
  const message = stripControlCharacters(parsed.data.body).trim();
  if (!subject || !message) return errorResponse('A subject and message are required.', 400);

  const { data: conversation, error: conversationError } = await client
    .from('client_conversations')
    .insert({
      client_user_id: session.userId,
      subject,
      status: 'waiting_on_studio',
      created_by: session.userId,
      updated_by: session.userId,
    })
    .select('id, subject, status, created_at, updated_at')
    .single();

  if (conversationError || !conversation) return errorResponse('Could not start the conversation.', 500);

  const { data: firstMessage, error: messageError } = await client.from('conversation_messages').insert({
    conversation_id: conversation.id,
    sender_id: session.userId,
    body: message,
    is_internal: false,
  }).select('id, created_at').single();
  if (messageError || !firstMessage) return errorResponse('Could not send the first message.', 500);

  const { data: profile } = await client
    .from('profiles')
    .select('full_name')
    .eq('id', session.userId)
    .maybeSingle();

  await sendOwnerNotification(
    {
      type: 'conversation_message',
      id: firstMessage.id,
      data: {
        conversationId: conversation.id,
        messageId: firstMessage.id,
        clientName: stripControlCharacters(profile?.full_name ?? '') || session.email || 'Client',
        clientEmail: session.email,
        subject,
        preview: message,
        sentAt: firstMessage.created_at,
        isReply: false,
      },
    },
    { siteUrl: SITE_URL },
  );

  return NextResponse.json({ data: conversation }, { status: 201 });
}
