import type { MetadataRoute } from 'next';
import { getPublishedPosts, getPublishedProjects, getPublishedServices, getTeamMembers } from '@/lib/data/public';
import { isSupabaseConfigured, SITE_URL } from '@/lib/env';

export const revalidate = 3600;

type StaticPage = {
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
  priority: number;
};

const STATIC_PAGES: StaticPage[] = [
  { path: '/', changeFrequency: 'weekly', priority: 1 },
  { path: '/home', changeFrequency: 'weekly', priority: 0.9 },
  { path: '/about', changeFrequency: 'monthly', priority: 0.7 },
  { path: '/services', changeFrequency: 'monthly', priority: 0.8 },
  { path: '/projects', changeFrequency: 'weekly', priority: 0.8 },
  { path: '/team', changeFrequency: 'monthly', priority: 0.5 },
  { path: '/process', changeFrequency: 'monthly', priority: 0.6 },
  { path: '/blog', changeFrequency: 'weekly', priority: 0.6 },
  { path: '/contact', changeFrequency: 'monthly', priority: 0.4 },
  { path: '/privacy', changeFrequency: 'yearly', priority: 0.2 },
  { path: '/cookies', changeFrequency: 'yearly', priority: 0.2 },
  { path: '/data-requests', changeFrequency: 'yearly', priority: 0.2 },
  { path: '/terms', changeFrequency: 'yearly', priority: 0.2 },
];

const STATIC_LAST_MODIFIED = '2026-11-29T00:00:00.000Z';

function lastModified(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = STATIC_PAGES.map((page) => ({
    url: `${SITE_URL}${page.path}`,
    lastModified: STATIC_LAST_MODIFIED,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }));

  if (isSupabaseConfigured()) {
    const [projects, services, posts, team] = await Promise.all([
      getPublishedProjects(),
      getPublishedServices(),
      getPublishedPosts(),
      getTeamMembers(),
    ]);

    for (const project of projects) {
      const modified = lastModified(project.updated_at);
      entries.push({
        url: `${SITE_URL}/projects/${project.slug}`,
        ...(modified ? { lastModified: modified } : {}),
        changeFrequency: 'monthly',
        priority: 0.7,
      });
    }

    for (const service of services) {
      const modified = lastModified(service.updated_at);
      entries.push({
        url: `${SITE_URL}/services/${service.slug}`,
        ...(modified ? { lastModified: modified } : {}),
        changeFrequency: 'monthly',
        priority: 0.6,
      });
    }

    for (const post of posts) {
      const modified = lastModified(post.updated_at);
      entries.push({
        url: `${SITE_URL}/blog/${post.slug}`,
        ...(modified ? { lastModified: modified } : {}),
        changeFrequency: 'monthly',
        priority: 0.5,
      });
    }

    for (const member of team) {
      entries.push({
        url: `${SITE_URL}/team/${member.slug}`,
        lastModified: STATIC_LAST_MODIFIED,
        changeFrequency: 'monthly',
        priority: 0.5,
      });
    }
  }

  return entries;
}
