"use client";

import { m, type Variants } from "motion/react";

const item: Variants = {
  hidden: { opacity: 0, y: 28 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

const group: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.08 } },
};

type RevealProps = { children: React.ReactNode; className?: string; delay?: number };

export function Reveal({ children, className, delay = 0 }: RevealProps) {
  return (
    <m.div
      className={className}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.15 }}
      variants={{ hidden: item.hidden, shown: { opacity: 1, y: 0, transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] } } }}
    >
      {children}
    </m.div>
  );
}

export function RevealGroup({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <m.div className={className} initial="hidden" whileInView="shown" viewport={{ once: true, amount: 0.1 }} variants={group}>
      {children}
    </m.div>
  );
}

export function RevealItem({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <m.div className={className} variants={item}>
      {children}
    </m.div>
  );
}
