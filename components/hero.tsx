import Link from "next/link";
import { site } from "@/content/site";
import { projects } from "@/content/projects";

/**
 * The opening screen.
 *
 * Deliberately one screen and static. The previous version was a pinned
 * six-slide scroll sequence that put the first clickable project 6,897px down
 * a 11,679px page — 59% of the way in — and delivered ~400 characters over
 * 7.7 desktop viewports. Everything it said about the projects is already on
 * the cards below, said better and with a link attached.
 *
 * A visitor screening this page gives it seconds, so the order here is: who,
 * what, and three ways in. Nothing above the fold asks to be scrolled past.
 */

/** The one project a stranger can run without installing anything. */
const PLAYABLE = projects.find((p) => p.playHref);

export function Hero() {
  return (
    <section
      aria-label="Introduction"
      className="relative overflow-hidden border-b border-border"
    >
      <div className="glow-top" aria-hidden="true" />

      {/* Tighter than the sections below on purpose: it buys enough room for
          the top of the work grid to sit inside the first screen, so the page
          shows it continues instead of having to say so. */}
      <div className="relative mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-24">
        <p className="inline-flex items-center gap-2.5 rounded-full border border-border bg-surface/80 px-3.5 py-1.5 font-mono text-xs text-muted backdrop-blur">
          <span
            className="h-1.5 w-1.5 rounded-full bg-accent"
            aria-hidden="true"
          />
          {site.availability}
        </p>

        <h1 className="mt-6 text-[clamp(2.75rem,10vw,7rem)] font-semibold leading-[0.94] tracking-[-0.04em]">
          {site.name}
        </h1>

        {/* The sentence that answers "what do you do?" — it used to sit on the
            last slide at ~6,800px, i.e. after anyone had stopped reading. */}
        <p className="mt-6 max-w-2xl text-[clamp(1.15rem,2.6vw,1.6rem)] font-medium leading-[1.35] tracking-[-0.01em] text-foreground">
          {site.tagline}
        </p>

        {/* The qualifying facts, on the first screen. A recruiter screening for
            a student role should not have to open the CV to find out this one
            qualifies, and one screening for a full-time hire should not find
            out at the CV that it doesn't. */}
        <p className="mt-4 font-mono text-xs uppercase tracking-[0.18em] text-muted">
          CS @ {site.education.school} · Graduating{" "}
          {site.education.period.split("expected ")[1]} · {site.location}
        </p>

        <div className="mt-9 flex flex-wrap items-center gap-3">
          <a
            href="#work"
            className="inline-flex min-h-11 items-center rounded-lg bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
          >
            See the work
          </a>

          {/* The rarest thing here is a build you can run in one click, so it
              gets a top-level CTA rather than living a navigation deeper. */}
          {PLAYABLE ? (
            <Link
              href={`/projects/${PLAYABLE.slug}#play`}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-surface px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface-2"
            >
              <span aria-hidden="true">▶</span>
              Play Icy Tower
            </Link>
          ) : null}

          {site.cvHref ? (
            <a
              href={site.cvHref}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface"
            >
              CV
              <span aria-hidden="true">↗</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
