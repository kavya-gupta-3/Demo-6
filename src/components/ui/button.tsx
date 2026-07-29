"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Shadcn-pattern button: cva variants plus Radix `Slot` for polymorphism, so
 * `<Button asChild><Link/></Button>` keeps anchor semantics and keyboard
 * behaviour instead of nesting a button inside a link.
 *
 * The interaction model is restrained on purpose — a 1px lift and a shadow
 * bloom on hover, a hard scale-down on press. The colour never changes,
 * because on a page this dark a hover colour shift reads as a bug.
 */
const buttonVariants = cva(
  [
    "group/btn relative inline-flex items-center justify-center gap-2 whitespace-nowrap overflow-hidden",
    "font-medium tracking-[-0.01em] select-none isolate",
    "transition-[transform,box-shadow,background-color,border-color,opacity,color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
    "active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45",
    "focus-visible:outline-ring focus-visible:outline-2 focus-visible:outline-offset-3",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        primary:
          "bg-foreground text-background shadow-sm hover:-translate-y-px hover:shadow-md",
        accent: [
          "text-white shadow-md",
          "bg-[linear-gradient(100deg,var(--spectral-2),var(--accent)_45%,var(--spectral-1))]",
          "bg-[length:200%_100%] bg-[position:0%_50%]",
          "hover:bg-[position:100%_50%] hover:-translate-y-px",
          "hover:shadow-[0_18px_50px_-18px_var(--accent)]",
          "transition-[background-position,transform,box-shadow] duration-700",
        ],
        industry: [
          "text-[var(--ind-ink)] shadow-md",
          "bg-[linear-gradient(100deg,var(--ind),var(--ind-2))]",
          "hover:-translate-y-px hover:shadow-[0_18px_50px_-18px_var(--ind)]",
        ],
        glass:
          "glass glass-sheen text-foreground hover:-translate-y-px hover:border-border-strong hover:shadow-md",
        outline:
          "border border-border-strong bg-transparent text-foreground hover:bg-foreground/5 hover:-translate-y-px",
        ghost: "text-muted-foreground hover:text-foreground hover:bg-foreground/5",
        link: "h-auto p-0 text-foreground underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-9 rounded-full px-4 text-[0.8125rem] [&_svg]:size-4",
        md: "h-11 rounded-full px-5 text-sm [&_svg]:size-4",
        lg: "h-13 rounded-full px-7 text-[0.9375rem] [&_svg]:size-[1.125rem]",
        xl: "h-15 rounded-full px-9 text-base [&_svg]:size-5",
        icon: "size-10 rounded-full [&_svg]:size-[1.125rem]",
        "icon-sm": "size-9 rounded-full [&_svg]:size-4",
      },
      block: { true: "w-full", false: "" },
    },
    defaultVariants: { variant: "primary", size: "md", block: false },
  },
);

interface Ripple {
  id: number;
  x: number;
  y: number;
  size: number;
}

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  /** Material-style ripple from the click origin. Off for `link`/`ghost`. */
  ripple?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant, size, block, asChild = false, ripple = true, onPointerDown, children, ...props },
    forwardedRef,
  ) => {
    const Comp = asChild ? Slot : "button";
    const localRef = React.useRef<HTMLButtonElement>(null);
    const [ripples, setRipples] = React.useState<Ripple[]>([]);

    React.useImperativeHandle(forwardedRef, () => localRef.current as HTMLButtonElement);

    /**
     * Radix `Slot` merges props onto exactly one child, so under `asChild` we
     * cannot append the ripple spans as siblings — the render would throw.
     * `asChild` is used for links, which already carry their own affordance
     * (the arrow, the underline), so dropping the ripple there costs nothing.
     */
    const rippleEnabled =
      ripple && !asChild && variant !== "link" && variant !== "ghost";

    const handlePointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
      onPointerDown?.(event);
      if (!rippleEnabled) return;

      const element = localRef.current;
      if (!element) return;

      const rect = element.getBoundingClientRect();
      // Diameter must reach the far corner from wherever the press landed,
      // otherwise the circle stops short on wide buttons.
      const size = Math.max(rect.width, rect.height) * 2.2;
      const id = Date.now() + Math.random();

      setRipples((current) => [
        ...current,
        { id, x: event.clientX - rect.left, y: event.clientY - rect.top, size },
      ]);
      window.setTimeout(
        () => setRipples((current) => current.filter((r) => r.id !== id)),
        620,
      );
    };

    const shared = {
      ref: localRef,
      className: cn(buttonVariants({ variant, size, block }), className),
      onPointerDown: handlePointerDown,
      ...props,
    };

    // `Slot` counts every child slot, and a falsy expression still occupies
    // one — so the ripple branch has to be absent from the tree entirely
    // rather than merely rendering nothing.
    if (asChild) {
      return <Comp {...shared}>{children}</Comp>;
    }

    return (
      <Comp {...shared}>
        {children}
        {rippleEnabled &&
          ripples.map((r) => (
            <span
              key={r.id}
              aria-hidden
              className="pointer-events-none absolute -z-10 rounded-full bg-current opacity-[0.18] [animation:ripple_600ms_cubic-bezier(0.16,1,0.3,1)_forwards]"
              style={{
                left: r.x - r.size / 2,
                top: r.y - r.size / 2,
                width: r.size,
                height: r.size,
              }}
            />
          ))}
        {/* Scoped keyframes: one rule, defined where it is used, rather than
            another global animation nobody can trace back to a component. */}
        {rippleEnabled && (
          <style>{`@keyframes ripple{from{transform:scale(0);opacity:.28}to{transform:scale(1);opacity:0}}`}</style>
        )}
      </Comp>
    );
  },
);
Button.displayName = "Button";

export { buttonVariants };
