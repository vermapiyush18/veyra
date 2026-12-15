import type { Metadata } from 'next';
import type { SiteSettings } from './types';
import { SITE_URL } from './env';
import { publicMediaUrl } from './media';

export const FALLBACK_OG_IMAGE = '/og-veyra.png';

export function jsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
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
  const description = options.description || settings.seo_description || settings.description;
  const path = options.path ?? '/';
  const canonical = options.canonical === false ? undefined : `${SITE_URL}${path}`;
  const image =
    publicMediaUrl(options.image || settings.og_image_path || undefined, 'site-assets') ?? FALLBACK_OG_IMAGE;

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: canonical ? { canonical } : undefined,
    robots: options.noIndex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      type: options.type ?? 'website',
      title,
      description,
      url: canonical,
      siteName: settings.studio_name,
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
    },
  };
}
