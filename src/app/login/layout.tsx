import { hearthFontVariables } from '@/app/hearth-fonts';
import { AtmosphericBackground } from '@/components/hearth/atmosphere';
import '@/components/hearth/atmosphere/atmospheric.css';

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`hearth ${hearthFontVariables} relative min-h-screen`}>
      <AtmosphericBackground variant="hero" fixed />
      <div className="relative z-[1] min-h-screen">{children}</div>
    </div>
  );
}
