"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { IndustryId } from "@/types";
import { EASE_OUT_EXPO } from "@/lib/gsap";
import { round, seeded } from "@/lib/utils";

/**
 * Per-industry generative artwork.
 *
 * Every "image" on this page is drawn rather than downloaded. Three reasons,
 * in order of importance:
 *
 *  1. Stock photography of doctors pointing at tablets is the fastest way to
 *     make a premium page look like a template.
 *  2. It costs zero network requests and zero layout shift, which is most of
 *     the Lighthouse score on a page this visual.
 *  3. It reads `--ind` from CSS, so the artwork recolours with the industry
 *     switch for free instead of needing three image variants each.
 *
 * All geometry is deterministic — either hard-coded or seeded — so the server
 * and client render identical markup.
 */

export function IndustryArt({
  id,
  className,
  animate = true,
}: {
  id: IndustryId;
  className?: string;
  /** Off for the small card thumbnails, which animate on hover instead. */
  animate?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 400 260"
      className={cn("h-full w-full", className)}
      fill="none"
      aria-hidden
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={`art-grad-${id}`} x1="0" y1="0" x2="400" y2="260">
          <stop stopColor="var(--ind)" stopOpacity="0.9" />
          <stop offset="1" stopColor="var(--ind-2)" stopOpacity="0.55" />
        </linearGradient>
        <radialGradient id={`art-glow-${id}`} cx="0.5" cy="0.45" r="0.55">
          <stop stopColor="var(--ind)" stopOpacity="0.32" />
          <stop offset="1" stopColor="var(--ind)" stopOpacity="0" />
        </radialGradient>
        {/* Fades the lattice out at the frame edge so the art never ends on a
            hard crop line. */}
        <linearGradient id={`art-fade-${id}`} x1="0" y1="0" x2="0" y2="260">
          <stop stopColor="#fff" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.15" />
        </linearGradient>
      </defs>

      <rect width="400" height="260" fill={`url(#art-glow-${id})`} />
      <BackdropLattice id={id} />

      {id === "healthcare" && <HealthcareArt animate={animate} />}
      {id === "legal" && <LegalArt animate={animate} />}
      {id === "finance" && <FinanceArt animate={animate} />}
    </svg>
  );
}

/** Shared substrate: a faint dot field common to all three scenes. */
function BackdropLattice({ id }: { id: IndustryId }) {
  const dots = React.useMemo(
    () =>
      Array.from({ length: 60 }, (_, i) => ({
        x: 12 + (i % 12) * 34,
        y: 18 + Math.floor(i / 12) * 48,
        r: round(0.8 + seeded(i + id.length) * 1.1),
      })),
    [id],
  );

  return (
    <g opacity="0.28">
      {dots.map((dot, i) => (
        <circle key={i} cx={dot.x} cy={dot.y} r={dot.r} fill="var(--ind)" opacity="0.5" />
      ))}
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  Healthcare — vitals trace over a patient record                            */
/* -------------------------------------------------------------------------- */

/** One clinical trace: flat baseline, QRS spike, recovery. Hand-authored
 *  rather than generated, because a plausible ECG has a very specific shape. */
const ECG =
  "M0 130 H62 L74 130 L82 104 L90 158 L98 118 L108 130 H150 L162 130 L170 96 L178 166 L186 122 L196 130 H248 L260 130 L268 108 L276 152 L284 124 L294 130 H400";

function HealthcareArt({ animate }: { animate: boolean }) {
  return (
    <g>
      {/* Record cards drifting behind the trace */}
      {[
        { x: 40, y: 44, w: 96, h: 62, d: 0 },
        { x: 158, y: 26, w: 84, h: 54, d: 0.12 },
        { x: 264, y: 52, w: 96, h: 62, d: 0.24 },
      ].map((card, i) => (
        <motion.g
          key={i}
          initial={animate ? { opacity: 0, y: 10 } : false}
          animate={animate ? { opacity: 1, y: 0 } : undefined}
          transition={{ delay: 0.15 + card.d, duration: 0.8, ease: EASE_OUT_EXPO }}
        >
          <rect
            x={card.x}
            y={card.y}
            width={card.w}
            height={card.h}
            rx="8"
            fill="var(--ind)"
            fillOpacity="0.07"
            stroke="var(--ind)"
            strokeOpacity="0.32"
          />
          {[0, 1, 2].map((line) => (
            <rect
              key={line}
              x={card.x + 10}
              y={card.y + 13 + line * 12}
              width={(card.w - 20) * [0.9, 0.65, 0.78][line]}
              height="4"
              rx="2"
              fill="var(--ind)"
              fillOpacity={0.3 - line * 0.06}
            />
          ))}
        </motion.g>
      ))}

      {/* The trace itself, drawn with a stroke-dash sweep */}
      <motion.path
        d={ECG}
        stroke={`url(#art-grad-healthcare)`}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={animate ? { pathLength: 0, opacity: 0 } : false}
        animate={animate ? { pathLength: 1, opacity: 1 } : undefined}
        transition={{ duration: 2, ease: "easeInOut", delay: 0.3 }}
      />
      {/* Soft duplicate underneath does the glow — a filter would cost a full
          offscreen pass for the same look. */}
      <path d={ECG} stroke="var(--ind)" strokeWidth="7" opacity="0.14" strokeLinecap="round" />

      {/* Live cursor riding the trace */}
      {animate && (
        <motion.circle
          r="4"
          fill="var(--ind)"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 1, 0], cx: [0, 400], cy: [130, 130] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: "linear", delay: 1 }}
        />
      )}

      <rect x="0" y="190" width="400" height="70" fill="var(--ind)" fillOpacity="0.04" />
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  Legal — a document stack under a clause scan                               */
/* -------------------------------------------------------------------------- */

function LegalArt({ animate }: { animate: boolean }) {
  const lines = React.useMemo(
    () =>
      Array.from({ length: 11 }, (_, i) => ({
        y: 52 + i * 15,
        w: 60 + seeded(i * 3.1) * 128,
        // Three lines are "deviations" — they get the accent treatment.
        flagged: i === 3 || i === 7,
      })),
    [],
  );

  return (
    <g>
      {/* Offset sheets behind the front page give the stack depth */}
      {[
        { x: 118, y: 26, o: 0.1 },
        { x: 110, y: 32, o: 0.16 },
      ].map((sheet, i) => (
        <rect
          key={i}
          x={sheet.x}
          y={sheet.y}
          width="188"
          height="206"
          rx="10"
          fill="var(--ind)"
          fillOpacity={sheet.o * 0.4}
          stroke="var(--ind)"
          strokeOpacity={sheet.o}
        />
      ))}

      <rect
        x="100"
        y="38"
        width="188"
        height="206"
        rx="10"
        fill="var(--ind)"
        fillOpacity="0.08"
        stroke="var(--ind)"
        strokeOpacity="0.4"
      />

      {lines.map((line, i) => (
        <motion.rect
          key={i}
          x="118"
          y={line.y}
          height={line.flagged ? 7 : 5}
          rx="2.5"
          fill={line.flagged ? "var(--ind)" : "var(--ind)"}
          fillOpacity={line.flagged ? 0.85 : 0.24}
          initial={animate ? { width: 0 } : { width: line.w }}
          animate={animate ? { width: line.w } : undefined}
          transition={{ delay: 0.25 + i * 0.05, duration: 0.6, ease: EASE_OUT_EXPO }}
        />
      ))}

      {/* Flag markers in the gutter, pointing at the deviations */}
      {lines
        .filter((line) => line.flagged)
        .map((line, i) => (
          <motion.g
            key={i}
            initial={animate ? { opacity: 0, x: -6 } : false}
            animate={animate ? { opacity: 1, x: 0 } : undefined}
            transition={{ delay: 1.1 + i * 0.18, duration: 0.5, ease: EASE_OUT_EXPO }}
          >
            <rect x="292" y={line.y - 5} width="52" height="16" rx="8" fill="var(--ind)" fillOpacity="0.18" />
            <circle cx="300" cy={line.y + 3} r="3" fill="var(--ind)" />
            <rect x="308" y={line.y} width="28" height="5" rx="2.5" fill="var(--ind)" fillOpacity="0.55" />
          </motion.g>
        ))}

      {/* Scan bar sweeping the page */}
      {animate && (
        <motion.rect
          x="100"
          width="188"
          height="3"
          fill="var(--ind)"
          opacity="0.75"
          initial={{ y: 40 }}
          animate={{ y: [40, 238, 40] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 1.4 }}
        />
      )}
    </g>
  );
}

/* -------------------------------------------------------------------------- */
/*  Finance — a resolved ownership graph                                       */
/* -------------------------------------------------------------------------- */

/** Ownership tree: applicant → two holdcos → four beneficial owners. */
const GRAPH_NODES = [
  { id: "root", x: 200, y: 40, r: 13, label: 3 },
  { id: "h1", x: 118, y: 118, r: 10, label: 2 },
  { id: "h2", x: 282, y: 118, r: 10, label: 2 },
  { id: "u1", x: 66, y: 202, r: 7.5, label: 1 },
  { id: "u2", x: 152, y: 202, r: 7.5, label: 1 },
  { id: "u3", x: 244, y: 202, r: 7.5, label: 1 },
  { id: "u4", x: 330, y: 202, r: 7.5, label: 1 },
];

const GRAPH_EDGES: [string, string][] = [
  ["root", "h1"],
  ["root", "h2"],
  ["h1", "u1"],
  ["h1", "u2"],
  ["h2", "u3"],
  ["h2", "u4"],
];

function FinanceArt({ animate }: { animate: boolean }) {
  const byId = React.useMemo(
    () => Object.fromEntries(GRAPH_NODES.map((node) => [node.id, node])),
    [],
  );

  return (
    <g>
      {GRAPH_EDGES.map(([from, to], i) => {
        const a = byId[from];
        const b = byId[to];
        // A quadratic through the vertical midpoint gives the tree the soft
        // elbow that org-chart software produces, without the elbow geometry.
        const d = `M${a.x} ${a.y + a.r} C${a.x} ${(a.y + b.y) / 2}, ${b.x} ${(a.y + b.y) / 2}, ${b.x} ${b.y - b.r}`;
        return (
          <motion.path
            key={i}
            d={d}
            stroke="var(--ind)"
            strokeOpacity="0.45"
            strokeWidth="1.4"
            initial={animate ? { pathLength: 0 } : false}
            animate={animate ? { pathLength: 1 } : undefined}
            transition={{ delay: 0.35 + i * 0.11, duration: 0.75, ease: EASE_OUT_EXPO }}
          />
        );
      })}

      {GRAPH_NODES.map((node, i) => (
        <motion.g
          key={node.id}
          initial={animate ? { opacity: 0, scale: 0.4 } : false}
          animate={animate ? { opacity: 1, scale: 1 } : undefined}
          transition={{ delay: 0.25 + i * 0.09, duration: 0.6, ease: EASE_OUT_EXPO }}
          style={{ transformOrigin: `${node.x}px ${node.y}px` }}
        >
          <circle cx={node.x} cy={node.y} r={node.r + 7} fill="var(--ind)" fillOpacity="0.1" />
          <circle
            cx={node.x}
            cy={node.y}
            r={node.r}
            fill={`url(#art-grad-finance)`}
            fillOpacity={node.label === 3 ? 0.95 : 0.6}
            stroke="var(--ind)"
            strokeOpacity="0.7"
          />
        </motion.g>
      ))}

      {/* Resolution pulse travelling down the tree */}
      {animate && (
        <motion.circle
          r="3.5"
          fill="var(--ind)"
          initial={{ opacity: 0 }}
          animate={{
            opacity: [0, 1, 1, 0],
            cx: [200, 118, 66],
            cy: [40, 118, 202],
          }}
          transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 1.2, ease: "easeInOut", delay: 1.6 }}
        />
      )}

      <rect x="0" y="228" width="400" height="32" fill="var(--ind)" fillOpacity="0.05" />
    </g>
  );
}
