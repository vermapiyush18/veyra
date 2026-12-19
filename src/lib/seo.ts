import type { Metadata } from 'next';
import type { SiteSettings } from './types';
import { BRAND_NAME, SITE_URL } from './env';
import { publicMediaUrl } from './media';

/**
 * Default branded social preview image (served from /public).
 * JPG is primary for WhatsApp/link-preview compatibility (small file, widely supported).
 * A version query is included to bust stale social caches when the image changes.
 */
export const OG_IMAGE_VERSION = '20260410';
export const DEFAULT_OG_IMAGE_PATH = `/og-welcome.jpg?v=${OG_IMAGE_VERSION}`;
export const DEFAULT_OG_IMAGE_PNG_PATH = `/og-welcome.png?v=${OG_IMAGE_VERSION}`;
export const DEFAULT_OG_IMAGE_ALT = 'Veyra Studio by Jashan and Piyush — We engineer what comes next';
export const DEFAULT_OG_IMAGE_WIDTH = 1200;
export const DEFAULT_OG_IMAGE_HEIGHT = 630;

export function jsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
}

function normalizeBrand(value: string | null | undefined): string {
  const v = (value ?? '').trim();
  if (!v) return 'Veyra Studio';
  if (/^veyra\s*studio$/i.test(v)) return 'Veyra Studio';
  if (/^veyra$/i.test(v)) return 'Veyra';
  return v;
}

export function absoluteUrl(value: string): string {
  if (/^https?:\/\//i.test(value)) return value;
  return new URL(value.startsWith('/') ? value : `/${value}`, SITE_URL).toString();
}

function resolveSocialImage(
  customImage: string | null | undefined,
  settings: SiteSettings,
): { url: string; width: number; height: number; type: 'image/jpeg' | 'image/png' } {
  // Per-page custom image (project cover, blog cover, team avatar, etc.)
  const pageImage = customImage ? publicMediaUrl(customImage, 'site-assets') : null;
  if (pageImage) {
    const url = absoluteUrl(pageImage);
    const isPng = /\.png($|\?)/i.test(url);
    return {
      url,
      width: DEFAULT_OG_IMAGE_WIDTH,
      height: DEFAULT_OG_IMAGE_HEIGHT,
      type: isPng ? 'image/png' : 'image/jpeg',
    };
  }

  // Site-wide override from settings, then the branded default.
  const siteImage = publicMediaUrl(settings.og_image_path || undefined, 'site-assets');
  if (siteImage) {
    const url = absoluteUrl(siteImage);
    const isPng = /\.png($|\?)/i.test(url);
    return { url, width: DEFAULT_OG_IMAGE_WIDTH, height: DEFAULT_OG_IMAGE_HEIGHT, type: isPng ? 'image/png' : 'image/jpeg' };
  }

  return {
    url: absoluteUrl(DEFAULT_OG_IMAGE_PATH),
    width: DEFAULT_OG_IMAGE_WIDTH,
    height: DEFAULT_OG_IMAGE_HEIGHT,
    type: 'image/jpeg',
  };
}

export function createMetadata(
  settings: SiteSettings,
  options: {
    title?: string;
    description?: string;
    path?: string;
    /** Custom social image path/URL (project/blog/team). Falls back to branded default OG image. */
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
  const socialImage = resolveSocialImage(options.image, settings);
  const imageAlt = options.image ? `${options.title || brand} — ${brand}` : DEFAULT_OG_IMAGE_ALT;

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
      ? {
          index: false,
          follow: false,
          googleBot: { index: false, follow: false, 'max-image-preview': 'none', 'max-snippet': -1, 'max-video-preview': -1 },
        }
      : {
          index: true,
          follow: true,
          googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
        },
    openGraph: {
      type: options.type ?? 'website',
      title,
      description,
      url: canonical ?? `${SITE_URL}${path}`,
      siteName: brand || 'Veyra Studio',
      locale: 'en_IN',
      images: [
        {
          url: socialImage.url,
          secureUrl: socialImage.url,
          width: socialImage.width,
          height: socialImage.height,
          alt: imageAlt,
          type: socialImage.type,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [socialImage.url],
    },
    other: {
      'apple-mobile-web-app-title': brand,
    },
  };
}
