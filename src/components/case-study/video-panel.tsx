"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Maximize2, Pause, Play, Volume2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { IndustryArt } from "./industry-art";
import { usePrefersReducedMotion } from "@/hooks/use-environment";
import { EASE_OUT_EXPO } from "@/lib/gsap";
import type { Industry } from "@/types";

/**
 * Walkthrough player.
 *
 * There is no video file behind this — it is the placeholder the brief calls
 * for, built as a working player shell rather than as a grey box with a play
 * triangle. The transport actually runs: pressing play advances a real
 * timeline against the stated runtime, scrubbing seeks, and the state is
 * honest about being a preview.
 *
 * Dropping in a real asset later is a `<video>` element behind the same
 * controls; nothing above this component changes.
 */
export function VideoPanel({
  industry,
  replayKey,
  className,
}: {
  industry: Industry;
  replayKey: string | number;
  className?: string;
}) {
  const reduced = usePrefersReducedMotion();
  const [playing, setPlaying] = React.useState(false);
  const [progress, setProgress] = React.useState(0);

  const totalSeconds = React.useMemo(
    () => parseRuntime(industry.video.runtime),
    [industry.video.runtime],
  );

  // Reset when the industry changes — leaving the previous chapter's playhead
  // in place would imply the two walkthroughs are one continuous video.
  React.useEffect(() => {
    setPlaying(false);
    setProgress(0);
  }, [replayKey]);

  React.useEffect(() => {
    if (!playing) return;

    const interval = window.setInterval(() => {
      setProgress((value) => {
        const next = value + 0.4 / totalSeconds;
        if (next >= 1) {
          setPlaying(false);
          return 1;
        }
        return next;
      });
    }, 400);

    return () => window.clearInterval(interval);
  }, [playing, totalSeconds]);

  const elapsed = formatTime(progress * totalSeconds);

  return (
    <figure
      className={cn(
        "group glass glass-sheen relative overflow-hidden rounded-2xl",
        className,
      )}
    >
      {/* ---- Poster ---------------------------------------------------- */}
      <div className="relative aspect-[16/9] overflow-hidden">
        <motion.div
          key={replayKey}
          className="absolute inset-0"
          initial={reduced ? false : { scale: 1.06, opacity: 0 }}
          animate={reduced ? undefined : { scale: 1, opacity: 1 }}
          transition={{ duration: 1, ease: EASE_OUT_EXPO }}
        >
          <IndustryArt id={industry.id} />
        </motion.div>

        <div className="from-background-deep/90 via-background-deep/10 absolute inset-0 bg-gradient-to-t to-transparent" />

        {/* Interlaced scan pass — reads as "screen recording", and covers the
            fact that the poster is a static drawing. */}
        {!reduced && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                "repeating-linear-gradient(to bottom, transparent 0 2px, currentColor 2px 3px)",
            }}
          />
        )}

        {/* Chapter marker */}
        <span className="glass-strong absolute top-4 left-4 rounded-full px-3 py-1.5 text-[0.6875rem] font-medium tracking-[0.06em]">
          {industry.video.chapter}
        </span>

        <span className="glass-strong text-muted-foreground absolute top-4 right-4 rounded-full px-2.5 py-1.5 font-mono text-[0.625rem] tracking-[0.1em]">
          PREVIEW
        </span>

        {/* ---- Play control -------------------------------------------- */}
        <button
          type="button"
          onClick={() => setPlaying((value) => !value)}
          data-cursor="grow"
          aria-label={playing ? "Pause walkthrough preview" : "Play walkthrough preview"}
          className="absolute inset-0 grid place-items-center"
        >
          <span className="relative grid size-[4.5rem] place-items-center">
            {/* Halo pulses only at rest — an idle attractor, not a decoration
                that competes with the content once you have engaged. */}
            {!playing && !reduced && (
              <span className="absolute inset-0 animate-[ping-ring_2.8s_cubic-bezier(0.16,1,0.3,1)_infinite] rounded-full bg-[var(--ind)] opacity-40" />
            )}
            <span
              className={cn(
                "glass-strong relative grid size-[4.5rem] place-items-center rounded-full",
                "border border-[color-mix(in_oklch,var(--ind)_35%,transparent)]",
                "text-[var(--ind)] shadow-[0_18px_50px_-20px_var(--ind)]",
                "transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                "group-hover:scale-105",
              )}
            >
              {playing ? (
                <Pause className="size-6 fill-current" />
              ) : (
                <Play className="ml-0.5 size-6 fill-current" />
              )}
            </span>
          </span>
        </button>

        {/* ---- Title ---------------------------------------------------- */}
        <figcaption className="absolute right-4 bottom-14 left-4">
          <p className="text-[1.0625rem] font-medium tracking-[-0.02em]">
            {industry.video.title}
          </p>
          <p className="text-muted-foreground mt-0.5 text-[0.8125rem]">
            {industry.client}
          </p>
        </figcaption>

        {/* ---- Transport ------------------------------------------------ */}
        <div className="absolute inset-x-4 bottom-4 flex items-center gap-3">
          <span className="tnum text-muted-foreground font-mono text-[0.6875rem]">
            {elapsed}
          </span>

          {/* Scrub track. `role="slider"` plus arrow keys, because a bare div
              with a click handler is not a control. */}
          <div
            role="slider"
            tabIndex={0}
            aria-label="Seek"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight") setProgress((v) => Math.min(1, v + 0.05));
              if (event.key === "ArrowLeft") setProgress((v) => Math.max(0, v - 0.05));
            }}
            onClick={(event) => {
              const rect = event.currentTarget.getBoundingClientRect();
              setProgress(Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)));
            }}
            className="bg-border-strong relative h-1 flex-1 cursor-pointer rounded-full"
          >
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-[linear-gradient(to_right,var(--ind),var(--ind-2))]"
              style={{ width: `${progress * 100}%` }}
            />
            <span
              className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--ind)] shadow-[0_0_10px_2px_var(--ind)]"
              style={{ left: `${progress * 100}%` }}
            />
          </div>

          <span className="tnum text-muted-foreground font-mono text-[0.6875rem]">
            {industry.video.runtime}
          </span>

          <span className="text-subtle-foreground flex items-center gap-2">
            <Volume2 className="size-3.5" />
            <Maximize2 className="size-3.5" />
          </span>
        </div>
      </div>
    </figure>
  );
}

/* -------------------------------------------------------------------------- */

function parseRuntime(runtime: string) {
  const [minutes, seconds] = runtime.split(":").map(Number);
  return minutes * 60 + (seconds || 0);
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}
