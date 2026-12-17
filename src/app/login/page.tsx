import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoginPageClient } from './LoginPageClient';
import { getSettings } from '@/lib/data/public';
import { publicMediaUrl } from '@/lib/media';
import { createMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return createMetadata(settings, {
    title: 'Sign in',
    description: 'Sign in to your VEYRA STUDIO account.',
    path: '/login',
    noIndex: true,
  });
}

export default async function LoginPage() {
  const settings = await getSettings();
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center text-sm text-hearth-muted">Loading…</main>
      }
    >
      <LoginPageClient
        studioName={settings.studio_name}
        customLogo={publicMediaUrl(settings.logo_path, 'site-assets')}
      />
    </Suspense>
  );
}
