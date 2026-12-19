import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { SiteEnvironment } from '@/components/site/SiteEnvironment';
import { getPublishedServices, getSettings } from '@/lib/data/public';
import './site-theme.css';

// Public content is anonymous and cookie-free, so it can be prerendered and
// refreshed on a short interval instead of rendered from scratch per request.
export const revalidate = 300;

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, services] = await Promise.all([getSettings(), getPublishedServices()]);

  return (
    <div className="veyra-site flex min-h-screen flex-col">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <SiteEnvironment />
      <Header settings={settings} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer settings={settings} services={services} />
    </div>
  );
}
