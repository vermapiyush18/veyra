import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { middleware } from '@/middleware';
import { GET as exit } from '@/app/exit/route';
import {
  ENTRY_COOKIE,
  ENTRY_MAX_AGE_SECONDS,
  entryDestinationForRole,
  isFreshWebsiteEntry,
  safeEntryDestination,
  safeWelcomeReturn,
  welcomeUrlForDestination,
} from '@/lib/gateway';

const ORIGIN = 'http://localhost:3000';
const location = (response: Response) => response.headers.get('location') ?? '';

describe('welcome gateway routing', () => {
  it('sends a fresh root request to the Welcome page', async () => {
    const response = await middleware(new NextRequest(`${ORIGIN}/`));
    expect(response.status).toBe(307);
    expect(location(response)).toBe(`${ORIGIN}/welcome`);
  });

  it('preserves a safe public destination as the next parameter', async () => {
    const response = await middleware(new NextRequest(`${ORIGIN}/projects/aurora?year=2026`));
    expect(location(response)).toContain('/welcome?next=');
    expect(decodeURIComponent(location(response))).toContain('/projects/aurora?year=2026');
  });

  it('never accepts the gateway cookie alone as authentication', async () => {
    const request = new NextRequest(`${ORIGIN}/`, { headers: { cookie: `${ENTRY_COOKIE}=1` } });
    const response = await middleware(request);
    // With no verified Supabase user available, the pass is rejected and the
    // visitor is returned to Welcome.
    expect(response.status).toBe(307);
    expect(location(response)).toBe(`${ORIGIN}/welcome`);
    expect(response.headers.get('set-cookie') ?? '').toContain(ENTRY_COOKIE);
  });

  it('requires authentication before /enter can issue a gateway pass', async () => {
    const response = await middleware(new NextRequest(`${ORIGIN}/enter?next=%2Fprojects`));
    expect(response.status).toBe(307);
    expect(location(response)).toBe(`${ORIGIN}/welcome?auth=required&next=%2Fprojects`);
  });

  it('never gates login, auth callbacks or API routes', async () => {
    for (const path of ['/login', '/auth/callback', '/api/inquiries', '/welcome']) {
      const response = await middleware(new NextRequest(`${ORIGIN}${path}`));
      expect(response.status, path).not.toBe(307);
    }
  });

  it('keeps protected routes behind their own access control', async () => {
    const response = await middleware(new NextRequest(`${ORIGIN}/admin`));
    expect(location(response)).toContain('/welcome');
  });

  it('clears the entry pass when a protected route has no verified session', async () => {
    const request = new NextRequest(`${ORIGIN}/admin`, {
      headers: { cookie: `${ENTRY_COOKIE}=1` },
    });
    const response = await middleware(request);
    expect(location(response)).toContain('/welcome');
    expect(response.headers.get('set-cookie') ?? '').toContain(ENTRY_COOKIE);
  });

  it('always sends a fresh website entry to Welcome, even with an entry pass', async () => {
    const request = new NextRequest(`${ORIGIN}/projects/aurora`, {
      headers: {
        cookie: `${ENTRY_COOKIE}=1`,
        'sec-fetch-dest': 'document',
        'sec-fetch-mode': 'navigate',
        'sec-fetch-site': 'none',
      },
    });
    const response = await middleware(request);
    expect(response.status).toBe(307);
    expect(location(response)).toBe(`${ORIGIN}/welcome?next=%2Fprojects%2Faurora`);
  });

  it('keeps internal navigation behind session validation, never the pass alone', async () => {
    const request = new NextRequest(`${ORIGIN}/projects`, {
      headers: {
        cookie: `${ENTRY_COOKIE}=1`,
        rsc: '1',
        'next-router-state-tree': '%5B%22%22%5D',
        referer: `${ORIGIN}/`,
        'sec-fetch-dest': 'empty',
        'sec-fetch-mode': 'cors',
        'sec-fetch-site': 'same-origin',
      },
    });
    const response = await middleware(request);
    expect(response.status).toBe(307);
    expect(location(response)).toContain('/welcome?next=');
    expect(response.headers.get('set-cookie') ?? '').toContain(ENTRY_COOKIE);
  });
});

describe('gateway destination helpers', () => {
  it('keeps only safe public website destinations', () => {
    expect(safeEntryDestination('/projects/aurora?year=2026')).toBe('/projects/aurora?year=2026');
    expect(safeEntryDestination('/')).toBe('/');
    expect(safeEntryDestination(null)).toBe('/');
    for (const hostile of [
      'https://evil.example',
      '//evil.example',
      '/\\evil.example',
      '/admin',
      '/client/conversations',
      '/profile',
      '/api/inquiries',
      '/welcome',
      '/login?mode=signup',
      '/auth/callback',
      '/enter',
      '/exit',
    ]) {
      expect(safeEntryDestination(hostile), hostile).toBe('/');
    }
  });

  it('builds safe welcome URLs', () => {
    expect(welcomeUrlForDestination('/')).toBe('/welcome');
    expect(welcomeUrlForDestination('/projects/aurora?year=2026')).toBe(
      '/welcome?next=%2Fprojects%2Faurora%3Fyear%3D2026',
    );
    expect(welcomeUrlForDestination('/admin')).toBe('/welcome');
  });

  it('validates post-authentication returns to Welcome', () => {
    expect(safeWelcomeReturn('/welcome')).toBe('/welcome');
    expect(safeWelcomeReturn('/welcome?next=%2Fprojects%2Faurora')).toBe('/welcome?next=%2Fprojects%2Faurora');
    expect(safeWelcomeReturn('/welcome?next=%2Fadmin')).toBe('/welcome');
    expect(safeWelcomeReturn('/welcome?next=https%3A%2F%2Fevil.example')).toBe('/welcome');
    expect(safeWelcomeReturn('/welcome/evil')).toBeNull();
    expect(safeWelcomeReturn('/projects')).toBeNull();
    expect(safeWelcomeReturn('//evil.example/welcome')).toBeNull();
    expect(safeWelcomeReturn(null)).toBeNull();
  });

  it('routes authenticated roles to their authorised destination', () => {
    expect(ENTRY_MAX_AGE_SECONDS).toBe(1_296_000);
    expect(entryDestinationForRole('admin', '/projects')).toBe('/admin');
    expect(entryDestinationForRole('editor', '/projects')).toBe('/admin');
    expect(entryDestinationForRole('client', '/projects')).toBe('/client/conversations');
    expect(entryDestinationForRole('viewer', '/projects/aurora?year=2026')).toBe('/projects/aurora?year=2026');
    expect(entryDestinationForRole('viewer', '/admin')).toBe('/');
    expect(entryDestinationForRole('viewer', '/client/conversations')).toBe('/');
    expect(entryDestinationForRole(null, 'https://evil.example')).toBe('/');
  });

  it('detects fresh entries versus internal navigation', () => {
    const request = (headers: Record<string, string>) => new NextRequest(`${ORIGIN}/`, { headers });

    expect(isFreshWebsiteEntry(request({}))).toBe(true);
    expect(
      isFreshWebsiteEntry(
        request({
          'sec-fetch-dest': 'document',
          'sec-fetch-mode': 'navigate',
          'sec-fetch-site': 'none',
        }),
      ),
    ).toBe(true);
    expect(
      isFreshWebsiteEntry(
        request({
          referer: 'https://search.example/',
          'sec-fetch-dest': 'document',
          'sec-fetch-mode': 'navigate',
          'sec-fetch-site': 'cross-site',
        }),
      ),
    ).toBe(true);

    expect(
      isFreshWebsiteEntry(
        request({
          referer: `${ORIGIN}/about`,
          'sec-fetch-dest': 'document',
          'sec-fetch-mode': 'navigate',
          'sec-fetch-site': 'same-origin',
        }),
      ),
    ).toBe(false);
    expect(
      isFreshWebsiteEntry(
        request({
          referer: `${ORIGIN}/about`,
          'sec-fetch-dest': 'document',
          'sec-fetch-mode': 'navigate',
          'sec-fetch-site': 'none',
        }),
      ),
    ).toBe(false);
    expect(
      isFreshWebsiteEntry(
        request({
          rsc: '1',
          'sec-fetch-dest': 'empty',
          'sec-fetch-mode': 'cors',
          'sec-fetch-site': 'same-origin',
        }),
      ),
    ).toBe(false);
  });
});

describe('gateway exit route', () => {
  it('clears the gateway cookie on exit and returns to welcome', async () => {
    const response = await exit(new NextRequest(`${ORIGIN}/exit`));
    expect(location(response)).toBe(`${ORIGIN}/welcome`);
    const cookie = response.headers.get('set-cookie') ?? '';
    expect(cookie.toLowerCase()).toContain('veyra_access=');
    expect(cookie).toMatch(/Max-Age=0|Expires=/i);
  });
});
