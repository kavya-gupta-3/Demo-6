import { Hero } from "@/components/sections/hero";
import { Platform } from "@/components/sections/platform";
import { Industries } from "@/components/sections/industries";
import { CaseStudy } from "@/components/sections/case-study";
import { Security } from "@/components/sections/security";
import { Contact } from "@/components/sections/contact";

/**
 * The page is a server component that composes client sections. Only the
 * sections that genuinely need interactivity ship their own JS; the ordering,
 * the DOM shell and the metadata are rendered on the server.
 */
export default function HomePage() {
  return (
    <>
      <Hero />
      <Platform />
      <Industries />
      <CaseStudy />
      <Security />
      <Contact />
    </>
  );
}
