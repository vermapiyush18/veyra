'use client';

import { useCallback, useEffect, useState } from 'react';
import { Download, Trash2 } from 'lucide-react';
import { AdminCard, ConfirmDialog, EmptyAdmin } from './ui';
import { formatBytes, formatDate } from '@/lib/utils';

type ClientFile = {
  id: string;
  file_name: string;
  mime_type: string;
  size_bytes: number;
  created_at: string;
  url: string | null;
};

type FileGroups = { message: ClientFile[]; inquiry: ClientFile[] };

export function ClientFileManager() {
  const [files, setFiles] = useState<FileGroups>({ message: [], inquiry: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState<{ kind: 'message' | 'inquiry'; id: string; file_name: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/client-files?limit=300', { cache: 'no-store' });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? 'Could not load client files.');
      setFiles({ message: json.data?.message ?? [], inquiry: json.data?.inquiry ?? [] });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load client files.');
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
      const response = await fetch(`/api/admin/client-files?kind=${deleting.kind}&id=${deleting.id}`, { method: 'DELETE' });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? 'Could not delete the file.');
      setDeleting(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete the file.');
    } finally {
      setBusy(false);
    }
  }

  function renderGroup(kind: 'message' | 'inquiry', title: string, rows: ClientFile[]) {
    return (
      <div className="border-t border-[color:var(--line)] first:border-t-0">
        <h2 className="px-5 py-4 text-xs font-medium uppercase tracking-[0.16em] text-ash">{title}</h2>
        {rows.length === 0 ? (
          <div className="px-5 pb-6"><EmptyAdmin title="No files" description="Files uploaded by clients will appear here." /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-y border-[color:var(--line)] text-[0.65rem] uppercase tracking-[0.14em] text-mercury-500">
                <tr>
                  <th className="px-5 py-3 font-medium">File</th>
                  <th className="px-5 py-3 font-medium">Size</th>
                  <th className="px-5 py-3 font-medium">Uploaded</th>
                  <th className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {rows.map((file) => (
                  <tr key={file.id} className="text-mercury-300">
                    <td className="px-5 py-4">
                      <p className="text-bone">{file.file_name}</p>
                      <p className="mt-1 text-xs text-mercury-500">{file.mime_type}</p>
                    </td>
                    <td className="px-5 py-4">{formatBytes(file.size_bytes)}</td>
                    <td className="px-5 py-4">{formatDate(file.created_at)}</td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        {file.url ? (
                          <a href={file.url} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[color:var(--line)] text-mercury-300 transition-colors hover:border-ember-400/40 hover:text-bone" aria-label={`Download ${file.file_name}`}>
                            <Download className="h-4 w-4" aria-hidden />
                          </a>
                        ) : (
                          <span className="text-xs text-mercury-500">Link unavailable</span>
                        )}
                        <button type="button" onClick={() => setDeleting({ kind, id: file.id, file_name: file.file_name })} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[color:var(--line)] text-mercury-300 transition-colors hover:border-red-400/40 hover:text-red-200" aria-label={`Delete ${file.file_name}`}>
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
      </div>
    );
  }

  return (
    <>
      {error && <p role="alert" className="mb-4 rounded-lg border border-red-400/20 bg-red-400/10 px-4 py-3 text-sm text-red-200">{error}</p>}
      <AdminCard className="overflow-hidden">
        {loading ? (
          <p className="p-8 text-sm text-ash">Loading client files…</p>
        ) : (
          <>
            {renderGroup('message', 'Conversation attachments', files.message)}
            {renderGroup('inquiry', 'Inquiry attachments', files.inquiry)}
          </>
        )}
      </AdminCard>
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => void remove()}
        title="Delete client file?"
        message={`${deleting?.file_name ?? 'This file'} will be permanently removed from storage. This cannot be undone.`}
        busy={busy}
      />
    </>
  );
}
