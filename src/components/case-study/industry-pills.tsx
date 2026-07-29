"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useIndustry } from "@/hooks/use-industry";
import { usePrefersReducedMotion } from "@/hooks/use-environment";
import type { IndustryId } from "@/types";

/**
 * Industry switcher.
 *
 * The selected state is a single shared element animated with Framer's
 * `layoutId`, not one background per pill fading in and out. That distinction
 * is the whole effect: the highlight physically travels between pills, which
 * tells the eye these are three states of one control rather than three
 * independent toggles.
 *
 * Implemented as a radiogroup rather than buttons so arrow keys move between
 * options — which is what a keyboard user expects from a segmented control.
 */
export function IndustryPills({ className }: { className?: string }) {
  const { all, industryId, select } = useIndustry();
  const reduced = usePrefersReducedMotion();
  const refs = React.useRef<Record<string, HTMLButtonElement | null>>({});

  const onKeyDown = (event: React.KeyboardEvent) => {
    const keys = ["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"];
    if (!keys.includes(event.key)) return;

    event.preventDefault();
    const index = all.findIndex((industry) => industry.id === industryId);
    const forward = event.key === "ArrowRight" || event.key === "ArrowDown";
    const next = all[(index + (forward ? 1 : -1) + all.length) % all.length];

    select(next.id);
    // Roving focus: the newly selected option must also receive focus, or the
    // next arrow press restarts from the old one.
    refs.current[next.id]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label="Select an industry"
      onKeyDown={onKeyDown}
      className={cn(
        "glass glass-sheen inline-flex items-center gap-1 rounded-full p-1.5",
        className,
      )}
    >
      {all.map((industry) => {
        const active = industry.id === industryId;

        return (
          <button
            key={industry.id}
            ref={(node) => {
              refs.current[industry.id] = node;
            }}
            type="button"
            role="radio"
            aria-checked={active}
            // Only the selected option is tabbable; arrows handle the rest.
            tabIndex={active ? 0 : -1}
            data-cursor="grow"
            onClick={() => select(industry.id as IndustryId)}
            style={
              {
                // Each pill carries its own accent so the inactive ones keep
                // their identity instead of all glowing the selected hue.
                "--ind": industry.accent.base,
                "--ind-2": industry.accent.partner,
                "--ind-ink": industry.accent.ink,
              } as React.CSSProperties
            }
            className={cn(
              "relative rounded-full px-4 py-2 text-sm font-medium sm:px-5 sm:py-2.5",
              "transition-colors duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]",
              "focus-visible:outline-ring focus-visible:outline-2 focus-visible:outline-offset-2",
              active
                ? "text-[var(--ind-ink)]"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {active && (
              <motion.span
                aria-hidden
                layoutId="industry-pill"
                className="absolute inset-0 -z-10 rounded-full bg-[linear-gradient(100deg,var(--ind),var(--ind-2))] shadow-[0_10px_30px_-12px_var(--ind)]"
                transition={
                  reduced
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 420, damping: 36, mass: 0.7 }
                }
              />
            )}
            <span className="relative">{industry.name}</span>
          </button>
        );
      })}
    </div>
  );
}
