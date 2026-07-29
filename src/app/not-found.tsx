import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="relative grid min-h-[80svh] place-items-center px-6">
      <div aria-hidden className="bloom absolute size-[34rem] opacity-50" />

      <div className="relative flex flex-col items-center gap-7 text-center">
        <span className="text-eyebrow text-subtle-foreground">Error 404</span>
        <h1 className="text-display text-[clamp(2.5rem,8vw,5rem)]">
          This page is <span className="spectral-text">out of scope</span>
        </h1>
        <p className="text-lede max-w-md">
          The URL does not resolve to anything we have deployed. The case studies are
          still where you left them.
        </p>
        <Button asChild variant="accent" size="lg">
          <Link href="/">Back to Enclave</Link>
        </Button>
      </div>
    </div>
  );
}
