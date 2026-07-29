"use client";

import * as React from "react";
import { ArrowUpRight, Mail } from "lucide-react";
import { Section } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { Magnetic } from "@/components/motion/magnetic";
import { MaskedLines, Reveal } from "@/components/motion/reveal";
import { site } from "@/data/site";
import { useIndustry } from "@/hooks/use-industry";

/**
 * Closing CTA.
 *
 * One action, stated once. The page has already made every argument it is
 * going to make; adding a newsletter box, a pricing table and a second
 * "explore the docs" link here would give a ready buyer three ways to not
 * book the call.
 *
 * The sub-line names the industry the visitor was last reading about, which
 * is the only piece of state worth carrying this far down the page.
 */
export function Contact() {
  const { industry } = useIndustry();

  return (
    <Section id="contact" className="py-24 sm:py-36">
      <div className="relative overflow-hidden rounded-3xl">
        {/* Layered background: gradient wash → grid → bloom */}
        <div aria-hidden className="absolute inset-0 -z-10">
          <div className="bg-surface absolute inset-0" />
          <div className="hairline-grid absolute inset-0 opacity-50" />
          <div className="bloom absolute top-1/2 left-1/2 size-[38rem] -translate-x-1/2 -translate-y-1/2 opacity-70" />
          <div className="bloom-ind absolute right-[-6rem] bottom-[-8rem] size-[26rem] opacity-50" />
        </div>

        <div className="glass-sheen relative flex flex-col items-center gap-9 rounded-3xl border border-[var(--glass-border)] px-6 py-20 text-center sm:px-12 sm:py-28">
          <Reveal from="none">
            <p className="text-eyebrow text-[var(--ind)]">Start with one process</p>
          </Reveal>

          <h2 className="text-display max-w-[18ch] text-[clamp(2.2rem,6vw,4.5rem)]">
            <MaskedLines
              lines={["Bring us the queue", "nobody wants to own."]}
              delay={0.05}
            />
          </h2>

          <Reveal delay={0.2}>
            <p className="text-lede max-w-[46rem]">
              A 45-minute session where we map one of your live processes on the call,
              size the automatable share, and tell you honestly if it is worth doing.
              No deck. Currently taking {industry.name.toLowerCase()} engagements for
              next quarter.
            </p>
          </Reveal>

          <Reveal delay={0.3}>
            <div className="flex flex-col items-center gap-3 sm:flex-row">
              <Magnetic>
                <Button
                  asChild
                  variant="accent"
                  size="xl"
                  data-cursor="grow"
                  className="w-full sm:w-auto"
                >
                  <a href={`mailto:${site.email}?subject=Workflow%20walkthrough`}>
                    <Mail />
                    Book a walkthrough
                  </a>
                </Button>
              </Magnetic>

              <Magnetic>
                <Button
                  asChild
                  variant="glass"
                  size="xl"
                  data-cursor="grow"
                  className="w-full sm:w-auto"
                >
                  <a href={`mailto:${site.email}`}>
                    {site.email}
                    <ArrowUpRight className="transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                  </a>
                </Button>
              </Magnetic>
            </div>
          </Reveal>

          <Reveal delay={0.4}>
            <p className="text-subtle-foreground text-[0.8125rem]">
              {site.location} · Replies within one business day
            </p>
          </Reveal>
        </div>
      </div>
    </Section>
  );
}
