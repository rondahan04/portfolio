import { projects } from "@/content/projects";
import { site, skills } from "@/content/site";
import { Work } from "@/components/work";
import { Hero } from "@/components/hero";
import { Reveal } from "@/components/reveal";
import { GitHubStats } from "@/components/github-stats";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { SiteJsonLd } from "@/components/json-ld";
import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
    // Advertises the negotiated Markdown variant of this page, so a client
    // that does not send Accept: text/markdown can still find it.
    types: { "text/markdown": "/md" },
  },
};

export default function Home() {
  return (
    <>
      <SiteJsonLd />
      <Hero />

      {/* ── Work ───────────────────────────────────────────── */}
      {/* No glow-top here: the hero above now carries the page's single
          top-of-page glow, and a second one 700px later reads as a smudge
          rather than as light. */}
      <section id="work" className="relative scroll-mt-16">
        <div className="relative mx-auto max-w-5xl px-5 py-20 sm:px-8 sm:py-28">
          <Reveal>
            <div className="mb-12 flex items-baseline justify-between gap-4 border-b border-border pb-5">
              <h2 className="text-2xl font-semibold tracking-[-0.02em] sm:text-4xl">
                Selected work
              </h2>
              <p className="font-mono text-xs tabular-nums text-muted">
                {String(projects.length).padStart(2, "0")}
              </p>
            </div>
          </Reveal>

          <Work projects={projects} />
        </div>
      </section>

      {/* ── About + skills ─────────────────────────────────── */}
      <section id="about" className="scroll-mt-16 border-t border-border">
        <div className="mx-auto max-w-5xl px-5 py-20 sm:px-8 sm:py-28">
          <Reveal>
            <div>
              <div>
                <h2 className="text-2xl font-semibold tracking-[-0.02em] sm:text-4xl">
                  About
                </h2>
                <div className="mt-7 space-y-5">
                  {site.intro.map((para) => (
                    <p
                      key={para}
                      className="max-w-prose text-[1.05rem] leading-[1.7] text-muted-strong"
                    >
                      {para}
                    </p>
                  ))}
                </div>

                {/* Education and experience. The site had neither, so a
                    recruiter could not answer "what experience, how much, and
                    is this person available" without opening the CV — and the
                    CV said "student seeking a student role" while the page
                    read as a working engineer. Dates here mirror the PDF
                    exactly; if one changes, change both. */}
                <div className="mt-12 grid gap-10 border-t border-border pt-10 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
                  <div>
                    <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
                      Education
                    </h3>
                    <p className="mt-5 text-sm font-medium text-foreground">
                      {site.education.degree}
                    </p>
                    <p className="mt-1 text-sm text-muted-strong">
                      {site.education.school}
                    </p>
                    <p className="mt-1.5 font-mono text-xs tabular-nums text-muted">
                      {site.education.period}
                    </p>
                    <p className="mt-3 max-w-prose text-sm leading-relaxed text-muted">
                      {site.education.detail}
                    </p>
                  </div>

                  <div>
                    <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
                      Experience
                    </h3>
                    <ol className="mt-5 space-y-7">
                      {site.experience.map((job) => (
                        <li key={`${job.org}-${job.period}`}>
                          <p className="text-sm font-medium text-foreground">
                            {job.role}
                          </p>
                          <p className="mt-1 text-sm text-muted-strong">
                            {job.org}
                            {"orgNote" in job && job.orgNote ? (
                              <span className="text-muted">
                                {" "}
                                ({job.orgNote})
                              </span>
                            ) : null}
                          </p>
                          <p className="mt-1.5 font-mono text-xs tabular-nums text-muted">
                            {job.period}
                          </p>
                          <p className="mt-3 max-w-prose text-sm leading-relaxed text-muted">
                            {job.detail}
                          </p>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>

                {/* CV: opens the PDF in a new tab once site.cvHref points at a
                    file, a clearly-marked placeholder until then. Opening beats
                    forcing a download — reading it in the browser is one click,
                    and saving it from there is still one more. */}
                <div className="mt-8">
                  {site.cvHref ? (
                    <a
                      href={site.cvHref}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface-2"
                    >
                      CV
                      <span aria-hidden="true">↗</span>
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : (
                    <p className="inline-flex items-center gap-2.5 rounded-lg border border-dashed border-border px-4 py-2 text-sm text-muted">
                      CV
                      <span className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[0.65rem] uppercase tracking-wider text-accent">
                        TBA
                      </span>
                    </p>
                  )}
                </div>
              </div>

            </div>

            {/* Toolkit is full width in its own columns. It outgrew the narrow
                side column it used to sit in, and a tall thin strip of nine
                groups reads worse than three short columns. */}
            <div className="mt-14 border-t border-border pt-10">
              <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
                Toolkit
              </h3>
              <dl className="mt-7 grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
                {skills.map((group) => (
                  <div key={group.label}>
                    <dt className="text-sm font-medium text-foreground">
                      {group.label}
                    </dt>
                    <dd className="mt-1.5 text-sm leading-relaxed text-muted">
                      {group.items.join(" · ")}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <GitHubStats />
          </Reveal>
        </div>
      </section>

      {/* ── Contact ────────────────────────────────────────── */}
      <section id="contact" className="scroll-mt-16 border-t border-border">
        <div className="mx-auto max-w-5xl px-5 py-20 sm:px-8 sm:py-28">
          <Reveal>
          <h2 className="text-3xl font-semibold tracking-[-0.03em] sm:text-6xl">
            Get in touch
          </h2>
          {/* Matches the hero chip, which reads from the same field. The CV
              asks for a student software engineering position, so this says
              the same thing rather than the broader "SDE roles" it used to. */}
          <p className="mt-5 max-w-xl text-[1.05rem] leading-[1.7] text-muted-strong">
            I&apos;m looking for SDE internships and student roles. If something
            here is relevant to what you&apos;re building, I&apos;d like to hear
            about it.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <a
              href={`mailto:${site.email}`}
              className="inline-flex min-h-11 items-center rounded-lg bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
            >
              {site.email}
            </a>
            {/* No visible number and no tel: link. Both would put it in the
                served HTML, which is the thing being avoided. */}
            <WhatsAppButton className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-surface px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface-2 disabled:opacity-60" />
            {/* LinkedIn sits beside GitHub, not below it: it is where the
                people sourcing these roles actually work, and the CV has
                listed it all along while the site did not. */}
            <a
              href={site.linkedin}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex min-h-11 items-center rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface"
            >
              LinkedIn
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <a
              href={site.github}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex min-h-11 items-center rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface"
            >
              GitHub
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
