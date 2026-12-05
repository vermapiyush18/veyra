import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { NotFoundContent } from '@/components/layout/NotFoundContent';
import { getSettings } from '@/lib/data/public';

export { generateMetadata } from './(site)/not-found';

export default async function NotFound() {
  const settings = await getSettings();
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-white focus:px-5 focus:py-3 focus:text-sm focus:text-ink-950">
        Skip to content
      </a>
      <Header settings={settings} />
      <main id="main-content" className="flex-1"><NotFoundContent /></main>
      <Footer settings={settings} />
    </div>
  );
}
