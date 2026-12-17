'use client';

import { useCallback, useEffect, useState } from 'react';
import { Download, Trash2 } from 'lucide-react';
import { AdminCard, ConfirmDialog, EmptyAdmin } from './ui';
import { formatBytes, formatDate } from '@/lib/utils';

type AssetRow = {
  id: string;
  name: string;
  path: string;
  bucket: string;
  file_type: string | null;
  size_bytes: number | null;
  mime_type: string | null;
  created_at: string | null;
  url: string | null;
};

export function ThreeDAssetManager() {
  const [rows, setRows] = useState<AssetRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState<AssetRow | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/3d-assets?limit=300', { cache: 'no-store' });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? 'Could not load 3D assets.');
      setRows(json.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load 3D assets.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function remove() {
    if (!deleting) return;
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`/api/admin/media/${deleting.id}`, { method: 'DELETE' });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? 'Could not delete the asset.');
      setDeleting(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete the asset.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {error && <p role="alert" className="mb-4 rounded-hearth-sm border border-hearth-danger/30 bg-hearth-danger/10 px-4 py-3 text-sm text-hearth-danger">{error}</p>}
      <AdminCard className="overflow-hidden">
        {loading ? (
          <p className="p-8 text-sm text-hearth-muted">Loading 3D assets…</p>
        ) : rows.length === 0 ? (
          <div className="p-6"><EmptyAdmin title="No 3D assets uploaded" description="Upload a GLB or GLTF model from the Team editor or media library to see it here." /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-hearth-line text-xs text-hearth-muted-2">
                <tr>
                  <th className="px-5 py-3.5 font-medium">Asset</th>
                  <th className="px-5 py-3.5 font-medium">Library</th>
                  <th className="px-5 py-3.5 font-medium">Size</th>
                  <th className="px-5 py-3.5 font-medium">Uploaded</th>
                  <th className="px-5 py-3.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hearth-line">
                {rows.map((row) => (
                  <tr key={row.id} className="text-hearth-ink-2">
                    <td className="px-5 py-4">
                      <p className="text-hearth-ink">{row.name}</p>
                      <p className="mt-1 text-xs text-hearth-muted-2">{row.mime_type ?? row.file_type ?? 'Unknown type'}</p>
                    </td>
                    <td className="px-5 py-4">{row.bucket === 'team-3d-models' ? 'Published models' : 'Private originals'}</td>
                    <td className="px-5 py-4">{formatBytes(row.size_bytes)}</td>
                    <td className="px-5 py-4">{row.created_at ? formatDate(row.created_at) : '—'}</td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        {row.url ? (
                          <a href={row.url} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-hearth-line text-hearth-ink-2 transition-colors hover:border-hearth-clay/40 hover:text-hearth-ink" aria-label={`Download ${row.name}`}>
                            <Download className="h-4 w-4" aria-hidden />
                          </a>
                        ) : (
                          <span className="text-xs text-hearth-muted-2">Private</span>
                        )}
                        <button type="button" onClick={() => setDeleting(row)} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-hearth-line text-hearth-ink-2 transition-colors hover:border-hearth-danger/40 hover:text-hearth-danger" aria-label={`Delete ${row.name}`}>
                          <Trash2 className="h-4 w-4" aria-hidden />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => void remove()}
        title="Delete 3D asset?"
        message={`${deleting?.name ?? 'This asset'} will be removed from storage and the media library. Profiles referencing it must be updated separately.`}
        busy={busy}
      />
    </>
  );
}
