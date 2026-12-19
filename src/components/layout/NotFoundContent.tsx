import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { ApertureField } from '@/components/design/Aperture';
import { SectionLabel } from '@/components/design/Editorial';
import { Reveal } from '@/components/motion/Reveal';
import { Button } from '@/components/ui/Button';

export function NotFoundContent() {
  return (
    <section className="relative flex min-h-[76svh] items-center overflow-hidden py-24 md:py-32">
      <ApertureField
        muted
        className="pointer-events-none absolute -right-[28%] top-1/2 h-[760px] w-[760px] -translate-y-1/2 opacity-50 md:-right-[12%]"
      />
      <div className="shell relative">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <SectionLabel>Error 404 / Off axis</SectionLabel>
            <h1 className="mt-7 max-w-xl font-display text-display-lg font-medium text-bone">
              This page is <span className="editorial-emphasis">out of frame.</span>
            </h1>
            <p className="mt-7 max-w-lg text-base leading-relaxed text-ash">
              The link may be out of date, or the page may no longer be published. Start again from the homepage or
              follow one of the paths below.
            </p>
            <div className="mt-10 flex w-full max-w-lg flex-col gap-3 sm:flex-row">
              <Button href="/welcome">
                Go to homepage <ArrowLeft className="h-4 w-4" aria-hidden />
              </Button>
              <Button href="/projects" variant="secondary">
                View work <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Button>
              <Button href="/contact" variant="ghost">
                Contact the studio
              </Button>
            </div>
          </Reveal>
          <div className="relative hidden lg:col-span-5 lg:block" aria-hidden="true">
            <p className="text-right font-display text-[11rem] font-medium leading-none tracking-[-0.08em] text-transparent [-webkit-text-stroke:1px_rgba(237,232,223,0.16)]">
              404
            </p>
            <p className="mt-4 text-right font-mono text-[0.6rem] uppercase tracking-[0.22em] text-mercury-500">
              Signal lost / Recalibrate
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
