import type { Metadata } from 'next';
import { hearthFontVariables } from '@/app/hearth-fonts';
import { AtmosphericBackground } from '@/components/hearth/atmosphere';
import '@/components/hearth/atmosphere/atmospheric.css';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`hearth ${hearthFontVariables} relative min-h-screen`}>
      <AtmosphericBackground variant="page" fixed />
      <div className="relative z-[1] min-h-screen">{children}</div>
    </div>
  );
}
