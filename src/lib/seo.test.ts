import { describe, expect, it, vi } from 'vitest';

describe('SEO helpers', () => {
  it('builds absolute canonical metadata and escapes JSON-LD', async () => {
    vi.resetModules();
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://veyra.example');
    vi.stubEnv('VERCEL_URL', '');
    const { createMetadata, jsonLd } = await import('./seo');
    const { DEFAULT_SETTINGS } = await import('./defaults');
    const metadata = createMetadata(DEFAULT_SETTINGS, { title: 'Work', path: '/projects' });
    expect(metadata.alternates?.canonical).toBe('https://veyra.example/projects');
    expect(metadata.openGraph?.url).toBe('https://veyra.example/projects');
    expect(metadata.openGraph?.images).toEqual([
      { url: 'https://veyra.example/og-veyra.png', width: 1200, height: 630, alt: 'Veyra STUDIO — Veyra Studio by Jashan and Piyush' },
    ]);
    expect(metadata.twitter?.images).toEqual(['https://veyra.example/og-veyra.png']);
    expect(jsonLd({ name: '</script><script>alert(1)</script>' })).not.toContain('<script>');
    vi.unstubAllEnvs();
  });

  it('falls back to VERCEL_URL when NEXT_PUBLIC_SITE_URL is blank', async () => {
    vi.resetModules();
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', '   ');
    vi.stubEnv('VERCEL_URL', 'preview.example');
    const { SITE_URL } = await import('./env');
    expect(SITE_URL).toBe('https://preview.example');
    vi.unstubAllEnvs();
    vi.resetModules();
  });
});
