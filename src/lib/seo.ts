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
  const brand = normalizeBrand(settings.studio_name);
  const siteTitle = normalizeBrand(settings.seo_title) || `${brand} — Creative digital studio`;
  const rawTitle = options.title?.trim();
  const title = rawTitle
    ? /veyra/i.test(rawTitle)
      ? rawTitle
      : `${rawTitle} | ${brand}`
    : siteTitle;
  const description = options.description || settings.seo_description || settings.description;
  const path = options.path ?? '/';
  const canonical = options.canonical === false ? undefined : `${SITE_URL}${path}`;
  const image =
    publicMediaUrl(options.image || settings.og_image_path || undefined, 'site-assets') ?? FALLBACK_OG_IMAGE;
  const keywords = Array.from(
    new Set(
      [
        'Veyra',
        brand,
        `${brand} studio`,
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
    authors: [{ name: brand, url: SITE_URL }],
    creator: brand,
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
      siteName: brand,
      locale: 'en_IN',
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
    other: {
      'apple-mobile-web-app-title': brand,
    },
  };
}
