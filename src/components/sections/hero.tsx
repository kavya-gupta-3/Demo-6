"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { ArrowRight, Play, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/primitives";
import { Magnetic } from "@/components/motion/magnetic";
import { MaskedLines, Reveal } from "@/components/motion/reveal";
import { scrollToTarget } from "@/components/providers/lenis-provider";
import { useCanRender3D } from "@/hooks/use-environment";
import { EASE_OUT_EXPO } from "@/lib/gsap";
import { trustedBy } from "@/data/site";

/**
 * three.js is ~160KB gzipped before drei. Loading it eagerly would put it on
 * the critical path for a background nobody scrolls to look at. Behind
 * `dynamic({ ssr: false })` it downloads after paint, and on devices that
 * fail the capability probe it never downloads at all.
 */
const NetworkField = dynamic(() => import("@/components/three/network-field"), {
  ssr: false,
  loading: () => null,
});

export function Hero() {
  const canRender3D = useCanRender3D();

  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] items-center overflow-hidden pt-32 pb-20 sm:pt-36"
    >
      {/* ---------------------------------------------------------------- */}
      {/*  Background stack: gradient → grid → WebGL → vignette             */}
      {/* ---------------------------------------------------------------- */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        {/* Two offset blooms rather than one centred glow. A single symmetric
            radial always reads as a spotlight; two asymmetric ones read as
            atmosphere. */}
        <div className="bloom absolute top-[-12%] left-1/2 size-[52rem] -translate-x-1/2 opacity-70" />
        <div className="bloom absolute right-[-10%] bottom-[-18%] size-[40rem] opacity-40" />

        <div className="hairline-grid absolute inset-0 opacity-45" />

        {canRender3D && (
          <div className="absolute inset-0 opacity-70">
            <NetworkField />
          </div>
        )}

        {/* Bottom fade — the section must dissolve into the next one, not end
            at a horizon line. */}
        <div className="from-background absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t to-transparent" />
      </div>

      <div className="mx-auto w-full max-w-[84rem] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col items-start gap-8 lg:max-w-[62rem]">
          {/* Eyebrow */}
          <motion.div
            initial={{ opacity: 0, y: 14, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.8, ease: EASE_OUT_EXPO, delay: 0.15 }}
          >
            <Badge dot>Private deployment · SOC 2 Type II</Badge>
          </motion.div>

          {/* ------------------------------------------------------------ */}
          {/*  Headline                                                     */}
          {/* ------------------------------------------------------------ */}
          <h1 className="text-display text-[clamp(2.65rem,7.4vw,6.25rem)]">
            <MaskedLines
              delay={0.28}
              lines={[
                "We turn business",
                "processes into private",
                <React.Fragment key="line-3">
                  AI{" "}
                  <span className="relative inline-block">
                    <span className="spectral-text">workflows</span>
                    {/* Underline sweeps in after the word lands, so the eye is
                        drawn to the gradient rather than competing with it. */}
                    <motion.span
                      aria-hidden
                      className="absolute -bottom-[0.06em] left-0 h-[0.055em] w-full origin-left rounded-full bg-[linear-gradient(to_right,var(--spectral-1),var(--spectral-2),var(--spectral-3))]"
                      initial={{ scaleX: 0, opacity: 0 }}
                      animate={{ scaleX: 1, opacity: 0.9 }}
                      transition={{ delay: 1.25, duration: 1, ease: EASE_OUT_EXPO }}
                    />
                  </span>
                </React.Fragment>,
              ]}
            />
          </h1>

          {/* Subtitle */}
          <Reveal delay={0.72} from="up" className="max-w-[42rem]">
            <p className="text-lede">
              Enclave maps the process you actually run — the queue, the handoffs, the
              approval gates — and rebuilds it as an AI workflow that executes inside your
              own cloud. Nothing leaves your boundary. Every output cites its source.
            </p>
          </Reveal>

          {/* CTAs */}
          <Reveal delay={0.86} from="up" className="w-full">
            <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <Magnetic>
                <Button
                  variant="accent"
                  size="xl"
                  data-cursor="grow"
                  onClick={() => scrollToTarget("#case-study")}
                  className="w-full sm:w-auto"
                >
                  Explore live case studies
                  <ArrowRight className="transition-transform duration-300 group-hover/btn:translate-x-1" />
                </Button>
              </Magnetic>

              <Magnetic>
                <Button
                  variant="glass"
                  size="xl"
                  data-cursor="grow"
                  onClick={() => scrollToTarget("#platform")}
                  className="w-full sm:w-auto"
                >
                  <Play className="fill-current" />
                  See how it works
                </Button>
              </Magnetic>
            </div>
          </Reveal>

          {/* Assurance line */}
          <Reveal delay={0.98} from="up">
            <p className="text-muted-foreground flex items-center gap-2.5 text-[0.8125rem]">
              <ShieldCheck className="size-4 text-[var(--ind)]" />
              Deployed in your VPC or on-prem · Zero data retention · HIPAA & GDPR ready
            </p>
          </Reveal>
        </div>

        {/* -------------------------------------------------------------- */}
        {/*  Trust marquee                                                  */}
        {/* -------------------------------------------------------------- */}
        <Reveal delay={1.1} from="up" className="mt-20 sm:mt-24">
          <p className="text-eyebrow text-subtle-foreground mb-6">
            Running in production at
          </p>
          <TrustMarquee />
        </Reveal>
      </div>

      {/* Scroll cue */}
      <motion.button
        type="button"
        onClick={() => scrollToTarget("#platform")}
        aria-label="Scroll to platform section"
        className="text-subtle-foreground hover:text-foreground absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 transition-colors lg:flex"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6, duration: 0.8 }}
      >
        <span className="text-eyebrow">Scroll</span>
        <span className="from-border-strong relative h-10 w-px overflow-hidden bg-gradient-to-b to-transparent">
          <motion.span
            className="absolute inset-x-0 top-0 h-3 bg-[var(--ind)]"
            animate={{ y: [-12, 40] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          />
        </span>
      </motion.button>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Trust marquee                                                              */
/* -------------------------------------------------------------------------- */

/**
 * Pure-CSS infinite marquee. The list is rendered twice and translated by
 * exactly -50%, so the seam lands on an identical frame and the loop is
 * invisible. A JS-driven ticker here would be one more thing running every
 * frame for no visual gain.
 */
function TrustMarquee() {
  return (
    <div className="fade-x relative overflow-hidden">
      <div className="animate-marquee flex w-max items-center gap-14 hover:[animation-play-state:paused]">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex items-center gap-14" aria-hidden={copy === 1}>
            {trustedBy.map((name) => (
              <span
                key={name}
                className="text-subtle-foreground hover:text-foreground font-mono text-[0.8125rem] tracking-[0.16em] whitespace-nowrap transition-colors duration-500"
              >
                {name}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
