"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useMounted } from "@/hooks/use-environment";

/**
 * Dark ⇄ light toggle.
 *
 * Rendered as a disabled placeholder until mount. The resolved theme is not
 * knowable on the server, so committing to an icon during SSR guarantees a
 * hydration mismatch on exactly half of all visits.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useMounted();
  const isDark = resolvedTheme !== "light";

  return (
    <button
      type="button"
      aria-label={mounted ? `Switch to ${isDark ? "light" : "dark"} theme` : "Toggle theme"}
      data-cursor="grow"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={cn(
        "glass glass-sheen relative grid size-10 place-items-center overflow-hidden rounded-full",
        "text-muted-foreground hover:text-foreground",
        "transition-colors duration-300",
        className,
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={mounted ? (isDark ? "moon" : "sun") : "placeholder"}
          initial={{ opacity: 0, rotate: -75, scale: 0.6 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          exit={{ opacity: 0, rotate: 75, scale: 0.6 }}
          transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
          className="grid place-items-center"
        >
          {isDark ? <Moon className="size-[1.05rem]" /> : <Sun className="size-[1.05rem]" />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
