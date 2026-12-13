'use client';

import { motion, useReducedMotion, type Variants } from 'framer-motion';
import type { ReactNode } from 'react';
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

export function Reveal({ children, className, delay = 0, y = 18, once = true, as = 'div', immediate = false }: RevealProps) {
  const reduced = useReducedMotion();
  const Component = motion[as];

  const variants: Variants = {
    hidden: { opacity: 0, y: reduced ? 0 : y },
    visible: { opacity: 1, y: 0, transition: { duration: reduced ? 0 : 0.48, delay, ease: EASE } },
  };

  return (
    <Component
      className={cn(className)}
      initial="hidden"
      {...(immediate
        ? { animate: 'visible' }
        : { whileInView: 'visible', viewport: { once, margin: '-8% 0px -8% 0px' } })}
      variants={variants}
    >
      {children}
    </Component>
  );
}

export const MotionReveal = Reveal;

export function StaggerGroup({ children, className, step = 0.06 }: { children: ReactNode; className?: string; step?: number }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={cn(className)}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-8% 0px -8% 0px' }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: reduced ? 0 : step } },
      }}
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
        hidden: { opacity: 0, y: reduced ? 0 : 16 },
        visible: { opacity: 1, y: 0, transition: { duration: reduced ? 0 : 0.48, ease: EASE } },
      }}
    >
      {children}
    </motion.div>
  );
}
