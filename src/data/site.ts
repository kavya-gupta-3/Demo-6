import type { NavLink } from "@/types";

/**
 * Single source of truth for anything that appears in both the UI and the
 * document head. The metadata builder, the JSON-LD block and the footer all
 * read from here, so the company name exists in exactly one place.
 */
export const site = {
  name: "Enclave",
  legalName: "Enclave AI, Inc.",
  tagline: "Private AI workflows",
  description:
    "Enclave turns regulated business processes into private AI workflows that run inside your own cloud. Deployed for healthcare, legal and financial services teams.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://enclave.ai",
  locale: "en_US",
  twitter: "@enclaveai",
  email: "hello@enclave.ai",
  founded: "2021",
  location: "New York · London · Singapore",
} as const;

export const navLinks: NavLink[] = [
  { label: "Platform", href: "#platform" },
  { label: "Industries", href: "#industries" },
  { label: "Case studies", href: "#case-study" },
  { label: "Security", href: "#security" },
];

/** Anonymised logos rendered as wordmarks — no third-party assets, no requests. */
export const trustedBy = [
  "MERIDIAN HEALTH",
  "ASHWORTH & CLYDE",
  "NORTHLAKE CAPITAL",
  "ST. AUGUSTINE NETWORK",
  "PARAGON TRUST",
  "VESTRA LEGAL",
  "CALDER MUTUAL",
] as const;

/** Platform pillars — the "how it works at a company level" section. */
export const pillars = [
  {
    icon: "shield",
    title: "Runs in your tenancy",
    body: "Models, vectors and logs live inside your VPC or on-prem cluster. No data leaves your boundary — not for inference, not for evaluation, not ever.",
  },
  {
    icon: "workflow",
    title: "Process-first, not chat-first",
    body: "We map the actual queue, the actual handoffs and the actual approval gates, then automate the deterministic 80% and route the rest to a human.",
  },
  {
    icon: "file-search",
    title: "Every output is cited",
    body: "Each field, score and recommendation links back to the source page it came from. Auditors get a trail, not a black box.",
  },
  {
    icon: "gauge",
    title: "Measured against a baseline",
    body: "We instrument your current process before we touch it, so the improvement is a number your CFO can verify, not a slide.",
  },
] as const;

/** Security & compliance chips for the trust section. */
export const compliance = [
  "SOC 2 Type II",
  "HIPAA",
  "GDPR",
  "ISO 27001",
  "Zero data retention",
  "VPC / on-prem",
] as const;
