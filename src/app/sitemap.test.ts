import { describe, expect, it, vi } from 'vitest';

vi.mock('react', async () => {
  const actual = await vi.importActual<typeof import('react')>('react');
  return { ...actual, cache: (fn: unknown) => fn };
});

describe('sitemap configuration', () => {
  it('uses canonical /blog URLs and omits legacy /insights routes', async () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', '');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', '');
    const { default: sitemap } = await import('./sitemap');
    const entries = await sitemap();
    const urls = entries.map((entry) => entry.url);
    expect(urls).toContain('https://veyra-studio-phi.vercel.app/welcome');
    expect(urls).toContain('https://veyra-studio-phi.vercel.app/blog');
    expect(urls).toContain('https://veyra-studio-phi.vercel.app/cookies');
    expect(urls).toContain('https://veyra-studio-phi.vercel.app/data-requests');
    expect(urls).not.toContain('https://veyra-studio-phi.vercel.app/');
    expect(urls.some((url) => url.includes('/insights'))).toBe(false);
    expect(urls.every((url) => url.startsWith('https://veyra-studio-phi.vercel.app/'))).toBe(true);
    vi.unstubAllEnvs();
  });
});
