import { NextResponse, type NextRequest } from 'next/server';
import { rejectCrossSite } from '@/lib/admin-guard';
import { isSupabaseConfigured, SITE_URL } from '@/lib/env';
import { sendOwnerNotification } from '@/lib/email';
import { clientRateLimitKey, consumeRateLimit } from '@/lib/rate-limit';
import { getServerSupabase } from '@/lib/supabase/server';
import {
  CUSTOM_REQUIREMENT_MAX,
  CUSTOM_REQUIREMENT_MIN,
  normalizeInquirySubmission,
  OTHER_SERVICE,
  requestTypeLabel,
} from '@/lib/inquiry-services';
import { inquirySchema, firstZodError } from '@/lib/validation';
import { stripControlCharacters } from '@/lib/sanitize';

export const runtime = 'nodejs';

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: NextRequest) {
  const crossSite = rejectCrossSite(request);
  if (crossSite) return crossSite;
  if (!consumeRateLimit(clientRateLimitKey(request, 'inquiries'), 4, 60 * 60 * 1000)) {
    return errorResponse('Too many submissions. Please try again later.', 429);
  }
  if (!isSupabaseConfigured()) {
    return errorResponse(
      'The inquiry system is not configured yet. Please set up Supabase using the setup guide, or use the published contact method once available.',
      503,
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return errorResponse('Invalid request body.', 400);
  }

  const parsed = inquirySchema.safeParse(body);
  if (!parsed.success) return errorResponse(firstZodError(parsed.error), 400);

  const input = parsed.data;
  if (input.website) return NextResponse.json({ ok: true }, { status: 200 });

  const supabase = await getServerSupabase();
  if (!supabase) return errorResponse('Inquiry service unavailable.', 503);

  const submission = normalizeInquirySubmission(input);
  const description = stripControlCharacters(input.project_description);
  const fullName = stripControlCharacters(input.full_name);
  const email = input.email.toLowerCase();
  const sanitizedRequirement = submission.custom_requirement ? stripControlCharacters(submission.custom_requirement).trim() : '';
  if (submission.service === OTHER_SERVICE && !sanitizedRequirement) {
    return errorResponse('Please describe your requirement.', 400);
  }
  if (sanitizedRequirement && (sanitizedRequirement.length < CUSTOM_REQUIREMENT_MIN || sanitizedRequirement.length > CUSTOM_REQUIREMENT_MAX)) {
    return errorResponse(`Please describe your requirement in ${CUSTOM_REQUIREMENT_MIN}–${CUSTOM_REQUIREMENT_MAX} characters.`, 400);
  }
  const customRequirement = sanitizedRequirement || null;
  const inquiryId = crypto.randomUUID();
  const uploadToken = crypto.randomUUID();

  const privacyConsentAccepted = input.privacy_consent === true;
  const { error } = await supabase.from('inquiries').insert({
    id: inquiryId,
    upload_token: uploadToken,
    full_name: fullName,
    email,
    service: submission.service,
    custom_requirement: customRequirement,
    project_description: description,
    privacy_consent_accepted: privacyConsentAccepted,
    privacy_consent_accepted_at: privacyConsentAccepted ? new Date().toISOString() : null,
    source: submission.source,
  });

  if (error) {
    if (process.env.NODE_ENV === 'development') console.warn('[inquiries] insert failed', error.message);
    if (error.message.includes('RATE_LIMITED')) {
      return errorResponse('Too many submissions. Please try again later.', 429);
    }
    if (error.message.includes('DUPLICATE_INQUIRY')) {
      return NextResponse.json(
        { ok: true, message: 'This inquiry has already been received.' },
        { status: 200 },
      );
    }
    return errorResponse('We could not save your inquiry. Please try again.', 500);
  }

  await sendOwnerNotification(
    {
      type: 'inquiry',
      id: inquiryId,
      data: {
        inquiryId,
        fullName,
        email,
        service: submission.service === OTHER_SERVICE ? OTHER_SERVICE : submission.service,
        customRequirement: customRequirement,
        requestType: requestTypeLabel(submission.source, submission.service),
        privacyConsentAccepted,
        description,
        submittedAt: new Date().toISOString(),
      },
    },
    { siteUrl: SITE_URL },
  );

  return NextResponse.json({ ok: true, id: inquiryId, upload_token: uploadToken });
}
