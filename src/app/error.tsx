'use client';

import { ArrowLeft, RefreshCw } from 'lucide-react';
import { ApertureField } from '@/components/design/Aperture';
import { SectionLabel } from '@/components/design/Editorial';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { Button } from '@/components/ui/Button';
import { DEFAULT_SETTINGS } from '@/lib/defaults';

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <Header settings={DEFAULT_SETTINGS} />
      <main id="main-content" className="flex-1">
        <section className="relative flex min-h-[76svh] items-center overflow-hidden py-24 md:py-32">
          <ApertureField
            muted
            className="pointer-events-none absolute -right-[28%] top-1/2 h-[760px] w-[760px] -translate-y-1/2 opacity-40 md:-right-[12%]"
          />
          <div className="shell relative">
            <div className="max-w-2xl">
              <SectionLabel>Error / Interrupted signal</SectionLabel>
              <h1 className="mt-7 font-display text-display-lg font-medium text-bone">
                The studio page <span className="editorial-emphasis">could not be loaded.</span>
              </h1>
              <p className="mt-7 max-w-lg text-base leading-relaxed text-ash">
                Please try again. If the problem continues, return to the homepage or contact the studio.
              </p>
              <div className="mt-10 flex w-full max-w-lg flex-col gap-3 sm:flex-row">
                <Button onClick={reset}>
                  Try again <RefreshCw className="h-4 w-4" aria-hidden />
                </Button>
                <Button href="/welcome" variant="secondary">
                  Go to homepage <ArrowLeft className="h-4 w-4" aria-hidden />
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer settings={DEFAULT_SETTINGS} />
    </div>
  );
}
