import { NextResponse } from 'next/server';
import { requireClient } from '@/lib/client-guard';
import { isUuid } from '@/lib/uuid';

export const runtime = 'nodejs';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { session, client, response } = await requireClient();
  if (!session || !client) return response ?? NextResponse.json({ error: 'Client access required.' }, { status: 403 });
  if (!isUuid(id)) return NextResponse.json({ error: 'Invalid conversation id.' }, { status: 400 });

  const { data, error } = await client
    .from('client_conversations')
    .select('id, subject, status, created_at, updated_at')
    .eq('id', id)
    .eq('client_user_id', session.userId)
    .maybeSingle();
  if (error) return NextResponse.json({ error: 'Could not load conversation.' }, { status: 500 });
  if (!data) return NextResponse.json({ error: 'Conversation not found.' }, { status: 404 });
  return NextResponse.json({ data });
}
