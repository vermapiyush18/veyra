import { describe, expect, it, vi } from 'vitest';

describe('SEO helpers', () => {
  it('builds absolute canonical metadata and branded OG/Twitter image by default', async () => {
    vi.resetModules();
    const { createMetadata, jsonLd } = await import('./seo');
    const { DEFAULT_SETTINGS } = await import('./defaults');
    const { SITE_URL } = await import('./env');

    const metadata = createMetadata(DEFAULT_SETTINGS, { title: 'Work', path: '/projects' });

    expect(SITE_URL).toBe('https://veyra-studio-phi.vercel.app');
    expect(metadata.alternates?.canonical).toBe('https://veyra-studio-phi.vercel.app/projects');
    expect(metadata.openGraph?.url).toBe('https://veyra-studio-phi.vercel.app/projects');
    expect(metadata.openGraph?.images).toEqual([
      {
        url: 'https://veyra-studio-phi.vercel.app/og-welcome.jpg?v=20260410',
        secureUrl: 'https://veyra-studio-phi.vercel.app/og-welcome.jpg?v=20260410',
        width: 1200,
        height: 630,
        alt: 'Veyra Studio by Jashan and Piyush — We engineer what comes next',
        type: 'image/jpeg',
      },
    ]);
    expect(metadata.twitter).toMatchObject({ card: 'summary_large_image' });
    expect(metadata.twitter?.images).toEqual(['https://veyra-studio-phi.vercel.app/og-welcome.jpg?v=20260410']);
    expect(jsonLd({ name: '</script><script>alert(1)</script>' })).not.toContain('<script>');
  });

  it('uses an absolute custom social image when provided', async () => {
    vi.resetModules();
    const { createMetadata } = await import('./seo');
    const { DEFAULT_SETTINGS } = await import('./defaults');
    const metadata = createMetadata(DEFAULT_SETTINGS, { title: 'Work', path: '/projects', image: '/og-veyra.png' });

    expect(metadata.openGraph?.images).toEqual([
      {
        url: 'https://veyra-studio-phi.vercel.app/og-veyra.png',
        secureUrl: 'https://veyra-studio-phi.vercel.app/og-veyra.png',
        width: 1200,
        height: 630,
        alt: 'Work — Veyra Studio',
        type: 'image/png',
      },
    ]);
    expect(metadata.twitter?.images).toEqual(['https://veyra-studio-phi.vercel.app/og-veyra.png']);
  });
});
