import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import type { NextRequest } from 'next/server';

const mocks = vi.hoisted(() => ({
  insert: vi.fn(),
  notify: vi.fn(),
}));

vi.mock('@/lib/admin-guard', () => ({ rejectCrossSite: () => null }));
vi.mock('@/lib/env', () => ({ isSupabaseConfigured: () => true, SITE_URL: 'https://veyra.example' }));
vi.mock('@/lib/email', () => ({ sendOwnerNotification: mocks.notify }));
vi.mock('@/lib/rate-limit', () => ({ clientRateLimitKey: () => 'test:scope', consumeRateLimit: () => true }));
vi.mock('@/lib/supabase/server', () => ({
  getServerSupabase: async () => ({ from: () => ({ insert: mocks.insert }) }),
}));

import { POST } from './route';

const payload = {
  email: 'ada@example.com',
  request_type: 'access',
  details: 'Please provide my project records.',
};

function request(body: unknown): NextRequest {
  return new Request('http://localhost:3100/api/data-requests', {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: 'http://localhost:3100' },
    body: JSON.stringify(body),
  }) as unknown as NextRequest;
}

describe('privacy request API', () => {
  beforeEach(() => {
    mocks.insert.mockReset();
    mocks.notify.mockReset();
    mocks.insert.mockResolvedValue({ error: null });
    mocks.notify.mockResolvedValue({ status: 'sent' });
  });

  it('saves the request and notifies the owner without returning the stored hash', async () => {
    const response = await POST(request(payload));
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.reference).toMatch(/^VR-[A-F0-9]{10}$/);
    expect(body.lookup_token).toMatch(/^[0-9a-f]{64}$/);
    expect(body).not.toHaveProperty('lookup_token_hash');
    expect((mocks.insert as Mock).mock.calls[0][0]).toMatchObject({
      email: 'ada@example.com',
      status: 'new',
    });
    expect((mocks.notify as Mock).mock.calls[0][0]).toMatchObject({ type: 'data_request' });
  });

  it('does not notify the owner when the database write fails', async () => {
    mocks.insert.mockResolvedValue({ error: { message: 'RATE_LIMITED' } });
    const response = await POST(request(payload));
    expect(response.status).toBe(429);
    expect(mocks.notify).not.toHaveBeenCalled();
  });
});
