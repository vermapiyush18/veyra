'use client';

import { useCallback, useEffect, useState } from 'react';
import { AdminCard, EmptyAdmin } from './ui';
import { formatStatusLabel } from '@/lib/admin-format';
import type { DataRequest } from '@/lib/types';

const STATUSES = ['new', 'in_review', 'completed', 'rejected'] as const;

export function DataRequestManager() {
  const [items, setItems] = useState<DataRequest[]>([]);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/data-requests?limit=500', { cache: 'no-store' });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? 'Could not load requests.');
      setItems(json.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load requests.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function updateStatus(item: DataRequest, status: string) {
    setBusyId(item.id);
    setError('');
    try {
      const response = await fetch(`/api/admin/data-requests/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) throw new Error('Could not update request.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update request.');
    } finally {
      setBusyId('');
    }
  }

  return (
    <div>
      {error && <p role="alert" className="mb-4 rounded-hearth-sm border border-hearth-danger/30 bg-hearth-danger/10 px-4 py-3 text-sm text-hearth-danger">{error}</p>}
      <AdminCard className="overflow-hidden">
        {loading ? (
          <p className="p-8 text-sm text-hearth-muted">Loading privacy requests…</p>
        ) : items.length === 0 ? (
          <div className="p-6"><EmptyAdmin title="No privacy requests" description="Privacy requests from the website will appear here." /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-hearth-line text-xs text-hearth-muted-2">
                <tr><th className="px-5 py-3.5 font-medium">Received</th><th className="px-5 py-3.5 font-medium">Email</th><th className="px-5 py-3.5 font-medium">Type</th><th className="px-5 py-3.5 font-medium">Details</th><th className="px-5 py-3.5 font-medium">Status</th></tr>
              </thead>
              <tbody className="divide-y divide-hearth-line">
                {items.map((item) => (
                  <tr key={item.id} className="align-top">
                    <td className="px-5 py-4 text-xs text-hearth-muted-2">{new Date(item.created_at).toLocaleDateString()}</td>
                    <td className="px-5 py-4 text-hearth-ink-2">{item.email}</td>
                    <td className="px-5 py-4 text-hearth-muted">{item.request_type}</td>
                    <td className="max-w-md px-5 py-4 text-hearth-muted"><p className="whitespace-pre-wrap text-xs">{item.details}</p></td>
                    <td className="px-5 py-4">
                      <select className="h-field !py-2 text-xs" value={item.status} disabled={busyId === item.id} onChange={(event) => void updateStatus(item, event.target.value)} aria-label="Privacy request status">
                        {STATUSES.map((status) => <option key={status} value={status}>{formatStatusLabel(status)}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>
    </div>
  );
}
