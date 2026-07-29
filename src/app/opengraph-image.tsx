import { ImageResponse } from "next/og";
import { site } from "@/data/site";

export const alt = `${site.name} — ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Open Graph card, rendered at build time by Satori.
 *
 * Constraints worth knowing before editing this: Satori supports a subset of
 * flexbox and no CSS variables, no `oklch()`, and no external stylesheets —
 * every value here has to be a literal. Colours are the sRGB equivalents of
 * the design tokens, kept in sync by hand.
 */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#0d0d17",
          // Satori has no filters, so the atmosphere is baked as two radial
          // gradients rather than as a blurred element.
          backgroundImage:
            "radial-gradient(900px circle at 15% 0%, rgba(124,140,248,0.28), transparent 55%), radial-gradient(700px circle at 95% 100%, rgba(103,232,249,0.18), transparent 55%)",
          color: "#f7f7fb",
          fontFamily: "sans-serif",
        }}
      >
        {/* Mark + wordmark */}
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <svg width="46" height="46" viewBox="0 0 32 32" fill="none">
            <path
              d="M16 2.5 27.5 9v14L16 29.5 4.5 23V9L16 2.5Z"
              stroke="#f7f7fb"
              strokeWidth="1.5"
              strokeLinejoin="round"
              opacity="0.8"
            />
            <path d="M16 8.6 22.2 12.2v7.6L16 23.4l-6.2-3.6v-7.6L16 8.6Z" fill="#7c8cf8" />
          </svg>
          <span style={{ fontSize: 34, fontWeight: 500, letterSpacing: -1 }}>
            {site.name}
          </span>
        </div>

        {/* Headline */}
        <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
          <div
            style={{
              fontSize: 76,
              fontWeight: 500,
              letterSpacing: -3.4,
              lineHeight: 1.04,
              maxWidth: 940,
              display: "flex",
            }}
          >
            We turn business processes into private AI workflows
          </div>
          <div style={{ fontSize: 28, color: "#a3a4b8", maxWidth: 820, display: "flex" }}>
            Deployed inside your own cloud. Nothing leaves your boundary.
          </div>
        </div>

        {/* Footer rail */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 28,
            fontSize: 21,
            color: "#8a8ba0",
          }}
        >
          <span>Healthcare</span>
          <span style={{ color: "#3a3b4d" }}>·</span>
          <span>Legal</span>
          <span style={{ color: "#3a3b4d" }}>·</span>
          <span>Finance</span>
          <span style={{ color: "#3a3b4d" }}>·</span>
          <span>SOC 2 Type II · HIPAA · GDPR</span>
        </div>
      </div>
    ),
    size,
  );
}
