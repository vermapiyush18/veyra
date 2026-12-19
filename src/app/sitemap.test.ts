import { describe, expect, it, vi } from 'vitest';

vi.mock('react', async () => {
  const actual = await vi.importActual<typeof import('react')>('react');
  return { ...actual, cache: (fn: unknown) => fn };
});

describe('sitemap configuration', () => {
  it('uses canonical /blog URLs and omits legacy /insights routes', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://veyra.example');
    vi.stubEnv('VERCEL_URL', '');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', '');
    const { default: sitemap } = await import('./sitemap');
    const entries = await sitemap();
    const urls = entries.map((entry) => entry.url);
    expect(urls).toContain('https://veyra.example/welcome');
    expect(urls).toContain('https://veyra.example/blog');
    expect(urls).toContain('https://veyra.example/cookies');
    expect(urls).toContain('https://veyra.example/data-requests');
    expect(urls).not.toContain('https://veyra.example/');
    expect(urls.some((url) => url.includes('/insights'))).toBe(false);
    expect(urls.every((url) => url.startsWith('https://veyra.example/'))).toBe(true);
    vi.unstubAllEnvs();
  });
});
