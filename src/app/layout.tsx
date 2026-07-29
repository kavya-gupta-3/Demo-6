import type { Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

import { Providers } from "@/components/providers";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Cursor } from "@/components/motion/cursor";
import { LoadingScreen } from "@/components/motion/loading-screen";
import { structuredData } from "@/lib/seo";

export { metadata } from "@/lib/seo";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // The dark value must match `--background-deep`, or iOS paints a light
  // status bar strip above a black page during overscroll.
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0d0d17" },
    { media: "(prefers-color-scheme: light)", color: "#f8f9fc" },
  ],
  colorScheme: "dark light",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      // `dark` is set here as well as by next-themes so the very first paint
      // is already dark. Without it the page flashes white before hydration,
      // which is the most expensive 200ms on a site like this.
      className={`dark ${GeistSans.variable} ${GeistMono.variable}`}
      suppressHydrationWarning
    >
      <body className="grain bg-background text-foreground antialiased">
        {/* Keyboard users must be able to skip the sticky nav. */}
        <a
          href="#case-study"
          className="focus:glass-strong sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[90] focus:rounded-full focus:px-5 focus:py-3 focus:text-sm"
        >
          Skip to case studies
        </a>

        <Providers>
          <LoadingScreen />
          <Cursor />
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </Providers>

        <script
          type="application/ld+json"
          // Static, build-time JSON derived from our own data module — no user
          // input reaches it, which is the condition for this being safe.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData()) }}
        />
      </body>
    </html>
  );
}
