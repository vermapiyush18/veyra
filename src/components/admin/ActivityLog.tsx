'use client';

import { useCallback, useEffect, useState } from 'react';
import { AdminCard, EmptyAdmin } from './ui';
import { formatDate } from '@/lib/utils';

type ActivityRow = {
  id: string;
  actor_id: string | null;
  action: string;
  resource: string;
  resource_id: string | null;
  details: Record<string, unknown>;
  created_at: string;
};

export function ActivityLog() {
  const [rows, setRows] = useState<ActivityRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/activity?limit=300', { cache: 'no-store' });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? 'Could not load activity.');
      setRows(json.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load activity.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  return (
    <AdminCard className="overflow-hidden">
      {error && <p role="alert" className="border-b border-hearth-danger/30 bg-hearth-danger/10 px-5 py-3 text-sm text-hearth-danger">{error}</p>}
      {loading ? (
        <p className="p-8 text-sm text-hearth-muted">Loading activity…</p>
      ) : rows.length === 0 ? (
        <div className="p-6"><EmptyAdmin title="No activity recorded" description="Admin changes and conversation events will appear here after they happen." /></div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-hearth-line text-xs text-hearth-muted-2">
              <tr>
                <th className="px-5 py-3.5 font-medium">When</th>
                <th className="px-5 py-3.5 font-medium">Action</th>
                <th className="px-5 py-3.5 font-medium">Resource</th>
                <th className="px-5 py-3.5 font-medium">Record</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hearth-line">
              {rows.map((row) => (
                <tr key={row.id} className="text-hearth-ink-2">
                  <td className="px-5 py-4">{formatDate(row.created_at)}</td>
                  <td className="px-5 py-4 text-hearth-ink">{row.action}</td>
                  <td className="px-5 py-4">{row.resource}</td>
                  <td className="px-5 py-4 font-hearth tabular-nums text-xs text-hearth-muted-2">{row.resource_id ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminCard>
  );
}
