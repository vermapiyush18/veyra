import { NextResponse } from 'next/server';
import { csvCell } from '@/lib/admin-format';
import { requireAdmin } from '@/lib/admin-guard';
import { requestTypeLabel } from '@/lib/inquiry-services';
import { getServerSupabase } from '@/lib/supabase/server';

export const runtime = 'nodejs';

const HEADERS = ['full_name', 'email', 'phone', 'company', 'request_type', 'service', 'custom_requirement', 'budget', 'timeline', 'status', 'priority', 'created_at', 'reference_url', 'additional_message', 'project_description'] as const;

export async function GET() {
  const { session, response } = await requireAdmin();
  if (!session) return response ?? NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  if (session.role !== 'admin') return NextResponse.json({ error: 'Administrator access required.' }, { status: 403 });

  const supabase = await getServerSupabase();
  if (!supabase) return NextResponse.json({ error: 'Supabase is not configured.' }, { status: 503 });

  const rows: Record<string, unknown>[] = [];
  const batchSize = 500;
  let from = 0;
  while (true) {
    const { data, error } = await supabase
      .from('inquiries')
      .select('full_name, email, phone, company, service, custom_requirement, source, budget, timeline, status, priority, created_at, reference_url, additional_message, project_description')
      .order('created_at', { ascending: false })
      .range(from, from + batchSize - 1);
    if (error) return NextResponse.json({ error: 'Could not export inquiries.' }, { status: 500 });
    const batch = (data ?? []) as Record<string, unknown>[];
    rows.push(...batch);
    if (batch.length < batchSize) break;
    from += batchSize;
  }

  const exportRows: Record<string, unknown>[] = rows.map((row) => ({
    ...row,
    request_type: requestTypeLabel(
      row.source === null || row.source === undefined ? '' : String(row.source),
      row.service === null || row.service === undefined ? '' : String(row.service),
    ),
  }));
  const csv = [HEADERS.join(','), ...exportRows.map((row) => HEADERS.map((key) => csvCell(row[key])).join(','))].join('\n');
  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="veyra-inquiries-${new Date().toISOString().slice(0, 10)}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
}
