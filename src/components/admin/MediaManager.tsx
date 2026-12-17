'use client';

import { useCallback, useEffect, useState } from 'react';
import { Search, Trash2, Upload } from 'lucide-react';
import { AdminCard, ConfirmDialog, EmptyAdmin } from './ui';
import { publicMediaUrl, type MediaBucket } from '@/lib/media';
import type { MediaAsset } from '@/lib/types';
import { formatBytes } from '@/lib/utils';

const BUCKETS: { value: MediaBucket; label: string }[] = [
  { value: 'site-assets', label: 'Site assets' },
  { value: 'project-covers', label: 'Project covers' },
  { value: 'project-gallery', label: 'Project gallery' },
  { value: 'project-videos', label: 'Project videos' },
  { value: 'team-avatars', label: 'Team avatars' },
  { value: 'private-team-originals', label: 'Private originals' },
  { value: 'blog-media', label: 'Blog media' },
];

export function MediaManager({ canDelete = true, isAdmin = true }: { canDelete?: boolean; isAdmin?: boolean }) {
  const [items, setItems] = useState<MediaAsset[]>([]);
  const [search, setSearch] = useState('');
  const [bucket, setBucket] = useState<MediaBucket>('site-assets');
  const [file, setFile] = useState<File | null>(null);
  const [deleting, setDeleting] = useState<MediaAsset | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const response = await fetch('/api/admin/media?limit=500');
    const json = await response.json();
    if (response.ok) setItems(json.data ?? []);
    else setError(json.error ?? 'Could not load media.');
    setLoading(false);
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function copyPath(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setNotice('Path copied to clipboard.');
    } catch {
      setError('Could not copy the path to the clipboard.');
    }
  }

  async function upload() {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const body = new FormData();
      body.append('file', file);
      body.append('bucket', bucket);
      const response = await fetch('/api/admin/upload', { method: 'POST', body });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? 'Upload failed.');
      setFile(null);
      setNotice('File uploaded.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!deleting) return;
    setBusy(true);
    const response = await fetch(`/api/admin/media/${deleting.id}`, { method: 'DELETE' });
    if (response.ok) {
      setDeleting(null);
      setNotice('File deleted.');
      await load();
    } else setError('Could not delete file.');
    setBusy(false);
  }

  const visibleBuckets = isAdmin ? BUCKETS : BUCKETS.filter((item) => item.value !== 'private-team-originals');
  const filtered = items.filter((item) => (
    (isAdmin || item.bucket !== 'private-team-originals')
    && `${item.name} ${item.bucket}`.toLowerCase().includes(search.toLowerCase())
  ));

  return (
    <div>
      <AdminCard className="mb-6 flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
        <label className="flex flex-1 cursor-pointer items-center gap-3 text-xs text-hearth-ink-2">
          <Upload className="h-4 w-4 text-hearth-clay-2" aria-hidden />
          <span className="truncate">{file ? file.name : 'Choose a file to upload'}</span>
          <input type="file" className="sr-only" accept="image/jpeg,image/png,image/webp,image/gif,image/avif,video/mp4,video/webm,video/quicktime" onChange={(event) => setFile(event.target.files?.[0] ?? null)} />
          <span className="ml-auto rounded-full border border-hearth-line-strong px-3 py-1.5">Browse</span>
        </label>
        <select className="h-field sm:w-52" aria-label="Storage bucket" value={bucket} onChange={(event) => setBucket(event.target.value as MediaBucket)}>
          {visibleBuckets.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
        <button type="button" className="h-btn h-btn-primary h-btn-sm" disabled={!file || busy} onClick={() => void upload()}>{busy ? 'Uploading…' : 'Upload'}</button>
      </AdminCard>

      <div className="mb-6 flex items-center gap-4">
        <label className="relative max-w-sm flex-1">
          <span className="sr-only">Search media</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-hearth-muted-2" aria-hidden />
          <input className="h-field !pl-10" placeholder="Search media" value={search} onChange={(event) => setSearch(event.target.value)} />
        </label>
        <span className="text-xs text-hearth-muted-2">{filtered.length} file(s)</span>
      </div>

      {error && <p role="alert" className="mb-4 text-sm text-hearth-danger">{error}</p>}
      {notice && <p role="status" className="mb-4 text-sm text-hearth-ok">{notice}</p>}

      {loading ? <p className="p-8 text-sm text-hearth-muted">Loading media…</p>
        : filtered.length === 0 ? <EmptyAdmin title="No media files" description="Upload an image or video to make it available to pages and projects." /> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((item) => {
            const url = item.bucket === 'private-team-originals' ? null : publicMediaUrl(item.path, item.bucket as MediaBucket);
            return (
              <AdminCard key={item.id} className="overflow-hidden">
                <div className="aspect-[4/3] bg-hearth-deep">
                  {url && item.file_type === 'image' ? (
                    <a href={url} target="_blank" rel="noopener noreferrer"><img src={url} alt={item.name} className="h-full w-full object-cover" loading="lazy" /></a>
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-hearth-muted-2">{item.file_type ?? 'file'}</div>
                  )}
                </div>
                <div className="p-3">
                  <p className="truncate text-xs text-hearth-ink-2" title={item.name}>{item.name}</p>
                  <p className="mt-1 text-xs text-hearth-muted-2">{formatBytes(item.size_bytes)} · {item.bucket}</p>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <button type="button" className="text-xs text-hearth-muted hover:text-hearth-ink" onClick={() => void copyPath(url || item.path)}>Copy path</button>
                    {canDelete && <button type="button" className="rounded-hearth-sm p-1.5 text-hearth-muted-2 hover:text-hearth-danger" onClick={() => setDeleting(item)} aria-label={`Delete ${item.name}`}><Trash2 className="h-3.5 w-3.5" /></button>}
                  </div>
                </div>
              </AdminCard>
            );
          })}
        </div>
      )}

      <ConfirmDialog open={Boolean(deleting)} onClose={() => setDeleting(null)} onConfirm={() => void remove()} title="Delete file" message="Delete this file from storage and the media library? Pages using it may stop displaying." busy={busy} />
    </div>
  );
}
