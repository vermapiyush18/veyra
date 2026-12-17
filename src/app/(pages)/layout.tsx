import type { Viewport } from 'next';
import { hearthFontVariables } from '@/app/hearth-fonts';
import { SiteFooter } from '@/components/hearth/SiteFooter';
import { SiteHeader } from '@/components/hearth/SiteHeader';
import { AtmosphericBackground } from '@/components/hearth/atmosphere';
import '@/components/hearth/atmosphere/atmospheric.css';
import { getPublishedServices, getSettings } from '@/lib/data/public';

// Public content is anonymous and cookie-free, so it can be prerendered and
// refreshed on a short interval instead of rendered from scratch per request.
export const revalidate = 300;

export const viewport: Viewport = {
  themeColor: '#101116',
  colorScheme: 'dark',
};

export default async function PagesLayout({ children }: { children: React.ReactNode }) {
  const [settings, services] = await Promise.all([getSettings(), getPublishedServices()]);

  return (
    <div className={`hearth ${hearthFontVariables} relative flex min-h-screen flex-col`}>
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
