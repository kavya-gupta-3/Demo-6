"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CalendarDays, Quote, Sparkles, TriangleAlert } from "lucide-react";
import { Section, GlassCard, Hairline, Tooltip } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { Magnetic } from "@/components/motion/magnetic";
import { Counter } from "@/components/motion/counter";
import { Typewriter } from "@/components/motion/typewriter";
import { Avatar } from "@/components/case-study/avatar";
import { IndustryPills } from "@/components/case-study/industry-pills";
import { WorkflowDiagram } from "@/components/case-study/workflow-diagram";
import { ImpactChart } from "@/components/case-study/impact-chart";
import { VideoPanel } from "@/components/case-study/video-panel";
import { useIndustry } from "@/hooks/use-industry";
import { usePrefersReducedMotion } from "@/hooks/use-environment";
import { scrollToTarget } from "@/components/providers/lenis-provider";
import { EASE_OUT_EXPO } from "@/lib/gsap";

/**
 * The interactive case-study experience — the centre of the page.
 *
 * Layout: the avatar column is sticky on desktop and the case study scrolls
 * past it. That is the one structural change from the wireframe worth calling
 * out: with both columns scrolling, the avatar — the thing that makes this
 * page memorable — leaves the viewport within one screen and the section
 * degrades into an ordinary two-column article. Pinning it keeps the
 * "assistant walking you through it" premise alive for the whole section.
 *
 * The workflow diagram is lifted out of the right column into a full-width
 * band. Five sequential stages in a 40%-width column can only stack
 * vertically, which loses the left-to-right reading of a pipeline; given the
 * whole width it reads as the process it describes.
 *
 * Transitions: content is keyed on the industry id inside `AnimatePresence`
 * with `mode="wait"`, so the outgoing case study clears before the incoming
 * one animates. Crossfading them overlaps two different sets of numbers for
 * ~300ms, which looks like a glitch.
 */
export function CaseStudy() {
  const { industry, industryId, epoch } = useIndustry();
  const reduced = usePrefersReducedMotion();
  const [speaking, setSpeaking] = React.useState(true);

  return (
    <Section id="case-study" className="py-24 sm:py-32">
      {/* Ambient wash keyed to the active industry */}
      <div
        aria-hidden
        className="bloom-ind pointer-events-none absolute top-1/4 left-1/2 -z-10 size-[46rem] -translate-x-1/2 opacity-40 transition-opacity duration-1000"
      />

      {/* ---------------------------------------------------------------- */}
      {/*  Section header                                                   */}
      {/* ---------------------------------------------------------------- */}
      <Reveal>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-5">
            <div className="text-eyebrow flex items-center gap-3 text-[var(--ind)]">
              <span className="bg-[var(--ind)] h-px w-8 opacity-60" aria-hidden />
              Interactive case study
            </div>
            <h2 className="text-display max-w-[24ch] text-[clamp(2.1rem,5vw,3.75rem)]">
              Ask the assistant what we
              <br className="hidden sm:block" /> built for your sector
            </h2>
          </div>

          <p className="text-muted-foreground max-w-md text-[0.9375rem] leading-relaxed">
            Every panel below — the walkthrough, the pipeline, the numbers — is the
            real shape of a deployment we have shipped. Switch industries and the
            whole briefing changes with it.
          </p>
        </div>
      </Reveal>

      {/* ---------------------------------------------------------------- */}
      {/*  Split experience                                                 */}
      {/* ---------------------------------------------------------------- */}
      <div className="mt-14 grid gap-8 lg:mt-20 lg:grid-cols-[minmax(0,23rem)_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[minmax(0,25rem)_minmax(0,1fr)]">
        {/* ---- LEFT: the assistant ------------------------------------ */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div className="flex flex-col items-center gap-8">
            <Avatar speaking={speaking} replayKey={industryId} />

            {/* Transcript */}
            <GlassCard className="relative w-full p-5 sm:p-6">
              <span
                aria-hidden
                className="absolute top-0 left-6 h-px w-16 bg-[var(--ind)] opacity-70"
              />

              <div className="mb-3 flex items-center gap-2">
                <Sparkles className="size-3.5 text-[var(--ind)]" />
                <span className="text-eyebrow text-subtle-foreground">
                  Enclave assistant
                </span>
              </div>

              {/* Reserving a minimum height stops the card from resizing as
                  words appear, which would push the pills down mid-reveal. */}
              <p className="min-h-[7.5rem] text-[0.9375rem] leading-relaxed sm:min-h-[6.5rem]">
                <Typewriter
                  text={industry.avatarScript}
                  replayKey={`${industryId}-${epoch}`}
                  onStateChange={setSpeaking}
                />
              </p>
            </GlassCard>

            {/* Switcher */}
            <div className="flex w-full flex-col items-center gap-3">
              <IndustryPills />
              <p className="text-subtle-foreground text-center text-[0.75rem]">
                {industry.client}
              </p>
            </div>
          </div>
        </div>

        {/* ---- RIGHT: the briefing ------------------------------------ */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={industryId}
            initial={reduced ? false : { opacity: 0, y: 18, filter: "blur(8px)" }}
            animate={reduced ? undefined : { opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={reduced ? undefined : { opacity: 0, y: -12, filter: "blur(8px)" }}
            transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
            className="flex flex-col gap-6"
          >
            {/* ---- Headline card ------------------------------------- */}
            <GlassCard className="p-6 sm:p-9">
              <span className="text-eyebrow text-[var(--ind)]">{industry.sector}</span>

              <h3 className="text-display mt-4 text-[clamp(1.6rem,3vw,2.4rem)]">
                {industry.headline}
              </h3>

              <Hairline className="my-7" />

              <div className="grid gap-7 sm:grid-cols-2">
                <Block
                  icon={<TriangleAlert className="size-4" />}
                  label="The problem"
                  muted
                >
                  {industry.problem}
                </Block>
                <Block icon={<Sparkles className="size-4" />} label="The AI solution">
                  {industry.solution}
                </Block>
              </div>

              {/* Integrations */}
              <div className="mt-8 flex flex-wrap items-center gap-2">
                <span className="text-subtle-foreground mr-1 text-[0.75rem]">
                  Connects to
                </span>
                {industry.systems.map((system) => (
                  <span
                    key={system}
                    className="glass text-muted-foreground rounded-full px-3 py-1.5 font-mono text-[0.6875rem] tracking-[0.06em]"
                  >
                    {system}
                  </span>
                ))}
              </div>
            </GlassCard>

            {/* ---- Metrics ------------------------------------------- */}
            <GlassCard className="grid grid-cols-2 gap-px overflow-hidden lg:grid-cols-4">
              {industry.metrics.map((metric, index) => (
                <Tooltip key={metric.label} content={metric.detail}>
                  <div
                    data-cursor="grow"
                    className="group flex cursor-help flex-col gap-2 p-5 transition-colors duration-500 hover:bg-[color-mix(in_oklch,var(--ind)_8%,transparent)] sm:p-6"
                  >
                    <div className="tnum text-[clamp(1.6rem,3vw,2.15rem)] leading-none font-medium tracking-[-0.035em] text-[var(--ind)]">
                      <Counter
                        value={metric.value}
                        prefix={metric.prefix}
                        suffix={metric.suffix}
                        decimals={metric.decimals}
                        delay={0.1 + index * 0.08}
                        replayKey={`${industryId}-${epoch}`}
                      />
                    </div>
                    <div className="text-muted-foreground text-[0.8125rem] leading-snug">
                      {metric.label}
                    </div>
                  </div>
                </Tooltip>
              ))}
            </GlassCard>

            {/* ---- Walkthrough + chart ------------------------------- */}
            <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)]">
              <VideoPanel industry={industry} replayKey={industryId} />

              <GlassCard className="p-6 sm:p-7">
                <ImpactChart chart={industry.chart} replayKey={`${industryId}-${epoch}`} />
              </GlassCard>
            </div>

            {/* ---- Quote + CTAs -------------------------------------- */}
            <GlassCard className="flex flex-col gap-7 p-6 sm:p-9">
              <figure className="flex gap-4">
                <Quote
                  className="size-6 shrink-0 -scale-x-100 text-[var(--ind)] opacity-70"
                  aria-hidden
                />
                <div>
                  <blockquote className="text-[1.0625rem] leading-relaxed tracking-[-0.015em] text-balance sm:text-[1.1875rem]">
                    “{industry.quote.text}”
                  </blockquote>
                  <figcaption className="text-subtle-foreground mt-3 text-[0.8125rem]">
                    <span className="text-foreground font-medium">
                      {industry.quote.author}
                    </span>
                    {" · "}
                    {industry.quote.role}
                  </figcaption>
                </div>
              </figure>

              <Hairline />

              <div className="flex flex-col gap-3 sm:flex-row">
                <Magnetic>
                  <Button
                    variant="industry"
                    size="lg"
                    data-cursor="grow"
                    onClick={() => scrollToTarget("#contact")}
                    className="w-full sm:w-auto"
                  >
                    <CalendarDays />
                    Book a {industry.name.toLowerCase()} walkthrough
                  </Button>
                </Magnetic>

                <Magnetic>
                  <Button
                    variant="glass"
                    size="lg"
                    data-cursor="grow"
                    onClick={() => scrollToTarget("#security")}
                    className="w-full sm:w-auto"
                  >
                    How we deploy it
                    <ArrowRight className="transition-transform duration-300 group-hover/btn:translate-x-1" />
                  </Button>
                </Magnetic>
              </div>
            </GlassCard>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ---------------------------------------------------------------- */}
      {/*  Workflow band                                                    */}
      {/* ---------------------------------------------------------------- */}
      <Reveal className="mt-8" amount={0.1}>
        <GlassCard className="p-6 sm:p-9 lg:p-11">
          <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
            <h3 className="text-[1.25rem] font-medium tracking-[-0.025em]">
              The {industry.name.toLowerCase()} pipeline, end to end
            </h3>
            <p className="text-subtle-foreground text-[0.8125rem]">
              Human approval is a stage, not an afterthought
            </p>
          </div>

          <Hairline className="my-8" />

          <WorkflowDiagram
            steps={industry.workflow}
            replayKey={`${industryId}-${epoch}`}
          />
        </GlassCard>
      </Reveal>
    </Section>
  );
}

/* -------------------------------------------------------------------------- */

function Block({
  icon,
  label,
  children,
  muted = false,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
  muted?: boolean;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2.5">
        <span
          className={
            muted ? "text-subtle-foreground" : "text-[var(--ind)]"
          }
        >
          {icon}
        </span>
        <span className="text-eyebrow text-subtle-foreground">{label}</span>
      </div>
      <p className="text-muted-foreground text-[0.9375rem] leading-relaxed">{children}</p>
    </div>
  );
}
