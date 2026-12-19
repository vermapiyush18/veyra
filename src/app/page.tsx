import type { Metadata } from 'next';
import { WelcomeExperience } from '@/components/welcome/WelcomeExperience';
import { getSettings } from '@/lib/data/public';
import { getServerSupabase } from '@/lib/supabase/server';
import { createMetadata } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return createMetadata(settings, {
    title: 'Welcome',
    description: settings.seo_description || settings.description,
    path: '/',
  });
}

/**
 * THE ORIGIN ENGINE — standalone landing page.
 *
 * This is the canonical root landing page (`/`).
 * Authentication is read only to decide header chrome; no auth gate blocks entry.
 */
export default async function WelcomePage() {
  const supabase = await getServerSupabase();
  const { data } = supabase ? await supabase.auth.getUser() : { data: { user: null } };

  return <WelcomeExperience authenticated={Boolean(data.user)} />;
}
