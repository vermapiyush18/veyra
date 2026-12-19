import type { Metadata } from 'next';
import type { SiteSettings } from './types';
import { BRAND_NAME, SITE_URL } from './env';
import { publicMediaUrl } from './media';

export const FALLBACK_OG_IMAGE = '/og-veyra.png';

export function jsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
}

function normalizeBrand(value: string | null | undefined): string {
  const v = (value ?? '').trim();
  if (!v) return BRAND_NAME;
  // Normalize common casing/variants to the brand users search for.
  if (/^veyra(\s*studio)?$/i.test(v)) return v.replace(/veyra/i, 'Veyra');
  return v;
}

export function createMetadata(
  settings: SiteSettings,
  options: {
    title?: string;
    description?: string;
    path?: string;
    image?: string | null;
    type?: 'website' | 'article';
    noIndex?: boolean;
    canonical?: boolean;
  } = {},
): Metadata {
  const title = options.title ? `${options.title} — ${settings.studio_name}` : settings.seo_title || settings.studio_name;
  const brand = normalizeBrand(settings.studio_name);
  const description = options.description || settings.seo_description || settings.description;
  const path = options.path ?? '/';
  const canonical = options.canonical === false ? undefined : `${SITE_URL}${path}`;
  const rawImage =
    publicMediaUrl(options.image || settings.og_image_path || undefined, 'site-assets') ?? FALLBACK_OG_IMAGE;
  const image = /^https?:\/\//i.test(rawImage) ? rawImage : new URL(rawImage, SITE_URL).toString();
  const keywords = Array.from(
    new Set(
      [
        'Veyra',
        'Veyra Studio',
        brand,
        `${brand} studio`,
        'Veyra Studio by Jashan And Piyush',
        'Veyra by Jashan and Piyush',
        'Jashan and Piyush Veyra Studio',
        'Veyra digital studio',
        'Veyra web design',
        'Veyra web development',
        'Veyra creative studio',
        'Veyra India',
        'digital product studio',
        'web design studio',
        'Next.js studio',
      ].filter(Boolean),
    ),
  );

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    applicationName: brand,
    keywords,
    authors: [
      { name: 'Jashan', url: SITE_URL },
      { name: 'Piyush', url: SITE_URL },
      { name: brand, url: SITE_URL },
    ],
    creator: 'Jashan and Piyush',
    publisher: brand,
    category: 'technology',
    alternates: canonical ? { canonical } : undefined,
    robots: options.noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 } },
    openGraph: {
      type: options.type ?? 'website',
      title,
      description,
      url: canonical,
      siteName: brand || 'Veyra Studio',
      locale: 'en_IN',
      images: [{ url: image, width: 1200, height: 630, alt: `${brand} — Veyra Studio by Jashan and Piyush` }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
      creator: '@veyra',
    },
    other: {
      'apple-mobile-web-app-title': brand,
    },
  };
}
