import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { Reveal } from '@/components/motion/Reveal';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

export function NotFoundContent() {
  return (
    <section className="relative flex min-h-[76svh] items-center overflow-hidden py-24">
      <div className="grid-noise pointer-events-none absolute inset-0 opacity-50" aria-hidden />
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-[420px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-electric-500/[0.08] blur-[140px]" aria-hidden />

      <div className="shell relative">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Logo className="justify-center" markClassName="h-14 w-14 md:h-20 md:w-20" />

          <p className="mono-label mt-12 text-xs uppercase tracking-[0.28em] text-electric-300">Error 404</p>
          <h1 className="mt-6 font-display text-display-md font-medium leading-tight text-white md:text-display-lg">
            We couldn&apos;t find that page.
          </h1>
          <p className="mx-auto mt-7 max-w-lg text-base leading-relaxed text-chrome-400">
            The link may be out of date, or the page may no longer be published. You can start again from the homepage
            or use one of the links below.
          </p>

          <div className={cn('mx-auto mt-11 flex w-full max-w-lg flex-col gap-3', 'sm:flex-row sm:justify-center')}>
            <Button href="/">Go to homepage <ArrowLeft className="h-4 w-4" aria-hidden /></Button>
            <Button href="/projects" variant="secondary">View work <ArrowUpRight className="h-4 w-4" aria-hidden /></Button>
            <Button href="/contact" variant="ghost">Contact the studio</Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
