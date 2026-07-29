"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

/** Subscribes to a media query without tearing during hydration. */
export function useMediaQuery(query: string, serverValue = false) {
  const subscribe = (onChange: () => void) => {
    const mql = window.matchMedia(query);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  };

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

/**
 * The single motion authority. GSAP timelines, Framer variants, Lenis and the
 * R3F canvas all read this, so `prefers-reduced-motion` disables every layer
 * at once rather than in eight separate places.
 */
export function usePrefersReducedMotion() {
  return useMediaQuery("(prefers-reduced-motion: reduce)", false);
}

export function useIsMobile() {
  return useMediaQuery("(max-width: 767px)", false);
}

export function useIsTouch() {
  return useMediaQuery("(hover: none)", false);
}

/** True only after hydration — gates anything that must not render on the server. */
export function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

/**
 * Coarse device-capability probe that decides whether the WebGL background is
 * worth mounting at all. Cheap, synchronous, and wrong only in the harmless
 * direction — a false negative costs a background, a false positive costs
 * frames on a phone.
 */
export function useCanRender3D() {
  const mounted = useMounted();
  const reduced = usePrefersReducedMotion();
  const [capable, setCapable] = useState(false);

  useEffect(() => {
    if (!mounted) return;

    const cores = navigator.hardwareConcurrency ?? 4;
    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection?.saveData;

    if (saveData || cores < 4 || memory < 4) {
      setCapable(false);
      return;
    }

    // Confirm a context is actually obtainable before we pay to load three.js.
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2") ??
      canvas.getContext("webgl") ??
      canvas.getContext("experimental-webgl");
    setCapable(Boolean(gl));

    // Free the probe context immediately — browsers cap concurrent contexts,
    // and a leaked one can starve the real canvas that mounts a tick later.
    (gl as WebGLRenderingContext | null)
      ?.getExtension("WEBGL_lose_context")
      ?.loseContext();
  }, [mounted]);

  return mounted && capable && !reduced;
}

/** Scroll position past a threshold — drives the header's condensed state. */
export function useScrolled(threshold = 24) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      setScrolled(window.scrollY > threshold);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };

    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [threshold]);

  return scrolled;
}
