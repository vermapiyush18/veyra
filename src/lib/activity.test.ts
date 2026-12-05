import type { SupabaseClient } from '@supabase/supabase-js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { logAdminActivity } from './activity';
import type { AdminSession } from './supabase/server';

const session: AdminSession = { userId: 'admin-1', email: 'admin@example.com', role: 'admin' };

function client(result: { error: { message: string } | null }): SupabaseClient {
  const insert = vi.fn().mockResolvedValue(result);
  return { from: () => ({ insert }) } as unknown as SupabaseClient;
}

describe('logAdminActivity', () => {
  afterEach(() => vi.restoreAllMocks());

  it('records the actor, action, resource and sanitized details', async () => {
    const supabase = client({ error: null });
    const insert = (supabase.from as unknown as () => { insert: ReturnType<typeof vi.fn> })().insert;
    const result = await logAdminActivity(supabase, session, 'inquiry_update', 'inquiries', 'id-1', { status: 'completed' });
    expect(result).toEqual({ ok: true });
    expect(insert).toHaveBeenCalledWith({
      actor_id: 'admin-1',
      action: 'inquiry_update',
      resource: 'inquiries',
      resource_id: 'id-1',
      details: { status: 'completed' },
    });
  });

  it('surfaces audit-log failures instead of silently swallowing them', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const result = await logAdminActivity(client({ error: { message: 'permission denied' } }), session, 'delete', 'projects', 'id-2');
    expect(result).toEqual({ ok: false, error: 'permission denied' });
    expect(spy).toHaveBeenCalledWith('Admin activity log write failed', expect.objectContaining({ message: 'permission denied' }));
  });
});
