import type { Industry, IndustryId } from "@/types";

/**
 * The case-study corpus.
 *
 * Every visual in the interactive section is derived from these records —
 * accent colour, avatar script, workflow diagram, chart geometry and metric
 * counters. Nothing about the section is hard-coded per industry, so a fourth
 * vertical is a new object here and zero component changes.
 *
 * Accents are OKLCH with matched lightness (0.75) and chroma (~0.15). That is
 * deliberate: when the accent swaps from teal to violet to amber, the glow,
 * the border and the chart series stay at identical perceived brightness, so
 * the switch reads as a hue change and not as the UI dimming.
 */
export const industries: Industry[] = [
  /* ---------------------------------------------------------------- */
  /*  HEALTHCARE                                                       */
  /* ---------------------------------------------------------------- */
  {
    id: "healthcare",
    name: "Healthcare",
    sector: "Provider operations",
    teaser:
      "Referral intake, prior authorisation and claims — cleared before the coordinator finishes their coffee.",
    accent: {
      base: "oklch(0.75 0.15 172)",
      partner: "oklch(0.78 0.13 202)",
      ink: "oklch(0.16 0.04 172)",
    },
    client: "11-hospital regional network · 4,200 beds",
    headline: "Referrals, claims and patient summaries that clear themselves",
    problem:
      "Referral packets land as faxes, portal exports and 40-page PDFs. Coordinators re-key the same demographics into three systems, prior authorisation stalls for days, and roughly one claim in five comes back denied for something a human missed at intake — at an average rework cost of $181 per claim.",
    solution:
      "A private model deployed inside the network's own VPC reads every inbound packet, extracts structured FHIR fields, checks payer policy against the chart, and drafts both the prior-auth packet and the patient summary. A clinician approves or edits; nothing is submitted without a human signature.",
    systems: ["Epic", "FHIR R4", "Availity", "Change Healthcare", "Twilio Fax"],
    workflow: [
      {
        stage: "Request",
        title: "Referral packet arrives",
        description:
          "Fax, portal export or direct message lands in a single monitored intake queue.",
        duration: "instant",
        icon: "inbox",
      },
      {
        stage: "AI Analysis",
        title: "Chart comprehension",
        description:
          "OCR plus a clinical model extracts demographics, diagnosis codes and prior treatment into FHIR resources.",
        duration: "~40s",
        icon: "scan",
      },
      {
        stage: "Automation",
        title: "Auth + coding drafted",
        description:
          "Payer policy is matched against the chart; the prior-auth packet and claim codes are assembled with citations.",
        duration: "~90s",
        icon: "cpu",
      },
      {
        stage: "Validation",
        title: "Clinician sign-off",
        description:
          "Anything below the confidence floor is escalated with the exact page that triggered it highlighted.",
        duration: "2–4 min",
        icon: "shield-check",
      },
      {
        stage: "Result",
        title: "Submitted and tracked",
        description:
          "Filed to the payer, status polled automatically, and the full decision trail written to the audit log.",
        duration: "same day",
        icon: "check-circle",
      },
    ],
    metrics: [
      {
        label: "Intake time saved",
        value: 87,
        suffix: "%",
        detail: "Median referral packet: 34 minutes of manual entry down to 4.",
      },
      {
        label: "Claim denials",
        value: 62,
        prefix: "−",
        suffix: "%",
        detail: "Measured across 18,400 claims in the two quarters post-launch.",
      },
      {
        label: "Hours returned / mo",
        value: 1240,
        detail: "Coordinator hours redirected from data entry to patient contact.",
      },
      {
        label: "Extraction accuracy",
        value: 99.2,
        suffix: "%",
        decimals: 1,
        detail: "Field-level agreement against a blind double-entry gold set.",
      },
    ],
    chart: {
      title: "Claim denial rate",
      unit: "% of submitted claims",
      points: [
        { label: "Q1", before: 19.4, after: 19.1 },
        { label: "Q2", before: 20.1, after: 14.2 },
        { label: "Q3", before: 18.8, after: 9.6 },
        { label: "Q4", before: 19.7, after: 7.4 },
      ],
    },
    avatarScript:
      "Let's start at the referral desk — that's where most health systems quietly lose money. I read every inbound packet, map it to FHIR, and have the prior-auth drafted before a coordinator has opened it.",
    video: {
      title: "Inside the intake queue",
      runtime: "3:12",
      chapter: "Chapter 01 · Referral to submission",
    },
    quote: {
      text: "We stopped hiring coordinators to keep up with volume. The queue just clears now.",
      author: "VP, Revenue Cycle",
      role: "11-hospital network",
    },
  },

  /* ---------------------------------------------------------------- */
  /*  LEGAL                                                            */
  /* ---------------------------------------------------------------- */
  {
    id: "legal",
    name: "Legal",
    sector: "Corporate & diligence",
    teaser:
      "Contract review at the speed of the deal — every deviation surfaced, with the redline already drafted.",
    accent: {
      base: "oklch(0.72 0.18 288)",
      partner: "oklch(0.74 0.17 320)",
      ink: "oklch(0.99 0 0)",
    },
    client: "Am Law 100 firm · corporate practice",
    headline: "Contract review at the speed of the deal, not the docket",
    problem:
      "A mid-market data room holds 4,000 agreements. Associates read at roughly 40 pages an hour, partners re-read the same fallback clauses across every deal, and the one assignment restriction that actually kills the transaction is sitting on page 3,100 of exhibit C.",
    solution:
      "Enclave ingests the data room into a tenant-isolated index, classifies every agreement by type and counterparty, extracts obligations against the firm's own clause playbook, and surfaces only what deviates — with a redline drafted in the partner's preferred fallback language and a citation to the source page.",
    systems: ["iManage", "NetDocuments", "Relativity", "DocuSign CLM", "Word add-in"],
    workflow: [
      {
        stage: "Request",
        title: "Data room ingested",
        description:
          "4,000+ documents pulled from iManage into a matter-scoped, tenant-isolated index.",
        duration: "~20 min",
        icon: "inbox",
      },
      {
        stage: "AI Analysis",
        title: "Clause extraction",
        description:
          "Every agreement classified, then parsed for change-of-control, assignment, indemnity and term.",
        duration: "~4 hrs",
        icon: "scan",
      },
      {
        stage: "Automation",
        title: "Playbook diff + redline",
        description:
          "Each clause is scored against the firm's playbook; deviations get a drafted fallback and a risk rating.",
        duration: "~1 hr",
        icon: "cpu",
      },
      {
        stage: "Validation",
        title: "Partner review queue",
        description:
          "Only flagged deviations reach a human, ranked by deal impact with the source paragraph attached.",
        duration: "90 min",
        icon: "shield-check",
      },
      {
        stage: "Result",
        title: "Issues list delivered",
        description:
          "A client-ready issues memo with every position traced to the document and page it came from.",
        duration: "overnight",
        icon: "check-circle",
      },
    ],
    metrics: [
      {
        label: "Review time",
        value: 91,
        prefix: "−",
        suffix: "%",
        detail: "First-pass diligence: 320 associate hours down to 29.",
      },
      {
        label: "Docs per night",
        value: 4200,
        detail: "Full classification and clause extraction between close of business and 8am.",
      },
      {
        label: "Clause coverage",
        value: 100,
        suffix: "%",
        detail: "Every agreement read in full — no sampling, no page limits.",
      },
      {
        label: "Deals per associate",
        value: 3.4,
        suffix: "×",
        decimals: 1,
        detail: "Throughput change across the corporate group over three quarters.",
      },
    ],
    chart: {
      title: "First-pass diligence hours",
      unit: "associate hours per data room",
      points: [
        { label: "Deal 1", before: 318, after: 296 },
        { label: "Deal 2", before: 341, after: 132 },
        { label: "Deal 3", before: 305, after: 61 },
        { label: "Deal 4", before: 327, after: 29 },
      ],
    },
    avatarScript:
      "Diligence is a reading problem, not a judgement problem. I read all four thousand documents overnight, then hand your partners the eleven clauses that actually move the deal — redline attached.",
    video: {
      title: "One data room, one night",
      runtime: "4:05",
      chapter: "Chapter 02 · Ingestion to issues list",
    },
    quote: {
      text: "The first-year associates now start where they used to finish in week three.",
      author: "Partner, Corporate",
      role: "Am Law 100 firm",
    },
  },

  /* ---------------------------------------------------------------- */
  /*  FINANCE                                                          */
  /* ---------------------------------------------------------------- */
  {
    id: "finance",
    name: "Finance",
    sector: "Risk & compliance",
    teaser:
      "KYC, sanctions screening and audit evidence that assembles itself — every decision cited to source.",
    accent: {
      base: "oklch(0.79 0.15 72)",
      partner: "oklch(0.78 0.15 42)",
      ink: "oklch(0.18 0.05 72)",
    },
    client: "European challenger bank · 2.1M accounts",
    headline: "KYC, AML and audit evidence that assembles itself",
    problem:
      "Onboarding one corporate client means eleven documents, four sanctions screens and an ultimate-beneficial-ownership chart someone builds by hand. Analysts spend seventy percent of the week clearing false positives, and every regulator visit triggers a three-week evidence scramble.",
    solution:
      "A private model reads the corporate registry filings, resolves the ownership graph through the intermediate holding layers, runs screening with contextual disambiguation, and assembles a regulator-ready evidence pack. Every score, match and dismissal is cited back to the exact document that justified it.",
    systems: ["Companies House", "OpenSanctions", "Refinitiv", "Salesforce FSC", "Snowflake"],
    workflow: [
      {
        stage: "Request",
        title: "Onboarding submitted",
        description:
          "Corporate applicant uploads incorporation documents, IDs and structure charts.",
        duration: "instant",
        icon: "inbox",
      },
      {
        stage: "AI Analysis",
        title: "Document + UBO resolution",
        description:
          "Filings are verified, then the ownership graph is walked through holding layers to the natural persons.",
        duration: "~3 min",
        icon: "scan",
      },
      {
        stage: "Automation",
        title: "Screening + risk score",
        description:
          "Sanctions, PEP and adverse-media screens run with entity disambiguation, then a scored risk narrative is written.",
        duration: "~6 min",
        icon: "cpu",
      },
      {
        stage: "Validation",
        title: "Analyst adjudication",
        description:
          "Only genuine hits reach the queue, each with the matching passage and the reason it survived triage.",
        duration: "8 min",
        icon: "shield-check",
      },
      {
        stage: "Result",
        title: "Evidence pack filed",
        description:
          "An immutable, timestamped pack lands in the case file — regulator-ready the day it is created.",
        duration: "< 20 min",
        icon: "check-circle",
      },
    ],
    metrics: [
      {
        label: "Onboarding time",
        value: 19,
        suffix: " min",
        detail: "Corporate KYC median, down from 12 working days.",
      },
      {
        label: "False positives",
        value: 78,
        prefix: "−",
        suffix: "%",
        detail: "Screening alerts closed without analyst touch, at equal recall.",
      },
      {
        label: "Cost per file",
        value: 64,
        prefix: "−",
        suffix: "%",
        detail: "Fully loaded cost of a completed corporate onboarding.",
      },
      {
        label: "Audit findings",
        value: 0,
        detail: "Across two regulatory examinations since deployment.",
      },
    ],
    chart: {
      title: "Corporate onboarding time",
      unit: "working days to decision",
      points: [
        { label: "Jan", before: 12.4, after: 11.8 },
        { label: "Mar", before: 12.1, after: 5.2 },
        { label: "May", before: 12.6, after: 1.4 },
        { label: "Jul", before: 12.2, after: 0.3 },
      ],
    },
    avatarScript:
      "Compliance work is evidence work. I resolve the ownership graph, screen every entity, and hand your analyst a pack where each decision points at the filing that justified it.",
    video: {
      title: "Resolving an ownership graph",
      runtime: "2:48",
      chapter: "Chapter 03 · Application to evidence pack",
    },
    quote: {
      text: "The examiners asked for our workpapers. We exported them in about ninety seconds.",
      author: "Head of Financial Crime",
      role: "European challenger bank",
    },
  },
];

/** Constant-time lookup used by the pills, cards and URL-hash sync. */
export const industryMap = Object.fromEntries(
  industries.map((industry) => [industry.id, industry]),
) as Record<IndustryId, Industry>;

export const defaultIndustryId: IndustryId = "healthcare";
