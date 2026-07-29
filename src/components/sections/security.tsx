"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Building2, Cloud, Lock, Server } from "lucide-react";
import { Section, SectionHeading, GlassCard } from "@/components/ui/primitives";
import { Reveal, StaggerGroup, StaggerItem } from "@/components/motion/reveal";
import { usePrefersReducedMotion } from "@/hooks/use-environment";
import { compliance } from "@/data/site";
import { cn } from "@/lib/utils";

/**
 * Security & deployment.
 *
 * For a company selling "private AI" to regulated buyers, this is the section
 * that closes the deal, so it gets a diagram rather than a list of badges.
 * The point being made visually is the boundary: everything that matters is
 * inside the customer's perimeter, and the only thing crossing it is a
 * signed model artefact going *in*.
 */
export function Security() {
  return (
    <Section id="security" className="py-24 sm:py-32">
      <div className="grid gap-14 lg:grid-cols-2 lg:items-center lg:gap-20">
        <div className="flex flex-col gap-8">
          <Reveal>
            <SectionHeading
              eyebrow="Security posture"
              title={
                <>
                  Your data never
                  <br />
                  <span className="text-muted-foreground">leaves the building.</span>
                </>
              }
              lede="Enclave deploys into your VPC, your private cloud, or your own racks. Weights, embeddings, vector stores and logs all live inside your perimeter. We ship the model to the data — never the reverse."
            />
          </Reveal>

          <StaggerGroup className="flex flex-wrap gap-2">
            {compliance.map((item) => (
              <StaggerItem key={item}>
                <span className="glass glass-sheen text-muted-foreground hover:text-foreground hover:border-border-strong flex items-center gap-2 rounded-full px-4 py-2 text-[0.8125rem] transition-colors duration-400">
                  <Lock className="size-3.5 text-[var(--ind)]" />
                  {item}
                </span>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>

        <Reveal from="right" amount={0.25}>
          <BoundaryDiagram />
        </Reveal>
      </div>
    </Section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Boundary diagram                                                           */
/* -------------------------------------------------------------------------- */

const INSIDE = [
  { icon: Server, label: "Inference runtime", note: "Your GPUs or your cloud" },
  { icon: Building2, label: "Vector store + logs", note: "Never replicated out" },
  { icon: Lock, label: "Audit trail", note: "Immutable, exportable" },
] as const;

function BoundaryDiagram() {
  const reduced = usePrefersReducedMotion();

  return (
    <GlassCard className="relative overflow-hidden p-6 sm:p-8">
      {/* Outside the perimeter */}
      <div className="flex items-center gap-3 pb-6">
        <span className="glass text-subtle-foreground grid size-9 place-items-center rounded-lg">
          <Cloud className="size-4" />
        </span>
        <div>
          <p className="text-[0.875rem] font-medium">Enclave control plane</p>
          <p className="text-subtle-foreground text-[0.75rem]">
            Ships signed model artefacts inward. Receives nothing back.
          </p>
        </div>
      </div>

      {/* The boundary itself — a dashed rule with a one-way packet on it */}
      <div className="relative h-12">
        <span className="border-border-strong absolute inset-x-0 top-1/2 border-t border-dashed" />
        <span className="bg-surface text-subtle-foreground absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full px-3 py-1 font-mono text-[0.625rem] tracking-[0.14em] uppercase">
          Your perimeter
        </span>

        {!reduced && (
          <motion.span
            aria-hidden
            className="absolute left-[18%] size-1.5 rounded-full bg-[var(--ind)] shadow-[0_0_10px_2px_var(--ind)]"
            // Travels downward only. A packet that ever moves upward would
            // contradict the exact claim the diagram exists to make.
            animate={{ top: ["0%", "100%"], opacity: [0, 1, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 2, ease: "easeInOut" }}
          />
        )}
      </div>

      {/* Inside the perimeter */}
      <div
        className={cn(
          "mt-2 flex flex-col gap-px overflow-hidden rounded-xl",
          "border border-[color-mix(in_oklch,var(--ind)_22%,transparent)]",
          "bg-[color-mix(in_oklch,var(--ind)_5%,transparent)]",
        )}
      >
        {INSIDE.map(({ icon: Icon, label, note }) => (
          <div key={label} className="flex items-center gap-3 p-4">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[color-mix(in_oklch,var(--ind)_14%,transparent)] text-[var(--ind)]">
              <Icon className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[0.875rem] font-medium">{label}</p>
              <p className="text-subtle-foreground text-[0.75rem]">{note}</p>
            </div>
          </div>
        ))}
      </div>

      <p className="text-subtle-foreground mt-5 text-[0.75rem] leading-relaxed">
        No prompt, document or embedding is transmitted to Enclave or to any model
        provider. Evaluation runs against synthetic fixtures you approve.
      </p>
    </GlassCard>
  );
}
