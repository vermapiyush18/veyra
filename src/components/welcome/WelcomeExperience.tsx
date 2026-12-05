'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { ArrowRight, UserPlus } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { CrystalHero } from '@/components/three/CrystalHero';
import { publicMediaUrl } from '@/lib/media';
import { safeSitePath } from '@/lib/utils';

type WelcomeExperienceProps = {
  studioName: string;
  description: string;
  logoPath: string | null;
};

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function WelcomeExperience({ studioName, description, logoPath }: WelcomeExperienceProps) {
  const reduced = useReducedMotion();
  const searchParams = useSearchParams();
  const customLogo = publicMediaUrl(logoPath, 'site-assets');
  const next = useMemo(() => safeSitePath(searchParams.get('next')), [searchParams]);

  const signInHref = next ? `/login?next=${encodeURIComponent(next)}` : '/login';
  const createAccountHref = next
    ? `/login?mode=signup&next=${encodeURIComponent(next)}`
    : '/login?mode=signup';

  const container: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: reduced ? 0 : 0.14, delayChildren: reduced ? 0 : 0.18 } },
  };

  const item: Variants = {
    hidden: { opacity: 0, y: reduced ? 0 : 26, scale: reduced ? 1 : 0.985 },
    visible: { opacity: 1, y: 0, scale: 1, transition: { duration: reduced ? 0 : 0.9, ease: EASE } },
  };

  return (
    <main className="relative isolate flex min-h-[100svh] items-center justify-center overflow-hidden bg-ink-950 px-5 py-20">
      <CrystalHero />
      <div className="welcome-veil pointer-events-none absolute inset-0" aria-hidden />
      <div className="grid-noise pointer-events-none absolute inset-0 opacity-60" aria-hidden />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-electric-300/40 to-transparent" aria-hidden />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink-950 to-transparent" aria-hidden />

      <motion.div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2"
        aria-hidden
        animate={reduced ? undefined : { scale: [1, 1.08, 1], opacity: [0.55, 0.9, 0.55] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div className="welcome-glow h-full w-full rounded-full" />
      </motion.div>

      <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" aria-hidden>
        <motion.div
          className="welcome-orbit h-[82vmin] w-[82vmin]"
          animate={reduced ? undefined : { rotate: 360 }}
          transition={{ duration: 64, repeat: Infinity, ease: 'linear' }}
        />
      </div>

      <motion.div
        className="relative z-10 w-full max-w-4xl text-center"
        variants={container}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={item} className="flex justify-center">
          {customLogo ? (
            <div className="flex flex-col items-center gap-4">
              <img
                src={customLogo}
                alt={studioName}
                className="h-14 max-w-[240px] object-contain drop-shadow-[0_0_30px_rgba(120,180,255,0.25)]"
              />
              <span className="font-display text-sm font-semibold uppercase tracking-[0.34em] text-chrome-200">
                {studioName}
              </span>
            </div>
          ) : (
            <Logo animated={!reduced} className="scale-125 origin-center" markClassName="h-12 w-12" />
          )}
        </motion.div>

        <motion.div variants={item} className="mx-auto mt-14 h-px w-24 bg-gradient-to-r from-transparent via-electric-300/70 to-transparent" aria-hidden />

        <motion.h1
          variants={item}
          className="mt-9 font-display text-[clamp(2.7rem,8vw,5.6rem)] font-medium leading-[0.98] tracking-[-0.055em] text-white"
        >
          Welcome to<br />
          <span className="text-gradient">{studioName}</span>
        </motion.h1>

        <motion.p variants={item} className="mx-auto mt-8 max-w-2xl text-base leading-relaxed text-chrome-300 md:text-lg">
          {description}
        </motion.p>

        <motion.div variants={item} className="mt-12 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
          <Link href={signInHref} className="btn-primary group w-full min-w-[190px] !py-3.5 sm:w-auto">
            Sign in
            <ArrowRight className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" aria-hidden />
          </Link>
          <Link href={createAccountHref} className="btn-secondary group w-full min-w-[190px] !py-3.5 sm:w-auto">
            <UserPlus className="h-4 w-4 text-electric-300" aria-hidden />
            Create account
          </Link>
        </motion.div>
      </motion.div>
    </main>
  );
}
