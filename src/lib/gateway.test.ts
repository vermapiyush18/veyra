import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { middleware } from '@/middleware';
import { GET as exit } from '@/app/exit/route';
import { ENTRY_COOKIE, safeEntryDestination, safeWelcomeReturn, welcomeUrlForDestination } from '@/lib/gateway';

const ORIGIN = 'http://localhost:3000';
const location = (response: Response) => response.headers.get('location') ?? '';

describe('welcome gateway routing', () => {
  it('sends a fresh root request to the Welcome page', async () => {
    const response = await middleware(new NextRequest(`${ORIGIN}/`));
    expect(response.status).toBe(307);
    expect(location(response)).toBe(`${ORIGIN}/welcome`);
  });

  it('keeps the welcome redirect stable for root requests', async () => {
    const response = await middleware(new NextRequest(`${ORIGIN}/?next=ignored`));
    expect(response.status).toBe(307);
    expect(location(response)).toContain(`${ORIGIN}/welcome`);
  });

  it('allows a root request that already has the gateway cookie through session handling', async () => {
    const request = new NextRequest(`${ORIGIN}/`, { headers: { cookie: `${ENTRY_COOKIE}=1` } });
    const response = await middleware(request);
    expect(response.status).not.toBe(307);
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

  it('accepts only a safe return to Welcome after sign-in', () => {
    expect(safeWelcomeReturn('/welcome')).toBe('/welcome');
    expect(safeWelcomeReturn('/welcome?next=%2Fprojects%2Faurora%3Fyear%3D2026')).toBe(
      '/welcome?next=%2Fprojects%2Faurora%3Fyear%3D2026',
    );
    expect(safeWelcomeReturn('/welcome?next=%2Fadmin')).toBe('/welcome');
    expect(safeWelcomeReturn('/admin')).toBeNull();
    expect(safeWelcomeReturn('https://evil.example')).toBeNull();
  });
});

describe('gateway exit', () => {
  it('clears the entry pass and returns to Welcome', async () => {
    const response = await exit(new NextRequest(`${ORIGIN}/exit`));
    expect(response.status).toBe(307);
    expect(location(response)).toBe(`${ORIGIN}/welcome`);
    expect(response.headers.get('set-cookie') ?? '').toContain(`${ENTRY_COOKIE}=`);
  });
});
