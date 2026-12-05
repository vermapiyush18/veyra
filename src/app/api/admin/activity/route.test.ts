import { beforeEach, describe, expect, it, vi } from 'vitest';

const requireAdmin = vi.fn();
const canAccessResource = vi.fn((role: string | undefined, resource: string) => role === 'admin' && resource === 'admin-activity');
const rejectCrossSite = vi.fn(() => null);
const getServerSupabase = vi.fn();

vi.mock('@/lib/admin-guard', () => ({
  requireAdmin,
  canAccessResource,
  rejectCrossSite,
  adminError: (status: number, message: string) => new Response(JSON.stringify({ error: message }), { status, headers: { 'Content-Type': 'application/json' } }),
}));

vi.mock('@/lib/supabase/server', () => ({ getServerSupabase }));
vi.mock('@/lib/env', () => ({ isSupabaseConfigured: () => true }));

describe('admin activity API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireAdmin.mockResolvedValue({ session: { userId: 'admin-1', role: 'admin' }, response: null });
    const limit = vi.fn(async () => ({ data: [{ id: '1', action: 'create', resource: 'projects', resource_id: 'p1', created_at: '2026-01-01' }], error: null }));
    const order = vi.fn(() => ({ limit }));
    const select = vi.fn(() => ({ order }));
    getServerSupabase.mockResolvedValue({ from: vi.fn(() => ({ select })) });
  });

  it('returns activity logs for admins', async () => {
    const { GET } = await import('./route');
    const request = new Request('http://localhost/api/admin/activity?limit=5');
    Object.defineProperty(request, 'nextUrl', { value: new URL('http://localhost/api/admin/activity?limit=5') });
    const response = await GET(request as never);
    expect(response.status).toBe(200);
    const json = await response.json();
    expect(json.data).toHaveLength(1);
  });
});
