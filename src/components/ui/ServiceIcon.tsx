import {
  AppWindow, BrainCircuit, Cable, ChartNoAxesCombined, CloudCog, Gauge, Globe2,
  LockKeyhole, PenTool, ShieldCheck, ShoppingBag, Smartphone, Sparkles, Workflow,
  type LucideIcon,
} from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  Globe2, AppWindow, Smartphone, BrainCircuit, PenTool, ShoppingBag, Workflow,
  Sparkles, Cable, CloudCog, ShieldCheck, Gauge, ChartNoAxesCombined, LockKeyhole,
};

export function ServiceIcon({ name, className }: { name: string | null | undefined; className?: string }) {
  const Icon = (name && ICONS[name]) || Sparkles;
  return <Icon className={className ?? 'h-6 w-6'} aria-hidden />;
}
