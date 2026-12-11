import type { Metadata } from "next";
import Link from "next/link";
import { developers } from "@/lib/agent-content";

/**
 * The machine-readable side of the site, written down for the people building
 * the agents and scripts that read it. Copy lives in `lib/agent-content.ts`,
 * shared with the Markdown variant at /md/developers.
 */

export const metadata: Metadata = {
  title: developers.title,
  description:
    "How agents and scripts can read this site: llms.txt, Markdown negotiation, JSON-LD, WebMCP tools and an A2A agent. No key or sign-up.",
  alternates: { canonical: "/developers", types: { "text/markdown": "/md/developers" } },
};

export default function DevelopersPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-20 sm:px-8 sm:py-28">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 font-mono text-xs text-muted transition-colors hover:text-foreground"
      >
        <span aria-hidden="true">←</span> Home
      </Link>

      <h1 className="mt-8 text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
        {developers.title}
      </h1>

      <p className="mt-7 max-w-prose text-[1.05rem] leading-[1.7] text-muted-strong">
        {developers.intro}
      </p>

      <div className="mt-12 space-y-10 border-t border-border pt-10">
        {developers.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
              {section.heading}
            </h2>
            {section.body.map((para) => (
              <p
                key={para}
                className="mt-4 max-w-prose break-words text-sm leading-relaxed text-muted-strong"
              >
                {para}
              </p>
            ))}
            {"code" in section && section.code ? (
              <pre className="mt-4 overflow-x-auto rounded-lg border border-border bg-surface-2 p-4 font-mono text-xs leading-relaxed text-foreground">
                <code>{section.code}</code>
              </pre>
            ) : null}
          </section>
        ))}
      </div>
    </div>
  );
}
