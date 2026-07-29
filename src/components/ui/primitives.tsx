"use client";

import * as React from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/*  Badge / eyebrow chip                                                       */
/* -------------------------------------------------------------------------- */

export function Badge({
  className,
  children,
  dot = false,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { dot?: boolean }) {
  return (
    <span
      className={cn(
        "text-eyebrow inline-flex items-center gap-2 rounded-full px-3 py-1.5",
        "glass glass-sheen text-muted-foreground",
        className,
      )}
      {...props}
    >
      {dot && (
        <span className="relative flex size-1.5">
          <span className="absolute inset-0 animate-[ping-ring_2.8s_cubic-bezier(0.16,1,0.3,1)_infinite] rounded-full bg-[var(--ind)]" />
          <span className="relative size-1.5 rounded-full bg-[var(--ind)]" />
        </span>
      )}
      {children}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*  Glass card                                                                 */
/* -------------------------------------------------------------------------- */

export const GlassCard = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { strong?: boolean }
>(({ className, strong = false, children, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      strong ? "glass-strong" : "glass",
      "glass-sheen rounded-2xl",
      className,
    )}
    {...props}
  >
    {children}
  </div>
));
GlassCard.displayName = "GlassCard";

/* -------------------------------------------------------------------------- */
/*  Section shell                                                              */
/* -------------------------------------------------------------------------- */

/**
 * Every section shares one horizontal rhythm. Nothing sets its own container
 * width, so the page has a single measure and the vertical scale stays
 * consistent between sections.
 */
export function Section({
  id,
  className,
  containerClassName,
  children,
  ...props
}: React.HTMLAttributes<HTMLElement> & { containerClassName?: string }) {
  return (
    <section
      id={id}
      // `scroll-mt` clears the fixed header when an anchor lands here.
      className={cn("relative scroll-mt-28", className)}
      {...props}
    >
      <div className={cn("mx-auto w-full max-w-[84rem] px-5 sm:px-8 lg:px-12", containerClassName)}>
        {children}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Section heading                                                            */
/* -------------------------------------------------------------------------- */

export function SectionHeading({
  eyebrow,
  title,
  lede,
  align = "left",
  className,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  lede?: React.ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-5",
        align === "center" && "items-center text-center",
        className,
      )}
    >
      {eyebrow && (
        <div className="text-eyebrow flex items-center gap-3 text-[var(--ind)]">
          <span className="bg-[var(--ind)] h-px w-8 opacity-60" aria-hidden />
          {eyebrow}
        </div>
      )}
      <h2
        className={cn(
          "text-display text-[clamp(2.1rem,5vw,3.75rem)]",
          align === "center" && "max-w-3xl",
        )}
      >
        {title}
      </h2>
      {lede && (
        <p className={cn("text-lede max-w-2xl", align === "center" && "mx-auto")}>{lede}</p>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Tooltip                                                                    */
/* -------------------------------------------------------------------------- */

export function Tooltip({
  content,
  children,
  side = "top",
}: {
  content: React.ReactNode;
  children: React.ReactNode;
  side?: "top" | "bottom" | "left" | "right";
}) {
  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
          side={side}
          sideOffset={10}
          collisionPadding={16}
          className={cn(
            "glass-strong z-[70] max-w-[17rem] rounded-xl px-3.5 py-2.5",
            "text-[0.8125rem] leading-relaxed text-foreground shadow-lg",
            // Radix drives the enter/exit purely through `data-state`, so a
            // pair of keyframes is enough — no animation plugin needed.
            "data-[state=delayed-open]:[animation:tip-in_180ms_cubic-bezier(0.16,1,0.3,1)]",
            "data-[state=instant-open]:[animation:tip-in_180ms_cubic-bezier(0.16,1,0.3,1)]",
            "origin-[var(--radix-tooltip-content-transform-origin)]",
          )}
        >
          {content}
          <TooltipPrimitive.Arrow className="fill-[var(--elevated)] opacity-90" width={11} height={5} />
          <style>{`@keyframes tip-in{from{opacity:0;transform:scale(.94) translateY(2px)}to{opacity:1;transform:none}}`}</style>
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}

/* -------------------------------------------------------------------------- */
/*  Hairline divider                                                           */
/* -------------------------------------------------------------------------- */

/** A rule that fades at both ends — a hard 1px line looks cheap at this scale. */
export function Hairline({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "h-px w-full bg-[linear-gradient(to_right,transparent,var(--border-strong),transparent)]",
        className,
      )}
    />
  );
}
