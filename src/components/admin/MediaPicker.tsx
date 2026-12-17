'use client';

import { useEffect, useMemo, useState } from 'react';
import { Check, ImagePlus, Search, Upload } from 'lucide-react';
import { Modal } from './ui';
import { publicMediaUrl, type MediaBucket } from '@/lib/media';
import type { MediaAsset } from '@/lib/types';
import { cn, formatBytes } from '@/lib/utils';

const BUCKETS: { value: MediaBucket; label: string }[] = [
  { value: 'site-assets', label: 'Site assets' },
  { value: 'project-covers', label: 'Project covers' },
  { value: 'project-gallery', label: 'Project gallery' },
  { value: 'project-videos', label: 'Project videos' },
  { value: 'team-avatars', label: 'Team avatars' },
  { value: 'team-3d-models', label: 'Team 3D models' },
  { value: 'private-team-originals', label: 'Private originals' },
  { value: 'blog-media', label: 'Blog media' },
];

export function MediaPicker({
  open,
  onClose,
  onSelect,
  bucket = 'site-assets',
  isAdmin = false,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (value: string, bucket: MediaBucket) => void;
  bucket?: MediaBucket;
  isAdmin?: boolean;
}) {
  const visibleBuckets = useMemo(
    () => isAdmin ? BUCKETS : BUCKETS.filter((item) => item.value !== 'private-team-originals'),
    [isAdmin],
  );
  const initialBucket = !isAdmin && bucket === 'private-team-originals' ? 'team-avatars' : bucket;
  const [items, setItems] = useState<MediaAsset[]>([]);
  const [search, setSearch] = useState('');
  const [selectedBucket, setSelectedBucket] = useState<MediaBucket>(initialBucket);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function load() {
    setError('');
    setLoading(true);
    try {
      const response = await fetch('/api/admin/media?limit=200');
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? 'Could not load media.');
      setItems(json.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load media.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { if (open) void load(); }, [open]);
  useEffect(() => {
    if (!isAdmin && selectedBucket === 'private-team-originals') setSelectedBucket('team-avatars');
  }, [isAdmin, selectedBucket]);

  const filtered = useMemo(
    () => items.filter((item) => item.bucket === selectedBucket && item.name.toLowerCase().includes(search.toLowerCase())),
    [items, search, selectedBucket],
  );

  const accept = selectedBucket === 'team-3d-models'
    ? '.glb,.gltf,model/gltf-binary,model/gltf+json'
    : 'image/jpeg,image/png,image/webp,image/gif,image/avif,video/mp4,video/webm,video/quicktime';

  async function upload() {
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const body = new FormData();
      body.append('file', file);
      body.append('bucket', selectedBucket);
      const response = await fetch('/api/admin/upload', { method: 'POST', body });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? 'Upload failed.');
      onSelect(json.data.url || json.data.path, selectedBucket);
      await load();
      setFile(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Media library" wide>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Search media</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-hearth-muted-2" aria-hidden />
          <input className="h-field !pl-10" placeholder="Search uploaded files" value={search} onChange={(event) => setSearch(event.target.value)} />
        </label>
        <select className="h-field sm:w-56" aria-label="Upload destination" value={selectedBucket} onChange={(event) => setSelectedBucket(event.target.value as MediaBucket)}>
          {visibleBuckets.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
      </div>

      <div className="mt-4 flex flex-col gap-3 rounded-hearth border border-hearth-line bg-hearth-deep p-4 sm:flex-row sm:items-center">
        <label className="flex flex-1 items-center gap-3 text-xs text-hearth-ink-2">
          <ImagePlus className="h-4 w-4 text-hearth-clay-2" aria-hidden />
          <span className="truncate">{file ? file.name : selectedBucket === 'team-3d-models' ? 'Choose a GLB or GLTF model to upload' : 'Choose an image or video to upload'}</span>
          <input type="file" className="sr-only" accept={accept} onChange={(event) => setFile(event.target.files?.[0] ?? null)} />
          <span className="ml-auto cursor-pointer rounded-full border border-hearth-line-strong px-3 py-1.5 text-xs text-hearth-ink">Browse</span>
        </label>
        <button type="button" className="h-btn h-btn-primary !px-4 !py-2 text-xs" disabled={!file || busy} onClick={() => void upload()}>
          <Upload className="h-3.5 w-3.5" aria-hidden /> {busy ? 'Uploading…' : 'Upload'}
        </button>
      </div>

      {error && <p role="alert" className="mt-4 text-sm text-hearth-danger">{error}</p>}

      <div className="mt-6 grid max-h-[320px] grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-4">
        {filtered.map((item) => {
          const url = item.bucket === 'private-team-originals' ? null : publicMediaUrl(item.path, item.bucket as MediaBucket);
          return (
            <button
              type="button"
              key={item.id}
              className={cn('overflow-hidden rounded-hearth-sm border border-hearth-line bg-hearth-deep text-left transition-colors hover:border-hearth-clay/50')}
              onClick={() => { onSelect(url || item.path, item.bucket as MediaBucket); onClose(); }}
            >
              <div className="aspect-[4/3] overflow-hidden bg-hearth-deep">
                {url && item.file_type === 'image' ? (
                  <img src={url} alt={item.name} className="h-full w-full object-cover" loading="lazy" />
                ) : (
                  <div className="flex h-full items-center justify-center text-hearth-muted-2"><Check className="h-5 w-5" /></div>
                )}
              </div>
              <div className="p-2">
                <p className="truncate text-xs text-hearth-ink-2">{item.name}</p>
                <p className="text-xs text-hearth-muted-2">{formatBytes(item.size_bytes)} · {item.bucket}</p>
              </div>
            </button>
          );
        })}
        {loading && <p className="col-span-full py-10 text-center text-sm text-hearth-muted-2">Loading media…</p>}
        {!loading && filtered.length === 0 && <p className="col-span-full py-10 text-center text-sm text-hearth-muted-2">No files found in this bucket.</p>}
      </div>
    </Modal>
  );
}
