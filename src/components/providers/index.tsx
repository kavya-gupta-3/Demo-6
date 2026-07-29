"use client";

import { ThemeProvider } from "next-themes";
import { TooltipProvider } from "@radix-ui/react-tooltip";
import { LenisProvider } from "./lenis-provider";
import { IndustryProvider } from "@/hooks/use-industry";

/**
 * One mount point for every client-side provider, so `layout.tsx` stays a
 * server component and the client boundary sits exactly here.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      // Dark is the design; light is a supported alternative. Following the OS
      // would ship half our visitors a theme the brand was not art-directed in.
      enableSystem={false}
      // next-themes disables transitions during the swap. Without it, every
      // colour token on the page animates at once and the change reads as a
      // slow smear rather than an instant toggle.
      disableTransitionOnChange
    >
      <TooltipProvider delayDuration={220} skipDelayDuration={400}>
        <LenisProvider>
          <IndustryProvider>{children}</IndustryProvider>
        </LenisProvider>
      </TooltipProvider>
    </ThemeProvider>
  );
}
