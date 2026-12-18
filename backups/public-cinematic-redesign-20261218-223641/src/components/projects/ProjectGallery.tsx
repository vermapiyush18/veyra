'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { publicMediaUrl } from '@/lib/media';
import type { ProjectMedia } from '@/lib/types';

type GalleryImage = {
  id: string;
  url: string;
  alt: string;
  caption: string | null;
};

export function ProjectGallery({ media }: { media: ProjectMedia[] }) {
  const images = media
    .filter((item) => item.media_type === 'image')
    .map((item): GalleryImage | null => {
      const url = publicMediaUrl(item.url, 'project-gallery');
      return url ? { id: item.id, url, alt: item.alt_text ?? '', caption: item.caption } : null;
    })
    .filter((item): item is GalleryImage => item !== null);

  const [active, setActive] = useState<number | null>(null);
  const reduced = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const close = useCallback(() => {
    setActive(null);
    requestAnimationFrame(() => triggerRef.current?.focus());
  }, []);
  const openImage = (index: number, event: React.MouseEvent<HTMLButtonElement>) => {
    triggerRef.current = event.currentTarget;
    setActive(index);
  };
  const step = useCallback((direction: number) => {
    setActive((current) => current === null ? null : (current + direction + images.length) % images.length);
  }, [images.length]);

  useEffect(() => {
    if (active === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
        return;
      }
      if (event.key === 'ArrowRight') step(1);
      if (event.key === 'ArrowLeft') step(-1);
      if (event.key !== 'Tab') return;
      const items = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>('button:not([disabled])') ?? []);
      if (!items.length) return;
      const first = items[0]!;
      const last = items[items.length - 1]!;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [active, close, step]);

  useEffect(() => {
    if (active === null) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, [active]);

  if (images.length === 0) return null;

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        {images.map((image, index) => (
          <button
            key={image.id}
            type="button"
            onClick={(event) => openImage(index, event)}
            aria-label={`Open image ${index + 1} of ${images.length}${image.alt ? `: ${image.alt}` : ''}`}
            className="group relative aspect-[4/3] min-w-0 overflow-hidden border border-[color:var(--line)] bg-graphite text-left"
          >
            <img
              src={image.url}
              alt={image.alt}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-[900ms] ease-instrument group-hover:scale-[1.03]"
            />
            {image.caption && (
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-void/95 to-transparent p-4 font-mono text-[0.62rem] uppercase tracking-[0.1em] text-mercury-300">
                {image.caption}
              </span>
            )}
          </button>
        ))}
      </div>

      <AnimatePresence>
        {active !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.25 }}
            onClick={close}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-void/[0.98] p-4 md:p-8"
          >
            <div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-label="Project image gallery"
              onClick={(event) => event.stopPropagation()}
              className="flex min-w-0 w-full max-w-6xl flex-col"
            >
              <div className="flex items-center justify-between gap-4 pb-4">
                <p className="mono-label text-xs uppercase tracking-[0.2em] text-mercury-300">
                  Image {active + 1} of {images.length}
                </p>
                <button
                  type="button"
                  autoFocus
                  onClick={close}
                  aria-label="Close image gallery"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-none border border-[color:var(--line-strong)] text-mercury-200 transition-colors hover:border-ember-400/60 hover:text-bone"
                >
                  <X className="h-5 w-5" aria-hidden />
                </button>
              </div>
                <img
                src={images[active].url}
                alt={images[active].alt}
                className="max-h-[72svh] w-full rounded-[2px] border border-[color:var(--line-strong)] object-contain"
              />
              <div className="flex items-center justify-between gap-4 pt-4">
                <p className="min-h-[1.25rem] text-sm text-mercury-300">{images[active].caption ?? ''}</p>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label="Previous image"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-none border border-[color:var(--line-strong)] text-mercury-200 transition-colors hover:border-ember-400/60 hover:text-bone"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden />
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label="Next image"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-none border border-[color:var(--line-strong)] text-mercury-200 transition-colors hover:border-ember-400/60 hover:text-bone"
                  >
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
