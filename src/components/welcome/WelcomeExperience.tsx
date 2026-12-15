'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { ApertureField } from '@/components/design/Aperture';
import { Logo } from '@/components/brand/Logo';
import { SigilAssembly } from '@/components/brand/VeyraSigil';
import { publicMediaUrl } from '@/lib/media';
import { safeSitePath } from '@/lib/utils';

type WelcomeExperienceProps = {
  studioName: string;
  description: string;
  logoPath: string | null;
  authenticated: boolean;
};

export function WelcomeExperience({
  studioName,
  description,
  logoPath,
  authenticated,
}: WelcomeExperienceProps) {
  const searchParams = useSearchParams();
  const [complete, setComplete] = useState(false);
  const customLogo = publicMediaUrl(logoPath, 'site-assets');
  const next = useMemo(() => safeSitePath(searchParams.get('next')), [searchParams]);

  const signInHref = '/login?next=%2Fwelcome';
  const enterHref = authenticated
    ? next
      ? `/enter?next=${encodeURIComponent(next)}`
      : '/enter'
    : signInHref;

  const rootClass = `welcome-root relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-void${
    complete ? ' welcome-complete' : ''
  }`;

  const entrySurface = (
    <span className="welcome-entry-surface relative flex aspect-square w-[min(58vw,280px)] items-center justify-center sm:w-[min(42vw,330px)]">
      <span className="welcome-entry-ring welcome-anim absolute inset-[6%] rounded-full border border-[color:var(--line)]" aria-hidden />
      <span className="welcome-entry-ring welcome-entry-ring-inner welcome-anim absolute inset-[17%] rounded-full border border-[color:var(--line-strong)]" aria-hidden />
      <span className="welcome-entry-arc welcome-anim absolute inset-[6%] rounded-full" aria-hidden />
      <span className="welcome-entry-mark welcome-anim relative z-10 block h-[62%] w-[62%]">
        <SigilAssembly className="h-full w-full" />
      </span>
      <span className="welcome-entry-label welcome-anim absolute bottom-[8%] inline-flex items-center gap-3 font-mono text-[0.62rem] uppercase tracking-[0.28em] text-bone">
        Enter <ArrowRight className="h-4 w-4 text-ember-300" aria-hidden />
      </span>
    </span>
  );

  return (
    <main className={rootClass}>
      <div className="welcome-dark pointer-events-none absolute inset-0" aria-hidden />
      <div className="welcome-lightpath welcome-anim pointer-events-none absolute inset-x-0 top-[34%] h-px" aria-hidden />
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="welcome-frame welcome-frame-a welcome-anim absolute left-[6%] top-[12%] h-[64%] w-[30%] border border-[color:var(--line)]" />
        <div className="welcome-frame welcome-frame-b welcome-anim absolute right-[8%] top-[18%] h-[58%] w-[24%] border border-[color:var(--line)]" />
        <div className="welcome-frame welcome-frame-c welcome-anim absolute bottom-[10%] left-[24%] h-[16%] w-[52%] border-t border-[color:var(--line)]" />
        <ApertureField
          className="welcome-aperture welcome-anim absolute left-1/2 top-[42%] h-[118vmin] w-[118vmin] -translate-x-1/2 -translate-y-1/2 opacity-50"
          muted
        />
      </div>

      <div className="relative z-10 flex items-center justify-between border-b border-[color:var(--line)] px-gutter py-5">
        <Link href="/welcome" aria-label={`${studioName} welcome`} className="inline-flex">
          {customLogo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={customLogo} alt={studioName} className="h-9 max-w-[170px] object-contain object-left" />
          ) : (
            <Logo ariaLabel={`${studioName} welcome`} reveal />
          )}
        </Link>
        <div className="flex items-center gap-5">
          <span className="hidden font-mono text-[0.58rem] uppercase tracking-[0.22em] text-mercury-500 sm:block">
            The Veyra gateway
          </span>
          <button
            type="button"
            onClick={() => setComplete(true)}
            className="link-editorial font-mono text-[0.58rem] uppercase tracking-[0.18em] text-mercury-400 transition-colors duration-180 hover:text-bone"
            aria-label="Skip entrance animation"
          >
            Skip
          </button>
        </div>
      </div>

      <Link
        href={enterHref}
        aria-label={authenticated ? 'Enter VEYRA' : 'Sign in to enter VEYRA'}
        onKeyDown={(event) => {
          if (event.key === ' ') {
            event.preventDefault();
            event.currentTarget.click();
          }
        }}
        className="welcome-sequence shell relative z-10 flex flex-1 flex-col items-center justify-center py-6 text-center outline-none focus-visible:ring-2 focus-visible:ring-ember-400 focus-visible:ring-offset-4 focus-visible:ring-offset-void"
      >
        <p className="welcome-copy welcome-anim font-mono text-[0.62rem] uppercase tracking-[0.26em] text-mercury-500">
          Private threshold / Welcome
        </p>

        <span className="mt-5 block">{entrySurface}</span>

        <span className="welcome-copy welcome-anim mt-5">
          <Logo className="justify-center" ariaLabel={`${studioName}`} reveal />
        </span>

        <h1 className="welcome-copy welcome-anim mt-5 max-w-4xl font-display text-[clamp(2.1rem,5.2vw,4rem)] font-medium uppercase leading-[1.03] tracking-[-0.045em] text-bone">
          Enter a different <span className="editorial-emphasis">way of thinking.</span>
        </h1>
        <p className="welcome-copy welcome-anim mt-4 font-mono text-[0.62rem] uppercase tracking-[0.2em] text-mercury-400">
          Creative vision. Intelligent systems. Precision engineering.
        </p>
        <p className="welcome-copy welcome-anim mt-3 max-w-xl text-sm leading-relaxed text-ash">
          {description}
        </p>
      </Link>

      <div className="relative z-10 flex items-center justify-between border-t border-[color:var(--line)] px-gutter py-5">
        <p className="font-mono text-[0.56rem] uppercase tracking-[0.18em] text-mercury-500">{studioName}</p>
        <p className="font-mono text-[0.56rem] uppercase tracking-[0.18em] text-mercury-500">Independent digital practice</p>
      </div>
    </main>
  );
}
