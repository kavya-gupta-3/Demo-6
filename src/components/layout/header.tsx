"use client";

import * as React from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { navLinks, site } from "@/data/site";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { Button } from "@/components/ui/button";
import { Magnetic } from "@/components/motion/magnetic";
import { scrollToTarget } from "@/components/providers/lenis-provider";
import { EASE_OUT_EXPO } from "@/lib/gsap";

/**
 * Sticky navigation.
 *
 * Three behaviours, all driven from one scroll subscription:
 *
 *  1. Past ~30px the bar condenses — it gains its glass background, tightens
 *     its padding and pulls in from the viewport edges, so at rest the header
 *     is part of the hero and in motion it is a separate object floating over
 *     the page.
 *  2. Scrolling down past the hero hides it; scrolling up brings it back.
 *     Hiding on scroll-down is what buys back the vertical space on mobile.
 *  3. A progress hairline tracks document position along the bottom edge.
 *
 * The scroll values are Framer MotionValues, so none of this re-renders React
 * on scroll except the two boolean state flips.
 */
export function Header() {
  const { scrollY, scrollYProgress } = useScroll();
  const [condensed, setCondensed] = React.useState(false);
  const [hidden, setHidden] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const lastY = React.useRef(0);

  useMotionValueEvent(scrollY, "change", (y) => {
    setCondensed(y > 30);

    const delta = y - lastY.current;
    // The 6px deadband stops trackpad micro-jitter from flapping the bar.
    if (Math.abs(delta) > 6) {
      setHidden(delta > 0 && y > 420 && !menuOpen);
      lastY.current = y;
    }
  });

  // A fixed header over a locked body still scrolls on iOS unless the body is
  // the thing that is locked. Lenis exposes exactly that class.
  React.useEffect(() => {
    document.documentElement.classList.toggle("lenis-stopped", menuOpen);
    return () => document.documentElement.classList.remove("lenis-stopped");
  }, [menuOpen]);

  // Escape closes the sheet. Any full-screen overlay that traps the viewport
  // owes the keyboard a way out.
  React.useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const go = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    event.preventDefault();
    setMenuOpen(false);
    // Wait a frame so the mobile sheet's exit does not fight the scroll.
    requestAnimationFrame(() => scrollToTarget(href));
  };

  return (
    <>
      <motion.header
        className="fixed inset-x-0 top-0 z-50"
        // The bar must stay put while the sheet is open — it carries the only
        // close button, and hiding it strands the user with a backdrop tap as
        // their sole way out.
        animate={{ y: hidden && !menuOpen ? "-120%" : "0%" }}
        transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
      >
        <div
          className={cn(
            "mx-auto flex items-center justify-between gap-6",
            "transition-[max-width,padding,background,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
            condensed
              ? "glass glass-sheen mt-3 max-w-[80rem] rounded-full px-4 py-2.5 shadow-md sm:px-5"
              : "mt-0 max-w-[84rem] rounded-none border-transparent bg-transparent px-5 py-6 sm:px-8 lg:px-12",
          )}
        >
          <a
            href="#top"
            onClick={(event) => go(event, "#top")}
            data-cursor="grow"
            className="shrink-0"
            aria-label={`${site.name} — home`}
          >
            <Logo />
          </a>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(event) => go(event, link.href)}
                data-cursor="grow"
                className={cn(
                  "group text-muted-foreground hover:text-foreground relative rounded-full px-3.5 py-2 text-sm",
                  "transition-colors duration-300",
                )}
              >
                {link.label}
                {/* Underline grows from the centre; a full-width bar appearing
                    at once reads as a click target, not as a hover. */}
                <span
                  aria-hidden
                  className="bg-[var(--ind)] absolute inset-x-3.5 bottom-1 h-px origin-center scale-x-0 opacity-0 transition-[transform,opacity] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100 group-hover:opacity-70"
                />
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle className="hidden sm:grid" />

            <Magnetic className="hidden sm:inline-block">
              <Button
                asChild
                variant="accent"
                size={condensed ? "md" : "lg"}
                data-cursor="grow"
                className="transition-[height,padding] duration-500"
              >
                <a href="#contact" onClick={(event) => go(event, "#contact")}>
                  Book a walkthrough
                  <ArrowUpRight className="transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                </a>
              </Button>
            </Magnetic>

            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="glass glass-sheen grid size-10 place-items-center rounded-full lg:hidden"
            >
              {menuOpen ? <X className="size-[1.05rem]" /> : <Menu className="size-[1.05rem]" />}
            </button>
          </div>
        </div>

        {/* Reading-progress hairline */}
        <motion.div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-px origin-left bg-[linear-gradient(to_right,var(--spectral-1),var(--spectral-2),var(--spectral-3))]"
          style={{ scaleX: scrollYProgress, opacity: condensed ? 0.85 : 0 }}
        />
      </motion.header>

      {/* Mobile sheet */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-nav"
            className="fixed inset-0 z-40 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
          >
            <div
              className="bg-background-deep/85 absolute inset-0 backdrop-blur-2xl"
              onClick={() => setMenuOpen(false)}
            />

            <nav
              className="relative flex h-full flex-col justify-center gap-2 px-8"
              aria-label="Primary mobile"
            >
              {navLinks.map((link, index) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  onClick={(event) => go(event, link.href)}
                  className="text-display border-border/60 border-b py-5 text-[2rem]"
                  initial={{ opacity: 0, y: 22 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.06 + index * 0.055, duration: 0.55, ease: EASE_OUT_EXPO }}
                >
                  {link.label}
                </motion.a>
              ))}

              <motion.div
                className="mt-8 flex items-center gap-3"
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.55, ease: EASE_OUT_EXPO }}
              >
                <Button asChild variant="accent" size="lg" block>
                  <a href="#contact" onClick={(event) => go(event, "#contact")}>
                    Book a walkthrough
                    <ArrowUpRight />
                  </a>
                </Button>
                <ThemeToggle />
              </motion.div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
