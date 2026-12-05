import type { Metadata } from 'next';
import { Suspense } from 'react';
import { LoginPageClient } from './LoginPageClient';
import { getSettings } from '@/lib/data/public';
import { createMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return createMetadata(settings, {
    title: 'Sign in',
    description: 'Sign in or create an account for VEYRA STUDIO.',
    path: '/login',
    noIndex: true,
  });
}

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="flex min-h-screen items-center justify-center text-sm text-chrome-400">Loading…</main>}>
      <LoginPageClient />
    </Suspense>
  );
}
