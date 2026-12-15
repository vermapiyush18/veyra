import type { Metadata } from 'next';
import { Suspense } from 'react';
import { WelcomeExperience } from '@/components/welcome/WelcomeExperience';
import { getSettings } from '@/lib/data/public';
import { getServerSupabase } from '@/lib/supabase/server';
import { createMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return createMetadata(settings, {
    title: 'Welcome',
    description: settings.description,
    path: '/welcome',
    noIndex: true,
    canonical: false,
  });
}

export default async function WelcomePage() {
  const [settings, supabase] = await Promise.all([getSettings(), getServerSupabase()]);
  const { data } = supabase ? await supabase.auth.getUser() : { data: { user: null } };

  return (
    <Suspense fallback={<main className="min-h-screen bg-ink-950" />}>
      <WelcomeExperience
        studioName={settings.studio_name}
        description={settings.description}
        logoPath={settings.logo_path}
        authenticated={Boolean(data.user)}
      />
    </Suspense>
  );
}
