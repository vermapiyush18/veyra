import type { Metadata } from 'next';
import { WelcomeExperience } from '@/components/welcome/WelcomeExperience';
import { getSettings } from '@/lib/data/public';
import { getServerSupabase } from '@/lib/supabase/server';
import { createMetadata } from '@/lib/seo';
import { safeEntryDestination } from '@/lib/gateway';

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

type WelcomePageProps = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

/**
 * THE ORIGIN ENGINE — standalone Welcome page.
 *
 * The public homepage is never mounted here. This page is an isolated
 * cinematic chamber; completion navigates through `/enter` into the real site.
 * Authentication is read from the Supabase session on every request: it only
 * decides which header actions appear and whether the gateway opens.
 */
export default async function WelcomePage({ searchParams }: WelcomePageProps) {
  const params = await searchParams;
  const nextParam = typeof params.next === 'string' ? params.next : null;
  const next = safeEntryDestination(nextParam);
  const authRequired = params.auth === 'required';

  const supabase = await getServerSupabase();
  const { data } = supabase ? await supabase.auth.getUser() : { data: { user: null } };

  return (
    <WelcomeExperience
      authenticated={Boolean(data.user)}
      next={next}
      authRequired={authRequired}
    />
  );
}
