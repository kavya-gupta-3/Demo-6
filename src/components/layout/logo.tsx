import { cn } from "@/lib/utils";
import { site } from "@/data/site";

/**
 * The Enclave mark: a hexagonal shell with a contained core.
 *
 * Drawn inline rather than served as a file. At this size an SVG file is a
 * round trip for under a kilobyte of markup, and inlining lets the mark read
 * `currentColor` so it inverts with the theme for free.
 */
export function Logo({
  className,
  showWordmark = true,
}: {
  className?: string;
  showWordmark?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="relative inline-flex">
        <svg
          width="27"
          height="27"
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden
          className="relative z-10"
        >
          <path
            d="M16 2.5 27.5 9v14L16 29.5 4.5 23V9L16 2.5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
            className="opacity-85"
          />
          <path
            d="M16 8.6 22.2 12.2v7.6L16 23.4l-6.2-3.6v-7.6L16 8.6Z"
            fill="url(#enclave-core)"
            className="opacity-95"
          />
          <defs>
            <linearGradient id="enclave-core" x1="10" y1="9" x2="22" y2="23">
              <stop stopColor="var(--spectral-1)" />
              <stop offset="0.55" stopColor="var(--spectral-2)" />
              <stop offset="1" stopColor="var(--spectral-3)" />
            </linearGradient>
          </defs>
        </svg>
        {/* Soft bloom behind the core, so the mark reads as emissive rather
            than as a flat gradient sticker. */}
        <span
          aria-hidden
          className="absolute inset-0 -z-0 rounded-full bg-[var(--spectral-2)] opacity-40 blur-lg"
        />
      </span>

      {showWordmark && (
        <span className="text-[1.0625rem] font-medium tracking-[-0.035em]">
          {site.name}
        </span>
      )}
    </span>
  );
}
