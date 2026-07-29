"use client";

import * as React from "react";
import { defaultIndustryId, industries, industryMap } from "@/data/industries";
import type { Industry, IndustryId } from "@/types";

/**
 * Selected-industry state, shared by the cards (section 3) and the case-study
 * experience (section 4).
 *
 * Two things are worth noting about the shape:
 *
 * 1. The accent is applied by writing `--ind` / `--ind-2` onto a single DOM
 *    node rather than by threading a colour prop through twenty components.
 *    CSS inheritance does the distribution and CSS transitions do the
 *    interpolation, which means the whole subtree recolours in one paint with
 *    no React re-render below the provider.
 *
 * 2. `select` is deliberately idempotent. The cards and the pills are two
 *    controls bound to the same value, and re-selecting the active industry
 *    must not restart the avatar's typing animation.
 */

interface IndustryContextValue {
  industry: Industry;
  industryId: IndustryId;
  select: (id: IndustryId) => void;
  /** Monotonic counter, bumped on every *actual* change. Components that need
   *  to replay an animation key off this instead of off the id. */
  epoch: number;
  all: Industry[];
}

const IndustryContext = React.createContext<IndustryContextValue | null>(null);

export function IndustryProvider({ children }: { children: React.ReactNode }) {
  const [industryId, setIndustryId] = React.useState<IndustryId>(defaultIndustryId);
  const [epoch, setEpoch] = React.useState(0);

  const select = React.useCallback((id: IndustryId) => {
    setIndustryId((current) => {
      if (current === id) return current;
      setEpoch((n) => n + 1);
      return id;
    });
  }, []);

  const industry = industryMap[industryId];

  const value = React.useMemo<IndustryContextValue>(
    () => ({ industry, industryId, select, epoch, all: industries }),
    [industry, industryId, select, epoch],
  );

  return (
    <IndustryContext.Provider value={value}>
      {/*
        The accent carrier. Everything below inherits `--ind` from here, and
        the 700ms transition is what makes the hue swap feel like a lighting
        change rather than a repaint. It only interpolates because those
        properties are registered as `<color>` in globals.css — an
        unregistered custom property would hard-cut.

        `--ind-ink` is deliberately left out of the transition. It flips
        between near-black and near-white depending on which accent it has to
        sit on, and crossfading that passes through grey, which is unreadable
        for the ~300ms it takes.

        `--ind-chart` is not set here: it is keyed off `data-industry` in CSS,
        because it also has to vary by theme, and the theme is not something
        this provider knows about.
      */}
      <div
        data-industry={industryId}
        style={
          {
            "--ind": industry.accent.base,
            "--ind-2": industry.accent.partner,
            "--ind-ink": industry.accent.ink,
            transition:
              "--ind 700ms var(--ease-out-expo), --ind-2 700ms var(--ease-out-expo), --ind-chart 700ms var(--ease-out-expo)",
          } as React.CSSProperties
        }
      >
        {children}
      </div>
    </IndustryContext.Provider>
  );
}

export function useIndustry() {
  const context = React.useContext(IndustryContext);
  if (!context) {
    throw new Error("useIndustry must be used inside <IndustryProvider>");
  }
  return context;
}
