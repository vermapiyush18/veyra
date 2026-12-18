'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Box, ArrowUpRight } from 'lucide-react';
import { publicMediaUrl } from '@/lib/media';
import type { TeamMember } from '@/lib/types';

function Profile({ member, index }: { member: TeamMember; index: number }) {
  const [imageFailed, setImageFailed] = useState(false);
  const avatar = publicMediaUrl(member.avatar_path, 'team-avatars');
  const showAvatar = Boolean(avatar) && !imageFailed;
  const hasModel = Boolean(member.model_url || member.model_path);

  useEffect(() => setImageFailed(false), [avatar]);

  return (
    <Link
      href={`/team/${member.slug}`}
      className="group flex w-[220px] shrink-0 snap-start flex-col items-center text-center sm:w-[248px]"
    >
      <div className="relative aspect-square w-[204px] rounded-full border border-[color:var(--line-strong)] bg-obsidian shadow-[0_0_0_7px_rgba(232,237,242,0.025),0_0_45px_rgba(221,122,71,0.06)] sm:w-[228px]">
        <div className="absolute inset-[7%] overflow-hidden rounded-full bg-gradient-to-br from-graphite via-obsidian to-void">
          {showAvatar && avatar ? (
            <img
              src={avatar}
              alt={`${member.full_name} profile portrait`}
              loading={index < 3 ? 'eager' : 'lazy'}
              onError={() => setImageFailed(true)}
              className="h-full w-full object-cover transition-transform duration-[900ms] ease-instrument group-hover:scale-[1.04]"
            />
          ) : (
            <div className="grid-noise flex h-full w-full items-center justify-center">
              <span className="font-display text-6xl text-bone/[0.18]" aria-hidden>{member.full_name.charAt(0)}</span>
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-void/60 via-transparent to-transparent" aria-hidden />
        </div>
        <span className="pointer-events-none absolute inset-[3%] rounded-full border border-ember-400/20" aria-hidden />
        <span className="pointer-events-none absolute left-1/2 top-0 h-3 w-px -translate-x-1/2 bg-ember-400/70" aria-hidden />
        <span className="absolute left-4 top-4 font-mono text-[0.58rem] tracking-[0.16em] text-mercury-100">
          {String(index + 1).padStart(2, '0')}
        </span>
        {hasModel && (
          <span className="absolute right-3 top-3 inline-flex h-7 w-7 items-center justify-center rounded-full border border-[color:var(--line-strong)] bg-void/70 text-ember-300">
            <Box className="h-3.5 w-3.5" aria-hidden />
            <span className="sr-only">Interactive 3D profile available</span>
          </span>
        )}
      </div>
      <span className="mt-5 inline-flex items-center gap-2 font-mono text-[0.56rem] uppercase tracking-[0.16em] text-mercury-200">
        View profile
        <ArrowUpRight className="h-3.5 w-3.5 transition-[color,transform] duration-180 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ember-300" aria-hidden />
      </span>
      <h3 className="mt-5 font-display text-xl font-medium tracking-[-0.02em] text-bone transition-colors duration-180 group-hover:text-ember-200">
        {member.full_name}
      </h3>
      <p className="mt-1.5 font-mono text-[0.6rem] uppercase tracking-[0.14em] text-ember-300">{member.role}</p>
      {member.short_introduction && (
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-ash">{member.short_introduction}</p>
      )}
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
      <div className="mb-6 flex justify-end gap-2 border-b border-[color:var(--line)] pb-4">
        <button
          type="button"
          onClick={() => scroll(-1)}
          disabled={!canScrollLeft}
          aria-label="Scroll team profiles left"
          className="inline-flex h-10 w-10 items-center justify-center border border-[color:var(--line-strong)] text-mercury-300 transition-colors duration-180 hover:border-ember-400/60 hover:text-bone disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => scroll(1)}
          disabled={!canScrollRight}
          aria-label="Scroll team profiles right"
          className="inline-flex h-10 w-10 items-center justify-center border border-[color:var(--line-strong)] text-mercury-300 transition-colors duration-180 hover:border-ember-400/60 hover:text-bone disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ArrowRight className="h-4 w-4" aria-hidden />
        </button>
      </div>
      <div
        ref={trackRef}
        onScroll={updateScrollState}
        className="hide-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4"
        role="region"
        aria-label="Published team profiles"
        tabIndex={0}
      >
        {members.map((member, index) => <Profile key={member.id} member={member} index={index} />)}
      </div>
    </div>
  );
}
