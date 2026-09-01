import type { Metadata } from "next";
import Link from "next/link";
import { privacy } from "@/lib/agent-content";

/**
 * A real page rather than a boilerplate dump: everything here is a statement
 * about what this specific site does. The copy lives in `lib/agent-content.ts`
 * so this page and its Markdown variant cannot drift apart.
 */

export const metadata: Metadata = {
  title: privacy.title,
  description:
    "What this site stores in your browser, what it does not collect, and which third parties it talks to.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-20 sm:px-8 sm:py-28">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 font-mono text-xs text-muted transition-colors hover:text-foreground"
      >
        <span aria-hidden="true">←</span> Home
      </Link>

      <h1 className="mt-8 text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">
        {privacy.title}
      </h1>
      <p className="mt-3 font-mono text-xs tabular-nums text-muted">
        Last updated {privacy.updated}
      </p>

      <p className="mt-7 max-w-prose text-[1.05rem] leading-[1.7] text-muted-strong">
        {privacy.intro}
      </p>

      <div className="mt-12 space-y-10 border-t border-border pt-10">
        {privacy.sections.map((section) => (
          <section key={section.heading}>
            <h2 className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
              {section.heading}
            </h2>
            {section.body.map((para) => (
              <p
                key={para}
                className="mt-4 max-w-prose text-sm leading-relaxed text-muted-strong"
              >
                {para}
              </p>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
