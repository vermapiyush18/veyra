import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { NotFoundContent } from '@/components/layout/NotFoundContent';
import { NotFoundMotion } from '@/components/site/SiteMotion';
import { SiteEnvironment } from '@/components/site/SiteEnvironment';
import './(site)/site-theme.css';
import { getSettings } from '@/lib/data/public';

export { generateMetadata } from './(site)/not-found';

export default async function NotFound() {
  const settings = await getSettings();
  return (
    <div className="veyra-site flex min-h-screen flex-col">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <SiteEnvironment scene="not-found" />
      <Header settings={settings} />
      <main id="main-content" className="flex-1">
        <div className="site-page" data-page="not-found">
          <NotFoundMotion />
          <NotFoundContent />
        </div>
      </main>
      <Footer settings={settings} />
    </div>
  );
}
