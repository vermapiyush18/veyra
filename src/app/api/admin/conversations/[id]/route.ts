import { NextResponse, type NextRequest } from 'next/server';
import { rejectCrossSite, requireAdmin } from '@/lib/admin-guard';
import { logAdminActivity } from '@/lib/activity';
import { getServerSupabase } from '@/lib/supabase/server';
import { isUuid } from '@/lib/uuid';
import { z } from 'zod';

export const runtime = 'nodejs';

const schema = z.object({
  status: z.enum(['open', 'waiting_on_client', 'waiting_on_studio', 'closed']),
});

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const crossSite = rejectCrossSite(request);
  if (crossSite) return crossSite;

  const { session, response } = await requireAdmin();
  if (!session) return response ?? NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  if (session.role !== 'admin') return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });
  if (!isUuid(id)) return NextResponse.json({ error: 'Invalid conversation id.' }, { status: 400 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid status.' }, { status: 400 });

  const supabase = await getServerSupabase();
  if (!supabase) return NextResponse.json({ error: 'Supabase is not configured.' }, { status: 503 });

  const { data, error } = await supabase
    .from('client_conversations')
    .update({ status: parsed.data.status, updated_by: session.userId })
    .eq('id', id)
    .select('id')
    .maybeSingle();
  if (error) return NextResponse.json({ error: 'Could not update conversation.' }, { status: 500 });
  if (!data) return NextResponse.json({ error: 'Conversation not found.' }, { status: 404 });

  await logAdminActivity(supabase, session, 'conversation_status', 'client_conversations', id, { status: parsed.data.status });
  return NextResponse.json({ ok: true });
}
