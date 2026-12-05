import { createHash } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { rejectCrossSite } from '@/lib/admin-guard';
import { isSupabaseConfigured } from '@/lib/env';
import { clientRateLimitKey, consumeRateLimit } from '@/lib/rate-limit';
import { getServerSupabase } from '@/lib/supabase/server';
import { dataRequestStatusSchema, firstZodError } from '@/lib/validation';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const crossSite = rejectCrossSite(request);
  if (crossSite) return crossSite;
  if (!consumeRateLimit(clientRateLimitKey(request, 'data-request-status'), 30, 60 * 60 * 1000)) {
    return NextResponse.json({ error: 'Too many status checks. Please try again later.' }, { status: 429 });
  }
  if (!isSupabaseConfigured()) return NextResponse.json({ error: 'Privacy requests are not configured yet.' }, { status: 503 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = dataRequestStatusSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: firstZodError(parsed.error) }, { status: 400 });

  const supabase = await getServerSupabase();
  if (!supabase) return NextResponse.json({ error: 'Privacy request service unavailable.' }, { status: 503 });

  const targetTokenHash = createHash('sha256').update(parsed.data.token).digest('hex');
  const { data, error } = await supabase.rpc('get_data_request_status', {
    target_reference: parsed.data.reference,
    target_token_hash: targetTokenHash,
  });
  if (error) return NextResponse.json({ error: 'The request status could not be loaded.' }, { status: 500 });

  const status = data as { reference?: string } | null;
  if (!status?.reference) return NextResponse.json({ error: 'Request not found.' }, { status: 404 });
  return NextResponse.json({ data: status });
}
