import type { SupabaseClient } from '@supabase/supabase-js';
import type { AdminSession } from '@/lib/supabase/server';

export type AdminActivityResult = { ok: true } | { ok: false; error: string };

export async function logAdminActivity(
  client: SupabaseClient,
  session: AdminSession,
  action: string,
  resource: string,
  resourceId: string | null,
  details: Record<string, unknown> = {},
): Promise<AdminActivityResult> {
  const { error } = await client.from('activity_logs').insert({
    actor_id: session.userId,
    action,
    resource,
    resource_id: resourceId,
    details,
  });
  if (error) {
    console.error('Admin activity log write failed', {
      action,
      resource,
      resourceId,
      message: error.message,
    });
    return { ok: false, error: error.message };
  }
  return { ok: true };
}
