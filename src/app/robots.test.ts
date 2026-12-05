import { describe, expect, it, vi } from 'vitest';

describe('robots configuration', () => {
  it('publishes the sitemap and blocks private app surfaces', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://veyra.example');
    const { default: robots } = await import('./robots');
    const output = robots();
    expect(output.sitemap).toBe('https://veyra.example/sitemap.xml');
    expect(output.rules).toEqual([{ userAgent: '*', allow: '/', disallow: ['/admin/', '/api/', '/client/', '/auth/'] }]);
    vi.unstubAllEnvs();
  });
});
