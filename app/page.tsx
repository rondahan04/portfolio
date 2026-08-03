import { projects } from "@/content/projects";
import { site, skills } from "@/content/site";
import { ProjectCard } from "@/components/project-card";

export default function Home() {
  return (
    <>
      {/* ── Hero ───────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="hero-backdrop" aria-hidden="true" />
        <div className="relative mx-auto max-w-5xl px-5 pb-20 pt-20 sm:px-8 sm:pb-28 sm:pt-28">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 font-mono text-xs text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            Open to full-stack roles
          </p>

          <h1 className="max-w-3xl text-4xl font-semibold leading-[1.1] tracking-tight sm:text-6xl">
            {site.name}
            <span className="block text-muted">{site.role}</span>
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-strong sm:text-xl">
            {site.tagline}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <a
              href="#work"
              className="rounded-lg bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
            >
              See the work
            </a>
            <a
              href={`mailto:${site.email}`}
              className="rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface"
            >
              Get in touch
            </a>
          </div>
        </div>
      </section>

      {/* ── Work ───────────────────────────────────────────── */}
      <section id="work" className="scroll-mt-16 border-b border-border">
        <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-24">
          <div className="mb-10 flex items-baseline justify-between gap-4">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Selected work
            </h2>
            <p className="font-mono text-xs text-muted">{projects.length} projects</p>
          </div>

          <div className="flex flex-col gap-5">
            {projects.map((project, i) => (
              <ProjectCard key={project.slug} project={project} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ── About + skills ─────────────────────────────────── */}
      <section id="about" className="scroll-mt-16 border-b border-border">
        <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-24">
          <div className="grid gap-12 md:grid-cols-[minmax(0,1fr)_minmax(0,18rem)] md:gap-16">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">About</h2>
              <div className="mt-6 space-y-4">
                {site.intro.map((para) => (
                  <p key={para} className="leading-relaxed text-muted-strong">
                    {para}
                  </p>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-mono text-xs uppercase tracking-wider text-muted">
                Toolkit
              </h3>
              <dl className="mt-5 space-y-5">
                {skills.map((group) => (
                  <div key={group.label}>
                    <dt className="text-sm font-medium text-foreground">{group.label}</dt>
                    <dd className="mt-1.5 text-sm leading-relaxed text-muted">
                      {group.items.join(" · ")}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* ── Contact ────────────────────────────────────────── */}
      <section id="contact" className="scroll-mt-16">
        <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-24">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Get in touch
          </h2>
          <p className="mt-4 max-w-xl leading-relaxed text-muted-strong">
            I&apos;m looking for full-stack engineering roles. If something here is
            relevant to what you&apos;re building, I&apos;d like to hear about it.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={`mailto:${site.email}`}
              className="rounded-lg bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
            >
              {site.email}
            </a>
            <a
              href={site.github}
              target="_blank"
              rel="noreferrer noopener"
              className="rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface"
            >
              GitHub
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
