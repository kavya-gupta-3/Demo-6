"use client";

import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * GSAP setup, registered exactly once.
 *
 * Everything animated with GSAP goes through `useGsap` below, which wraps the
 * work in `gsap.context()`. That context is what makes cleanup automatic: on
 * unmount, every tween, ScrollTrigger and inline style it created is
 * reverted. Without it, client-side navigation leaks ScrollTriggers and the
 * second visit to a section animates against stale positions.
 */

let registered = false;

if (typeof window !== "undefined" && !registered) {
  registered = true;
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: "power3.out", duration: 0.9 });
  // Mobile browsers fire `resize` on every URL-bar collapse; recalculating
  // pinned triggers there causes visible jumps mid-scroll.
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export { gsap, ScrollTrigger };

/** Brand motion constants. Every timeline reads these; nothing hard-codes. */
export const motion = {
  ease: "power3.out",
  easeExpo: "expo.out",
  fast: 0.4,
  base: 0.9,
  slow: 1.4,
  stagger: 0.08,
} as const;

/** Shared Framer easing — the same curve as GSAP's `power3.out`. */
export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

type GsapScope = React.RefObject<HTMLElement | null>;

/**
 * Scoped GSAP effect.
 *
 * @param factory  Receives the scope element; register tweens inside it.
 * @param deps     Re-runs (and fully reverts) when these change.
 * @param enabled  Pass `false` under reduced motion to skip animating entirely.
 */
export function useGsap(
  factory: (scope: HTMLElement) => void,
  deps: unknown[] = [],
  enabled = true,
) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const scope = ref.current;
    if (!scope || !enabled) return;

    const ctx = gsap.context(() => factory(scope), scope);
    // Late-loading fonts and images shift layout; recalculate once settled.
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 320);

    return () => {
      window.clearTimeout(timer);
      ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, ...deps]);

  return ref as GsapScope;
}

/**
 * Splits an element's text into per-word spans inside overflow-hidden masks,
 * ready for a line reveal. GSAP's own SplitText is a paid plugin; this covers
 * the case we need at zero cost, and preserves the original string on
 * `aria-label` so screen readers still get one continuous sentence.
 */
export function splitWords(element: HTMLElement): HTMLElement[] {
  if (element.dataset.split === "true") {
    return Array.from(element.querySelectorAll<HTMLElement>("[data-word]"));
  }

  const text = element.textContent ?? "";
  element.dataset.split = "true";
  element.setAttribute("aria-label", text);
  element.textContent = "";

  const nodes: HTMLElement[] = [];

  for (const word of text.split(/(\s+)/)) {
    if (!word.trim()) {
      element.appendChild(document.createTextNode(word));
      continue;
    }

    const mask = document.createElement("span");
    mask.style.display = "inline-block";
    mask.style.overflow = "hidden";
    mask.style.verticalAlign = "top";
    mask.setAttribute("aria-hidden", "true");

    const inner = document.createElement("span");
    inner.style.display = "inline-block";
    inner.dataset.word = "";
    inner.textContent = word;

    mask.appendChild(inner);
    element.appendChild(mask);
    nodes.push(inner);
  }

  return nodes;
}
