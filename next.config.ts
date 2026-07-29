import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,

  images: {
    // AVIF first, WebP fallback — Next negotiates per request via `Accept`.
    formats: ["image/avif", "image/webp"],
    deviceSizes: [420, 640, 828, 1080, 1200, 1600, 1920],
    imageSizes: [64, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },

  experimental: {
    // Rewrites barrel imports to deep paths, so one icon does not drag the
    // whole lucide/react-icons set into the client bundle.
    optimizePackageImports: [
      "lucide-react",
      "react-icons",
      "framer-motion",
      "@react-three/drei",
    ],
  },

  // Strip console.* in production but keep errors and warnings so real
  // failures still surface in Vercel logs.
  compiler: {
    removeConsole:
      process.env.NODE_ENV === "production" ? { exclude: ["error", "warn"] } : false,
  },

  poweredByHeader: false,

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
        ],
      },
      // Production build output is content-hashed, so it is immutable by
      // construction. Development output is NOT — dev chunks keep stable
      // filenames and change on every edit, so shipping `immutable` in dev
      // makes the browser cache a stale bundle for a year and quietly serve
      // it back after every restart.
      ...(process.env.NODE_ENV === "production"
        ? [
            {
              source: "/_next/static/:path*",
              headers: [
                {
                  key: "Cache-Control",
                  value: "public, max-age=31536000, immutable",
                },
              ],
            },
          ]
        : []),
    ];
  },
};

export default nextConfig;
