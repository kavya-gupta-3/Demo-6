"use client";

import * as React from "react";
import { FileSearch, Gauge, ShieldCheck, Workflow } from "lucide-react";
import { Section, SectionHeading } from "@/components/ui/primitives";
import { Reveal } from "@/components/motion/reveal";
import { gsap, motion as motionTokens, useGsap } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/use-environment";
import { pillars } from "@/data/site";
import { cn } from "@/lib/utils";

const icons = {
  shield: ShieldCheck,
  workflow: Workflow,
  "file-search": FileSearch,
  gauge: Gauge,
} as const;

/**
 * Platform pillars.
 *
 * This is the one place GSAP earns its keep over Framer on the page: the
 * cards, their rules and their index numerals are three separate element sets
 * that need to be sequenced against a single scroll trigger. Doing that with
 * per-element `whileInView` would give four independent timelines that drift
 * apart at different scroll speeds.
 */
export function Platform() {
  const reduced = usePrefersReducedMotion();

  const scope = useGsap(
    (root) => {
      const cards = root.querySelectorAll<HTMLElement>("[data-pillar]");

      gsap.from(cards, {
        y: 46,
        opacity: 0,
        filter: "blur(10px)",
        duration: motionTokens.base,
        stagger: motionTokens.stagger * 1.4,
        ease: motionTokens.ease,
        scrollTrigger: { trigger: root, start: "top 78%", once: true },
      });

      // The hairline above each card draws itself after the card settles.
      gsap.from(root.querySelectorAll<HTMLElement>("[data-rule]"), {
        scaleX: 0,
        duration: motionTokens.slow,
        stagger: motionTokens.stagger * 1.4,
        ease: motionTokens.easeExpo,
        delay: 0.22,
        scrollTrigger: { trigger: root, start: "top 78%", once: true },
      });
    },
    [],
    !reduced,
  );

  return (
    <Section id="platform" className="py-28 sm:py-36">
      <div className="grid gap-14 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] lg:gap-20">
        <Reveal>
          <SectionHeading
            eyebrow="The platform"
            title={
              <>
                Not a chatbot.
                <br />
                <span className="text-muted-foreground">An operating layer.</span>
              </>
            }
            lede="Most AI pilots die because they were bolted onto a process nobody had mapped. We start with the process, instrument it, then automate the part that is genuinely deterministic — and route the rest to the person who should have seen it anyway."
          />
        </Reveal>

        <div
          ref={scope as React.RefObject<HTMLDivElement>}
          className="grid gap-px overflow-hidden rounded-2xl sm:grid-cols-2"
        >
          {pillars.map((pillar, index) => {
            const Icon = icons[pillar.icon];
            return (
              <article
                key={pillar.title}
                data-pillar
                data-cursor="grow"
                className={cn(
                  "group glass relative flex flex-col gap-4 p-7 sm:p-8",
                  // Hover raises the tile out of the grid without moving its
                  // neighbours, because the lift is a background+shadow change
                  // rather than a layout change.
                  "transition-[background-color,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                  "hover:bg-[color-mix(in_oklch,var(--ind)_7%,var(--glass))] hover:shadow-md",
                )}
              >
                <span
                  data-rule
                  aria-hidden
                  className="absolute inset-x-0 top-0 h-px origin-left bg-[linear-gradient(to_right,var(--ind),transparent)] opacity-45 transition-opacity duration-500 group-hover:opacity-100"
                />

                <div className="flex items-center justify-between">
                  <span className="glass grid size-11 place-items-center rounded-xl text-[var(--ind)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110">
                    <Icon className="size-[1.15rem]" />
                  </span>
                  <span className="text-subtle-foreground font-mono text-[0.6875rem] tracking-[0.2em]">
                    0{index + 1}
                  </span>
                </div>

                <h3 className="text-[1.0625rem] font-medium tracking-[-0.02em]">
                  {pillar.title}
                </h3>
                <p className="text-muted-foreground text-[0.9375rem] leading-relaxed">
                  {pillar.body}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
