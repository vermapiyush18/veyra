import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const mocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  getServerSupabase: vi.fn(),
}));

vi.mock('@/lib/supabase/server', () => ({
  getServerSupabase: mocks.getServerSupabase,
}));

import { GET as enter } from '@/app/enter/route';

const ORIGIN = 'http://localhost:3000';
const location = (response: Response) => response.headers.get('location') ?? '';

describe('/enter gateway pass', () => {
  beforeEach(() => {
    mocks.getUser.mockReset();
    mocks.getServerSupabase.mockReset();
    mocks.getServerSupabase.mockResolvedValue({
      auth: { getUser: mocks.getUser },
    });
    mocks.getUser.mockResolvedValue({ data: { user: { id: 'user-1' } }, error: null });
  });

  it('sets a session-scoped httpOnly gateway cookie for an authenticated user', async () => {
    const response = await enter(new NextRequest(`${ORIGIN}/enter?next=%2Fprojects`));
    expect(response.status).toBe(307);
    expect(location(response)).toBe(`${ORIGIN}/projects`);
    const cookie = response.headers.get('set-cookie') ?? '';
    expect(cookie).toContain('veyra_access=1');
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('Path=/');
    expect(cookie.toLowerCase()).toContain('samesite=lax');
    expect(cookie).not.toMatch(/Max-Age|Expires/i);
  });

  it('rejects open redirects and non-public destinations', async () => {
    const forbidden = [
      'https%3A%2F%2Fevil.example',
      '%2F%2Fevil.example',
      '%2Fadmin',
      '%2Fclient',
      '%2Fprofile',
      '%2Fapi%2Finquiries',
      '%2Fwelcome',
      '%2Flogin%3Fmode%3Dsignup',
    ];
    for (const next of forbidden) {
      const response = await enter(new NextRequest(`${ORIGIN}/enter?next=${next}`));
      expect(location(response), next).toBe(`${ORIGIN}/`);
    }
  });

  it('refuses a gateway pass without a Supabase user', async () => {
    mocks.getUser.mockResolvedValue({ data: { user: null }, error: null });
    const response = await enter(new NextRequest(`${ORIGIN}/enter?next=%2Fprojects`));
    expect(response.status).toBe(307);
    expect(location(response)).toBe(`${ORIGIN}/welcome?auth=required&next=%2Fprojects`);
    const cookie = response.headers.get('set-cookie') ?? '';
    expect(cookie).not.toContain('veyra_access=1');
    expect(cookie).toMatch(/Max-Age=0|Expires=/i);
  });

  it('refuses a gateway pass when Supabase auth errors or is unavailable', async () => {
    mocks.getUser.mockResolvedValue({ data: { user: null }, error: { message: 'invalid token' } });
    const errored = await enter(new NextRequest(`${ORIGIN}/enter`));
    expect(location(errored)).toBe(`${ORIGIN}/welcome?auth=required`);

    mocks.getServerSupabase.mockResolvedValue(null);
    const unconfigured = await enter(new NextRequest(`${ORIGIN}/enter`));
    expect(location(unconfigured)).toBe(`${ORIGIN}/welcome?auth=required`);
  });
});
