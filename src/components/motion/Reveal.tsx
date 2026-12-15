'use client';

import { motion, useInView, useReducedMotion, type Variants } from 'framer-motion';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

const EASE = [0.16, 1, 0.3, 1] as const;

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  once?: boolean;
  as?: 'div' | 'section' | 'article' | 'li' | 'span';
  immediate?: boolean;
};

/**
 * Progressive reveal.
 *
 * The server always renders content visible. Only after hydration, and only
 * for blocks that start below the viewport, is a transform/opacity reveal
 * armed. Above-the-fold content (including every `immediate` hero block) never
 * hides, so LCP is not gated on JavaScript and no-JS visitors see the page.
 * A safety timer and the reduced-motion preference both restore visibility.
 */
export function Reveal({ children, className, delay = 0, y = 18, once = true, as = 'div', immediate = false }: RevealProps) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement | null>(null);
  const inView = useInView(ref, { once, margin: '-8% 0px -8% 0px' });
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (immediate || reduced) return;
    if (typeof IntersectionObserver === 'undefined') return;
    const node = ref.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const startsVisible = rect.top < window.innerHeight && rect.bottom > 0;
    if (startsVisible) return;
    setArmed(true);
    // If an observer or hydration edge case prevents the reveal, never leave
    // the block permanently hidden.
    const safety = window.setTimeout(() => setArmed(false), 6000);
    return () => window.clearTimeout(safety);
  }, [immediate, reduced]);

  const Component = motion[as];

  if (immediate) {
    return <Component className={cn(className)}>{children}</Component>;
  }

  const visible = !armed || reduced === true || inView;

  const variants: Variants = {
    hidden: {
      opacity: 0,
      y: reduced ? 0 : y,
      transition: { duration: 0 },
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduced ? 0 : 0.48, delay, ease: EASE },
    },
  };

  return (
    <Component
      ref={ref as never}
      className={cn(className)}
      initial={false}
      animate={visible ? 'visible' : 'hidden'}
      variants={variants}
      onFocusCapture={() => setArmed(false)}
    >
      {children}
    </Component>
  );
}

export const MotionReveal = Reveal;

export function StaggerGroup({ children, className, step = 0.06 }: { children: ReactNode; className?: string; step?: number }) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, margin: '-8% 0px -8% 0px' });
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (reduced) return;
    if (typeof IntersectionObserver === 'undefined') return;
    const node = ref.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const startsVisible = rect.top < window.innerHeight && rect.bottom > 0;
    if (startsVisible) return;
    setArmed(true);
    const safety = window.setTimeout(() => setArmed(false), 6000);
    return () => window.clearTimeout(safety);
  }, [reduced]);

  const visible = !armed || reduced === true || inView;

  return (
    <motion.div
      ref={ref}
      className={cn(className)}
      initial={false}
      animate={visible ? 'visible' : 'hidden'}
      variants={{
        hidden: { transition: { staggerChildren: 0, delayChildren: 0 } },
        visible: { transition: { staggerChildren: reduced ? 0 : step } },
      }}
      onFocusCapture={() => setArmed(false)}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={cn(className)}
      variants={{
        hidden: { opacity: 0, y: reduced ? 0 : 16, transition: { duration: 0 } },
        visible: { opacity: 1, y: 0, transition: { duration: reduced ? 0 : 0.48, ease: EASE } },
      }}
    >
      {children}
    </motion.div>
  );
}
