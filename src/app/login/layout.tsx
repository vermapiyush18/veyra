import { hearthFontVariables } from '@/app/hearth-fonts';

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <div className={`hearth ${hearthFontVariables} min-h-screen`}>{children}</div>;
}
