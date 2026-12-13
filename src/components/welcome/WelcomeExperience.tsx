'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { ApertureField, ApertureMark } from '@/components/design/Aperture';
import { Logo } from '@/components/brand/Logo';
import { publicMediaUrl } from '@/lib/media';
import { safeSitePath } from '@/lib/utils';

type WelcomeExperienceProps = {
  studioName: string;
  description: string;
  logoPath: string | null;
};

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function WelcomeExperience({ studioName, description, logoPath }: WelcomeExperienceProps) {
  const reduced = useReducedMotion();
  const searchParams = useSearchParams();
  const customLogo = publicMediaUrl(logoPath, 'site-assets');
  const next = useMemo(() => safeSitePath(searchParams.get('next')), [searchParams]);

  const signInHref = next ? `/login?next=${encodeURIComponent(next)}` : '/login';

  const container: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: reduced ? 0 : 0.08, delayChildren: reduced ? 0 : 0.12 } },
  };

  const item: Variants = {
    hidden: { opacity: 0, y: reduced ? 0 : 18 },
    visible: { opacity: 1, y: 0, transition: { duration: reduced ? 0 : 0.56, ease: EASE } },
  };

  return (
    <main className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-void">
      <div className="welcome-veil pointer-events-none absolute inset-0" aria-hidden />
      <ApertureField
        className="pointer-events-none absolute left-1/2 top-1/2 h-[110vmin] w-[110vmin] -translate-x-1/2 -translate-y-1/2 opacity-55"
        muted
      />

      <div className="relative z-10 flex items-center justify-between border-b border-[color:var(--line)] px-gutter py-5">
        <Link href="/" aria-label={`${studioName} home`} className="inline-flex">
          {customLogo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={customLogo} alt={studioName} className="h-9 max-w-[170px] object-contain object-left" />
          ) : (
            <Logo />
          )}
        </Link>
        <span className="hidden font-mono text-[0.58rem] uppercase tracking-[0.22em] text-mercury-500 sm:block">
          Studio access
        </span>
      </div>

      <motion.div
        className="shell relative z-10 flex flex-1 flex-col items-center justify-center py-16 text-center"
        variants={container}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={item} className="flex items-center justify-center">
          <ApertureMark className="h-14 w-14 md:h-16 md:w-16" />
        </motion.div>

        <motion.p variants={item} className="mt-10 font-mono text-[0.62rem] uppercase tracking-[0.26em] text-mercury-500">
          Private threshold / Welcome
        </motion.p>

        <motion.h1
          variants={item}
          className="mt-6 max-w-4xl font-display text-[clamp(2.6rem,7vw,5.2rem)] font-medium leading-[1.02] tracking-[-0.045em] text-bone"
        >
          Welcome to
          <br />
          <span className="editorial-emphasis">{studioName}</span>
        </motion.h1>

        <motion.p variants={item} className="mx-auto mt-7 max-w-xl text-base leading-relaxed text-ash md:text-lg">
          {description}
        </motion.p>

        <motion.div variants={item} className="mt-10 flex w-full max-w-xl flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href={signInHref} className="btn-primary group w-full min-w-[190px] sm:w-auto">
            Sign in
            <ArrowRight className="h-4 w-4 transition-transform duration-180 ease-instrument group-hover:translate-x-0.5" aria-hidden />
          </Link>
          <Link href="/" className="btn-secondary group w-full min-w-[190px] sm:w-auto">
            Explore the site
            <ArrowUpRight className="h-4 w-4 transition-transform duration-180 ease-instrument group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </motion.div>

        <motion.p variants={item} className="mt-8 max-w-md text-xs leading-relaxed text-mercury-500">
          Access is reserved for studio clients and collaborators. If you need entry, contact the studio directly.
        </motion.p>
      </motion.div>

      <div className="relative z-10 flex items-center justify-between border-t border-[color:var(--line)] px-gutter py-5">
        <p className="font-mono text-[0.56rem] uppercase tracking-[0.18em] text-mercury-500">Veyra Studio</p>
        <p className="font-mono text-[0.56rem] uppercase tracking-[0.18em] text-mercury-500">Independent digital practice</p>
      </div>
    </main>
  );
}
