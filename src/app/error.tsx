"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    // In production this is where the real reporter goes. Keeping the console
    // path means a failure is never silent in development.
    console.error(error);
  }, [error]);

  return (
    <div className="relative grid min-h-[80svh] place-items-center px-6">
      <div aria-hidden className="bloom absolute size-[34rem] opacity-40" />

      <div className="relative flex flex-col items-center gap-7 text-center">
        <span className="text-eyebrow text-subtle-foreground">Something broke</span>
        <h1 className="text-display text-[clamp(2rem,6vw,3.5rem)]">
          That did not render
        </h1>
        <p className="text-lede max-w-md">
          An unexpected error interrupted this view. Retrying re-renders the segment
          without a full page reload.
        </p>
        {error.digest && (
          <code className="text-subtle-foreground font-mono text-[0.75rem]">
            digest: {error.digest}
          </code>
        )}
        <Button variant="accent" size="lg" onClick={reset}>
          Try again
        </Button>
      </div>
    </div>
  );
}
