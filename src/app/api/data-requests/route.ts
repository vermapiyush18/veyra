import { createHash, randomBytes } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { rejectCrossSite } from '@/lib/admin-guard';
import { sendOwnerNotification } from '@/lib/email';
import { isSupabaseConfigured, SITE_URL } from '@/lib/env';
import { clientRateLimitKey, consumeRateLimit } from '@/lib/rate-limit';
import { getServerSupabase } from '@/lib/supabase/server';
import { stripControlCharacters } from '@/lib/sanitize';
import { dataRequestSchema, firstZodError } from '@/lib/validation';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const crossSite = rejectCrossSite(request);
  if (crossSite) return crossSite;
  if (!consumeRateLimit(clientRateLimitKey(request, 'data-requests'), 3, 60 * 60 * 1000)) {
    return NextResponse.json({ error: 'Too many privacy requests. Please try again later.' }, { status: 429 });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Privacy requests are not configured yet.' }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = dataRequestSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });

  const supabase = await getServerSupabase();
  if (!supabase) return NextResponse.json({ error: 'Privacy request service unavailable.' }, { status: 503 });

  const reference = `VR-${randomBytes(8).toString('hex').toUpperCase().slice(0, 10)}`;
  const lookupToken = randomBytes(32).toString('hex');
  const lookupTokenHash = createHash('sha256').update(lookupToken).digest('hex');

  const details = stripControlCharacters(parsed.data.details).trim();
  const { error } = await supabase.from('data_requests').insert({
    email: parsed.data.email.toLowerCase(),
    request_type: parsed.data.request_type,
    details,
    status: 'new',
    reference_code: reference,
    lookup_token_hash: lookupTokenHash,
  });
  if (error) {
    if (error.message.includes('RATE_LIMITED')) {
      return NextResponse.json({ error: 'Too many privacy requests. Please try again later.' }, { status: 429 });
    }
    return NextResponse.json({ error: 'The request could not be saved. Please try again.' }, { status: 500 });
  }

  await sendOwnerNotification(
    {
      type: 'data_request',
      id: reference,
      data: {
        requestId: reference,
        email: parsed.data.email.toLowerCase(),
        requestType: parsed.data.request_type,
        details,
        reference,
        submittedAt: new Date().toISOString(),
      },
    },
    { siteUrl: SITE_URL },
  );

  return NextResponse.json({ ok: true, reference, lookup_token: lookupToken });
}
