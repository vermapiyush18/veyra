'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Box, ChevronRight } from 'lucide-react';
import { publicMediaUrl } from '@/lib/media';
import type { TeamMember } from '@/lib/types';

function Profile({ member, index }: { member: TeamMember; index: number }) {
  const [imageFailed, setImageFailed] = useState(false);
  const reduced = useReducedMotion();
  const avatar = publicMediaUrl(member.avatar_path, 'team-avatars');
  const showAvatar = Boolean(avatar) && !imageFailed;
  const hasModel = Boolean(member.model_url || member.model_path);

  useEffect(() => setImageFailed(false), [avatar]);

  return (
    <Link
      href={`/team/${member.slug}`}
      className="group flex w-[240px] shrink-0 snap-start flex-col items-center rounded-2xl border border-white/[0.08] bg-ink-900/60 p-6 text-center transition-[border-color,background-color,transform] duration-500 hover:border-electric-400/30 hover:bg-ink-800/70 sm:w-[270px]"
    >
      <div className="relative aspect-square w-full max-w-[190px] overflow-hidden rounded-full border border-white/10 bg-gradient-to-br from-ink-800 via-ink-900 to-ink-950">
        {showAvatar && avatar ? (
          <img
            src={avatar}
            alt={`${member.full_name} profile portrait`}
            loading={index < 3 ? 'eager' : 'lazy'}
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition-transform duration-700 ease-velvet group-hover:scale-[1.04]"
          />
        ) : (
          <div className="grid-noise flex h-full w-full items-center justify-center">
            <span className="font-display text-6xl text-white/[0.16]" aria-hidden>{member.full_name.charAt(0)}</span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-t from-ink-950/45 via-transparent to-transparent" aria-hidden />
        <span className="mono-label absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-white/15 bg-ink-950/70 px-2.5 py-1 text-[0.58rem] text-chrome-200 backdrop-blur">
          {String(index + 1).padStart(2, '0')}
        </span>
      </div>
      <h3 className="mt-6 font-display text-lg text-white transition-colors group-hover:text-electric-200">{member.full_name}</h3>
      <p className="mt-2 text-xs uppercase tracking-[0.14em] text-electric-300">{member.role}</p>
      {member.short_introduction && (
        <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-chrome-400">{member.short_introduction}</p>
      )}
      <span className="mt-6 inline-flex items-center gap-2 text-[0.7rem] uppercase tracking-[0.14em] text-chrome-300">
        {hasModel ? <Box className="h-3.5 w-3.5 text-electric-300" aria-hidden /> : null}
        View profile
        <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
      </span>
      {reduced ? null : <span className="sr-only">Open the published profile for {member.full_name}</span>}
    </Link>
  );
}

export function TeamCards({ members }: { members: TeamMember[] }) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const reduced = useReducedMotion();

  function updateScrollState() {
    const track = trackRef.current;
    if (!track) return;
    setCanScrollLeft(track.scrollLeft > 4);
    setCanScrollRight(track.scrollLeft + track.clientWidth < track.scrollWidth - 4);
  }

  useEffect(() => {
    updateScrollState();
    window.addEventListener('resize', updateScrollState);
    return () => window.removeEventListener('resize', updateScrollState);
  }, [members.length]);

  function scroll(direction: -1 | 1) {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * Math.max(280, track.clientWidth * 0.72), behavior: reduced ? 'auto' : 'smooth' });
  }

  return (
    <div className="relative">
      <div className="mb-6 flex justify-end gap-2">
        <button
          type="button"
          onClick={() => scroll(-1)}
          disabled={!canScrollLeft}
          aria-label="Scroll team profiles left"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-chrome-300 transition-colors hover:border-white/25 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => scroll(1)}
          disabled={!canScrollRight}
          aria-label="Scroll team profiles right"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-chrome-300 transition-colors hover:border-white/25 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ArrowRight className="h-4 w-4" aria-hidden />
        </button>
      </div>
      <div
        ref={trackRef}
        onScroll={updateScrollState}
        className="hide-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4"
        role="region"
        aria-label="Published team profiles"
        tabIndex={0}
      >
        {members.map((member, index) => <Profile key={member.id} member={member} index={index} />)}
      </div>
    </div>
  );
}
