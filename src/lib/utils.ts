import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Tailwind-aware class merge. The single styling primitive every component uses. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

/** Linear interpolation. */
export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/**
 * Rounds to a fixed number of decimals.
 *
 * Every generated SVG coordinate goes through this before it reaches an
 * attribute. That is not cosmetic — see `seeded` below.
 */
export function round(value: number, decimals = 3) {
  const factor = 10 ** decimals;
  // `+` normalises -0 to 0, which otherwise serialises differently.
  return +(Math.round(value * factor) / factor);
}

/**
 * Deterministic pseudo-random in [0, 1).
 *
 * Anything decorative that is generated at render time — dot fields, waveform
 * bar heights — goes through this rather than `Math.random`, so the server
 * and the client produce identical markup.
 *
 * The rounding is the load-bearing part. `Math.sin` is *not* required by the
 * spec to be correctly rounded, and Node's V8 and Chrome's V8 genuinely
 * disagree in the last couple of ULPs. Multiplying by 43758 amplifies that
 * into a difference around the 8th decimal, which React then reports as a
 * hydration mismatch on an attribute nobody can see. Quantising to a 1e-5
 * grid puts both sides on the same value.
 *
 * The same applies to any `Math.cos`/`Math.sin` used directly for geometry —
 * wrap those in `round` too.
 */
export function seeded(seed: number) {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return round(x - Math.floor(x), 5);
}

export function formatNumber(value: number, decimals = 0) {
  return value.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}
