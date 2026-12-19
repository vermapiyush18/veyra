'use client';

import { useEffect, useRef, type RefObject } from 'react';

/**
 * Public-site motion directors.
 *
 * Every director is progressive, scroll- or pointer-driven and GPU friendly.
 * They only set CSS custom properties / data attributes on the enclosing
 * `.site-page`; nothing renders hidden on the server and nothing loops
 * indefinitely. Under `prefers-reduced-motion` the visual state settles at a
 * resolved, readable frame.
 */

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function usePageProgress(hostRef: RefObject<HTMLElement | null>, extra?: (root: HTMLElement) => void | (() => void)) {
  useEffect(() => {
    const root = hostRef.current?.closest<HTMLElement>('.site-page');
    if (!root) return;
    const reduced = prefersReducedMotion();
    const extraCleanup = extra?.(root) ?? undefined;

    if (reduced) {
      root.style.setProperty('--site-progress', '0.45');
      return () => {
        if (typeof extraCleanup === 'function') extraCleanup();
      };
    }

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = root.getBoundingClientRect();
      const total = Math.max(1, root.offsetHeight - window.innerHeight);
      root.style.setProperty('--site-progress', clamp01(-rect.top / total).toFixed(4));
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (typeof extraCleanup === 'function') extraCleanup();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/* -------------------------------------------------------------- services */

export function ServicesMotion() {
  const host = useRef<HTMLDivElement>(null);
  usePageProgress(host, (root) => {
    const rows = Array.from(root.querySelectorAll<HTMLElement>('[data-service-row]'));
    if (!rows.length || typeof IntersectionObserver === 'undefined') return;
    if (prefersReducedMotion()) {
      rows[0]?.classList.add('is-current');
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          rows.forEach((row) => row.classList.remove('is-current'));
          entry.target.classList.add('is-current');
        }
      },
      { rootMargin: '-38% 0px -46% 0px', threshold: 0 },
    );
    rows.forEach((row) => observer.observe(row));
    return () => observer.disconnect();
  });

  return (
    <div ref={host} className="site-director services-orbit" aria-hidden="true">
      <svg viewBox="0 0 120 120" fill="none">
        <circle cx="60" cy="60" r="54" stroke="currentColor" strokeOpacity="0.16" />
        <circle cx="60" cy="60" r="42" stroke="currentColor" strokeOpacity="0.1" />
        <circle className="services-orbit-ring" cx="60" cy="60" r="54" pathLength="100" stroke="url(#services-orbit-gradient)" strokeWidth="1.5" strokeLinecap="round" transform="rotate(-90 60 60)" />
        <ellipse cx="60" cy="60" rx="46" ry="22" stroke="currentColor" strokeOpacity="0.22" transform="rotate(-24 60 60)" />
        <circle cx="60" cy="60" r="3" fill="currentColor" />
        <circle cx="105" cy="42" r="2.5" fill="currentColor" fillOpacity="0.75" />
        <defs>
          <linearGradient id="services-orbit-gradient" x1="0" y1="0" x2="120" y2="120">
            <stop offset="0" stopColor="#20B89A" />
            <stop offset="0.55" stopColor="#2DD4BF" />
            <stop offset="1" stopColor="#3B82F6" />
          </linearGradient>
        </defs>
      </svg>
      <span className="services-orbit-label">Capability index</span>
    </div>
  );
}

/* -------------------------------------------------------------- projects */

export function ProjectsMotion() {
  const host = useRef<HTMLDivElement>(null);
  usePageProgress(host, (root) => {
    const target = root.querySelector<HTMLElement>('.projects-index') ?? root;
    if (prefersReducedMotion()) return;
    let frame = 0;
    let nextX = 0;
    let nextY = 0;
    const paint = () => {
      frame = 0;
      target.style.setProperty('--pointer-x', `${nextX}px`);
      target.style.setProperty('--pointer-y', `${nextY}px`);
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const rect = target.getBoundingClientRect();
      nextX = event.clientX - rect.left;
      nextY = event.clientY - rect.top;
      if (!frame) frame = window.requestAnimationFrame(paint);
    };
    target.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      target.removeEventListener('pointermove', onMove);
    };
  });

  return <div ref={host} className="site-director projects-spotlight" aria-hidden="true" />;
}

/* ------------------------------------------------------------------ team */

export function TeamMotion() {
  const host = useRef<HTMLDivElement>(null);
  usePageProgress(host, (root) => {
    const track = root.querySelector<HTMLElement>('[data-team-rail] .hide-scrollbar');
    const rail = root.querySelector<HTMLElement>('[data-team-rail]');
    if (!track || !rail) return;
    const paint = () => {
      const max = Math.max(1, track.scrollWidth - track.clientWidth);
      rail.style.setProperty('--team-track', clamp01(track.scrollLeft / max).toFixed(4));
    };
    paint();
    track.addEventListener('scroll', paint, { passive: true });
    window.addEventListener('resize', paint);
    return () => {
      track.removeEventListener('scroll', paint);
      window.removeEventListener('resize', paint);
    };
  });

  return (
    <div ref={host} className="site-director team-aura" aria-hidden="true">
      <span className="team-aura-rose" />
      <span className="team-aura-violet" />
    </div>
  );
}

/* --------------------------------------------------------------- process */

export function ProcessMotion() {
  const host = useRef<HTMLDivElement>(null);
  usePageProgress(host, (root) => {
    const section = root.querySelector<HTMLElement>('.process-sequence');
    const steps = Array.from(root.querySelectorAll<HTMLElement>('.process-step'));
    if (!section || !steps.length) return;
    if (prefersReducedMotion()) {
      steps[0]?.classList.add('is-active');
      root.style.setProperty('--process-active', '0');
      return;
    }
    let frame = 0;
    const paint = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight;
      const span = Math.max(1, rect.height + vh * 0.4);
      const progress = clamp01((vh * 0.7 - rect.top) / span);
      const active = Math.min(steps.length - 1, Math.floor(progress * steps.length));
      steps.forEach((step, index) => {
        step.classList.toggle('is-active', index === active);
        step.classList.toggle('is-passed', index < active);
      });
      root.style.setProperty('--process-active', String(active));
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  });

  return (
    <div ref={host} className="site-director process-signal" aria-hidden="true">
      <span className="process-signal-track">
        <span className="process-signal-fill" />
      </span>
      <span className="process-signal-label">Sequence / 07</span>
    </div>
  );
}

/* ----------------------------------------------------------------- about */

const ABOUT_CHAPTERS = ['work', 'vision', 'principles', 'approach', 'people', 'next'] as const;

export function AboutMotion() {
  const host = useRef<HTMLDivElement>(null);
  usePageProgress(host, (root) => {
    const chapters = Array.from(root.querySelectorAll<HTMLElement>('[data-about-chapter]'));
    if (!chapters.length) return;
    let frame = 0;
    const paint = () => {
      frame = 0;
      const probe = window.innerHeight * 0.42;
      let current = chapters[0]?.dataset.aboutChapter ?? 'work';
      for (const chapter of chapters) {
        const rect = chapter.getBoundingClientRect();
        if (rect.top <= probe) current = chapter.dataset.aboutChapter ?? current;
      }
      root.dataset.aboutChapter = current;
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  });

  return (
    <div ref={host} className="site-director about-rail" aria-hidden="true">
      {ABOUT_CHAPTERS.map((chapter, index) => (
        <span key={chapter} className="about-rail-item" data-dot={chapter}>
          <span className="about-rail-index">{String(index + 1).padStart(2, '0')}</span>
          <span className="about-rail-dot" />
        </span>
      ))}
    </div>
  );
}

/* --------------------------------------------------------------- insights */

export function InsightsMotion() {
  const host = useRef<HTMLDivElement>(null);
  usePageProgress(host, (root) => {
    const cards = Array.from(root.querySelectorAll<HTMLElement>('.insights-card'));
    if (!cards.length || typeof IntersectionObserver === 'undefined') return;
    if (prefersReducedMotion()) {
      cards[0]?.classList.add('is-current');
      root.style.setProperty('--insights-active', '0');
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = cards.indexOf(entry.target as HTMLElement);
          cards.forEach((card) => card.classList.remove('is-current'));
          entry.target.classList.add('is-current');
          root.style.setProperty('--insights-active', String(Math.max(0, index)));
        }
      },
      { rootMargin: '-32% 0px -50% 0px', threshold: 0 },
    );
    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  });

  return (
    <div ref={host} className="site-director insights-rail" aria-hidden="true">
      <span className="insights-rail-line" />
      <span className="insights-rail-label">Reading index</span>
    </div>
  );
}

/* ---------------------------------------------------------------- contact */

export function ContactMotion() {
  const host = useRef<HTMLDivElement>(null);
  usePageProgress(host, (root) => {
    const fields = Array.from(root.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('form input:not([type="hidden"]):not([type="file"]), form select, form textarea'));
    const paint = () => {
      const filled = fields.filter((field) => {
        if (field instanceof HTMLInputElement && field.type === 'checkbox') return field.checked;
        return field.value.trim().length > 0;
      }).length;
      root.style.setProperty('--form-progress', fields.length ? clamp01(filled / fields.length).toFixed(3) : '0');
    };
    paint();
    root.addEventListener('input', paint);
    root.addEventListener('change', paint);
    const onFocus = (event: FocusEvent) => {
      const target = event.target as HTMLElement | null;
      root.classList.toggle('is-form-focused', Boolean(target?.closest('form')));
    };
    const onBlur = (event: FocusEvent) => {
      const next = event.relatedTarget as HTMLElement | null;
      if (!next?.closest('form')) root.classList.remove('is-form-focused');
    };
    root.addEventListener('focusin', onFocus);
    root.addEventListener('focusout', onBlur);

    let cleanupPointer: () => void = () => undefined;
    if (!prefersReducedMotion()) {
      const section = root.querySelector<HTMLElement>('.contact-stage') ?? root;
      let frame = 0;
      let px = 0;
      let py = 0;
      const draw = () => {
        frame = 0;
        section.style.setProperty('--pointer-x', `${px}px`);
        section.style.setProperty('--pointer-y', `${py}px`);
      };
      const onMove = (event: PointerEvent) => {
        if (event.pointerType === 'touch') return;
        const rect = section.getBoundingClientRect();
        px = event.clientX - rect.left;
        py = event.clientY - rect.top;
        if (!frame) frame = window.requestAnimationFrame(draw);
      };
      section.addEventListener('pointermove', onMove, { passive: true });
      cleanupPointer = () => {
        if (frame) window.cancelAnimationFrame(frame);
        section.removeEventListener('pointermove', onMove);
      };
    }

    return () => {
      root.removeEventListener('input', paint);
      root.removeEventListener('change', paint);
      root.removeEventListener('focusin', onFocus);
      root.removeEventListener('focusout', onBlur);
      cleanupPointer();
    };
  });

  return (
    <div ref={host} className="site-director contact-signal" aria-hidden="true">
      <svg viewBox="0 0 96 96" fill="none">
        <circle cx="48" cy="48" r="42" stroke="currentColor" strokeOpacity="0.15" />
        <circle className="contact-signal-ring" cx="48" cy="48" r="42" pathLength="100" stroke="#2DD4BF" strokeWidth="1.6" strokeLinecap="round" transform="rotate(-90 48 48)" />
        <circle cx="48" cy="48" r="5" fill="#20B89A" />
      </svg>
      <span className="contact-signal-label">Brief signal</span>
    </div>
  );
}

/* ------------------------------------------------------------------ legal */

export function LegalMotion({ tone = 'privacy' }: { tone?: 'privacy' | 'terms' | 'cookies' }) {
  const host = useRef<HTMLDivElement>(null);
  usePageProgress(host, (root) => {
    const sections = Array.from(root.querySelectorAll<HTMLElement>('[data-legal-body] section'));
    if (!sections.length || typeof IntersectionObserver === 'undefined') return;
    if (prefersReducedMotion()) {
      sections[0]?.classList.add('is-current');
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          sections.forEach((section) => section.classList.remove('is-current'));
          entry.target.classList.add('is-current');
        }
      },
      { rootMargin: '-24% 0px -64% 0px', threshold: 0 },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  });

  return (
    <div ref={host} className="site-director legal-director" data-tone={tone} aria-hidden="true">
      <div className="legal-progress">
        <span className="legal-progress-fill" />
      </div>
      <div className="legal-rail">
        <span />
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}

/* ----------------------------------------------------------- data request */

export function DataRequestMotion() {
  const host = useRef<HTMLDivElement>(null);
  usePageProgress(host, (root) => {
    const fields = Array.from(root.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('form input, form select, form textarea'));
    const form = root.querySelector<HTMLElement>('form');
    if (!form) return;
    const paint = () => {
      const active = document.activeElement;
      const index = fields.findIndex((field) => field === active);
      const valid = fields.filter((field) => field.value.trim().length > 0).length;
      root.style.setProperty('--request-progress', fields.length ? clamp01(valid / fields.length).toFixed(3) : '0');
      root.style.setProperty('--request-field', String(Math.max(0, index)));
      form.classList.toggle('is-active', index >= 0);
    };
    paint();
    root.addEventListener('focusin', paint);
    root.addEventListener('focusout', paint);
    root.addEventListener('input', paint);
    root.addEventListener('change', paint);
    return () => {
      root.removeEventListener('focusin', paint);
      root.removeEventListener('focusout', paint);
      root.removeEventListener('input', paint);
      root.removeEventListener('change', paint);
    };
  });

  return (
    <div ref={host} className="site-director data-request-signal" aria-hidden="true">
      <span className="data-request-scan" />
      <span className="data-request-label">Privacy request / progress</span>
    </div>
  );
}

/* ------------------------------------------------------------------- 404 */

export function NotFoundMotion() {
  const host = useRef<HTMLDivElement>(null);
  usePageProgress(host, (root) => {
    if (prefersReducedMotion()) return;
    let x = root.clientWidth * 0.76;
    let y = root.clientHeight * 0.34;
    const paint = () => {
      root.style.setProperty('--reticle-x', `${x.toFixed(1)}px`);
      root.style.setProperty('--reticle-y', `${y.toFixed(1)}px`);
    };
    paint();
    root.classList.add('is-reticle-active');
    let frame = 0;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const rect = root.getBoundingClientRect();
      x = Math.min(Math.max(0, event.clientX - rect.left), Math.max(1, rect.width));
      y = Math.min(Math.max(0, event.clientY - rect.top), Math.max(1, rect.height));
      if (!frame) {
        frame = window.requestAnimationFrame(() => {
          frame = 0;
          paint();
        });
      }
    };
    root.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      root.removeEventListener('pointermove', onMove);
      root.classList.remove('is-reticle-active');
    };
  });

  return (
    <div ref={host} className="site-director notfound-signal" aria-hidden="true">
      <span className="notfound-reticle" />
      <span className="notfound-label">Signal lost / recalibrating</span>
    </div>
  );
}

/* ------------------------------------------------------- detail spreads */

export function ServiceDetailMotion() {
  const host = useRef<HTMLDivElement>(null);
  usePageProgress(host);
  return <div ref={host} className="site-director service-spine" aria-hidden="true" />;
}

export function CaseStudyMotion() {
  const host = useRef<HTMLDivElement>(null);
  usePageProgress(host, (root) => {
    const chapters = Array.from(root.querySelectorAll<HTMLElement>('[data-case-chapter]'));
    if (!chapters.length || typeof IntersectionObserver === 'undefined') return;
    if (prefersReducedMotion()) {
      chapters[0]?.classList.add('is-current');
      root.style.setProperty('--case-active', '0');
      return;
    }
    const railItems = Array.from(root.querySelectorAll<HTMLElement>('.case-rail-item'));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = chapters.indexOf(entry.target as HTMLElement);
          chapters.forEach((chapter) => chapter.classList.remove('is-current'));
          entry.target.classList.add('is-current');
          railItems.forEach((item, itemIndex) => item.classList.toggle('is-lit', itemIndex === index));
          root.style.setProperty('--case-active', String(Math.max(0, index)));
        }
      },
      { rootMargin: '-38% 0px -50% 0px', threshold: 0 },
    );
    chapters.forEach((chapter) => observer.observe(chapter));
    return () => observer.disconnect();
  });

  return (
    <div ref={host} className="site-director case-rail" aria-hidden="true">
      {['Overview', 'Discovery', 'Approach', 'Craft', 'Stack', 'Outcome'].map((label, index) => (
        <span key={label} className="case-rail-item">
          <span className="case-rail-index">{String(index + 1).padStart(2, '0')}</span>
          <span className="case-rail-dot" />
        </span>
      ))}
    </div>
  );
}

export function TeamProfileMotion() {
  const host = useRef<HTMLDivElement>(null);
  usePageProgress(host, (root) => {
    if (prefersReducedMotion()) return;
    const portrait = root.querySelector<HTMLElement>('.profile-portrait');
    if (!portrait) return;
    let frame = 0;
    let tx = 0;
    let ty = 0;
    const paint = () => {
      frame = 0;
      portrait.style.setProperty('--tilt-x', tx.toFixed(3));
      portrait.style.setProperty('--tilt-y', ty.toFixed(3));
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const rect = root.getBoundingClientRect();
      tx = ((event.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      ty = ((event.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      if (!frame) frame = window.requestAnimationFrame(paint);
    };
    root.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      root.removeEventListener('pointermove', onMove);
    };
  });
  return <div ref={host} className="site-director team-profile-aura" aria-hidden="true" />;
}

export function ArticleMotion() {
  const host = useRef<HTMLDivElement>(null);
  usePageProgress(host, (root) => {
    const body = root.querySelector<HTMLElement>('[data-article-body]');
    if (!body) return;
    let frame = 0;
    const paint = () => {
      frame = 0;
      const rect = body.getBoundingClientRect();
      const span = Math.max(1, rect.height - window.innerHeight * 0.35);
      const progress = clamp01((window.innerHeight * 0.35 - rect.top) / span);
      root.style.setProperty('--article-progress', progress.toFixed(4));
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  });

  return (
    <div ref={host} className="site-director article-progress" aria-hidden="true">
      <span className="article-progress-fill" />
    </div>
  );
}
