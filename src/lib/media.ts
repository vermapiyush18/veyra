import { supabaseConfig } from './env';

export const MEDIA_BUCKETS = [
  'project-covers',
  'project-gallery',
  'project-videos',
  'team-avatars',
  'team-3d-models',
  'private-team-originals',
  'blog-media',
  'site-assets',
] as const;

export type MediaBucket = (typeof MEDIA_BUCKETS)[number];

export function isStoragePath(value: string | null | undefined): boolean {
  if (!value) return false;
  if (/^https?:\/\//i.test(value)) return false;
  return !value.includes('://');
}

export function publicMediaUrl(
  path: string | null | undefined,
  bucket: MediaBucket = 'site-assets',
): string | null {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  if (path.startsWith('/')) return path;
  if (!supabaseConfig.url) return null;
  const cleanPath = path.replace(/^\/+/, '');
  return `${supabaseConfig.url}/storage/v1/object/public/${bucket}/${cleanPath}`;
}

export function storagePathFromUrl(value: string | null | undefined, bucket: MediaBucket): string {
  if (!value) return '';
  if (!/^https?:\/\//i.test(value)) return value.replace(/^\/+/, '');
  const marker = `/storage/v1/object/public/${bucket}/`;
  const index = value.indexOf(marker);
  return index >= 0 ? value.slice(index + marker.length) : '';
}
