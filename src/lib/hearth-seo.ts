import { SITE_URL } from './env';
import { publicMediaUrl } from './media';
import type { SiteSettings } from './types';

export type Crumb = { name: string; path?: string };

export type FaqEntry = { question: string; answer: string };

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export function breadcrumbList(crumbs: Crumb[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      ...(crumb.path ? { item: absoluteUrl(crumb.path) } : {}),
    })),
  };
}

export function itemListSchema(options: {
  name: string;
  description?: string;
  items: Array<{ name: string; path: string; description?: string | null }>;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: options.name,
    ...(options.description ? { description: options.description } : {}),
    numberOfItems: options.items.length,
    itemListElement: options.items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: absoluteUrl(item.path),
      name: item.name,
      ...(item.description ? { description: item.description } : {}),
    })),
  };
}

export function faqPageSchema(items: FaqEntry[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

export function organizationSchema(settings: SiteSettings) {
  const sameAs = [
    settings.social_linkedin,
    settings.social_instagram,
    settings.social_github,
    settings.social_x,
  ].filter((value): value is string => Boolean(value?.trim()));
  const logo = publicMediaUrl(settings.logo_path, 'site-assets');

  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: settings.studio_name,
    url: absoluteUrl('/'),
    description: settings.description,
    ...(logo ? { logo: logo.startsWith('http') ? logo : absoluteUrl(logo) } : {}),
    ...(settings.email ? { email: settings.email } : {}),
    ...(settings.phone ? { telephone: settings.phone } : {}),
    ...(settings.address ? { address: settings.address } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function articleSchema(options: {
  type: 'Article' | 'BlogPosting';
  headline: string;
  description: string;
  path: string;
  image?: string | null;
  datePublished?: string | null;
  dateModified?: string | null;
  authorName: string;
  section?: string | null;
}) {
  const image = options.image
    ? options.image.startsWith('http')
      ? options.image
      : absoluteUrl(options.image)
    : undefined;

  return {
    '@context': 'https://schema.org',
    '@type': options.type,
    headline: options.headline,
    description: options.description,
    mainEntityOfPage: { '@type': 'WebPage', '@id': absoluteUrl(options.path) },
    url: absoluteUrl(options.path),
    ...(image ? { image: [image] } : {}),
    ...(options.datePublished ? { datePublished: options.datePublished } : {}),
    ...(options.dateModified ? { dateModified: options.dateModified } : {}),
    ...(options.section ? { articleSection: options.section } : {}),
    author: { '@type': 'Organization', name: options.authorName },
    publisher: { '@type': 'Organization', name: options.authorName },
  };
}
