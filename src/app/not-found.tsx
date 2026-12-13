import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { NotFoundContent } from '@/components/layout/NotFoundContent';
import { getSettings } from '@/lib/data/public';

export { generateMetadata } from './(site)/not-found';

export default async function NotFound() {
  const settings = await getSettings();
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <Header settings={settings} />
      <main id="main-content" className="flex-1">
        <NotFoundContent />
      </main>
      <Footer settings={settings} />
    </div>
  );
}
