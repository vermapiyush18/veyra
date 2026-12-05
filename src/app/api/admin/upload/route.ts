import { NextResponse, type NextRequest } from 'next/server';
import { rejectCrossSite, requireAdmin, adminError } from '@/lib/admin-guard';
import { isSupabaseConfigured } from '@/lib/env';
import { slugify } from '@/lib/utils';

export const runtime = 'nodejs';

const LIMITS: Record<string, number> = {
  'project-covers': 10 * 1024 * 1024,
  'project-gallery': 20 * 1024 * 1024,
  'project-videos': 100 * 1024 * 1024,
  'team-avatars': 5 * 1024 * 1024,
  'team-3d-models': 50 * 1024 * 1024,
  'private-team-originals': 50 * 1024 * 1024,
  'blog-media': 10 * 1024 * 1024,
  'site-assets': 5 * 1024 * 1024,
};

const ALLOWED: Record<string, string[]> = {
  'project-covers': ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'],
  'project-gallery': ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'],
  'project-videos': ['video/mp4', 'video/webm', 'video/quicktime'],
  'team-avatars': ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'],
  'team-3d-models': ['model/gltf-binary', 'model/gltf+json'],
  'private-team-originals': ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'model/gltf-binary', 'model/gltf+json'],
  'blog-media': ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'],
  'site-assets': ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'],
};

const EXTENSION_BY_MIME: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
  'model/gltf-binary': 'glb',
  'model/gltf+json': 'gltf',
};

function isGlb(bytes: Uint8Array): boolean {
  const at = (offset: number, value: string) =>
    value.split('').every((character, index) => bytes[offset + index] === character.charCodeAt(0));
  return at(0, 'glTF') && bytes[4] === 2 && bytes[5] === 0 && bytes[6] === 0 && bytes[7] === 0;
}

function isGltfJson(bytes: Uint8Array): boolean {
  try {
    const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes.slice(0, 65536)).trim());
    return Boolean(parsed && typeof parsed === 'object' && 'asset' in parsed);
  } catch {
    return false;
  }
}

function hasAllowedSignature(bytes: Uint8Array, mime: string): boolean {
  const at = (offset: number, value: string) =>
    value.split('').every((character, index) => bytes[offset + index] === character.charCodeAt(0));
  const ftyp = at(4, 'ftyp');

  if (mime === 'image/jpeg') return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (mime === 'image/png') return at(0, '\x89PNG\r\n\x1a\n');
  if (mime === 'image/gif') return at(0, 'GIF87a') || at(0, 'GIF89a');
  if (mime === 'image/webp') return at(0, 'RIFF') && at(8, 'WEBP');
  if (mime === 'image/avif') return ftyp && (at(8, 'avif') || at(8, 'avis') || at(8, 'mif1') || at(8, 'msf1'));
  if (mime === 'video/mp4') return ftyp;
  if (mime === 'video/quicktime') return ftyp && (at(8, 'qt  ') || at(8, 'isom') || at(8, 'mp42'));
  if (mime === 'video/webm') return bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3;
  if (mime === 'model/gltf-binary') return isGlb(bytes);
  if (mime === 'model/gltf+json') return isGltfJson(bytes);
  return false;
}

export async function POST(request: NextRequest) {
  const crossSite = rejectCrossSite(request);
  if (crossSite) return crossSite;
  const { session, response } = await requireAdmin();
  if (!session) return response ?? adminError(401, 'Authentication required.');
  if (!isSupabaseConfigured()) return adminError(503, 'Supabase storage is not configured.');

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return adminError(400, 'Invalid upload.');
  }

  const file = formData.get('file');
  const bucket = String(formData.get('bucket') ?? 'site-assets');
  if (!(file instanceof File)) return adminError(400, 'No file provided.');
  if (!Object.prototype.hasOwnProperty.call(LIMITS, bucket)) return adminError(400, 'Unsupported storage bucket.');
  if (bucket === 'private-team-originals' && session.role !== 'admin') return adminError(403, 'Administrator access required.');
  if (file.size > LIMITS[bucket]!) return adminError(413, 'The file is too large for this library.');
  if (file.size === 0) return adminError(400, 'The file is empty.');

  const bytes = await file.arrayBuffer();
  const signatureBytes = new Uint8Array(bytes);
  const detectedType = file.type
    || (isGlb(signatureBytes) ? 'model/gltf-binary' : isGltfJson(signatureBytes) ? 'model/gltf+json' : '');
  if (!ALLOWED[bucket]!.includes(detectedType)) return adminError(415, 'This file type is not supported for the selected library.');
  if (!hasAllowedSignature(signatureBytes, detectedType)) {
    return adminError(415, 'The file contents do not match the selected file type.');
  }

  const extension = EXTENSION_BY_MIME[detectedType] ?? 'bin';
  const safeName = `${slugify(file.name.replace(/\.[^.]+$/, '')).slice(0, 120) || 'file'}.${extension}`;
  const path = `${session.userId}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}-${safeName}`.slice(0, 240);

  const { getServerSupabase } = await import('@/lib/supabase/server');
  const supabase = await getServerSupabase();
  if (!supabase) return adminError(503, 'Supabase storage is not configured.');

  const { error } = await supabase.storage.from(bucket).upload(path, bytes, {
    contentType: detectedType,
    cacheControl: '3600',
    upsert: false,
  });
  if (error) return adminError(500, 'Upload failed. Check the storage bucket policies and try again.');

  const { error: mediaError } = await supabase.from('media_assets').insert({
    name: safeName,
    path,
    bucket,
    file_type: detectedType.startsWith('image/') ? 'image' : detectedType.startsWith('video/') ? 'video' : 'model',
    size_bytes: file.size,
    mime_type: detectedType,
    uploaded_by: session.userId,
  });
  if (mediaError) {
    await supabase.storage.from(bucket).remove([path]);
    return adminError(500, 'Upload failed. Check the media library policies and try again.');
  }

  const { data: publicData } = supabase.storage.from(bucket).getPublicUrl(path);

  return NextResponse.json({
    data: {
      path,
      url: bucket === 'private-team-originals' ? '' : publicData.publicUrl,
      bucket,
      size: file.size,
      type: detectedType,
    },
  });
}
