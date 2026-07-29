"use client";

import * as React from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { cn } from "@/lib/utils";
import { useIsTouch, usePrefersReducedMotion } from "@/hooks/use-environment";

/**
 * Trailing cursor ring.
 *
 * The native cursor is left alone — hiding it is the single most common way a
 * "designer" cursor becomes an accessibility problem, because any frame drop
 * then leaves the user with no pointer at all. This ring trails behind the
 * real one instead, on a spring loose enough to read as a separate object.
 *
 * It grows and picks up the industry accent over anything marked
 * `data-cursor="grow"`, which is set on every card, pill and button.
 */
export function Cursor() {
  const isTouch = useIsTouch();
  const reduced = usePrefersReducedMotion();
  const disabled = isTouch || reduced;

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 340, damping: 30, mass: 0.45 });
  const sy = useSpring(y, { stiffness: 340, damping: 30, mass: 0.45 });

  const [active, setActive] = React.useState(false);
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    if (disabled) return;

    const onMove = (event: PointerEvent) => {
      x.set(event.clientX);
      y.set(event.clientY);
      setVisible(true);
      // `closest` on every move is fine here — it walks at most a handful of
      // ancestors and costs far less than the spring it feeds.
      setActive(Boolean((event.target as Element | null)?.closest?.('[data-cursor="grow"]')));
    };
    const onLeave = () => setVisible(false);

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [disabled, x, y]);

  if (disabled) return null;

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-[80] hidden md:block"
      style={{ x: sx, y: sy }}
    >
      {/*
        Split responsibility on purpose: Framer animates the geometry, CSS
        transitions handle the colour. Framer cannot interpolate `color-mix()`
        or a bare `var()` — it treats them as non-animatable and drops the
        tween — whereas the browser interpolates both natively.
      */}
      <motion.div
        className={cn(
          "rounded-full border",
          "transition-[background-color,border-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
          active
            ? "border-[var(--ind)] bg-[color-mix(in_oklch,var(--ind)_14%,transparent)]"
            : "border-border-strong bg-transparent",
        )}
        animate={{
          width: active ? 44 : 22,
          height: active ? 44 : 22,
          opacity: visible ? (active ? 1 : 0.5) : 0,
        }}
        transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
        style={{ translateX: "-50%", translateY: "-50%" }}
      />
    </motion.div>
  );
}
