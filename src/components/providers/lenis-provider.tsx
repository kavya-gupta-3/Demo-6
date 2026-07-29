"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { ScrollTrigger, gsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-environment";

/**
 * Lenis smooth scroll, driven by GSAP's ticker.
 *
 * The important detail is that Lenis is *not* running its own RAF loop here.
 * Two independent loops produce sub-pixel disagreement between the scroll
 * position Lenis reports and the one ScrollTrigger reads, which shows up as
 * scroll-linked animations jittering. One ticker, one source of truth.
 */
export function LenisProvider({ children }: { children: React.ReactNode }) {
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) return;

    const lenis = new Lenis({
      duration: 1.05,
      // Expo-out: fast pickup, long glide. Reads as weight, not as lag.
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      touchMultiplier: 1.6,
      wheelMultiplier: 0.95,
      // Native momentum on touch already feels right; overriding it fights the OS.
      syncTouch: false,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Lets any component command the scroller without prop drilling a ref.
    const scrollTo = (event: Event) => {
      const { target, offset } = (
        event as CustomEvent<{ target: string | number; offset?: number }>
      ).detail;
      lenis.scrollTo(target, { offset: offset ?? 0, duration: 1.3 });
    };
    window.addEventListener("lenis:scroll-to", scrollTo);

    return () => {
      window.removeEventListener("lenis:scroll-to", scrollTo);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [reduced]);

  return <>{children}</>;
}

/** Imperative scroll helper for anchors and the "back to top" affordance. */
export function scrollToTarget(target: string | number, offset = -88) {
  if (typeof window === "undefined") return;

  // Reduced-motion users never get a Lenis instance, so the event would fall
  // on the floor. Fall back to the platform scroller.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    if (typeof target === "string") {
      document.querySelector(target)?.scrollIntoView({ behavior: "auto" });
    } else {
      window.scrollTo({ top: target, behavior: "auto" });
    }
    return;
  }

  window.dispatchEvent(
    new CustomEvent("lenis:scroll-to", { detail: { target, offset } }),
  );
}
