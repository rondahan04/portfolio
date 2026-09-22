import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, projects } from "@/content/projects";
import { ProjectMedia } from "@/components/project-media";
import { ScreenShowcase } from "@/components/screen-showcase";
import { ScreenTour } from "@/components/screen-tour";
import { GitHubMark } from "@/components/github-mark";
import { FlowDiagram } from "@/components/flow-diagram";
import { GameEmbed } from "@/components/game-embed";
import { ProjectJsonLd } from "@/components/json-ld";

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
    // Without this every project page inherits the layout's canonical "/",
    // which tells a crawler the five pages are all the home page.
    alternates: {
      canonical: `/projects/${project.slug}`,
      types: { "text/markdown": `/md/projects/${project.slug}` },
    },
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
      <ProjectJsonLd project={project} />
      {/* ── Header ─────────────────────────────────────────── */}
      <header
        data-accent
        style={
          {
            "--accent-dark": project.accent.dark,
            "--accent-light": project.accent.light,
          } as React.CSSProperties
        }
        className="relative overflow-hidden border-b border-border"
      >
        <div className="glow-top" aria-hidden="true" />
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

          {/* Playable build first and filled in: it is the one link that shows
              the work rather than describing it. Click-to-load embeds the game
              bounded inside this block instead of taking the whole window. */}
          {project.playHref ? (
            /* Anchored so the home page's "Play Icy Tower" CTA lands on the
               embed rather than at the top of the page. */
            <div id="play" className="mt-8 scroll-mt-16">
              <GameEmbed src={project.playHref} />
            </div>
          ) : null}

          {/* Above the repo links: a running thing outranks source to read.
              The note sits next to it so "recorded run" is visible before the
              click, not discovered on the far side of it. */}
          {project.demo ? (
            <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2">
              <a
                href={project.demo.href}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
              >
                {project.demo.label}
                <span aria-hidden="true">↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
              {project.demo.note ? (
                <p className="font-mono text-xs text-muted">{project.demo.note}</p>
              ) : null}
            </div>
          ) : null}

          {project.links && project.links.length > 0 ? (
            <div className="mt-8 flex flex-wrap gap-3">
              {project.links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface-2"
                >
                  {link.kind === "site" ? (
                    <span aria-hidden="true" className="font-mono text-xs text-muted">
                      ↗
                    </span>
                  ) : (
                    <GitHubMark />
                  )}
                  {link.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ))}
            </div>
          ) : null}

          {/* Screens before prose. For an app, three phones answer "what is
              this" faster than any paragraph on the page can. */}
          {project.showcase && project.showcase.length > 0 ? (
            <div className="mt-12">
              <ScreenShowcase screens={project.showcase} />
            </div>
          ) : null}
        </div>
      </header>

      {/* ── Body ───────────────────────────────────────────── */}
      <div className="mx-auto max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
        {/* What it does */}
        <section>
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
            What it does
          </h2>
          <p className="mt-4 text-[1.05rem] leading-[1.7] text-muted-strong">
            {project.what}
          </p>
        </section>

        {/* How it works: numbered, grouped when the flow spans two systems */}
        <section className="mt-16">
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
            How it works
          </h2>

          <ol className="mt-6 space-y-3">
            {project.architecture.map((step, i) => {
              const startsGroup =
                step.group && step.group !== project.architecture[i - 1]?.group;

              return (
                <li key={`${step.group ?? ""}-${step.title}`}>
                  {startsGroup ? (
                    <p className="mb-3 mt-7 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-accent first:mt-0">
                      {step.group}
                    </p>
                  ) : null}
                  <div className="flex gap-4 rounded-xl border border-border bg-surface p-4 sm:p-5">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 shrink-0 font-mono text-sm tabular-nums text-accent"
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <p className="font-medium text-foreground">{step.title}</p>
                      <p className="mt-1.5 leading-relaxed text-muted">{step.text}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        {/* The same system as a shape. Sits under the numbered walk-through
            because it answers a different question: not what each step does,
            but where the thing branches. */}
        {project.diagram ? (
          <section
            className="mt-16"
            data-accent
            style={
              {
                "--accent-dark": project.accent.dark,
                "--accent-light": project.accent.light,
              } as React.CSSProperties
            }
          >
            <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
              The shape of it
            </h2>
            <FlowDiagram diagram={project.diagram} />
          </section>
        ) : null}

        {/* Tech choices */}
        <section className="mt-16">
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
            Tech choices
          </h2>
          <p className="mt-3 max-w-prose leading-relaxed text-muted">
            The decisions that shaped it, and why they went that way.
          </p>

          <dl className="mt-6 space-y-6">
            {project.techNotes.map((note) => (
              <div key={note.title} className="border-l-2 border-border pl-5">
                <dt className="font-medium text-foreground">{note.title}</dt>
                <dd className="mt-1.5 leading-relaxed text-muted">{note.text}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Stack: sits with Tech choices, since both answer "what did you use" */}
        <section className="mt-16">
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

        {/* The rest of the app. Sits after the stack because it answers a
            different question from the showcase above: not "what is this",
            but "how far does it actually go". */}
        {project.tour && project.tour.length > 0 ? (
          <section className="mt-16 border-t border-border pt-10">
            <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Inside the app</h2>
            <p className="mt-3 max-w-prose leading-relaxed text-muted">
              Captured on a phone against the live service. Scroll sideways for the rest.
            </p>
            <div className="mt-6">
              <ScreenTour screens={project.tour} />
            </div>
          </section>
        ) : null}

        {/* Media */}
        {project.media && project.media.length > 0 ? (
          <section className="mt-16 border-t border-border pt-10">
            <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
              What it produces
            </h2>
            <div className="mt-6 space-y-8">
              {project.media.map((item) => (
                <figure key={`${item.src}-${item.caption ?? ""}`}>
                  {/* Portrait media is capped by height and centred. Left on
                      the default w-full, a phone recording renders as tall as
                      it is wide is narrow - 702px across and 1,524px down. */}
                  <div
                    /* Portrait media is a phone recording cropped to the
                       device, so the rounded corners of the handset leave a
                       few pixels of the recorded desktop behind. A radius
                       matching the handset clips them, and no border - the
                       device is its own frame. */
                    className={
                      item.portrait
                        ? "mx-auto w-fit overflow-hidden rounded-[2.75rem]"
                        : "overflow-hidden rounded-xl border border-border bg-surface-2"
                    }
                  >
                    <ProjectMedia
                      media={item}
                      controls={item.kind === "video"}
                      sizes="(max-width: 768px) 100vw, 48rem"
                      className={
                        item.portrait
                          ? "mx-auto h-auto max-h-[70vh] w-auto object-contain"
                          : "h-auto w-full object-contain"
                      }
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
