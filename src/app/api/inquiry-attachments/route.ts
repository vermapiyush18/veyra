import { NextResponse, type NextRequest } from 'next/server';
import { rejectCrossSite } from '@/lib/admin-guard';
import { isSupabaseConfigured, SITE_URL } from '@/lib/env';
import { sendOwnerNotification } from '@/lib/email';
import { hasAllowedAttachmentSignature, isAllowedAttachmentType } from '@/lib/file-validation';
import { clientRateLimitKey, consumeRateLimit } from '@/lib/rate-limit';
import { getServerSupabase } from '@/lib/supabase/server';
import { attachmentUploadSchema, firstZodError } from '@/lib/validation';

export const runtime = 'nodejs';

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

function safeFileName(value: string): string {
  return value.replace(/[^a-zA-Z0-9._-]/g, '-').slice(-120) || 'attachment';
}

export async function POST(request: NextRequest) {
  const crossSite = rejectCrossSite(request);
  if (crossSite) return crossSite;
  if (!consumeRateLimit(clientRateLimitKey(request, 'inquiry-attachments'), 20, 60 * 60 * 1000)) {
    return errorResponse('Too many attachment requests. Please try again later.', 429);
  }
  if (!isSupabaseConfigured()) return errorResponse('Attachments are not configured yet.', 503);

  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().includes('multipart/form-data')) {
    return errorResponse('Use multipart form data.', 400);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return errorResponse('Invalid attachment upload.', 400);
  }

  const file = form.get('file');
  if (!file || typeof file === 'string') return errorResponse('Choose a file to upload.', 400);

  const parsed = attachmentUploadSchema.safeParse({
    inquiry_id: form.get('inquiry_id'),
    upload_token: form.get('upload_token'),
    file_name: form.get('file_name'),
    mime_type: form.get('mime_type'),
    size_bytes: Number(form.get('size_bytes')),
  });
  if (!parsed.success) return errorResponse(firstZodError(parsed.error), 400);

  const { inquiry_id: inquiryId, upload_token: uploadToken, file_name, mime_type, size_bytes } = parsed.data;
  if (file.name !== file_name || file.type !== mime_type) return errorResponse('The file details do not match.', 400);
  if (!isAllowedAttachmentType(mime_type)) return errorResponse('Unsupported file type.', 400);

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes.byteLength !== size_bytes) return errorResponse('The file size does not match.', 400);
  if (!hasAllowedAttachmentSignature(bytes, mime_type)) return errorResponse('The file contents do not match its file type.', 400);

  const supabase = await getServerSupabase();
  if (!supabase) return errorResponse('Attachment service unavailable.', 503);

  const { data: valid, error: validError } = await supabase.rpc('inquiry_attachment_token_valid', {
    target_inquiry_id: inquiryId,
    target_token: uploadToken,
  });
  if (validError) return errorResponse('Could not verify the attachment link.', 500);
  if (!valid) return errorResponse('The attachment link is invalid or has expired.', 403);

  const path = `inquiries/${inquiryId}/${uploadToken}/${crypto.randomUUID()}-${safeFileName(file_name)}`;
  const { data: signed, error: signedError } = await supabase.storage.from('client-files').createSignedUploadUrl(path);
  if (signedError || !signed) return errorResponse('Could not prepare the upload.', 500);

  const { error: uploadError } = await supabase.storage.from('client-files').uploadToSignedUrl(
    path,
    signed.token,
    bytes,
    { contentType: mime_type, upsert: false },
  );
  if (uploadError) return errorResponse('The file could not be uploaded.', 500);

  const { data: attachmentId, error: registerError } = await supabase.rpc('register_inquiry_attachment', {
    target_inquiry_id: inquiryId,
    target_token: uploadToken,
    target_path: path,
    target_file_name: safeFileName(file_name),
    target_mime_type: mime_type,
    target_size_bytes: size_bytes,
  });
  if (registerError) {
    if (registerError.message.includes('INQUIRY_ATTACHMENT_FORBIDDEN')) return errorResponse('The attachment link is invalid or has expired.', 403);
    if (registerError.message.includes('ATTACHMENT_LIMIT_REACHED')) return errorResponse('The attachment limit for this inquiry has been reached.', 400);
    return errorResponse('Could not register the attachment.', 500);
  }
  if (!attachmentId) return errorResponse('Could not register the attachment.', 500);

  await sendOwnerNotification(
    {
      type: 'inquiry_attachment',
      id: String(attachmentId),
      data: {
        inquiryId,
        attachmentId: String(attachmentId),
        clientName: 'Website visitor',
        fileName: safeFileName(file_name),
        mimeType: mime_type,
        sizeBytes: size_bytes,
        sentAt: new Date().toISOString(),
      },
    },
    { siteUrl: SITE_URL },
  );

  return NextResponse.json({ data: { id: attachmentId } }, { status: 201 });
}
