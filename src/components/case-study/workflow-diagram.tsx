"use client";

import * as React from "react";
import { motion, useInView } from "framer-motion";
import { CheckCircle2, Cpu, Inbox, ScanLine, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/hooks/use-environment";
import { EASE_OUT_EXPO } from "@/lib/gsap";
import type { WorkflowStep } from "@/types";

const icons = {
  inbox: Inbox,
  scan: ScanLine,
  cpu: Cpu,
  "shield-check": ShieldCheck,
  "check-circle": CheckCircle2,
} as const;

/**
 * The workflow visualisation.
 *
 *   Request → AI Analysis → Automation → Validation → Result
 *
 * Two behaviours make this feel like a running system rather than a diagram:
 *
 *  1. Steps light up in sequence when the diagram enters the viewport, and
 *     the connector between them *draws* rather than fades — the eye follows
 *     the direction of flow.
 *  2. Once the sequence completes, a packet loops down the spine on a slow
 *     cycle. The pipeline is meant to look like it is still processing work,
 *     because it is.
 *
 * Layout flips from a vertical spine on mobile to a horizontal rail on
 * desktop. Both are the same component; only the connector geometry differs,
 * which is why the connector is a sibling element and not a border.
 */
export function WorkflowDiagram({
  steps,
  replayKey,
  className,
}: {
  steps: WorkflowStep[];
  replayKey: string | number;
  className?: string;
}) {
  const ref = React.useRef<HTMLOListElement>(null);
  const inView = useInView(ref, { once: false, amount: 0.25 });
  const reduced = usePrefersReducedMotion();

  const [active, setActive] = React.useState(reduced ? steps.length : -1);
  const [looping, setLooping] = React.useState(false);

  /** Sequential light-up, restarted whenever the industry changes. */
  React.useEffect(() => {
    if (reduced) {
      setActive(steps.length);
      setLooping(false);
      return;
    }
    if (!inView) return;

    setActive(-1);
    setLooping(false);

    const timers = steps.map((_, index) =>
      window.setTimeout(() => setActive(index), 260 + index * 400),
    );
    const finish = window.setTimeout(
      () => {
        setActive(steps.length);
        setLooping(true);
      },
      260 + steps.length * 400,
    );

    return () => {
      timers.forEach(window.clearTimeout);
      window.clearTimeout(finish);
    };
  }, [replayKey, inView, steps, reduced]);

  return (
    <ol
      ref={ref}
      className={cn(
        "relative flex flex-col gap-0 lg:flex-row lg:items-stretch lg:gap-0",
        className,
      )}
    >
      {steps.map((step, index) => {
        const Icon = icons[step.icon];
        const lit = index <= active;
        const isLast = index === steps.length - 1;

        return (
          <li key={`${replayKey}-${step.stage}`} className="relative flex flex-1 lg:flex-col">
            {/* ---- Connector (rendered before the node so it sits under) --- */}
            {!isLast && <Connector lit={index < active} looping={looping} />}

            <div className="flex flex-1 gap-4 pb-8 lg:flex-col lg:gap-0 lg:pr-6 lg:pb-0">
              {/* ---- Node --------------------------------------------- */}
              <div className="relative z-10 flex shrink-0 items-start lg:mb-5">
                <motion.span
                  className={cn(
                    "grid size-11 place-items-center rounded-xl border",
                    "transition-[background-color,border-color,color,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                    lit
                      ? "border-[var(--ind)] bg-[color-mix(in_oklch,var(--ind)_16%,transparent)] text-[var(--ind)] shadow-[0_0_28px_-6px_var(--ind)]"
                      : "glass text-subtle-foreground border-[var(--border)]",
                  )}
                  animate={
                    reduced ? undefined : { scale: index === active ? [1, 1.12, 1] : 1 }
                  }
                  transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
                >
                  <Icon className="size-[1.05rem]" />
                </motion.span>
              </div>

              {/* ---- Copy --------------------------------------------- */}
              <motion.div
                className="min-w-0 flex-1"
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={reduced ? undefined : { opacity: lit ? 1 : 0.35, y: lit ? 0 : 8 }}
                transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
              >
                <div className="flex items-baseline gap-2">
                  <span
                    className={cn(
                      "text-eyebrow transition-colors duration-500",
                      lit ? "text-[var(--ind)]" : "text-subtle-foreground",
                    )}
                  >
                    {step.stage}
                  </span>
                  <span className="text-subtle-foreground font-mono text-[0.625rem] tracking-[0.08em]">
                    {step.duration}
                  </span>
                </div>

                <h4 className="mt-2 text-[0.9375rem] leading-snug font-medium tracking-[-0.015em]">
                  {step.title}
                </h4>
                <p className="text-muted-foreground mt-1.5 text-[0.8125rem] leading-relaxed">
                  {step.description}
                </p>
              </motion.div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* -------------------------------------------------------------------------- */
/*  Connector                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * The rail between two steps.
 *
 * Vertical on mobile (down the left gutter, behind the icons), horizontal on
 * desktop (through the icon row). Both are absolutely positioned so the
 * connector never participates in layout — if it did, the last step would be
 * a different height from the rest.
 */
function Connector({ lit, looping }: { lit: boolean; looping: boolean }) {
  const reduced = usePrefersReducedMotion();

  return (
    <>
      {/* Mobile: vertical */}
      <span aria-hidden className="absolute top-11 bottom-0 left-[1.375rem] w-px lg:hidden">
        <span className="bg-border absolute inset-0" />
        <motion.span
          className="absolute inset-x-0 top-0 origin-top bg-[linear-gradient(to_bottom,var(--ind),color-mix(in_oklch,var(--ind)_25%,transparent))]"
          style={{ bottom: 0 }}
          initial={reduced ? false : { scaleY: 0 }}
          animate={reduced ? undefined : { scaleY: lit ? 1 : 0 }}
          transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
        />
        {looping && !reduced && (
          <motion.span
            className="absolute left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-[var(--ind)] shadow-[0_0_10px_2px_var(--ind)]"
            animate={{ top: ["0%", "100%"], opacity: [0, 1, 1, 0] }}
            transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 2.6, ease: "easeInOut" }}
          />
        )}
      </span>

      {/* Desktop: horizontal, aligned to the icon centre-line */}
      <span
        aria-hidden
        className="absolute top-[1.375rem] right-0 left-11 hidden h-px lg:block"
      >
        <span className="bg-border absolute inset-0" />
        <motion.span
          className="absolute inset-y-0 left-0 w-full origin-left bg-[linear-gradient(to_right,var(--ind),color-mix(in_oklch,var(--ind)_25%,transparent))]"
          initial={reduced ? false : { scaleX: 0 }}
          animate={reduced ? undefined : { scaleX: lit ? 1 : 0 }}
          transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
        />
        {looping && !reduced && (
          <motion.span
            className="absolute top-1/2 size-1.5 -translate-y-1/2 rounded-full bg-[var(--ind)] shadow-[0_0_10px_2px_var(--ind)]"
            animate={{ left: ["0%", "100%"], opacity: [0, 1, 1, 0] }}
            transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 2.6, ease: "easeInOut" }}
          />
        )}
      </span>
    </>
  );
}
