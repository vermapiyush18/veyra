import type { Metadata } from 'next';
import { ClientHeader } from '@/components/client/ClientHeader';

export const metadata: Metadata = {
  title: 'Client workspace — VEYRA STUDIO',
  description: 'Private client workspace for VEYRA STUDIO projects.',
  robots: { index: false, follow: false },
};

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-ink-950 text-mercury-200">
      <ClientHeader />
      <main className="mx-auto max-w-6xl px-gutter py-12">{children}</main>
    </div>
  );
}
