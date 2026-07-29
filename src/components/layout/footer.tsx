"use client";

import * as React from "react";
import { ArrowUp } from "lucide-react";
// LinkedIn was pulled from Simple Icons over trademark policy, so it lives in
// the Font Awesome set instead. Two imports, both tree-shaken by
// `optimizePackageImports`.
import { SiGithub, SiX } from "react-icons/si";
import { FaLinkedinIn } from "react-icons/fa6";
import { Logo } from "./logo";
import { Hairline } from "@/components/ui/primitives";
import { scrollToTarget } from "@/components/providers/lenis-provider";
import { navLinks, site } from "@/data/site";
import { industries } from "@/data/industries";
import { useIndustry } from "@/hooks/use-industry";

const socials = [
  { label: "X", href: "https://x.com", icon: SiX },
  { label: "LinkedIn", href: "https://linkedin.com", icon: FaLinkedinIn },
  { label: "GitHub", href: "https://github.com", icon: SiGithub },
] as const;

export function Footer() {
  const { select } = useIndustry();
  const year = new Date().getFullYear();

  const go = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    event.preventDefault();
    scrollToTarget(href);
  };

  return (
    <footer className="border-border relative border-t">
      <div className="mx-auto w-full max-w-[84rem] px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
          {/* Brand */}
          <div className="flex flex-col gap-5">
            <Logo />
            <p className="text-muted-foreground max-w-xs text-[0.875rem] leading-relaxed">
              Private AI workflows for regulated industries. Deployed inside your
              perimeter, measured against your own baseline.
            </p>
            <div className="flex items-center gap-2 pt-1">
              {socials.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${site.name} on ${label}`}
                  data-cursor="grow"
                  className="glass text-muted-foreground hover:text-foreground hover:border-border-strong grid size-9 place-items-center rounded-full transition-colors duration-400"
                >
                  <Icon className="size-[0.9rem]" />
                </a>
              ))}
            </div>
          </div>

          <FooterColumn title="Company">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(event) => go(event, link.href)}
                className="text-muted-foreground hover:text-foreground transition-colors duration-300"
              >
                {link.label}
              </a>
            ))}
          </FooterColumn>

          <FooterColumn title="Industries">
            {industries.map((industry) => (
              <a
                key={industry.id}
                href="#case-study"
                // Footer links pre-select the industry so the visitor lands on
                // the case study they clicked, not on whichever was last open.
                onClick={(event) => {
                  event.preventDefault();
                  select(industry.id);
                  scrollToTarget("#case-study");
                }}
                className="text-muted-foreground hover:text-foreground transition-colors duration-300"
              >
                {industry.name}
              </a>
            ))}
          </FooterColumn>

          <FooterColumn title="Contact">
            <a
              href={`mailto:${site.email}`}
              className="text-muted-foreground hover:text-foreground transition-colors duration-300"
            >
              {site.email}
            </a>
            <span className="text-muted-foreground">{site.location}</span>
            <span className="text-subtle-foreground">Founded {site.founded}</span>
          </FooterColumn>
        </div>

        <Hairline className="my-12" />

        <div className="flex flex-col-reverse items-start justify-between gap-6 sm:flex-row sm:items-center">
          <p className="text-subtle-foreground text-[0.8125rem]">
            © {year} {site.legalName}. All rights reserved.
          </p>

          <div className="flex items-center gap-6">
            <a
              href="#"
              className="text-subtle-foreground hover:text-foreground text-[0.8125rem] transition-colors"
            >
              Privacy
            </a>
            <a
              href="#"
              className="text-subtle-foreground hover:text-foreground text-[0.8125rem] transition-colors"
            >
              Terms
            </a>
            <button
              type="button"
              onClick={() => scrollToTarget(0)}
              data-cursor="grow"
              aria-label="Back to top"
              className="glass text-muted-foreground hover:text-foreground group grid size-9 place-items-center rounded-full transition-colors duration-400"
            >
              <ArrowUp className="size-4 transition-transform duration-400 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-eyebrow text-subtle-foreground">{title}</h3>
      <div className="flex flex-col gap-3 text-[0.875rem]">{children}</div>
    </div>
  );
}
