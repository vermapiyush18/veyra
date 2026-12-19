import { describe, expect, it } from 'vitest';

describe('robots configuration', () => {
  it('publishes the sitemap and blocks private app surfaces', async () => {
    const { default: robots } = await import('./robots');
    const output = robots();
    expect(output.sitemap).toBe('https://veyra-studio-phi.vercel.app/sitemap.xml');
    expect(output.rules).toEqual([{ userAgent: '*', allow: '/', disallow: ['/admin/', '/api/', '/client/', '/auth/'] }]);
  });
});
