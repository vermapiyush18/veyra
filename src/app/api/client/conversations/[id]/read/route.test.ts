import { beforeEach, describe, expect, it, vi } from 'vitest';

const requireClient = vi.fn();
const rejectCrossSite = vi.fn(() => null);
const consumeRateLimit = vi.fn(async () => ({ allowed: true }));
const getServerSupabase = vi.fn();

vi.mock('@/lib/client-guard', () => ({
  requireClient,
  clientError: (status: number, message: string) => new Response(JSON.stringify({ error: message }), { status, headers: { 'Content-Type': 'application/json' } }),
}));
vi.mock('@/lib/admin-guard', () => ({ rejectCrossSite }));
vi.mock('@/lib/rate-limit', () => ({ consumeRateLimit, getClientIp: () => '127.0.0.1' }));
vi.mock('@/lib/supabase/server', () => ({ getServerSupabase }));
vi.mock('@/lib/env', () => ({ isSupabaseConfigured: () => true }));

describe('client read receipt route', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('marks unread non-internal messages as read', async () => {
    const updatePayloads: unknown[] = [];
    const client = {
      from: vi.fn((table: string) => {
        if (table === 'conversation_participants') {
          return {
            select: () => ({
              eq: () => ({
                eq: () => ({
                  maybeSingle: async () => ({ data: { conversation_id: '10000000-0000-4000-8000-000000000001' }, error: null }),
                }),
              }),
            }),
          };
        }
        if (table === 'conversation_messages') {
          const chain: Record<string, unknown> = {};
          chain.update = (payload: unknown) => { updatePayloads.push(payload); return chain; };
          chain.eq = () => chain;
          chain.neq = () => chain;
          chain.is = async () => ({ error: null });
          return chain;
        }
        throw new Error(table);
      }),
    };
    requireClient.mockResolvedValue({ session: { userId: 'client-1' }, client, response: null });

    const { POST } = await import('./route');
    const response = await POST(new Request('http://localhost/api/client/conversations/10000000-0000-4000-8000-000000000001/read', { method: 'POST' }) as never, {
      params: Promise.resolve({ id: '10000000-0000-4000-8000-000000000001' }),
    });
    expect(response.status).toBe(200);
    expect(updatePayloads[0]).toEqual(expect.objectContaining({ read_at: expect.any(String) }));
  });
});
