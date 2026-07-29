"use client";

import * as React from "react";
import { motion, useInView } from "framer-motion";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/hooks/use-environment";
import { EASE_OUT_EXPO } from "@/lib/gsap";
import type { Industry } from "@/types";

/**
 * Before / after impact chart.
 *
 * Form: grouped bars, not a line. The x-axis has four ordered points, which
 * is technically a time series, but four points do not make a trend — they
 * make four comparisons. Bars put the two values side by side and let the
 * reader do the subtraction; a line with four vertices implies an interpolation
 * between quarters that the underlying data does not support.
 *
 * Deliberate omissions:
 *  · No second y-axis. One measure, one scale — always.
 *  · No value label on every bar. Only the final "after" bar is labelled,
 *    because that is the number the section is arguing for; the rest are
 *    available on hover and in the table view below.
 *  · No gridline behind every tick. Three recessive rules, no more.
 */

const VIEW = { w: 620, h: 260 };
const PAD = { top: 26, right: 18, bottom: 40, left: 46 };

const PLOT_W = VIEW.w - PAD.left - PAD.right;
const PLOT_H = VIEW.h - PAD.top - PAD.bottom;

export function ImpactChart({
  chart,
  replayKey,
  className,
}: {
  chart: Industry["chart"];
  replayKey: string | number;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  // `once` matters: replaying on every scroll-past would mean the `animate`
  // target flips back and forth, and a target that toggles between an object
  // and `undefined` is what makes Framer warn about animating to undefined.
  // Re-runs on an industry change come from the element keys instead.
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const reduced = usePrefersReducedMotion();
  const [hovered, setHovered] = React.useState<number | null>(null);
  const [showTable, setShowTable] = React.useState(false);

  /**
   * Derived from data rather than `useId()`.
   *
   * React generates `useId` values from the component's *path* through the
   * tree, and this chart sits inside `AnimatePresence`, which wraps its child
   * in a different number of internal components on the client than the
   * server emitted. The two ids then disagree and React reports a hydration
   * mismatch on `aria-labelledby` — a real accessibility regression, because
   * the attribute ends up pointing at an element id that no longer exists.
   * A data-derived id is position-independent and cannot drift.
   */
  const titleId = `impact-chart-${replayKey}`;

  /** Single gate for every entrance in this chart. */
  const play = inView || reduced;

  const { points, unit, title } = chart;

  /**
   * Scale.
   *
   * `niceMax` rounds the domain up to a round number so the top gridline
   * carries a label a human would write. Scaling to the raw maximum puts the
   * top rule at "20.1", which reads as a data point rather than as an axis.
   */
  const rawMax = Math.max(...points.flatMap((p) => [p.before, p.after]));
  const max = niceMax(rawMax);

  const bandWidth = PLOT_W / points.length;
  // 2px of surface between the paired bars, and a generous gutter between
  // groups — the gap between groups must clearly exceed the gap within one.
  const barWidth = Math.min(26, (bandWidth - 26) / 2);
  const y = (value: number) => PAD.top + PLOT_H - (value / max) * PLOT_H;

  const ticks = [0, max / 2, max];
  const decimals = max >= 100 ? 0 : 1;
  // Axis labels drop the decimal when every tick is whole — "12" and "12.0"
  // carry the same information and one of them is quieter.
  const tickDecimals = ticks.every((tick) => Number.isInteger(tick)) ? 0 : 1;

  return (
    <div ref={ref} className={cn("flex flex-col gap-4", className)}>
      {/* ---- Header: title + legend --------------------------------- */}
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <div>
          <h4 id={titleId} className="text-[0.9375rem] font-medium tracking-[-0.015em]">
            {title}
          </h4>
          <p className="text-subtle-foreground mt-1 text-[0.75rem]">{unit}</p>
        </div>

        {/* Two series always get a legend. The swatch carries the colour; the
            text carries the identity, so neither depends on the other. */}
        <ul className="flex items-center gap-4">
          <LegendKey color="var(--chart-baseline)" label="Before Enclave" />
          <LegendKey color="var(--ind-chart)" label="With Enclave" />
        </ul>
      </div>

      {/* ---- Plot ---------------------------------------------------- */}
      <svg
        viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
        className="w-full"
        role="img"
        aria-labelledby={titleId}
        onMouseLeave={() => setHovered(null)}
      >
        {/* Gridlines + y labels. Recessive by construction — hairline rules in
            the border token, labels in muted ink. */}
        {ticks.map((tick) => (
          <g key={tick}>
            <line
              x1={PAD.left}
              x2={VIEW.w - PAD.right}
              y1={y(tick)}
              y2={y(tick)}
              stroke="var(--border)"
              strokeWidth="1"
            />
            <text
              x={PAD.left - 10}
              y={y(tick) + 4}
              textAnchor="end"
              className="fill-[var(--subtle-foreground)] font-mono text-[10px]"
            >
              {tick.toFixed(tick === 0 ? 0 : tickDecimals)}
            </text>
          </g>
        ))}

        {points.map((point, index) => {
          const cx = PAD.left + index * bandWidth + bandWidth / 2;
          const beforeX = cx - barWidth - 1;
          const afterX = cx + 1;
          const isLast = index === points.length - 1;
          const isHovered = hovered === index;

          return (
            <g
              key={`${replayKey}-${point.label}`}
              onMouseEnter={() => setHovered(index)}
            >
              {/* Hit target spans the whole band — a 26px bar is a poor
                  pointer target and an impossible touch target. */}
              <rect
                x={PAD.left + index * bandWidth}
                y={PAD.top}
                width={bandWidth}
                height={PLOT_H}
                fill="transparent"
              />

              {isHovered && (
                <rect
                  x={PAD.left + index * bandWidth + 2}
                  y={PAD.top}
                  width={bandWidth - 4}
                  height={PLOT_H}
                  rx="6"
                  fill="var(--foreground)"
                  opacity="0.04"
                />
              )}

              <Bar
                x={beforeX}
                width={barWidth}
                value={point.before}
                y={y(point.before)}
                fill="var(--chart-baseline)"
                delay={index * 0.09}
                play={play}
                instant={reduced}
              />
              <Bar
                x={afterX}
                width={barWidth}
                value={point.after}
                y={y(point.after)}
                fill="var(--ind-chart)"
                delay={index * 0.09 + 0.14}
                play={play}
                instant={reduced}
              />

              {/* x label */}
              <text
                x={cx}
                y={VIEW.h - PAD.bottom + 20}
                textAnchor="middle"
                className={cn(
                  "font-mono text-[10px] transition-[fill] duration-300",
                  isHovered
                    ? "fill-[var(--foreground)]"
                    : "fill-[var(--subtle-foreground)]",
                )}
              >
                {point.label}
              </text>

              {/* Selective direct label: only the outcome the section claims. */}
              {isLast && (
                <motion.text
                  x={afterX + barWidth / 2}
                  textAnchor="middle"
                  className="fill-[var(--foreground)] text-[11px] font-medium"
                  initial={{ opacity: 0, y: y(point.after) }}
                  animate={
                    play
                      ? { opacity: 1, y: y(point.after) - 10 }
                      : { opacity: 0, y: y(point.after) }
                  }
                  transition={
                    reduced
                      ? { duration: 0 }
                      : { delay: 1.1, duration: 0.5, ease: EASE_OUT_EXPO }
                  }
                >
                  {point.after.toFixed(decimals)}
                </motion.text>
              )}

              {/* Hover values, in ink rather than in the series colour. */}
              {isHovered && !isLast && (
                <>
                  <text
                    x={beforeX + barWidth / 2}
                    y={y(point.before) - 8}
                    textAnchor="middle"
                    className="fill-[var(--muted-foreground)] text-[10px]"
                  >
                    {point.before.toFixed(decimals)}
                  </text>
                  <text
                    x={afterX + barWidth / 2}
                    y={y(point.after) - 8}
                    textAnchor="middle"
                    className="fill-[var(--foreground)] text-[10px] font-medium"
                  >
                    {point.after.toFixed(decimals)}
                  </text>
                </>
              )}
            </g>
          );
        })}

        {/* Baseline axis, one step stronger than the gridlines */}
        <line
          x1={PAD.left}
          x2={VIEW.w - PAD.right}
          y1={y(0)}
          y2={y(0)}
          stroke="var(--border-strong)"
          strokeWidth="1"
        />
      </svg>

      {/* ---- Table view --------------------------------------------- */}
      <div>
        <button
          type="button"
          onClick={() => setShowTable((open) => !open)}
          aria-expanded={showTable}
          className="text-subtle-foreground hover:text-foreground text-[0.75rem] underline underline-offset-4 transition-colors"
        >
          {showTable ? "Hide" : "View"} data table
        </button>

        {showTable && (
          <table className="mt-3 w-full text-left text-[0.8125rem]">
            <caption className="sr-only">
              {title} — {unit}
            </caption>
            <thead className="text-subtle-foreground text-[0.6875rem] tracking-[0.12em] uppercase">
              <tr>
                <th scope="col" className="border-border border-b py-2 font-normal">
                  Period
                </th>
                <th scope="col" className="border-border border-b py-2 text-right font-normal">
                  Before
                </th>
                <th scope="col" className="border-border border-b py-2 text-right font-normal">
                  With Enclave
                </th>
              </tr>
            </thead>
            <tbody className="tnum">
              {points.map((point) => (
                <tr key={point.label}>
                  <th scope="row" className="border-border/60 border-b py-2 font-normal">
                    {point.label}
                  </th>
                  <td className="border-border/60 text-muted-foreground border-b py-2 text-right">
                    {point.before.toFixed(decimals)}
                  </td>
                  <td className="border-border/60 border-b py-2 text-right font-medium">
                    {point.after.toFixed(decimals)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

/**
 * One bar. Grows from the baseline, with the top two corners rounded at 4px —
 * rounding all four detaches the mark from the axis it is measured against.
 */
function Bar({
  x,
  y,
  width,
  value,
  fill,
  delay,
  play,
  instant,
}: {
  x: number;
  y: number;
  width: number;
  value: number;
  fill: string;
  delay: number;
  /** True once the chart has entered the viewport. */
  play: boolean;
  /** Reduced motion — same end state, no transition. */
  instant: boolean;
}) {
  const height = Math.max(0, PAD.top + PLOT_H - y);
  const r = Math.min(4, width / 2, height);

  // Hand-built path rather than <rect rx>: `rx` rounds all four corners, and
  // the bottom two must stay square where they meet the axis.
  const d = `M${x} ${y + height} V${y + r} Q${x} ${y} ${x + r} ${y} H${x + width - r} Q${x + width} ${y} ${x + width} ${y + r} V${y + height} Z`;

  return (
    <motion.path
      d={d}
      fill={fill}
      // Scaling from the baseline means the bar grows upward the way the
      // quantity does, instead of sliding into place from nowhere.
      style={{ transformOrigin: `${x + width / 2}px ${PAD.top + PLOT_H}px` }}
      // Both branches are objects. Swapping `animate` between an object and
      // `undefined` makes Framer try to animate each property *to* undefined.
      initial={{ scaleY: 0, opacity: 0 }}
      animate={play ? { scaleY: 1, opacity: 1 } : { scaleY: 0, opacity: 0 }}
      transition={
        instant ? { duration: 0 } : { delay, duration: 0.85, ease: EASE_OUT_EXPO }
      }
      aria-label={`${value}`}
    />
  );
}

function LegendKey({ color, label }: { color: string; label: string }) {
  return (
    <li className="text-muted-foreground flex items-center gap-2 text-[0.75rem]">
      <span className="size-2.5 rounded-[3px]" style={{ background: color }} aria-hidden />
      {label}
    </li>
  );
}

/**
 * Rounds a domain maximum up to a value a person would choose for an axis.
 *
 * The step ladder is deliberately fine-grained. A coarse 1/2/5/10 ladder sends
 * a maximum of 20.1 all the way to 50, which leaves the tallest bar at 40% of
 * the plot height and makes a real difference between the series look like a
 * rounding error. Every step here also divides cleanly in half, because the
 * mid gridline is labelled.
 */
const STEPS = [1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];

function niceMax(value: number) {
  if (value <= 0) return 1;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  // 8% of headroom so the tallest bar never touches the top gridline.
  const normalised = (value * 1.08) / magnitude;
  const step = STEPS.find((candidate) => normalised <= candidate) ?? 10;
  return step * magnitude;
}
