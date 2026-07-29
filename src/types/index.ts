/**
 * Domain types for the case-study experience.
 *
 * The whole interactive section is driven from `Industry` objects — the
 * avatar script, the workflow diagram, the chart, the metric counters and the
 * accent colour all read from one record, so adding a fourth industry is a
 * data change and not a component change.
 */

export type IndustryId = "healthcare" | "legal" | "finance";

/** OKLCH triplet used to drive the `--ind` / `--ind-2` CSS variables. */
export interface AccentPair {
  /** Primary accent, e.g. `oklch(0.75 0.16 175)`. */
  base: string;
  /** Gradient partner, one hue step away from `base`. */
  partner: string;
  /** Foreground that sits legibly on a solid `base` fill. */
  ink: string;
}

export interface Metric {
  /** Short label shown under the number. */
  label: string;
  /** Target value the counter animates to. */
  value: number;
  prefix?: string;
  suffix?: string;
  /** Decimal places to render; counters respect this while ticking. */
  decimals?: number;
  /** One-line explanation surfaced on hover. */
  detail: string;
}

export interface WorkflowStep {
  /** Fixed stage in the Enclave pipeline. */
  stage: "Request" | "AI Analysis" | "Automation" | "Validation" | "Result";
  /** Industry-specific description of what happens at this stage. */
  title: string;
  description: string;
  /** Wall-clock the stage takes once automated. */
  duration: string;
  /** Lucide icon name, resolved in the diagram component. */
  icon: "inbox" | "scan" | "cpu" | "shield-check" | "check-circle";
}

export interface ChartPoint {
  label: string;
  /** Value before Enclave, normalised 0–100. */
  before: number;
  /** Value after Enclave, normalised 0–100. */
  after: number;
}

export interface Industry {
  id: IndustryId;
  /** Display name used on cards and pills. */
  name: string;
  /** One-word category shown as an eyebrow. */
  sector: string;
  /** Card teaser — one sentence, no jargon. */
  teaser: string;
  accent: AccentPair;
  /** Anonymised client descriptor, e.g. "11-hospital network". */
  client: string;
  /** Case-study headline. */
  headline: string;
  problem: string;
  solution: string;
  /** Named systems Enclave connects to for this vertical. */
  systems: string[];
  workflow: WorkflowStep[];
  metrics: Metric[];
  chart: {
    title: string;
    /** What the y-axis measures, e.g. "Claim denials (%)". */
    unit: string;
    points: ChartPoint[];
  };
  /** What the avatar "says" when this industry is selected. */
  avatarScript: string;
  /** Video placeholder caption + runtime. */
  video: { title: string; runtime: string; chapter: string };
  /** Pull-quote from the engagement. */
  quote: { text: string; author: string; role: string };
}

export interface NavLink {
  label: string;
  href: string;
}
