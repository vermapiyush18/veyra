import { NextResponse, type NextRequest } from 'next/server';
import { rejectCrossSite } from '@/lib/admin-guard';
import { requireClient } from '@/lib/client-guard';
import { SITE_URL } from '@/lib/env';
import { sendOwnerNotification } from '@/lib/email';
import { hasAllowedAttachmentSignature, isAllowedAttachmentType } from '@/lib/file-validation';
import { consumeRateLimit } from '@/lib/rate-limit';
import { stripControlCharacters } from '@/lib/sanitize';
import { isUuid } from '@/lib/uuid';

export const runtime = 'nodejs';

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

function safeFileName(value: string): string {
  return value.replace(/[^a-zA-Z0-9._-]/g, '-').slice(-120) || 'attachment';
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const crossSite = rejectCrossSite(request);
  if (crossSite) return crossSite;

  const { session, client, response } = await requireClient();
  if (!session || !client) return response ?? errorResponse('Client access required.', 403);
  if (!consumeRateLimit(`client-attachments:${session.userId}`, 30, 60 * 60 * 1000)) {
    return errorResponse('Too many uploads. Please try again later.', 429);
  }
  if (!isUuid(id)) return errorResponse('Invalid conversation id.', 400);

  const { data: conversation } = await client
    .from('client_conversations')
    .select('id, subject')
    .eq('id', id)
    .eq('client_user_id', session.userId)
    .maybeSingle();
  if (!conversation) return errorResponse('Conversation not found.', 404);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return errorResponse('Invalid upload.', 400);
  }

  const messageId = String(form.get('message_id') ?? '');
  const file = form.get('file');
  if (!isUuid(messageId) || !(file instanceof File)) {
    return errorResponse('A valid message and file are required.', 400);
  }
  if (!isAllowedAttachmentType(file.type) || file.size < 1 || file.size > 10485760) {
    return errorResponse('Use a PDF, text or image file under 10 MB.', 400);
  }
  if (!hasAllowedAttachmentSignature(new Uint8Array(await file.arrayBuffer()), file.type)) {
    return errorResponse('The file contents do not match its file type.', 400);
  }

  const { data: message } = await client
    .from('conversation_messages')
    .select('id')
    .eq('id', messageId)
    .eq('conversation_id', id)
    .eq('sender_id', session.userId)
    .maybeSingle();
  if (!message) return errorResponse('Message not found.', 404);

  const path = `client/${session.userId}/${id}/${crypto.randomUUID()}-${safeFileName(file.name)}`;
  const { error: uploadError } = await client.storage.from('client-files').upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  if (uploadError) return errorResponse('Could not upload the file.', 500);

  const { data, error } = await client.from('message_attachments').insert({
    message_id: messageId,
    conversation_id: id,
    bucket: 'client-files',
    path,
    file_name: safeFileName(file.name),
    mime_type: file.type,
    size_bytes: file.size,
    uploaded_by: session.userId,
  }).select('id, message_id, path, file_name, mime_type, size_bytes, created_at').single();
  if (error || !data) {
    await client.storage.from('client-files').remove([path]);
    return errorResponse('Could not save the attachment.', 500);
  }

  const { data: profile } = await client
    .from('profiles')
    .select('full_name')
    .eq('id', session.userId)
    .maybeSingle();

  await sendOwnerNotification(
    {
      type: 'attachment',
      id: data.id,
      data: {
        conversationId: id,
        attachmentId: data.id,
        clientName: stripControlCharacters(profile?.full_name ?? '') || session.email || 'Client',
        clientEmail: session.email,
        subject: conversation.subject,
        fileName: data.file_name,
        mimeType: data.mime_type,
        sizeBytes: data.size_bytes,
        sentAt: data.created_at ?? new Date().toISOString(),
      },
    },
    { siteUrl: SITE_URL },
  );

  return NextResponse.json({
    data: {
      id: data.id,
      conversation_id: id,
      message_id: data.message_id,
      file_name: data.file_name,
      mime_type: data.mime_type,
      size_bytes: data.size_bytes,
      created_at: data.created_at,
    },
  }, { status: 201 });
}
