import { describe, expect, it, vi } from 'vitest';

describe('SEO helpers', () => {
  it('builds absolute canonical metadata and branded OG/Twitter image by default', async () => {
    vi.resetModules();
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://veyra.example');
    vi.stubEnv('VERCEL_URL', '');
    const { createMetadata, jsonLd } = await import('./seo');
    const { DEFAULT_SETTINGS } = await import('./defaults');
    const metadata = createMetadata(DEFAULT_SETTINGS, { title: 'Work', path: '/projects' });

    expect(metadata.alternates?.canonical).toBe('https://veyra.example/projects');
    expect(metadata.openGraph?.url).toBe('https://veyra.example/projects');
    expect(metadata.openGraph?.images).toEqual([
      {
        url: 'https://veyra.example/og-welcome.jpg?v=20260410',
        secureUrl: 'https://veyra.example/og-welcome.jpg?v=20260410',
        width: 1200,
        height: 630,
        alt: 'Veyra Studio by Jashan and Piyush — We engineer what comes next',
        type: 'image/jpeg',
      },
    ]);
    expect(metadata.twitter).toMatchObject({ card: 'summary_large_image' });
    expect(metadata.twitter?.images).toEqual(['https://veyra.example/og-welcome.jpg?v=20260410']);
    expect(jsonLd({ name: '</script><script>alert(1)</script>' })).not.toContain('<script>');
    vi.unstubAllEnvs();
  });

  it('uses an absolute custom social image when provided', async () => {
    vi.resetModules();
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://veyra.example');
    vi.stubEnv('VERCEL_URL', '');
    const { createMetadata } = await import('./seo');
    const { DEFAULT_SETTINGS } = await import('./defaults');
    const metadata = createMetadata(DEFAULT_SETTINGS, { title: 'Work', path: '/projects', image: '/og-veyra.png' });

    expect(metadata.openGraph?.images).toEqual([
      {
        url: 'https://veyra.example/og-veyra.png',
        secureUrl: 'https://veyra.example/og-veyra.png',
        width: 1200,
        height: 630,
        alt: 'Work — Veyra Studio',
        type: 'image/png',
      },
    ]);
    expect(metadata.twitter?.images).toEqual(['https://veyra.example/og-veyra.png']);
    vi.unstubAllEnvs();
  });

  it('uses the coded canonical site URL by default when env is blank', async () => {
    vi.resetModules();
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', '   ');
    vi.stubEnv('VERCEL_URL', 'preview.example');
    const { SITE_URL, DEFAULT_SITE_URL } = await import('./env');
    expect(DEFAULT_SITE_URL).toBe('https://veyra-studio-phi.vercel.app');
    expect(SITE_URL).toBe('https://veyra-studio-phi.vercel.app');
    vi.unstubAllEnvs();
    vi.resetModules();
  });
});
