import type { Metadata } from 'next';
import { NotFoundContent } from '@/components/layout/NotFoundContent';
import { NotFoundMotion } from '@/components/site/SiteMotion';
import { getSettings } from '@/lib/data/public';
import { createMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return createMetadata(settings, {
    title: 'Page not found',
    description: 'The page you requested could not be found.',
    path: '/not-found',
    noIndex: true,
    canonical: false,
  });
}

export default function NotFound() {
  return (
    <div className="site-page" data-page="not-found">
      <NotFoundMotion />
      <NotFoundContent />
    </div>
  );
}
