import { projects } from "@/content/projects";
import { site, skills } from "@/content/site";
import { ProjectCard } from "@/components/project-card";
import { ScrollHero } from "@/components/scroll-hero";
import { Reveal } from "@/components/reveal";
import { GitHubStats } from "@/components/github-stats";
import { WhatsAppMark } from "@/components/whatsapp-mark";

export default function Home() {
  return (
    <>
      <ScrollHero />

      {/* ── Work ───────────────────────────────────────────── */}
      <section
        id="work"
        className="relative scroll-mt-16 overflow-hidden border-t border-border"
      >
        <div className="glow-top" aria-hidden="true" />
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

          <div className="flex flex-col gap-6">
            {projects.map((project, i) => (
              <Reveal key={project.slug} delay={i === 0 ? 0 : 60}>
                <ProjectCard project={project} index={i} />
              </Reveal>
            ))}
          </div>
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

                {/* CV: a real download once site.cvHref points at a file,
                    a clearly-marked placeholder until then. */}
                <div className="mt-8">
                  {site.cvHref ? (
                    <a
                      href={site.cvHref}
                      className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface-2"
                    >
                      Download CV
                      <span aria-hidden="true">↓</span>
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
          <p className="mt-5 max-w-xl text-[1.05rem] leading-[1.7] text-muted-strong">
            I&apos;m looking for full-stack engineering roles. If something here is
            relevant to what you&apos;re building, I&apos;d like to hear about it.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <a
              href={`mailto:${site.email}`}
              className="inline-flex min-h-11 items-center rounded-lg bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
            >
              {site.email}
            </a>
            <a
              href={site.whatsapp}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-surface px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface-2"
            >
              <WhatsAppMark />
              WhatsApp
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
            {/* tel: so it dials on a phone and is still copyable on desktop. */}
            <a
              href={`tel:${site.phone}`}
              className="inline-flex min-h-11 items-center rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface"
            >
              {site.phoneDisplay}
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
