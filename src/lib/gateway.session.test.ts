import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const state = vi.hoisted(() => ({
  user: null as { id: string; email?: string } | null,
  role: null as string | null,
  authError: null as { message: string } | null,
  profileError: null as { message: string } | null,
  refreshCookies: null as Array<{
    name: string;
    value: string;
    options: Record<string, unknown>;
  }> | null,
}));

vi.mock('@/lib/env', () => ({
  isSupabaseConfigured: () => true,
  supabaseConfig: { url: 'https://mock.supabase.co', anonKey: 'x'.repeat(50) },
}));

vi.mock('@supabase/ssr', () => ({
  createServerClient: (
    _url: string,
    _key: string,
    options: {
      cookies: {
        setAll: (
          cookies: Array<{ name: string; value: string; options: Record<string, unknown> }>,
        ) => void;
      };
    },
  ) => ({
    auth: {
      getUser: async () => {
        if (state.refreshCookies) options.cookies.setAll(state.refreshCookies);
        return { data: { user: state.user }, error: state.authError };
      },
    },
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({
            data: state.role ? { role: state.role } : null,
            error: state.profileError,
          }),
        }),
      }),
    }),
  }),
}));

import { GET as exit } from '@/app/exit/route';
import { ENTRY_COOKIE } from '@/lib/gateway';
import { middleware } from '@/middleware';

const ORIGIN = 'http://localhost:3000';
const location = (response: Response) => response.headers.get('location') ?? '';
const setCookie = (response: Response) => response.headers.get('set-cookie') ?? '';

const freshHeaders = (cookie?: string): Record<string, string> => ({
  ...(cookie ? { cookie } : {}),
  'sec-fetch-dest': 'document',
  'sec-fetch-mode': 'navigate',
  'sec-fetch-site': 'none',
});

const internalHeaders = (cookie?: string): Record<string, string> => ({
  ...(cookie ? { cookie } : {}),
  rsc: '1',
  'next-router-state-tree': '%5B%22%22%5D',
  referer: `${ORIGIN}/`,
  'sec-fetch-dest': 'empty',
  'sec-fetch-mode': 'cors',
  'sec-fetch-site': 'same-origin',
});

const reloadHeaders = (cookie?: string): Record<string, string> => ({
  ...(cookie ? { cookie } : {}),
  referer: `${ORIGIN}/projects`,
  'sec-fetch-dest': 'document',
  'sec-fetch-mode': 'navigate',
  'sec-fetch-site': 'same-origin',
});

describe('welcome gateway with Supabase session validation', () => {
  beforeEach(() => {
    state.user = null;
    state.role = null;
    state.authError = null;
    state.profileError = null;
    state.refreshCookies = null;
  });

  it('always opens a fresh entry at Welcome for authenticated admins and viewers', async () => {
    state.user = { id: 'admin-1', email: 'admin@veyra.test' };
    state.role = 'admin';

    for (const path of ['/', '/projects/aurora', '/admin', '/admin/projects', '/profile']) {
      const response = await middleware(
        new NextRequest(`${ORIGIN}${path}`, {
          headers: freshHeaders(`${ENTRY_COOKIE}=1`),
        }),
      );
      expect(response.status, path).toBe(307);
      expect(location(response), path).toContain('/welcome');
      expect(location(response), path).not.toContain('/login');
    }

    state.role = 'viewer';
    const viewer = await middleware(
      new NextRequest(`${ORIGIN}/projects/aurora`, {
        headers: freshHeaders(`${ENTRY_COOKIE}=1`),
      }),
    );
    expect(location(viewer)).toBe(`${ORIGIN}/welcome?next=%2Fprojects%2Faurora`);
  });

  it('preserves refreshed Supabase cookies when a fresh entry redirects to Welcome', async () => {
    state.user = { id: 'viewer-1', email: 'member@veyra.test' };
    state.role = 'viewer';
    state.refreshCookies = [
      {
        name: 'sb-mock-auth-token',
        value: 'refreshed',
        options: { path: '/', httpOnly: true, sameSite: 'lax' },
      },
    ];

    const response = await middleware(
      new NextRequest(`${ORIGIN}/projects/aurora`, {
        headers: freshHeaders(`${ENTRY_COOKIE}=1`),
      }),
    );
    expect(response.status).toBe(307);
    expect(location(response)).toBe(`${ORIGIN}/welcome?next=%2Fprojects%2Faurora`);
    expect(setCookie(response)).toContain('sb-mock-auth-token=refreshed');
  });

  it('lets internal navigation and reloads through without showing Welcome', async () => {
    state.user = { id: 'admin-1' };
    state.role = 'admin';
    const admin = await middleware(
      new NextRequest(`${ORIGIN}/admin/projects`, {
        headers: internalHeaders(`${ENTRY_COOKIE}=1`),
      }),
    );
    expect(admin.status).toBe(200);
    expect(location(admin)).toBe('');

    state.user = { id: 'viewer-1' };
    state.role = 'viewer';
    const rel = await middleware(
      new NextRequest(`${ORIGIN}/projects/aurora`, {
        headers: reloadHeaders(`${ENTRY_COOKIE}=1`),
      }),
    );
    expect(rel.status).toBe(200);
    expect(location(rel)).toBe('');

    const rsc = await middleware(
      new NextRequest(`${ORIGIN}/about`, {
        headers: internalHeaders(`${ENTRY_COOKIE}=1`),
      }),
    );
    expect(rsc.status).toBe(200);
    expect(location(rsc)).toBe('');
  });

  it('shows Welcome on every repeated fresh visit but not on internal navigation', async () => {
    state.user = { id: 'viewer-1' };
    state.role = 'viewer';
    const cookie = `${ENTRY_COOKIE}=1`;

    for (let visit = 0; visit < 3; visit += 1) {
      const fresh = await middleware(
        new NextRequest(`${ORIGIN}/projects/aurora`, { headers: freshHeaders(cookie) }),
      );
      expect(fresh.status).toBe(307);
      expect(location(fresh)).toBe(`${ORIGIN}/welcome?next=%2Fprojects%2Faurora`);

      const internal = await middleware(
        new NextRequest(`${ORIGIN}/projects/aurora`, { headers: internalHeaders(cookie) }),
      );
      expect(internal.status).toBe(200);
      expect(location(internal)).toBe('');
    }
  });

  it('keeps gated routes closed to internal navigation until /enter issues the pass', async () => {
    state.user = { id: 'viewer-1' };
    state.role = 'viewer';

    const gatedNoPass = await middleware(
      new NextRequest(`${ORIGIN}/projects`, { headers: internalHeaders() }),
    );
    expect(gatedNoPass.status).toBe(307);
    expect(location(gatedNoPass)).toContain('/welcome?next=');

    const enterWithPass = await middleware(
      new NextRequest(`${ORIGIN}/enter?next=%2Fprojects`, { headers: internalHeaders() }),
    );
    expect(enterWithPass.status).toBe(200);
    expect(location(enterWithPass)).toBe('');
  });

  it('does not let an expired or invalid session bypass Login with a gateway pass', async () => {
    state.user = null;
    state.authError = { message: 'invalid JWT' };

    for (const path of ['/', '/projects/aurora', '/admin', '/client/conversations', '/profile']) {
      const response = await middleware(
        new NextRequest(`${ORIGIN}${path}`, {
          headers: internalHeaders(`${ENTRY_COOKIE}=1`),
        }),
      );
      expect(response.status, path).toBe(307);
      expect(location(response), path).toContain('/welcome');
      expect(location(response), path).not.toContain('/login');
      expect(setCookie(response), path).toContain(ENTRY_COOKIE);
      expect(setCookie(response), path).toMatch(/Max-Age=0|Expires=/i);
    }

    const enterResponse = await middleware(
      new NextRequest(`${ORIGIN}/enter?next=%2Fprojects`, {
        headers: internalHeaders(`${ENTRY_COOKIE}=1`),
      }),
    );
    expect(enterResponse.status).toBe(307);
    expect(location(enterResponse)).toBe(`${ORIGIN}/welcome?auth=required&next=%2Fprojects`);
    expect(setCookie(enterResponse)).toContain(ENTRY_COOKIE);
  });

  it('clears the entry preference on logout and requires authentication afterward', async () => {
    const exitResponse = await exit(new NextRequest(`${ORIGIN}/exit`));
    expect(location(exitResponse)).toBe(`${ORIGIN}/welcome`);
    expect(setCookie(exitResponse)).toContain(ENTRY_COOKIE);
    expect(setCookie(exitResponse)).toMatch(/Max-Age=0|Expires=/i);

    state.user = null;
    const fresh = await middleware(
      new NextRequest(`${ORIGIN}/`, {
        headers: freshHeaders(`${ENTRY_COOKIE}=1`),
      }),
    );
    expect(fresh.status).toBe(307);
    expect(location(fresh)).toBe(`${ORIGIN}/welcome`);

    const internal = await middleware(
      new NextRequest(`${ORIGIN}/projects`, {
        headers: internalHeaders(`${ENTRY_COOKIE}=1`),
      }),
    );
    expect(internal.status).toBe(307);
    expect(location(internal)).toContain('/welcome');
    expect(setCookie(internal)).toContain(ENTRY_COOKIE);
  });

  it('never accepts a forged gateway cookie as authentication or authorization', async () => {
    state.user = null;

    for (const path of ['/projects', '/admin', '/client/conversations', '/profile']) {
      const response = await middleware(
        new NextRequest(`${ORIGIN}${path}`, {
          headers: internalHeaders(`${ENTRY_COOKIE}=forged`),
        }),
      );
      expect(response.status, path).toBe(307);
      expect(location(response), path).toContain('/welcome');
      expect(setCookie(response), path).toContain(ENTRY_COOKIE);
    }

    const enterForged = await middleware(
      new NextRequest(`${ORIGIN}/enter?next=%2Fadmin`, {
        headers: internalHeaders(`${ENTRY_COOKIE}=forged`),
      }),
    );
    expect(location(enterForged)).toBe(`${ORIGIN}/welcome?auth=required`);

    state.user = { id: 'viewer-1' };
    state.role = 'viewer';
    const viewerAdmin = await middleware(
      new NextRequest(`${ORIGIN}/admin`, {
        headers: internalHeaders(`${ENTRY_COOKIE}=forged`),
      }),
    );
    expect(location(viewerAdmin)).toContain('/admin/login?error=unauthorized');

    const viewerClient = await middleware(
      new NextRequest(`${ORIGIN}/client/conversations`, {
        headers: internalHeaders(`${ENTRY_COOKIE}=forged`),
      }),
    );
    expect(location(viewerClient)).toContain('/login?error=workspace-pending');
  });

  it('clears a stale entry preference when an unauthenticated visitor opens Welcome or Login', async () => {
    state.user = null;
    state.authError = { message: 'expired' };

    for (const path of ['/welcome', '/login']) {
      const response = await middleware(
        new NextRequest(`${ORIGIN}${path}`, {
          headers: freshHeaders(`${ENTRY_COOKIE}=1`),
        }),
      );
      expect(response.status, path).toBe(200);
      expect(setCookie(response), path).toContain(ENTRY_COOKIE);
      expect(setCookie(response), path).toMatch(/Max-Age=0|Expires=/i);
    }
  });
});
