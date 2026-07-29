"use client";

import * as React from "react";
import { animate, useInView, useMotionValue } from "framer-motion";
import { cn } from "@/lib/utils";
import { formatNumber } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/hooks/use-environment";

/**
 * Number counter.
 *
 * Two details matter for this not to look cheap:
 *
 *  - The value is written straight to `textContent` from a MotionValue
 *    subscription, so a 1.6s count does not schedule ~96 React renders.
 *  - The glyphs are tabular (`.tnum`), so the digits do not reflow as they
 *    tick. Without that, a counter passing 9 → 10 visibly jumps sideways.
 *
 * `replayKey` lets the case-study section re-run the count when the industry
 * changes, without remounting the node and losing its layout slot.
 */
export function Counter({
  value,
  prefix = "",
  suffix = "",
  decimals = 0,
  duration = 1.7,
  delay = 0,
  replayKey,
  className,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  duration?: number;
  delay?: number;
  replayKey?: string | number;
  className?: string;
}) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: false, amount: 0.5 });
  const reduced = usePrefersReducedMotion();
  const progress = useMotionValue(0);
  // `useInView` flips back to false when the element leaves; without this the
  // counter would replay every time the user scrolls past it.
  const played = React.useRef(false);

  React.useEffect(() => {
    played.current = false;
  }, [replayKey]);

  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const write = (n: number) =>
      (node.textContent = `${prefix}${formatNumber(n, decimals)}${suffix}`);

    if (reduced) {
      write(value);
      return;
    }

    if (!inView || played.current) return;
    played.current = true;

    progress.set(0);
    const unsubscribe = progress.on("change", write);
    const controls = animate(progress, value, {
      duration,
      delay,
      ease: [0.16, 1, 0.3, 1],
    });

    return () => {
      unsubscribe();
      controls.stop();
    };
  }, [inView, value, prefix, suffix, decimals, duration, delay, progress, reduced, replayKey]);

  return (
    <span
      ref={ref}
      className={cn("tnum", className)}
      // Server render carries the final value so the number is present for
      // crawlers and for anyone whose JS never arrives.
    >{`${prefix}${formatNumber(value, decimals)}${suffix}`}</span>
  );
}
