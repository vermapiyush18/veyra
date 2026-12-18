import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const mocks = vi.hoisted(() => ({
  getUser: vi.fn(),
  getServerSupabase: vi.fn(),
  from: vi.fn(),
  select: vi.fn(),
  eq: vi.fn(),
  maybeSingle: vi.fn(),
}));

vi.mock('@/lib/supabase/server', () => ({
  getServerSupabase: mocks.getServerSupabase,
}));

import { GET as enter } from '@/app/enter/route';
import { ENTRY_MAX_AGE_SECONDS } from '@/lib/gateway';

const ORIGIN = 'http://localhost:3000';
const location = (response: Response) => response.headers.get('location') ?? '';

describe('/enter gateway pass', () => {
  beforeEach(() => {
    mocks.getUser.mockReset();
    mocks.getServerSupabase.mockReset();
    mocks.from.mockReset();
    mocks.select.mockReset();
    mocks.eq.mockReset();
    mocks.maybeSingle.mockReset();

    mocks.maybeSingle.mockResolvedValue({ data: { role: 'admin' }, error: null });
    mocks.eq.mockReturnValue({ maybeSingle: mocks.maybeSingle });
    mocks.select.mockReturnValue({ eq: mocks.eq });
    mocks.from.mockReturnValue({ select: mocks.select });
    mocks.getServerSupabase.mockResolvedValue({
      auth: { getUser: mocks.getUser },
      from: mocks.from,
    });
    mocks.getUser.mockResolvedValue({ data: { user: { id: 'user-1' } }, error: null });
  });

  it('sets a 15-day httpOnly gateway cookie and sends studio roles to the admin dashboard', async () => {
    const response = await enter(new NextRequest(`${ORIGIN}/enter?next=%2Fprojects`));
    expect(response.status).toBe(307);
    expect(location(response)).toBe(`${ORIGIN}/admin`);
    const cookie = response.headers.get('set-cookie') ?? '';
    expect(cookie).toContain('veyra_access=1');
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('Path=/');
    expect(cookie.toLowerCase()).toContain('samesite=lax');
    expect(cookie).toMatch(new RegExp(`Max-Age=${ENTRY_MAX_AGE_SECONDS}`, 'i'));
    expect(ENTRY_MAX_AGE_SECONDS).toBe(15 * 24 * 60 * 60);
  });

  it('sends editors to the admin dashboard and clients to the client workspace', async () => {
    mocks.maybeSingle.mockResolvedValue({ data: { role: 'editor' }, error: null });
    const editor = await enter(new NextRequest(`${ORIGIN}/enter`));
    expect(location(editor)).toBe(`${ORIGIN}/admin`);

    mocks.maybeSingle.mockResolvedValue({ data: { role: 'client' }, error: null });
    const client = await enter(new NextRequest(`${ORIGIN}/enter?next=%2Fprojects`));
    expect(location(client)).toBe(`${ORIGIN}/client/conversations`);
  });

  it('keeps viewers on a safe public destination without granting workspace access', async () => {
    mocks.maybeSingle.mockResolvedValue({ data: { role: 'viewer' }, error: null });
    const projects = await enter(
      new NextRequest(`${ORIGIN}/enter?next=%2Fprojects%2Faurora%3Fyear%3D2026`),
    );
    expect(location(projects)).toBe(`${ORIGIN}/projects/aurora?year=2026`);

    const admin = await enter(new NextRequest(`${ORIGIN}/enter?next=%2Fadmin`));
    expect(location(admin)).toBe(`${ORIGIN}/`);

    mocks.maybeSingle.mockResolvedValue({ data: null, error: { message: 'profile unavailable' } });
    const failedLookup = await enter(new NextRequest(`${ORIGIN}/enter?next=%2Fprojects`));
    expect(location(failedLookup)).toBe(`${ORIGIN}/projects`);
  });

  it('rejects open redirects and non-public destinations for viewers', async () => {
    mocks.maybeSingle.mockResolvedValue({ data: { role: 'viewer' }, error: null });
    const forbidden = [
      'https%3A%2F%2Fevil.example',
      '%2F%2Fevil.example',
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
    expect(mocks.from).not.toHaveBeenCalled();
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
