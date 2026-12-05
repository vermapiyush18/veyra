import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { getSiteOrigin } from '@/lib/env';
import { getAdminSession, type AdminSession } from '@/lib/supabase/server';

export type AdminRole = 'admin' | 'editor';
export type AdminAction = 'read' | 'create' | 'update' | 'delete';

const ADMIN_ONLY_RESOURCES = new Set(['settings', 'inquiries', 'notes', 'data-requests', 'service-categories']);

export function adminError(status: number, message: string) {
  return NextResponse.json({ error: message }, { status });
}

export function canAccessResource(role: string | null | undefined, resource: string, action: AdminAction): boolean {
  if (role !== 'admin' && role !== 'editor') return false;
  if (ADMIN_ONLY_RESOURCES.has(resource)) return role === 'admin';
  if (action === 'delete') return role === 'admin';
  return true;
}

export async function requireAdmin(): Promise<{
  session: AdminSession | null;
  response: NextResponse | null;
}> {
  const session = await getAdminSession();
  if (!session) return { session: null, response: adminError(401, 'Authentication required.') };
  return { session, response: null };
}

export function rejectCrossSite(request: NextRequest): NextResponse | null {
  const method = request.method.toUpperCase();
  if (!['POST', 'PATCH', 'PUT', 'DELETE'].includes(method)) return null;

  const allowed = new Set<string>();
  try {
    allowed.add(getSiteOrigin());
  } catch {
    return adminError(500, 'Server origin is misconfigured.');
  }
  if (process.env.NODE_ENV !== 'production') {
    try {
      allowed.add(new URL(request.nextUrl.origin).origin);
    } catch {
      return adminError(403, 'Origin check failed.');
    }
  }

  const origin = request.headers.get('origin');
  if (!origin) {
    if (process.env.NODE_ENV === 'production') return adminError(403, 'Origin check failed.');
    return null;
  }
  try {
    if (allowed.has(new URL(origin).origin)) return null;
  } catch {
    return adminError(403, 'Origin check failed.');
  }
  return adminError(403, 'Origin check failed.');
}

export function canDeleteContent(role: AdminRole): boolean {
  return canAccessResource(role, 'projects', 'delete');
}

const EDITOR_READONLY_FIELDS: Record<string, readonly string[]> = {
  team: ['original_photo_path', 'original_model_path', 'consent_confirmed', 'consent_confirmed_by', 'consent_confirmed_at'],
  testimonials: ['approved', 'approved_by', 'approved_at'],
};

export function sanitizeAdminPayload(resource: string, body: Record<string, unknown>, role: string | null | undefined): Record<string, unknown> {
  if (role === 'admin') return body;
  const blocked = new Set(EDITOR_READONLY_FIELDS[resource] ?? []);
  return Object.fromEntries(Object.entries(body).filter(([key]) => !blocked.has(key)));
}
