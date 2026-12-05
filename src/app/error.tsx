'use client';

import { ArrowLeft, RefreshCw } from 'lucide-react';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { Button } from '@/components/ui/Button';
import { DEFAULT_SETTINGS } from '@/lib/defaults';

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-white focus:px-5 focus:py-3 focus:text-sm focus:text-ink-950">
        Skip to content
      </a>
      <Header settings={DEFAULT_SETTINGS} />
      <main id="main-content" className="flex-1">
        <section className="relative flex min-h-[76svh] items-center overflow-hidden py-24">
          <div className="grid-noise pointer-events-none absolute inset-0 opacity-50" aria-hidden />
          <div className="pointer-events-none absolute left-1/2 top-1/3 h-[420px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-electric-500/[0.08] blur-[140px]" aria-hidden />
          <div className="shell relative">
            <div className="mx-auto max-w-2xl text-center">
              <p className="mono-label text-xs uppercase tracking-[0.28em] text-electric-300">Something went wrong</p>
              <h1 className="mt-6 font-display text-display-md font-medium leading-tight text-white md:text-display-lg">
                The studio page could not be loaded.
              </h1>
              <p className="mx-auto mt-7 max-w-lg text-base leading-relaxed text-chrome-400">
                Please try again. If the problem continues, return to the homepage or contact the studio.
              </p>
              <div className="mx-auto mt-11 flex w-full max-w-lg flex-col gap-3 sm:flex-row sm:justify-center">
                <Button onClick={reset}>Try again <RefreshCw className="h-4 w-4" aria-hidden /></Button>
                <Button href="/" variant="secondary">Go to homepage <ArrowLeft className="h-4 w-4" aria-hidden /></Button>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer settings={DEFAULT_SETTINGS} />
    </div>
  );
}
