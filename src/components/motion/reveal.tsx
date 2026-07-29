"use client";

import * as React from "react";
import { motion, useInView, type Variants } from "framer-motion";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/hooks/use-environment";
import { EASE_OUT_EXPO } from "@/lib/gsap";

/**
 * Division of labour between the two animation libraries:
 *
 *   Framer  — small, self-contained entrances (a card, a paragraph, a list).
 *   GSAP    — anything needing a scrubbed timeline, a pin, or precise
 *             sequencing across many unrelated elements.
 *
 * Keeping that line sharp stops both libraries from half-implementing the
 * other's job, and means every scroll-linked timeline lives in one place.
 */

const DISTANCE = 28;

const directions = {
  up: { y: DISTANCE, x: 0 },
  down: { y: -DISTANCE, x: 0 },
  left: { x: DISTANCE, y: 0 },
  right: { x: -DISTANCE, y: 0 },
  none: { x: 0, y: 0 },
} as const;

type RevealTag = "div" | "section" | "li" | "article" | "span" | "p" | "header";

export interface RevealProps extends React.HTMLAttributes<HTMLElement> {
  as?: RevealTag;
  from?: keyof typeof directions;
  delay?: number;
  duration?: number;
  /** Fraction of the element that must be visible before it plays. */
  amount?: number;
  once?: boolean;
  blur?: boolean;
}

export function Reveal({
  as = "div",
  from = "up",
  delay = 0,
  duration = 0.8,
  amount = 0.2,
  once = true,
  blur = true,
  className,
  children,
  ...props
}: RevealProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once, amount });
  const reduced = usePrefersReducedMotion();

  // The `as` union is wider than any single intrinsic element's props, so both
  // branches are erased to one shape here rather than at every call site.
  const Component = motion[as] as typeof motion.div;
  const Static = as as "div";
  const offset = directions[from];

  if (reduced) {
    return (
      <Static className={className} {...(props as React.ComponentProps<"div">)}>
        {children}
      </Static>
    );
  }

  return (
    <Component
      ref={ref}
      className={className}
      initial={{ opacity: 0, ...offset, filter: blur ? "blur(8px)" : "blur(0px)" }}
      animate={
        inView
          ? { opacity: 1, x: 0, y: 0, filter: "blur(0px)" }
          : { opacity: 0, ...offset, filter: blur ? "blur(8px)" : "blur(0px)" }
      }
      transition={{ duration, delay, ease: EASE_OUT_EXPO }}
      {...(props as React.ComponentProps<typeof motion.div>)}
    >
      {children}
    </Component>
  );
}

/* -------------------------------------------------------------------------- */
/*  Stagger group — parent orchestrates, children only declare `item`          */
/* -------------------------------------------------------------------------- */

export const staggerParent: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.09, delayChildren: 0.06 } },
};

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 26, filter: "blur(8px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.75, ease: EASE_OUT_EXPO },
  },
};

export function StaggerGroup({
  className,
  children,
  amount = 0.15,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { amount?: number }) {
  const reduced = usePrefersReducedMotion();

  if (reduced) {
    return (
      <div className={className} {...props}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      className={className}
      variants={staggerParent}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount }}
      {...(props as React.ComponentProps<typeof motion.div>)}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  const reduced = usePrefersReducedMotion();

  if (reduced) {
    return (
      <div className={className} {...props}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      variants={staggerItem}
      className={className}
      {...(props as React.ComponentProps<typeof motion.div>)}
    >
      {children}
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Line-mask text reveal                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Headline reveal: each line slides up out of its own clipping mask.
 *
 * The lines are passed in pre-split rather than measured at runtime. Measuring
 * would mean a layout read on every resize and a flash of unmasked text before
 * the first paint; authoring the break points is both cheaper and gives the
 * typographer control over where the headline wraps.
 */
export function MaskedLines({
  lines,
  className,
  lineClassName,
  delay = 0,
  stagger = 0.085,
  duration = 1.05,
}: {
  lines: React.ReactNode[];
  className?: string;
  lineClassName?: string;
  delay?: number;
  stagger?: number;
  duration?: number;
}) {
  const reduced = usePrefersReducedMotion();

  return (
    <span className={cn("block", className)}>
      {lines.map((line, index) =>
        reduced ? (
          <span key={index} className={cn("block", lineClassName)}>
            {line}
          </span>
        ) : (
          <span key={index} className="reveal-mask">
            <motion.span
              className={cn("block", lineClassName)}
              initial={{ y: "112%" }}
              animate={{ y: "0%" }}
              transition={{
                duration,
                delay: delay + index * stagger,
                ease: EASE_OUT_EXPO,
              }}
            >
              {line}
            </motion.span>
          </span>
        ),
      )}
    </span>
  );
}
