import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-guard';
import { getServerSupabase } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const { session, response } = await requireAdmin();
  if (!session) return response ?? NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  if (session.role !== 'admin') return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });

  const supabase = await getServerSupabase();
  if (!supabase) return NextResponse.json({ error: 'Supabase is not configured.' }, { status: 503 });

  const { data: conversations, error } = await supabase
    .from('client_conversations')
    .select('id, client_user_id, subject, status, created_at, updated_at')
    .order('updated_at', { ascending: false });
  if (error) return NextResponse.json({ error: 'Could not load conversations.' }, { status: 500 });

  const rows = conversations ?? [];
  const userIds = [...new Set(rows.map((row) => row.client_user_id))];
  const { data: profiles } = userIds.length
    ? await supabase.from('profiles').select('id, full_name, email').in('id', userIds)
    : { data: [] };
  const profileMap = new Map((profiles ?? []).map((profile) => [profile.id, profile]));

  return NextResponse.json({
    data: rows.map((row) => ({
      ...row,
      client_name: profileMap.get(row.client_user_id)?.full_name ?? null,
      client_email: profileMap.get(row.client_user_id)?.email ?? null,
    })),
  });
}
