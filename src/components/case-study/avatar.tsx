"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { cn, round, seeded } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/hooks/use-environment";
import { EASE_OUT_EXPO } from "@/lib/gsap";

/**
 * The AI avatar.
 *
 * A deliberate choice not to use a face. Photoreal or illustrated human
 * avatars for an AI system land somewhere between uncanny and dishonest —
 * they imply a persona the product does not have. An abstract luminous core
 * inside a machined ring says "system" instead of "person", and it recolours
 * with the industry accent, which a photograph cannot.
 *
 * Construction, outside → in:
 *
 *   · two counter-rotating rings (orientation, "it is running")
 *   · a tick bezel that fills to show processing progress
 *   · a glass frame with a specular top edge
 *   · the core: three blurred blobs on a slow breathing cycle
 *   · a waveform that responds only while speaking
 *
 * Everything is CSS transform / opacity. No canvas, no WebGL, no layout
 * thrash — this sits inside a scroll-linked section and must stay cheap.
 */
export function Avatar({
  speaking,
  replayKey,
  className,
}: {
  speaking: boolean;
  /** Bump to replay the entrance — the selected industry id. */
  replayKey: string | number;
  className?: string;
}) {
  const reduced = usePrefersReducedMotion();

  return (
    <div className={cn("relative aspect-square w-full max-w-[22rem]", className)}>
      {/* Ambient bloom behind everything, sized past the frame so the glow
          reads as light in the room rather than as a border. */}
      <div
        aria-hidden
        className="bloom-ind absolute inset-[-22%] transition-opacity duration-700"
        style={{ opacity: speaking ? 0.9 : 0.55 }}
      />

      {/* ---- Rotating rings -------------------------------------------- */}
      <svg viewBox="0 0 200 200" className="absolute inset-0 size-full" aria-hidden>
        {/* Outer dashed ring — slow clockwise */}
        <g
          className={reduced ? undefined : "animate-orbit"}
          style={{ transformOrigin: "100px 100px" }}
        >
          <circle
            cx="100"
            cy="100"
            r="96"
            stroke="var(--ind)"
            strokeOpacity="0.32"
            strokeWidth="0.75"
            strokeDasharray="2 10"
            fill="none"
          />
        </g>

        {/* Inner arc — faster, counter-clockwise. Two arcs on opposite sides
            read as a machined bearing; one arc reads as a loading spinner. */}
        <g
          className={reduced ? undefined : "animate-orbit-slow"}
          style={{ transformOrigin: "100px 100px" }}
        >
          <circle
            cx="100"
            cy="100"
            r="88"
            stroke="var(--ind)"
            strokeOpacity="0.5"
            strokeWidth="1.1"
            fill="none"
            strokeLinecap="round"
            strokeDasharray="46 507"
          />
          <circle
            cx="100"
            cy="100"
            r="88"
            stroke="var(--ind-2)"
            strokeOpacity="0.4"
            strokeWidth="1.1"
            fill="none"
            strokeLinecap="round"
            strokeDasharray="26 527"
            strokeDashoffset="-280"
          />
        </g>

        {/* Static tick bezel */}
        <g opacity="0.35">
          {Array.from({ length: 48 }, (_, i) => {
            const angle = (i / 48) * Math.PI * 2 - Math.PI / 2;
            const major = i % 6 === 0;
            const inner = major ? 74 : 78;
            // Rounded because Node and Chrome disagree with each other on the
            // last bits of Math.cos — see `round` in lib/utils.
            const cos = round(Math.cos(angle), 5);
            const sin = round(Math.sin(angle), 5);

            return (
              <line
                key={i}
                x1={round(100 + cos * inner)}
                y1={round(100 + sin * inner)}
                x2={round(100 + cos * 81)}
                y2={round(100 + sin * 81)}
                stroke="var(--ind)"
                strokeWidth={major ? 1.3 : 0.6}
                strokeLinecap="round"
              />
            );
          })}
        </g>
      </svg>

      {/* ---- Glass frame + core ---------------------------------------- */}
      <div className="absolute inset-[16%] rounded-full">
        {/* Frame */}
        <div
          className={cn(
            "glass-strong glass-sheen absolute inset-0 overflow-hidden rounded-full",
            "border border-[color-mix(in_oklch,var(--ind)_28%,transparent)]",
            "transition-[box-shadow] duration-700",
          )}
          style={{
            boxShadow: speaking
              ? "0 0 0 1px color-mix(in oklch, var(--ind) 34%, transparent), 0 28px 80px -30px var(--ind)"
              : "0 0 0 1px color-mix(in oklch, var(--ind) 16%, transparent), 0 22px 60px -34px var(--ind)",
          }}
        >
          {/* Core: three blurred blobs on offset breathing cycles. Offsetting
              the delays is what stops them resolving into one pulsing disc. */}
          <motion.div
            key={replayKey}
            className="absolute inset-0"
            initial={reduced ? false : { scale: 0.86, opacity: 0 }}
            animate={reduced ? undefined : { scale: 1, opacity: 1 }}
            transition={{ duration: 0.9, ease: EASE_OUT_EXPO }}
          >
            {/* `aspect-square w-[n%]` rather than `size-[n%]`: a percentage
                height has to resolve against a definite containing height, and
                one refactor upstream is all it takes for that to silently
                become zero. The width percentage always resolves. */}
            <span
              className={cn(
                "absolute top-[8%] left-[6%] aspect-square w-[72%] rounded-full blur-2xl",
                !reduced && "animate-breathe",
              )}
              style={{ background: "var(--ind)", opacity: 0.75 }}
            />
            <span
              className={cn(
                "absolute right-[4%] bottom-[6%] aspect-square w-[64%] rounded-full blur-2xl",
                !reduced && "animate-breathe",
              )}
              style={{ background: "var(--ind-2)", opacity: 0.7, animationDelay: "-1.7s" }}
            />
            <span
              className={cn(
                "absolute top-[30%] left-[28%] aspect-square w-[46%] rounded-full blur-xl",
                !reduced && "animate-breathe",
              )}
              style={{ background: "var(--spectral-3)", opacity: 0.35, animationDelay: "-3.4s" }}
            />
          </motion.div>

          {/* Iris — a brighter centre keeps the blobs from reading as fog.
              Kept under 60% white and heavily blurred: at full opacity it
              clips to a flat white disc and the accent hue disappears from
              the middle of the orb, which is the one place it should be
              strongest. */}
          <div className="absolute inset-0 grid place-items-center">
            <motion.div
              className="aspect-square w-[22%] rounded-full bg-white/55 blur-[12px]"
              animate={
                reduced
                  ? undefined
                  : { scale: speaking ? [1, 1.16, 1] : [1, 1.05, 1], opacity: [0.7, 0.95, 0.7] }
              }
              transition={{
                duration: speaking ? 1.1 : 4.4,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            />
          </div>

          {/* Interlaced scan pass — the tell that this is a machine */}
          {!reduced && (
            <div
              aria-hidden
              className="animate-scanline absolute inset-x-0 h-8 opacity-25"
              style={{
                background:
                  "linear-gradient(to bottom, transparent, color-mix(in oklch, var(--ind) 60%, transparent), transparent)",
              }}
            />
          )}

          {/* Top specular highlight */}
          <div
            aria-hidden
            className="absolute inset-0 rounded-full"
            style={{
              background:
                "radial-gradient(70% 45% at 50% 0%, oklch(1 0 0 / 0.28), transparent 60%)",
            }}
          />
        </div>

        {/* Expanding ring pulse while speaking */}
        {speaking && !reduced && (
          <span
            aria-hidden
            className="animate-[ping-ring_2.8s_cubic-bezier(0.16,1,0.3,1)_infinite] absolute inset-0 rounded-full border border-[var(--ind)]"
          />
        )}
      </div>

      {/* ---- Status chip ------------------------------------------------ */}
      <div className="absolute -bottom-1 left-1/2 flex -translate-x-1/2 items-center">
        <div
          className={cn(
            "glass-strong flex items-center gap-2.5 rounded-full py-2 pr-4 pl-3",
            "shadow-md transition-colors duration-500",
          )}
        >
          <span className="relative flex size-2">
            {speaking && (
              <span className="absolute inset-0 animate-[ping-ring_1.8s_cubic-bezier(0.16,1,0.3,1)_infinite] rounded-full bg-[var(--ind)]" />
            )}
            <span className="relative size-2 rounded-full bg-[var(--ind)]" />
          </span>

          <Waveform speaking={speaking} />

          <span className="text-[0.6875rem] font-medium tracking-[0.06em] whitespace-nowrap">
            {speaking ? "Responding" : "Listening"}
          </span>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Speaking indicator                                                         */
/* -------------------------------------------------------------------------- */

const BAR_COUNT = 9;

/**
 * Voice-activity bars.
 *
 * The per-bar heights and durations are seeded rather than random so SSR and
 * the client agree, and the durations are all slightly different primes-ish
 * values — bars on a shared duration re-sync into a visible wave every few
 * seconds, which reads as a loading animation rather than as speech.
 */
function Waveform({ speaking }: { speaking: boolean }) {
  const reduced = usePrefersReducedMotion();

  const bars = React.useMemo(
    () =>
      Array.from({ length: BAR_COUNT }, (_, i) => ({
        peak: 0.42 + seeded(i * 4.7) * 0.58,
        duration: 0.52 + seeded(i * 2.3) * 0.44,
      })),
    [],
  );

  return (
    <span className="flex h-4 items-center gap-[3px]" aria-hidden>
      {bars.map((bar, i) => (
        <motion.span
          key={i}
          className="w-[2px] rounded-full bg-[var(--ind)]"
          animate={
            reduced
              ? { height: 4 }
              : speaking
                ? { height: [3, 16 * bar.peak, 3] }
                : { height: 3 }
          }
          transition={
            speaking && !reduced
              ? { duration: bar.duration, repeat: Infinity, ease: "easeInOut", delay: i * 0.04 }
              : { duration: 0.3, ease: "easeOut" }
          }
          style={{ opacity: speaking ? 1 : 0.35 }}
        />
      ))}
    </span>
  );
}
