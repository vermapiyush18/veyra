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
  request_type: 'project',
  full_name: 'Ada Lovelace',
  email: 'ada@example.com',
  service: 'Website Development',
  custom_requirement: '',
  project_description: 'We need a secure web application with a documented API and analytics.',
  privacy_consent: true,
  website: '',
};

function request(body: unknown): NextRequest {
  return new Request('http://localhost:3100/api/inquiries', {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: 'http://localhost:3100' },
    body: JSON.stringify(body),
  }) as unknown as NextRequest;
}

describe('inquiry API regression', () => {
  beforeEach(() => {
    mocks.insert.mockReset();
    mocks.notify.mockReset();
    mocks.insert.mockResolvedValue({ error: null });
    mocks.notify.mockResolvedValue({ status: 'sent' });
  });

  it('accepts the exact contact form payload and notifies the owner', async () => {
    const response = await POST(request(payload));
    expect(response.status).toBe(200);
    expect(mocks.insert).toHaveBeenCalledTimes(1);
    expect((mocks.insert as Mock).mock.calls[0][0]).toMatchObject({
      privacy_consent_accepted: true,
      service: 'Website Development',
    });
    expect((mocks.insert as Mock).mock.calls[0][0].privacy_consent_accepted_at).toEqual(expect.any(String));
    expect((mocks.insert as Mock).mock.calls[0][0]).not.toHaveProperty('budget');
    expect((mocks.insert as Mock).mock.calls[0][0]).not.toHaveProperty('phone');
    expect(mocks.notify).toHaveBeenCalledTimes(1);
    expect((mocks.notify as Mock).mock.calls[0][0]).toMatchObject({
      type: 'inquiry',
      data: { requestType: 'Project inquiry', service: 'Website Development', privacyConsentAccepted: true },
    });
    const body = await response.json();
    expect(body.ok).toBe(true);
    expect(body.upload_token).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('keeps a saved inquiry successful when email delivery fails', async () => {
    mocks.notify.mockResolvedValue({ status: 'failed' });
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const response = await POST(request(payload));
    expect(response.status).toBe(200);
    expect(mocks.insert).toHaveBeenCalledTimes(1);
    expect(mocks.notify).toHaveBeenCalledTimes(1);
  });

  it('reports duplicate database inquiries as a friendly success', async () => {
    mocks.insert.mockResolvedValue({ error: { message: 'DUPLICATE_INQUIRY' } });
    const response = await POST(request(payload));
    expect(response.status).toBe(200);
    expect((await response.json()).message).toContain('already been received');
    expect(mocks.notify).not.toHaveBeenCalled();
  });

  it('rejects submissions without privacy consent before any database write', async () => {
    const response = await POST(request({ ...payload, privacy_consent: false }));
    expect(response.status).toBe(400);
    expect(mocks.insert).not.toHaveBeenCalled();
    expect(mocks.notify).not.toHaveBeenCalled();
  });

  it('rejects the old null custom requirement payload with a validation error', async () => {
    const response = await POST(request({ ...payload, custom_requirement: null }));
    expect(response.status).toBe(400);
    expect(mocks.insert).not.toHaveBeenCalled();
    expect(mocks.notify).not.toHaveBeenCalled();
  });
});
