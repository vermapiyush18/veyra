import type { Metadata } from 'next';
import { hearthFontVariables } from '@/app/hearth-fonts';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className={`hearth ${hearthFontVariables} min-h-screen`}>{children}</div>;
}
