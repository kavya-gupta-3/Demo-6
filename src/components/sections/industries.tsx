"use client";

import * as React from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { Section, SectionHeading } from "@/components/ui/primitives";
import { Reveal } from "@/components/motion/reveal";
import { Tilt } from "@/components/motion/magnetic";
import { IndustryArt } from "@/components/case-study/industry-art";
import { useIndustry } from "@/hooks/use-industry";
import { scrollToTarget } from "@/components/providers/lenis-provider";
import { gsap, motion as motionTokens, useGsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-environment";
import { cn } from "@/lib/utils";
import type { Industry } from "@/types";

/**
 * Industry selection.
 *
 * These cards and the pills inside the case-study section are two controls
 * bound to one value. Clicking a card selects the industry *and* scrolls to
 * the case study; clicking a pill only selects. That asymmetry is deliberate
 * — the card is a navigation affordance, the pill is a filter, and making
 * both do both would leave the user unsure which one moved the page.
 */
export function Industries() {
  const { all, industryId, select } = useIndustry();
  const reduced = usePrefersReducedMotion();

  const scope = useGsap(
    (root) => {
      gsap.from(root.querySelectorAll<HTMLElement>("[data-card]"), {
        y: 60,
        opacity: 0,
        // A shared rotation origin far below the cards makes the stagger read
        // as one hand of cards fanning out rather than three separate fades.
        rotate: 1.4,
        transformOrigin: "50% 200%",
        filter: "blur(12px)",
        duration: motionTokens.slow,
        stagger: 0.11,
        ease: motionTokens.easeExpo,
        scrollTrigger: { trigger: root, start: "top 80%", once: true },
      });
    },
    [],
    !reduced,
  );

  const handleSelect = (id: Industry["id"]) => {
    select(id);
    scrollToTarget("#case-study");
  };

  return (
    <Section id="industries" className="py-24 sm:py-32">
      <Reveal>
        <SectionHeading
          eyebrow="Where we go deep"
          title={
            <>
              Three regulated industries.
              <br />
              <span className="text-muted-foreground">One deployment model.</span>
            </>
          }
          lede="Pick a sector to load its live case study — the workflow, the numbers and the walkthrough all switch with it."
          align="center"
          className="mx-auto items-center"
        />
      </Reveal>

      <div
        ref={scope as React.RefObject<HTMLDivElement>}
        className="perspective mt-16 grid gap-5 sm:mt-20 lg:grid-cols-3"
      >
        {all.map((industry) => (
          <IndustryCard
            key={industry.id}
            industry={industry}
            active={industry.id === industryId}
            onSelect={handleSelect}
          />
        ))}
      </div>
    </Section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Card                                                                       */
/* -------------------------------------------------------------------------- */

function IndustryCard({
  industry,
  active,
  onSelect,
}: {
  industry: Industry;
  active: boolean;
  onSelect: (id: Industry["id"]) => void;
}) {
  /**
   * The card scopes its *own* accent locally, overriding the one it inherits
   * from the provider. Without this, all three cards would glow in the
   * selected industry's colour and the grid would lose its identity the
   * moment you picked anything.
   */
  const localAccent = {
    "--ind": industry.accent.base,
    "--ind-2": industry.accent.partner,
    "--ind-ink": industry.accent.ink,
  } as React.CSSProperties;

  return (
    <div data-card style={localAccent}>
      <Tilt max={7} scale={1.012}>
        <button
          type="button"
          onClick={() => onSelect(industry.id)}
          data-cursor="grow"
          data-active={active}
          aria-pressed={active}
          className={cn(
            "conic-border group glass glass-sheen relative flex h-full w-full flex-col overflow-hidden rounded-2xl text-left",
            "transition-[box-shadow,border-color,background-color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
            "hover:shadow-[0_28px_70px_-32px_var(--ind)]",
            active && "shadow-[0_28px_70px_-32px_var(--ind)]",
          )}
        >
          {/* Cursor-tracked spotlight. `--mx`/`--my` are written by <Tilt>, so
              this costs no listener of its own. */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            style={{
              background:
                "radial-gradient(340px circle at var(--mx,50%) var(--my,50%), color-mix(in oklch, var(--ind) 16%, transparent), transparent 70%)",
            }}
          />

          {/* ---- Artwork ------------------------------------------------ */}
          <div className="relative h-44 overflow-hidden border-b border-[var(--glass-border)]">
            <div className="absolute inset-0 scale-105 transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110">
              <IndustryArt id={industry.id} animate={false} />
            </div>
            <div className="from-background/70 absolute inset-0 bg-gradient-to-t to-transparent" />

            {active && (
              <span className="glass-strong absolute top-3.5 right-3.5 flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.6875rem] font-medium text-[var(--ind)]">
                <Check className="size-3" strokeWidth={3} />
                Selected
              </span>
            )}
          </div>

          {/* ---- Body --------------------------------------------------- */}
          <div className="flex flex-1 flex-col gap-3 p-6 sm:p-7">
            <span className="text-eyebrow text-[var(--ind)]">{industry.sector}</span>

            <h3 className="text-[1.5rem] font-medium tracking-[-0.03em]">{industry.name}</h3>

            <p className="text-muted-foreground flex-1 text-[0.9375rem] leading-relaxed">
              {industry.teaser}
            </p>

            {/* Headline metric preview — gives each card a number before the
                user commits to reading the case study. */}
            <div className="mt-2 flex items-end justify-between gap-4">
              <div>
                <div className="tnum text-[1.75rem] leading-none font-medium tracking-[-0.03em] text-[var(--ind)]">
                  {industry.metrics[0].prefix}
                  {industry.metrics[0].value}
                  {industry.metrics[0].suffix}
                </div>
                <div className="text-subtle-foreground mt-1.5 text-[0.75rem]">
                  {industry.metrics[0].label}
                </div>
              </div>

              <span
                className={cn(
                  "grid size-10 shrink-0 place-items-center rounded-full",
                  "border border-[var(--border-strong)] text-[var(--ind)]",
                  "transition-[transform,background-color,border-color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                  "group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:border-[var(--ind)] group-hover:bg-[color-mix(in_oklch,var(--ind)_14%,transparent)]",
                )}
              >
                <ArrowUpRight className="size-[1.1rem]" />
              </span>
            </div>
          </div>
        </button>
      </Tilt>
    </div>
  );
}
