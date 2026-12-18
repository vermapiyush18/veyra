import type { Viewport } from 'next';
import { SiteFooter } from '@/components/hearth/SiteFooter';
import { SiteHeader } from '@/components/hearth/SiteHeader';
import { AtmosphericBackground } from '@/components/hearth/atmosphere';
import '@/components/hearth/atmosphere/atmospheric.css';
import { getPublishedServices, getSettings } from '@/lib/data/public';
import { organizationSchema } from '@/lib/hearth-seo';
import { SITE_URL } from '@/lib/env';
import { jsonLd } from '@/lib/seo';

// Public content is anonymous and cookie-free, so it can be prerendered and
// refreshed on a short interval instead of rendered from scratch per request.
export const revalidate = 300;

export const viewport: Viewport = {
  themeColor: '#050808',
  colorScheme: 'dark',
};

export default async function PagesLayout({ children }: { children: React.ReactNode }) {
  const [settings, services] = await Promise.all([getSettings(), getPublishedServices()]);

  const brandSchema = [
    organizationSchema(settings),
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: settings.studio_name || 'Veyra',
      alternateName: 'Veyra',
      url: SITE_URL,
      inLanguage: 'en-IN',
      publisher: { '@type': 'Organization', name: settings.studio_name || 'Veyra', url: SITE_URL },
    },
  ];

  return (
    <div className="hearth relative flex min-h-screen flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(brandSchema) }} />
      <AtmosphericBackground variant="page" fixed />
      <a href="#main-content" className="h-skip">
        Skip to content
      </a>
      <div className="relative z-[1] flex min-h-screen flex-col">
        <SiteHeader settings={settings} />
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <SiteFooter settings={settings} services={services} />
      </div>
    </div>
  );
}
