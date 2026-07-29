# Enclave — private AI workflows

A premium landing page for a fictional AI company, built around one central
idea: an interactive AI assistant that walks a visitor through industry-specific
workflow case studies.

Next.js 15 · React 19 · TypeScript · Tailwind CSS v4 · Framer Motion · GSAP ·
React Three Fiber · Lenis.

```bash
npm install
npm run dev      # http://localhost:3101
```

```bash
npm run build && npm start
```

---

## What is on the page

| Section | What it does |
|---|---|
| **Sticky nav** | Condenses into a floating glass pill past 30px, hides on scroll-down, returns on scroll-up, and carries a reading-progress hairline. |
| **Hero** | Masked line-reveal headline with an animated gradient on *workflows*, over a WebGL node lattice. |
| **Platform** | Four pillars on a single GSAP ScrollTrigger timeline. |
| **Industries** | Three glass cards with pointer-tracked 3D tilt, a cursor-following spotlight, and an animated conic border. Selecting one loads its case study. |
| **Case study** | The centrepiece. A sticky AI avatar column beside a briefing panel that swaps entirely — copy, metrics, chart, walkthrough, accent colour — when the industry changes. |
| **Workflow** | Request → AI Analysis → Automation → Validation → Result, lighting up in sequence, then looping a packet down the pipeline. |
| **Security** | A boundary diagram making the "nothing leaves your perimeter" claim visually. |
| **Contact** | One action, stated once. |

Dark is the primary theme; light is a separately art-directed second theme,
including its own WebGL palette and its own chart steps.

---

## Architecture

```
src/
├── app/                    # Routes, metadata, OG image, sitemap, robots
├── components/
│   ├── layout/             # Header, footer, logo, theme toggle
│   ├── sections/           # One file per page section
│   ├── case-study/         # Avatar, pills, workflow, chart, video, artwork
│   ├── motion/             # Reveal, magnetic, tilt, counter, typewriter, cursor
│   ├── three/              # The WebGL scene
│   ├── providers/          # Theme, Lenis, tooltip, industry state
│   └── ui/                 # Button + shared primitives
├── data/                   # Case-study corpus and site constants
├── hooks/                  # Media queries, capability probes, industry state
├── lib/                    # GSAP setup, class merge, SEO
└── types/                  # Domain types
```

### Decisions worth knowing

**One data file drives the whole experience.** `data/industries.ts` holds the
accent, the avatar script, the workflow, the metrics, the chart and the
artwork selector for each vertical. A fourth industry is a new object there and
zero component changes.

**The accent is a CSS variable, not a prop.** Selecting an industry writes
`--ind` / `--ind-2` onto a single element. CSS inheritance distributes it and a
CSS transition interpolates it, so the entire subtree recolours in one paint
with no React re-render below the provider. The properties are registered with
`@property … syntax: "<color>"` — without that they would hard-cut instead of
cross-fading through OKLCH.

**Framer and GSAP have a clear split.** Framer owns self-contained entrances
(a card, a paragraph, a list). GSAP owns anything needing a scrubbed timeline
or several element sets sequenced against one trigger. Lenis is driven by
GSAP's ticker rather than its own RAF loop, so ScrollTrigger and the scroller
never disagree by a sub-pixel.

**Every image is drawn, not downloaded.** The industry artwork, the video
poster, the charts and the logo are all inline SVG that reads `--ind`. No
stock photography, no network requests, no layout shift — and the artwork
recolours with the industry for free.

**The WebGL scene is budget-driven.** 78 nodes in one `InstancedMesh`, edges in
one pre-allocated `LineSegments` whose `drawRange` narrows per frame, dust as a
single `Points` object with a canvas-generated sprite, and no post-processing.
It sits behind `next/dynamic({ ssr: false })` and never downloads at all on
devices that fail the capability probe in `useCanRender3D`.

**Reduced motion is one authority.** `usePrefersReducedMotion` is read by GSAP,
Framer, Lenis, the canvas and the CSS media query, so all five layers stop
together rather than in eight separate places.

---

## Charts

The chart accents are *not* the brand accents. `--ind` is tuned to glow at
OKLCH L ≈ 0.75, which is above the band a large filled data mark can occupy
against the same surface — as a bar it blooms and dominates the panel. Charts
therefore use `--ind-chart`, a separate step from the same hue, defined per
theme in `globals.css`.

Those pairs were validated with a CVD simulator rather than by eye. Against the
baseline series, worst-case adjacent separation is ΔE 12.4 (protanopia) and
ΔE ≥ 15.9 for normal vision in both themes, and every step clears 3:1 contrast
against its own surface.

The "before" series is deliberately achromatic: it is a reference, not an
identity. Colouring it would imply the two series are peers, when the point of
the chart is that one of them is the past. Series identity never rests on
colour alone — there is always a legend, a direct label on the outcome, and a
toggleable data table.

---

## Accessibility

- Semantic landmarks, a skip link, and visible focus rings throughout.
- The industry switcher is a `radiogroup` with roving focus and arrow-key
  navigation — what a keyboard user expects from a segmented control.
- The avatar's transcript is present in full as `sr-only` text, so assistive
  tech reads one complete sentence rather than a stuttering one.
- The custom cursor *supplements* the native one instead of hiding it; a
  dropped frame can never leave the user without a pointer.
- Every chart has a data-table view.
- The full-screen mobile sheet closes on Escape and keeps its close button
  reachable.

---

## SEO

Metadata, Open Graph and Twitter cards are derived from `data/site.ts`, so the
company name exists in exactly one place. `app/opengraph-image.tsx` renders the
social card at build time. JSON-LD ships a three-entity `@graph` — Organization,
SoftwareApplication and an FAQPage built from the case-study copy — plus
`sitemap.xml` and `robots.txt`.

---

## Deploying

Import the repository into Vercel. Framework detection handles the rest; the
only environment variable is:

```
NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

It feeds `metadataBase`, the sitemap, `robots.txt` and the JSON-LD `@id` graph.
Without it the build falls back to `https://enclave.ai`.

---

## Notes

- The company, the clients and the metrics are fictional. The numbers are
  plausible rather than real, and the quotes are attributed to roles, not
  people.
- The walkthrough player is a working transport shell with no asset behind it.
  Dropping in a real file means putting a `<video>` under the same controls;
  nothing above `VideoPanel` changes.
- `THREE.Clock: This module has been deprecated` in the console originates
  inside `@react-three/fiber`, not this codebase.
