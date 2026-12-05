import { NextResponse, type NextRequest } from 'next/server';
import type { SupabaseClient } from '@supabase/supabase-js';
import { adminError, requireAdmin, canAccessResource, rejectCrossSite, sanitizeAdminPayload } from '@/lib/admin-guard';
import { logAdminActivity } from '@/lib/activity';
import {
  RESOURCE_SCHEMA, RESOURCE_TABLE, cleanPayload, isContentResource, isManageableResource,
} from '@/lib/admin/resources';
import { isSupabaseConfigured } from '@/lib/env';
import { sanitizeRichText, stripControlCharacters } from '@/lib/sanitize';
import { dataRequestUpdateSchema, firstZodError, inquiryUpdateSchema, inquiryNoteSchema } from '@/lib/validation';
import { readingTime } from '@/lib/utils';
import { isUuid } from '@/lib/uuid';

export const runtime = 'nodejs';

type Context = { params: Promise<{ resource: string; id: string }> };

function isValidId(resource: string, id: string): boolean {
  return isUuid(id) || (resource === 'settings' && id === '1');
}
function dbError(error: { message: string }, fallback: string): string {
  if (error.message.includes('CONSENT_ADMIN_ONLY')) return 'Only an administrator can confirm display permission.';
  if (error.message.includes('APPROVAL_ADMIN_ONLY')) return 'Only an administrator can approve a testimonial.';
  if (error.message.includes('TEAM_CONSENT_REQUIRED')) return 'Confirm display permission before publishing a team member.';
  if (error.message.includes('TEAM_SLUG_REQUIRED')) return 'Add a valid profile slug before publishing a team member.';
  if (error.message.includes('TESTIMONIAL_APPROVAL_REQUIRED')) return 'Approve the wording before publishing a testimonial.';
  return fallback;
}

type SupabaseLike = SupabaseClient;
type MediaBucket = 'project-covers' | 'project-gallery' | 'project-videos' | 'team-avatars' | 'team-3d-models' | 'private-team-originals' | 'blog-media' | 'site-assets';

const MEDIA_BUCKETS = new Set<MediaBucket>([
  'project-covers', 'project-gallery', 'project-videos', 'team-avatars',
  'team-3d-models', 'private-team-originals', 'blog-media', 'site-assets',
]);

function bucketForField(field: string, resource?: string): MediaBucket | null {
  if (field === 'original_photo_path') return 'private-team-originals';
  if (field === 'avatar_path') return 'team-avatars';
  if (field === 'thumbnail') return 'project-covers';
  if (field === 'cover_image') {
    if (resource === 'posts') return 'blog-media';
    if (resource === 'services' || resource === 'settings') return 'site-assets';
    return 'project-covers';
  }
  if (field === 'og_image_path' || field === 'logo_path') return 'site-assets';
  return null;
}

function parseObject(value: unknown, bucketHint: MediaBucket | null): { bucket: MediaBucket; path: string } | null {
  if (typeof value !== 'string' || !value) return null;
  const match = value.match(/\/storage\/v1\/object\/(?:public|private)\/([^/]+)\/(.+)$/);
  if (match?.[1] && match[2]) {
    const bucket = match[1] as MediaBucket;
    if (!MEDIA_BUCKETS.has(bucket)) return null;
    try {
      return { bucket, path: decodeURIComponent(match[2]) };
    } catch {
      return null;
    }
  }
  if (bucketHint && !value.includes('://')) {
    return { bucket: bucketHint, path: value.replace(/^\/+/, '') };
  }
  return null;
}

async function storageCleanup(client: SupabaseLike, rows: Array<Record<string, unknown>>, resource?: string): Promise<string[]> {
  const failures: string[] = [];
  const remove = async (value: unknown, bucketHint: MediaBucket | null) => {
    const object = parseObject(value, bucketHint);
    if (!object) return;
    const removed = await client.storage.from(object.bucket).remove([object.path]);
    if (removed.error) failures.push(removed.error.message);
    const registry = await client.from('media_assets').delete()
      .eq('bucket', object.bucket).eq('path', object.path);
    if (registry.error) failures.push(registry.error.message);
  };

  for (const row of rows) {
    await remove(row.cover_image, bucketForField('cover_image', resource));
    await remove(row.thumbnail, bucketForField('thumbnail', resource));
    await remove(row.avatar_path, bucketForField('avatar_path', resource));
    await remove(row.original_photo_path, bucketForField('original_photo_path', resource));
    await remove(row.model_path, resource === 'team' ? 'team-3d-models' : null);
    await remove(row.original_model_path, resource === 'team' ? 'private-team-originals' : null);
    await remove(row.logo_path, bucketForField('logo_path', resource));
    await remove(row.og_image_path, bucketForField('og_image_path', resource));
    if (typeof row.path === 'string' && typeof row.bucket === 'string' && MEDIA_BUCKETS.has(row.bucket as MediaBucket)) {
      await remove(row.path, row.bucket as MediaBucket);
    }
    if (Array.isArray(row.media)) {
      for (const item of row.media) {
        if (item && typeof item === 'object' && 'url' in item) {
          await remove((item as Record<string, unknown>).url, resource === 'posts' ? 'blog-media' : 'project-gallery');
        }
      }
    }
  }

  return failures;
}

export async function GET(_request: NextRequest, { params }: Context) {
  const { resource, id } = await params;
  if (!isManageableResource(resource)) return adminError(404, 'Unknown resource.');
  if (!isValidId(resource, id)) return adminError(400, 'Invalid record id.');
  if (!isSupabaseConfigured()) return adminError(503, 'Supabase is not configured.');

  const { session, response } = await requireAdmin();
  if (!session) return response ?? adminError(401, 'Authentication required.');
  if (!canAccessResource(session.role, resource, 'read')) {
    return adminError(403, 'Administrator access required.');
  }

  const { getServerSupabase } = await import('@/lib/supabase/server');
  const client = (await getServerSupabase()) as SupabaseClient | null;
  if (!client) return adminError(503, 'Supabase is not configured.');

  if (resource === 'projects') {
    const { data, error } = await client.from('projects')
      .select('*, category:project_categories(id, name, slug), technologies:project_technologies(technology_id), media:project_media(*)')
      .eq('id', id)
      .maybeSingle();
    if (error) return adminError(500, 'Could not load project.');
    if (!data) return adminError(404, 'Project not found.');
    const normalized = {
      ...data,
      technologies: (data.technologies ?? []).map((item: { technology_id: string }) => item.technology_id),
      media: (data.media ?? []).slice().sort((a: { display_order: number | null }, b: { display_order: number | null }) => (a.display_order ?? 0) - (b.display_order ?? 0)),
    };
    return NextResponse.json({ data: normalized });
  }

  const { data, error } = await client.from(RESOURCE_TABLE[resource]).select('*').eq('id', id).maybeSingle();
  if (error) return adminError(500, 'Could not load record.');
  if (!data) return adminError(404, 'Record not found.');
  return NextResponse.json({ data });
}

export async function PATCH(request: NextRequest, { params }: Context) {
  const crossSite = rejectCrossSite(request);
  if (crossSite) return crossSite;
  const { resource, id } = await params;
  if (!isManageableResource(resource)) return adminError(404, 'Unknown resource.');
  if (!isValidId(resource, id)) return adminError(400, 'Invalid record id.');
  if (!isSupabaseConfigured()) return adminError(503, 'Supabase is not configured.');

  const { session, response } = await requireAdmin();
  if (!session) return response ?? adminError(401, 'Authentication required.');
  if (!canAccessResource(session.role, resource, 'update')) {
    return adminError(403, 'Administrator access required.');
  }

  let body: Record<string, unknown>;
  try {
    const raw: unknown = await request.json();
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('invalid');
    body = raw as Record<string, unknown>;
  } catch {
    return adminError(400, 'Invalid request body.');
  }

  const { getServerSupabase } = await import('@/lib/supabase/server');
  const client = (await getServerSupabase()) as SupabaseClient | null;
  if (!client) return adminError(503, 'Supabase is not configured.');

  if (resource === 'inquiries') {
    const parsed = inquiryUpdateSchema.safeParse(body);
    if (!parsed.success) return adminError(400, firstZodError(parsed.error));
    const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (parsed.data.status) updates.status = parsed.data.status;
    if (parsed.data.priority) updates.priority = parsed.data.priority;
    const { data: updatedInquiry, error } = await client.from('inquiries')
      .update(updates)
      .eq('id', id)
      .select('id')
      .maybeSingle();
    if (error) return adminError(500, 'Could not update inquiry.');
    if (!updatedInquiry) return adminError(404, 'Inquiry not found.');
    if (parsed.data.note) {
      const note = stripControlCharacters(parsed.data.note).trim();
      if (!note) return adminError(400, 'Invalid note.');
      const { error } = await client.from('inquiry_notes').insert({
        inquiry_id: id, note, created_by: session.userId,
      });
      if (error) return adminError(500, 'Could not save note.');
      await logAdminActivity(client, session, 'inquiry_note_create', 'inquiry_notes', id, {});
    }
    await logAdminActivity(client, session, 'inquiry_update', 'inquiries', id, {
      status: parsed.data.status ?? null,
      priority: parsed.data.priority ?? null,
    });
    return NextResponse.json({ ok: true });
  }

  if (resource === 'notes') {
    const parsed = inquiryNoteSchema.safeParse(body);
    if (!parsed.success) return adminError(400, firstZodError(parsed.error));
    const note = stripControlCharacters(parsed.data.note).trim();
    if (!note) return adminError(400, 'Invalid note.');
    const { data, error } = await client.from('inquiry_notes').update({ note }).eq('id', id).select('*').single();
    if (error) return adminError(500, 'Could not update note.');
    await logAdminActivity(client, session, 'inquiry_note_update', 'inquiry_notes', id, {});
    return NextResponse.json({ data });
  }

  if (resource === 'data-requests') {
    const parsed = dataRequestUpdateSchema.safeParse(body);
    if (!parsed.success) return adminError(400, firstZodError(parsed.error));
    const { data: updated, error } = await client.from('data_requests')
      .update({ status: parsed.data.status, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select('id')
      .maybeSingle();
    if (error) return adminError(500, 'Could not update privacy request.');
    if (!updated) return adminError(404, 'Privacy request not found.');
    await logAdminActivity(client, session, 'data_request_status', 'data_requests', id, {
      status: parsed.data.status,
    });
    return NextResponse.json({ ok: true });
  }

  if (!isContentResource(resource)) return adminError(404, 'Unknown resource.');
  const schema = RESOURCE_SCHEMA[resource];
  if (!schema) return adminError(404, 'Unknown resource.');

  const { data: existing, error: fetchError } = await client.from(RESOURCE_TABLE[resource]).select('*').eq('id', id).maybeSingle();
  if (fetchError) return adminError(500, 'Could not load record.');
  if (!existing) return adminError(404, 'Record not found.');

  const parsed = schema.safeParse({ ...existing, ...sanitizeAdminPayload(resource, body, session.role) });
  if (!parsed.success) return adminError(400, firstZodError(parsed.error));
  const values = parsed.data as Record<string, unknown>;

  if (resource === 'posts' && typeof values.content === 'string') {
    values.content = sanitizeRichText(values.content);
    values.reading_minutes = readingTime(values.content as string);
    values.published_at = values.status === 'published'
      ? (existing.published_at ?? new Date().toISOString())
      : null;
  }
  if (resource === 'projects' && values.status === 'published' && !existing.published_at) {
    values.published_at = new Date().toISOString();
  }
  if (resource === 'projects' && values.status === 'draft') values.published_at = null;

  const { media, ...columns } = values;
  if (resource === 'projects') delete columns.technologies;
  const { error } = await client.from(RESOURCE_TABLE[resource])
    .update({ ...cleanPayload(columns), updated_at: new Date().toISOString() })
    .eq('id', id);
  if (error) return adminError(400, dbError(error, 'Could not update record.'));

  if (resource === 'projects') {
    const hasTechnologies = Object.prototype.hasOwnProperty.call(body, 'technologies');
    const hasMedia = Object.prototype.hasOwnProperty.call(body, 'media');
    if (hasTechnologies || hasMedia) {
      const relationError = await syncRelations(
        client,
        id,
        hasTechnologies ? values.technologies : undefined,
        hasMedia ? media : undefined,
      );
      if (relationError) return adminError(500, relationError);
    }
  }

  await logAdminActivity(client, session, 'update', resource, id, {
    visibility: values.visibility ?? null,
    status: values.status ?? null,
  });
  return NextResponse.json({ ok: true });
}

async function syncRelations(
  client: SupabaseLike,
  projectId: string,
  rawTechnologies?: unknown,
  rawMedia?: unknown,
): Promise<string | null> {
  if (rawTechnologies !== undefined) {
    const technologies = Array.isArray(rawTechnologies)
      ? rawTechnologies.filter((value): value is string => typeof value === 'string' && isUuid(value))
      : [];
    const relationDelete = await client.from('project_technologies').delete().eq('project_id', projectId);
    if (relationDelete.error) return 'Could not update project technologies.';
    if (technologies.length) {
      const relationInsert = await client.from('project_technologies').insert(
        technologies.map((technologyId) => ({ project_id: projectId, technology_id: technologyId })),
      );
      if (relationInsert.error) return 'Could not save project technologies.';
    }
  }

  if (rawMedia !== undefined) {
    const media = Array.isArray(rawMedia)
      ? rawMedia.filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
      : [];
    const keep = media
      .map((item) => (typeof item.id === 'string' && isUuid(item.id) ? item.id : null))
      .filter((value): value is string => Boolean(value));
    const { data: existingMedia, error: fetchError } = await client.from('project_media').select('*').eq('project_id', projectId);
    if (fetchError) return 'Could not load project gallery.';
    const removed = (existingMedia ?? []).filter((item) => !keep.includes(item.id));
    if (removed.length) {
      const remove = await client.from('project_media').delete().in('id', removed.map((item) => item.id));
      if (remove.error) return 'Could not update project gallery.';
      const cleanupFailures = await storageCleanup(client, removed, 'projects');
      if (cleanupFailures.length && process.env.NODE_ENV === 'development') {
        console.warn('[storage-cleanup]', cleanupFailures.join('; '));
      }
    }

    for (const item of media) {
      const row = {
        project_id: projectId,
        media_type: item.media_type === 'video' ? 'video' : 'image',
        url: String(item.url ?? ''),
        alt_text: typeof item.alt_text === 'string' ? item.alt_text : null,
        caption: typeof item.caption === 'string' ? item.caption : null,
        display_order: typeof item.display_order === 'number' ? item.display_order : 0,
      };
      if (!row.url) continue;
      if (typeof item.id === 'string' && isUuid(item.id)) {
        const update = await client.from('project_media').update(row).eq('id', item.id).eq('project_id', projectId);
        if (update.error) return 'Could not update project gallery.';
      } else {
        const insert = await client.from('project_media').insert(row);
        if (insert.error) return 'Could not save project gallery.';
      }
    }
  }

  return null;
}

export async function DELETE(request: NextRequest, { params }: Context) {
  const crossSite = rejectCrossSite(request);
  if (crossSite) return crossSite;
  const { resource, id } = await params;
  if (!isManageableResource(resource)) return adminError(404, 'Unknown resource.');
  if (!isValidId(resource, id)) return adminError(400, 'Invalid record id.');
  if (!isSupabaseConfigured()) return adminError(503, 'Supabase is not configured.');

  const { session, response } = await requireAdmin();
  if (!session) return response ?? adminError(401, 'Authentication required.');
  if (resource === 'settings') return adminError(403, 'Settings cannot be deleted.');
  if (!canAccessResource(session.role, resource, 'delete')) return adminError(403, 'Administrator access required.');

  const { getServerSupabase } = await import('@/lib/supabase/server');
  const client = (await getServerSupabase()) as SupabaseClient | null;
  if (!client) return adminError(503, 'Supabase is not configured.');

  if (resource === 'notes') {
    const { error } = await client.from('inquiry_notes').delete().eq('id', id);
    if (error) return adminError(500, 'Could not delete note.');
    return NextResponse.json({ ok: true });
  }

  let rowsToClean: Array<Record<string, unknown>> = [];
  if (resource === 'projects') {
    const { data: media } = await client.from('project_media').select('*').eq('project_id', id);
    const { data: project } = await client.from('projects').select('*').eq('id', id).maybeSingle();
    rowsToClean = [...(media ?? []), ...(project ? [project as Record<string, unknown>] : [])];
  } else {
    const { data } = await client.from(RESOURCE_TABLE[resource]).select('*').eq('id', id).maybeSingle();
    if (data) rowsToClean = [data as Record<string, unknown>];
  }

  const { error } = await client.from(RESOURCE_TABLE[resource]).delete().eq('id', id);
  if (error) return adminError(500, 'Could not delete record.');

  if (resource === 'media' && rowsToClean[0]) {
    const row = rowsToClean[0];
    const bucket = String(row.bucket) as MediaBucket;
    if (MEDIA_BUCKETS.has(bucket)) {
      const removed = await client.storage.from(bucket).remove([String(row.path)]);
      const registry = await client.from('media_assets').delete().eq('id', id);
      if ((removed.error || registry.error) && process.env.NODE_ENV === 'development') {
        console.warn('[storage-cleanup]', removed.error?.message ?? registry.error?.message ?? 'unknown');
      }
    }
  } else {
    const cleanupFailures = await storageCleanup(client, rowsToClean, resource);
    if (cleanupFailures.length && process.env.NODE_ENV === 'development') {
      console.warn('[storage-cleanup]', cleanupFailures.join('; '));
    }
  }
  await logAdminActivity(client, session, 'delete', resource, id, {});
  return NextResponse.json({ ok: true });
}
