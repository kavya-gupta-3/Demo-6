"use client";

import * as React from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";
import { useIsTouch, usePrefersReducedMotion } from "@/hooks/use-environment";

/**
 * Magnetic hover.
 *
 * Pointer offset is written into MotionValues and read by a spring, so the
 * transform updates outside React's render cycle — moving the mouse never
 * triggers a re-render. Disabled on touch, where there is no hover state to
 * respond to and the effect only produces a jump on tap.
 */
export function Magnetic({
  children,
  strength = 0.32,
  radius = 130,
  className,
}: {
  children: React.ReactNode;
  strength?: number;
  radius?: number;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const isTouch = useIsTouch();
  const reduced = usePrefersReducedMotion();
  const disabled = isTouch || reduced;

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const spring = { stiffness: 230, damping: 22, mass: 0.4 };
  const sx = useSpring(x, spring);
  const sy = useSpring(y, spring);

  const handleMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const element = ref.current;
    if (disabled || !element) return;

    const rect = element.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    // Falls off toward the edge of the radius so the pull never snaps on entry.
    const falloff = Math.max(0, 1 - Math.hypot(dx, dy) / (radius + rect.width / 2));

    x.set(dx * strength * falloff);
    y.set(dy * strength * falloff);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  if (disabled) return <div className={className}>{children}</div>;

  return (
    <motion.div
      ref={ref}
      className={cn("inline-block", className)}
      style={{ x: sx, y: sy }}
      onMouseMove={handleMove}
      onMouseLeave={reset}
    >
      {children}
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Scroll parallax                                                            */
/* -------------------------------------------------------------------------- */

/**
 * Framer rather than GSAP here: this needs no pin and no trigger, just one
 * value mapped to a transform, and keeping it off ScrollTrigger means one
 * fewer thing to refresh when the page height changes.
 */
export function Parallax({
  children,
  offset = 60,
  className,
}: {
  children: React.ReactNode;
  offset?: number;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();
  const progress = useMotionValue(0);
  const y = useTransform(progress, [0, 1], [offset, -offset]);
  const smooth = useSpring(y, { stiffness: 120, damping: 30, mass: 0.6 });

  React.useEffect(() => {
    if (reduced) return;
    const element = ref.current;
    if (!element) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = element.getBoundingClientRect();
      progress.set((window.innerHeight - rect.top) / (window.innerHeight + rect.height));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [progress, reduced]);

  if (reduced) return <div className={className}>{children}</div>;

  return (
    <motion.div ref={ref} className={className} style={{ y: smooth }}>
      {children}
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */
/*  3D tilt                                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Pointer-tracked tilt for the industry cards.
 *
 * Also publishes the normalised pointer position as `--mx` / `--my` on the
 * element, which the card's spotlight gradient reads. One pointer listener
 * feeds both the transform and the lighting, instead of two.
 */
export function Tilt({
  children,
  className,
  max = 8,
  scale = 1.015,
  glare = true,
}: {
  children: React.ReactNode;
  className?: string;
  /** Maximum rotation in degrees on each axis. */
  max?: number;
  scale?: number;
  glare?: boolean;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const isTouch = useIsTouch();
  const reduced = usePrefersReducedMotion();
  const disabled = isTouch || reduced;

  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const s = useMotionValue(1);

  const spring = { stiffness: 260, damping: 26, mass: 0.5 };
  const srx = useSpring(rx, spring);
  const sry = useSpring(ry, spring);
  const ss = useSpring(s, spring);

  const handleMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const element = ref.current;
    if (disabled || !element) return;

    const rect = element.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;

    // Y-rotation follows horizontal travel, X-rotation is inverted so the card
    // tips *away* from the cursor — the direction a real object would.
    ry.set((px - 0.5) * max * 2);
    rx.set(-(py - 0.5) * max * 2);
    s.set(scale);

    if (glare) {
      element.style.setProperty("--mx", `${px * 100}%`);
      element.style.setProperty("--my", `${py * 100}%`);
    }
  };

  const reset = () => {
    rx.set(0);
    ry.set(0);
    s.set(1);
  };

  if (disabled) return <div className={className}>{children}</div>;

  return (
    <motion.div
      ref={ref}
      className={cn("preserve-3d", className)}
      style={{ rotateX: srx, rotateY: sry, scale: ss }}
      onMouseMove={handleMove}
      onMouseLeave={reset}
    >
      {children}
    </motion.div>
  );
}
