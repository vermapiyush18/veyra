import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { SiteEnvironment } from '@/components/site/SiteEnvironment';
import { getPublishedServices, getSettings } from '@/lib/data/public';
import { SITE_URL } from '@/lib/env';
import { jsonLd } from '@/lib/seo';
import { safeExternalUrl } from '@/lib/utils';
import './site-theme.css';

// Public content is anonymous and cookie-free, so it can be prerendered and
// refreshed on a short interval instead of rendered from scratch per request.
export const revalidate = 300;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, services] = await Promise.all([getSettings(), getPublishedServices()]);
  const sameAs = [
    settings.social_linkedin,
    settings.social_instagram,
    settings.social_github,
    settings.social_x,
  ]
    .map((value) => safeExternalUrl(value))
    .filter((value): value is string => Boolean(value));

  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': ['Organization', 'ProfessionalService'],
    '@id': `${SITE_URL}/#organization`,
    name: settings.studio_name || 'Veyra Studio',
    alternateName: ['Veyra', 'Veyra Studio', 'Veyra Studio by Jashan and Piyush'],
    url: SITE_URL,
    description: settings.seo_description || settings.description,
    logo: `${SITE_URL}/icon-512.png`,
    image: `${SITE_URL}/og-welcome.jpg?v=20260410`,
    ...(settings.email ? { email: settings.email } : {}),
    ...(settings.phone ? { telephone: settings.phone } : {}),
    founder: [
      { '@type': 'Person', name: 'Jashan' },
      { '@type': 'Person', name: 'Piyush' },
    ],
    ...(sameAs.length ? { sameAs } : {}),
  };

  return (
    <div className="veyra-site flex min-h-screen flex-col">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(organizationSchema) }} />
      <SiteEnvironment />
      <Header settings={settings} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer settings={settings} services={services} />
    </div>
  );
}
