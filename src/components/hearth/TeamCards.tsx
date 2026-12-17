'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight, Box } from 'lucide-react';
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
      className="group flex w-[240px] shrink-0 snap-start flex-col sm:w-[264px]"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-hearth border border-hearth-line bg-hearth-surface">
        {showAvatar && avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={avatar}
            alt={`${member.full_name} profile portrait`}
            loading={index < 3 ? 'eager' : 'lazy'}
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition-transform duration-300 ease-hearth group-hover:scale-[1.025]"
          />
        ) : (
          <div className="h-grain flex h-full w-full items-center justify-center bg-hearth-deep">
            <span className="font-hearth-display text-6xl text-hearth-ink/15" aria-hidden>
              {member.full_name.charAt(0)}
            </span>
          </div>
        )}
        {hasModel && (
          <span className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-hearth-line-strong bg-hearth-deep/80 text-hearth-clay-2">
            <Box className="h-3.5 w-3.5" aria-hidden />
            <span className="sr-only">Interactive 3D profile available</span>
          </span>
        )}
      </div>
      <h3 className="mt-4 font-hearth-display text-xl leading-snug text-hearth-ink transition-colors duration-180 group-hover:text-hearth-clay-2">
        {member.full_name}
      </h3>
      <p className="mt-1 text-sm text-hearth-clay-2">{member.role}</p>
      {member.short_introduction && (
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-hearth-muted">{member.short_introduction}</p>
      )}
      <span className="mt-4 inline-flex items-center gap-2 text-sm text-hearth-muted transition-colors group-hover:text-hearth-ink">
        View profile
        <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-180 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
      </span>
    </Link>
  );
}

export function TeamCards({ members }: { members: TeamMember[] }) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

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
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
          className="h-icon-btn h-11 w-11"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => scroll(1)}
          disabled={!canScrollRight}
          aria-label="Scroll team profiles right"
          className="h-icon-btn h-11 w-11"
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
        {members.map((member, index) => (
          <Profile key={member.id} member={member} index={index} />
        ))}
      </div>
    </div>
  );
}
