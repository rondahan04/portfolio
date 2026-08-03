import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, projects } from "@/content/projects";
import { ProjectMedia } from "@/components/project-media";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams(): { slug: string }[] {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);

  if (!project) return { title: "Not found" };

  return {
    title: project.title,
    description: project.summary,
    openGraph: {
      type: "article",
      title: project.title,
      description: project.summary,
    },
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);

  if (!project) notFound();

  const index = projects.findIndex((p) => p.slug === slug);
  const next = projects[(index + 1) % projects.length];

  return (
    <article>
      {/* ── Header ─────────────────────────────────────────── */}
      <header className="relative overflow-hidden border-b border-border">
        <div className="hero-backdrop" aria-hidden="true" />
        <div className="relative mx-auto max-w-3xl px-5 pb-12 pt-12 sm:px-8 sm:pb-16 sm:pt-16">
          <Link
            href="/#work"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-muted transition-colors hover:text-foreground"
          >
            <span aria-hidden="true">←</span> All work
          </Link>

          <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="font-mono text-xs text-muted">{project.year}</span>
            {project.status ? (
              <span className="rounded-full border border-accent/40 bg-accent-soft px-2 py-0.5 font-mono text-[0.65rem] uppercase tracking-wider text-accent">
                {project.status}
              </span>
            ) : null}
          </div>

          <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
            {project.title}
          </h1>
          <p className="mt-3 text-lg text-accent sm:text-xl">{project.tagline}</p>
          <p className="mt-5 text-base leading-relaxed text-muted-strong sm:text-lg">
            {project.summary}
          </p>

          {project.metrics && project.metrics.length > 0 ? (
            <dl className="mt-9 grid grid-cols-2 gap-6 border-t border-border pt-7 sm:grid-cols-3">
              {project.metrics.map((m) => (
                <div key={m.label}>
                  <dd className="font-mono text-2xl font-medium text-foreground">
                    {m.value}
                  </dd>
                  <dt className="mt-1 text-xs leading-snug text-muted">{m.label}</dt>
                </div>
              ))}
            </dl>
          ) : null}

          {project.links && project.links.length > 0 ? (
            <div className="mt-8 flex flex-wrap gap-3">
              {project.links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface"
                >
                  {link.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ))}
            </div>
          ) : null}
        </div>
      </header>

      {/* ── Body ───────────────────────────────────────────── */}
      <div className="mx-auto max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
        <div className="space-y-14">
          {project.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
                {section.heading}
              </h2>
              <div className="mt-4 space-y-4">
                {section.body.map((para) => (
                  <p key={para} className="leading-relaxed text-muted-strong">
                    {para}
                  </p>
                ))}
              </div>

              {section.bullets && section.bullets.length > 0 ? (
                <ul className="mt-6 space-y-3">
                  {section.bullets.map((bullet) => (
                    <li
                      key={bullet.title}
                      className="rounded-lg border border-border bg-surface p-4"
                    >
                      <p className="text-sm font-medium text-foreground">
                        {bullet.title}
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-muted">
                        {bullet.text}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
        </div>

        {/* Media */}
        {project.media && project.media.length > 0 ? (
          <section className="mt-16">
            <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
              What it produces
            </h2>
            <div className="mt-6 space-y-8">
              {project.media.map((item) => (
                <figure key={`${item.src}-${item.caption ?? ""}`}>
                  <div className="overflow-hidden rounded-xl border border-border bg-surface-2">
                    <ProjectMedia
                      media={item}
                      controls={item.kind === "video"}
                      sizes="(max-width: 768px) 100vw, 48rem"
                      className="h-auto w-full object-contain"
                    />
                  </div>
                  {item.caption ? (
                    <figcaption className="mt-3 text-sm leading-relaxed text-muted">
                      {item.caption}
                    </figcaption>
                  ) : null}
                </figure>
              ))}
            </div>
          </section>
        ) : null}

        {/* Repo layout */}
        {project.structure && project.structure.length > 0 ? (
          <section className="mt-16 border-t border-border pt-10">
            <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
              How the repo is laid out
            </h2>
            <p className="mt-3 max-w-prose leading-relaxed text-muted">
              Roughly the order you&apos;d read it in: entry point first, then the
              parts doing the work.
            </p>

            <ul className="mt-6 divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
              {project.structure.map((entry, i) => {
                const prev = project.structure?.[i - 1];
                const startsGroup = entry.group && entry.group !== prev?.group;

                return (
                  <li key={`${entry.group ?? ""}-${entry.path}`}>
                    {startsGroup ? (
                      <p className="border-b border-border bg-surface-2 px-4 py-2 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-accent">
                        {entry.group}
                      </p>
                    ) : null}
                    <div className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-baseline sm:gap-5">
                      <code className="shrink-0 font-mono text-sm text-foreground sm:w-56">
                        {entry.path}
                      </code>
                      <span className="text-sm leading-relaxed text-muted">
                        {entry.note}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}

        {/* Stack */}
        <section className="mt-16 border-t border-border pt-10">
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
            Built with
          </h2>
          <dl className="mt-6 space-y-5">
            {project.stack.map((group) => (
              <div key={group.label} className="sm:grid sm:grid-cols-[8rem_1fr] sm:gap-6">
                <dt className="font-mono text-xs uppercase tracking-wider text-muted sm:pt-1">
                  {group.label}
                </dt>
                <dd className="mt-2 flex flex-wrap gap-2 sm:mt-0">
                  {group.items.map((item) => (
                    <span
                      key={item}
                      className="rounded-md border border-border bg-surface px-2.5 py-1 font-mono text-xs text-muted-strong"
                    >
                      {item}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Honest note */}
        <section className="mt-14">
          <div className="rounded-lg border border-border border-l-2 border-l-accent bg-surface p-5">
            <h2 className="font-mono text-xs uppercase tracking-wider text-accent">
              Where it falls short
            </h2>
            <p className="mt-3 leading-relaxed text-muted-strong">{project.honestly}</p>
          </div>
        </section>
      </div>

      {/* ── Next project ───────────────────────────────────── */}
      <nav className="border-t border-border" aria-label="Next project">
        <Link
          href={`/projects/${next.slug}`}
          className="group block transition-colors hover:bg-surface"
        >
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-6 px-5 py-9 sm:px-8">
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-muted">
                Next project
              </p>
              <p className="mt-1.5 text-lg font-medium text-foreground sm:text-xl">
                {next.title}
              </p>
            </div>
            <span
              aria-hidden="true"
              className="text-xl text-muted transition-transform duration-200 group-hover:translate-x-1 group-hover:text-foreground"
            >
              →
            </span>
          </div>
        </Link>
      </nav>
    </article>
  );
}
