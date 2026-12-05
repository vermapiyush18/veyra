import { NextResponse, type NextRequest } from 'next/server';
import { rejectCrossSite } from '@/lib/admin-guard';
import { requireClient } from '@/lib/client-guard';
import { consumeRateLimit } from '@/lib/rate-limit';
import { isUuid } from '@/lib/uuid';

export const runtime = 'nodejs';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const crossSite = rejectCrossSite(request);
  if (crossSite) return crossSite;
  const { id } = await params;
  const { session, client, response } = await requireClient();
  if (!session || !client) return response ?? NextResponse.json({ error: 'Client access required.' }, { status: 403 });
  if (!isUuid(id)) return NextResponse.json({ error: 'Invalid conversation id.' }, { status: 400 });
  if (!consumeRateLimit(`client-read:${session.userId}`, 240, 60 * 60 * 1000)) {
    return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
  }

  const { data: participant } = await client
    .from('conversation_participants')
    .select('conversation_id')
    .eq('conversation_id', id)
    .eq('user_id', session.userId)
    .maybeSingle();
  if (!participant) return NextResponse.json({ error: 'Conversation not found.' }, { status: 404 });

  const { error } = await client.from('conversation_messages')
    .update({ read_at: new Date().toISOString() })
    .eq('conversation_id', id)
    .eq('is_internal', false)
    .neq('sender_id', session.userId)
    .is('read_at', null);
  if (error) return NextResponse.json({ error: 'Could not update read receipts.' }, { status: 500 });

  return NextResponse.json({ ok: true });
}
