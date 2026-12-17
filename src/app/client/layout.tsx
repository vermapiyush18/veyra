import type { Metadata } from 'next';
import { hearthFontVariables } from '@/app/hearth-fonts';
import { ClientHeader } from '@/components/client/ClientHeader';
import { getSettings } from '@/lib/data/public';
import { publicMediaUrl } from '@/lib/media';

import { AtmosphericBackground } from '@/components/hearth/atmosphere';
import '@/components/hearth/atmosphere/atmospheric.css';

export const metadata: Metadata = {
  title: 'Client workspace — VEYRA STUDIO',
  description: 'Private client workspace for VEYRA STUDIO projects.',
  robots: { index: false, follow: false },
};

export default async function ClientLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <div className={`hearth ${hearthFontVariables} relative min-h-screen`}>
      <AtmosphericBackground variant="page" fixed />
      <div className="relative z-[1]">
        <ClientHeader
          studioName={settings.studio_name}
          customLogo={publicMediaUrl(settings.logo_path, 'site-assets')}
        />
        <main className="mx-auto w-full max-w-5xl px-5 py-10 md:px-8 md:py-14">{children}</main>
      </div>
    </div>
  );
}
