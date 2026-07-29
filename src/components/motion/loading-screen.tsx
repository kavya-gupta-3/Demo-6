"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EASE_OUT_EXPO } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-environment";
import { site } from "@/data/site";

const SESSION_KEY = "enclave:booted";

/**
 * First-visit boot sequence.
 *
 * Deliberately short and deliberately once-per-session. A splash screen buys
 * you one thing — it hides the moment where fonts swap and the WebGL context
 * comes up, which is the ugliest 400ms of any page like this. It costs you
 * something too, so it is gated on `sessionStorage`: the second time you land
 * on this page in a session there is no curtain at all.
 *
 * It also never blocks: the page underneath is fully interactive the instant
 * the curtain lifts, and the curtain lifts on a timer rather than on a load
 * event that a stalled third-party request could hold open forever.
 */
export function LoadingScreen() {
  const reduced = usePrefersReducedMotion();
  const [done, setDone] = React.useState(true);

  React.useEffect(() => {
    if (reduced) return;

    let booted = true;
    try {
      booted = window.sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      // Private-mode Safari throws on sessionStorage access. Treat that as
      // "already booted" rather than showing the curtain on every navigation.
    }
    if (booted) return;

    setDone(false);
    document.documentElement.classList.add("lenis-stopped");

    const timer = window.setTimeout(() => {
      setDone(true);
      document.documentElement.classList.remove("lenis-stopped");
      try {
        window.sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        /* non-fatal */
      }
    }, 1750);

    return () => {
      window.clearTimeout(timer);
      document.documentElement.classList.remove("lenis-stopped");
    };
  }, [reduced]);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          className="bg-background-deep fixed inset-0 z-[100] flex items-center justify-center"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, filter: "blur(12px)" }}
          transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
        >
          <div className="bloom absolute size-[34rem] opacity-60" aria-hidden />

          <div className="relative flex flex-col items-center gap-8">
            <motion.div
              initial={{ opacity: 0, y: 14, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.9, ease: EASE_OUT_EXPO }}
              className="flex items-center gap-3"
            >
              <BootMark />
              <span className="text-[1.35rem] font-medium tracking-[-0.03em]">
                {site.name}
              </span>
            </motion.div>

            {/* Determinate-looking bar on a fixed timeline. An indeterminate
                spinner would suggest we are waiting on something we are not. */}
            <div className="bg-border-strong h-px w-52 overflow-hidden rounded-full">
              <motion.div
                className="h-full w-full origin-left bg-[linear-gradient(to_right,var(--spectral-1),var(--spectral-2),var(--spectral-3))]"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1.55, ease: [0.4, 0, 0.2, 1] }}
              />
            </div>

            <motion.p
              className="text-eyebrow text-subtle-foreground"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.35, duration: 0.6 }}
            >
              Establishing private session
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** The logo mark, drawn once with a stroke-dash reveal. */
function BootMark() {
  return (
    <svg width="30" height="30" viewBox="0 0 32 32" fill="none" aria-hidden>
      <motion.path
        d="M16 2.5 27.5 9v14L16 29.5 4.5 23V9L16 2.5Z"
        stroke="var(--spectral-2)"
        strokeWidth="1.4"
        strokeLinejoin="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 1.2, ease: EASE_OUT_EXPO, delay: 0.1 }}
      />
      <motion.circle
        cx="16"
        cy="16"
        r="4.2"
        fill="var(--spectral-1)"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.7, ease: EASE_OUT_EXPO, delay: 0.75 }}
        style={{ transformOrigin: "16px 16px" }}
      />
    </svg>
  );
}
