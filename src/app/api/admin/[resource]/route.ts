import { NextResponse, type NextRequest } from 'next/server';
import type { SupabaseClient } from '@supabase/supabase-js';
import { requireAdmin, adminError, canAccessResource, rejectCrossSite, sanitizeAdminPayload } from '@/lib/admin-guard';
import { logAdminActivity } from '@/lib/activity';
import {
  RESOURCE_SCHEMA, RESOURCE_TABLE, cleanPayload, isContentResource, isManageableResource,
} from '@/lib/admin/resources';
import { isSupabaseConfigured } from '@/lib/env';
import { sanitizeRichText } from '@/lib/sanitize';
import { DEFAULT_SETTINGS } from '@/lib/defaults';
import { firstZodError, settingsSchema } from '@/lib/validation';
import { readingTime } from '@/lib/utils';

export const runtime = 'nodejs';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
function isUuid(value: string): boolean {
  return UUID_PATTERN.test(value);
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ resource: string }> }) {
  const { resource } = await params;
  if (!isManageableResource(resource)) return adminError(404, 'Unknown resource.');
  if (!isSupabaseConfigured()) return adminError(503, 'Supabase is not configured.');

  const { session, response } = await requireAdmin();
  if (!session) return response ?? adminError(401, 'Authentication required.');
  if (!canAccessResource(session.role, resource, 'read')) {
    return adminError(403, 'Administrator access required.');
  }

  const { getServerSupabase } = await import('@/lib/supabase/server');
  const client = (await getServerSupabase()) as SupabaseClient | null;
  if (!client) return adminError(503, 'Supabase is not configured.');

  if (resource === 'settings') {
    const { data, error } = await client.from('site_settings').select('*').eq('id', 1).maybeSingle();
    if (error) return adminError(500, 'Could not load settings.');
    return NextResponse.json({ data: { ...DEFAULT_SETTINGS, ...(data ?? {}) } });
  }

  const { searchParams } = request.nextUrl;
  const limit = Math.min(Math.max(Number(searchParams.get('limit') ?? 100) || 100, 1), 500);
  let query = client.from(RESOURCE_TABLE[resource]).select('*');

  if (resource === 'notes') {
    const inquiryId = searchParams.get('inquiry_id');
    if (!inquiryId || !isUuid(inquiryId)) return adminError(400, 'A valid inquiry_id is required.');
    query = query.eq('inquiry_id', inquiryId);
  }
  if (resource === 'media' && session.role !== 'admin') {
    query = query.neq('bucket', 'private-team-originals');
  }

  if (resource === 'projects') query = query.order('display_order', { ascending: true });
  else if (resource === 'services' || resource === 'team' || resource === 'testimonials' || resource === 'categories' || resource === 'service-categories' || resource === 'blog-categories' || resource === 'technologies') {
    query = query.order('display_order', { ascending: true });
  } else if (resource === 'posts') query = query.order('display_order', { ascending: true }).order('created_at', { ascending: false });
  else if (resource === 'inquiries') query = query.order('created_at', { ascending: false });
  else query = query.order('created_at', { ascending: false });

  const { data, error } = await query.limit(limit);
  if (error) return adminError(500, 'Could not load records.');
  return NextResponse.json({ data: data ?? [] });
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ resource: string }> }) {
  const crossSite = rejectCrossSite(request);
  if (crossSite) return crossSite;
  const { resource } = await params;
  if (!isManageableResource(resource)) return adminError(404, 'Unknown resource.');
  if (!isSupabaseConfigured()) return adminError(503, 'Supabase is not configured.');

  const { session, response } = await requireAdmin();
  if (!session) return response ?? adminError(401, 'Authentication required.');
  if (!canAccessResource(session.role, resource, 'create')) {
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

  if (resource === 'settings') {
    const parsed = settingsSchema.safeParse(body);
    if (!parsed.success) return adminError(400, firstZodError(parsed.error));
    const { error } = await client.from('site_settings').upsert({
      id: 1,
      ...cleanPayload(parsed.data as unknown as Record<string, unknown>),
      updated_at: new Date().toISOString(),
      updated_by: session.userId,
    }, { onConflict: 'id' });
    if (error) return adminError(500, 'Could not save settings.');
    await logAdminActivity(client, session, 'settings_update', 'settings', '1', {});
    return NextResponse.json({ ok: true });
  }

  if (resource === 'notes') {
    const inquiryId = typeof body.inquiry_id === 'string' ? body.inquiry_id : '';
    const note = typeof body.note === 'string' ? body.note.trim() : '';
    if (!isUuid(inquiryId) || note.length < 1 || note.length > 5000) return adminError(400, 'Invalid note.');
    const { data, error } = await client.from('inquiry_notes').insert({
      inquiry_id: inquiryId, note, created_by: session.userId,
    }).select('*').single();
    if (error) return adminError(500, 'Could not save note.');
    await logAdminActivity(client, session, 'note_create', 'notes', String(data.id), {});
    return NextResponse.json({ data });
  }

  if (resource === 'inquiries') {
    return adminError(405, 'Use PATCH /api/admin/inquiries/:id to update an inquiry.');
  }

  if (!isContentResource(resource)) return adminError(404, 'Unknown resource.');
  const schema = RESOURCE_SCHEMA[resource];
  if (!schema) return adminError(404, 'Unknown resource.');
  const parsed = schema.safeParse(sanitizeAdminPayload(resource, body, session.role));
  if (!parsed.success) return adminError(400, firstZodError(parsed.error));

  const values = parsed.data as Record<string, unknown>;

  if (resource === 'posts' && typeof values.content === 'string') {
    values.content = sanitizeRichText(values.content);
    values.reading_minutes = readingTime(values.content as string);
  }
  if (resource === 'posts' || resource === 'projects') {
    values.published_at = values.status === 'published' ? new Date().toISOString() : null;
  }

  const { media, ...columns } = values;
  if (resource === 'projects') delete columns.technologies;

  const { data, error } = await client.from(RESOURCE_TABLE[resource])
    .insert(cleanPayload(columns))
    .select('id')
    .single();
  if (error || !data) return adminError(500, 'Could not create record.');

  if (resource === 'projects') {
    const relationError = await syncProjectRelations(client, data.id as string, values.technologies, media);
    if (relationError) return adminError(500, relationError);
  }

  await logAdminActivity(client, session, 'create', resource, String(data.id), {});
  return NextResponse.json({ data: { id: data.id } });
}

type SupabaseLike = SupabaseClient;

async function syncProjectRelations(
  client: NonNullable<SupabaseLike>,
  projectId: string,
  rawTechnologies: unknown,
  rawMedia: unknown,
): Promise<string | null> {
  const technologies = Array.isArray(rawTechnologies) ? rawTechnologies.filter((id): id is string => typeof id === 'string' && isUuid(id)) : [];
  const media = Array.isArray(rawMedia)
    ? rawMedia.filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
    : [];

  const relationDelete = await client.from('project_technologies').delete().eq('project_id', projectId);
  if (relationDelete.error) return 'Could not update project technologies.';
  if (technologies.length) {
    const relationInsert = await client.from('project_technologies').insert(
      technologies.map((technologyId) => ({ project_id: projectId, technology_id: technologyId })),
    );
    if (relationInsert.error) return 'Could not save project technologies.';
  }

  const desiredIds = media
    .map((item) => (typeof item.id === 'string' && isUuid(item.id) ? item.id : null))
    .filter((id): id is string => Boolean(id));
  const mediaDelete = desiredIds.length
    ? await client.from('project_media').delete().eq('project_id', projectId).not('id', 'in', `(${desiredIds.join(',')})`)
    : await client.from('project_media').delete().eq('project_id', projectId);
  if (mediaDelete.error) return 'Could not update project gallery.';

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

  return null;
}
