import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  select: vi.fn(),
  eq: vi.fn(),
  order: vi.fn(),
  limit: vi.fn(),
  signedUrl: vi.fn(),
}));

vi.mock('@/lib/admin-guard', () => ({
  requireAdmin: async () => ({ session: { userId: 'admin-1', email: 'admin@example.com', role: 'admin' }, response: null }),
}));
vi.mock('@/lib/supabase/server', () => ({
  getServerSupabase: async () => ({
    from: () => ({ select: mocks.select }),
    storage: { from: () => ({ createSignedUrl: mocks.signedUrl }) },
  }),
}));

import { GET } from './route';

function context(id: string) {
  return { params: Promise.resolve({ id }) };
}

describe('admin inquiry attachments API', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns short-lived download links without exposing raw storage paths', async () => {
    const row = {
      id: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
      path: 'inquiries/abc/file.pdf',
      file_name: 'file.pdf',
      mime_type: 'application/pdf',
      size_bytes: 1234,
      created_at: '2026-11-29T12:00:00.000Z',
    };
    mocks.limit.mockResolvedValue({ data: [row], error: null });
    mocks.order.mockReturnValue({ limit: mocks.limit });
    mocks.eq.mockReturnValue({ order: mocks.order });
    mocks.select.mockReturnValue({ eq: mocks.eq });
    mocks.signedUrl.mockResolvedValue({ data: { signedUrl: 'https://example.test/signed' }, error: null });

    const response = await GET(new Request('http://localhost:3100'), context('f47ac10b-58cc-4372-a567-0e02b2c3d479'));
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.data).toEqual([{
      id: row.id,
      file_name: 'file.pdf',
      mime_type: 'application/pdf',
      size_bytes: 1234,
      created_at: row.created_at,
      url: 'https://example.test/signed',
    }]);
    expect(JSON.stringify(body)).not.toContain('inquiries/abc/file.pdf');
    expect(mocks.signedUrl).toHaveBeenCalledWith(row.path, 600, { download: 'file.pdf' });
  });

  it('rejects malformed inquiry ids before querying the database', async () => {
    const response = await GET(new Request('http://localhost:3100'), context('not-a-uuid'));
    expect(response.status).toBe(400);
    expect(mocks.select).not.toHaveBeenCalled();
  });
});
