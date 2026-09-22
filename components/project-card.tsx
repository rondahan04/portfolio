import Link from "next/link";
import type { Project } from "@/content/projects";
import { ProjectMedia } from "@/components/project-media";
import { GitHubMark } from "@/components/github-mark";

export function ProjectCard({ project, index }: { project: Project; index: number }) {
  const { slug, title, tagline, summary, tags, metrics, cover, status, year, links, playHref, demo, accent } =
    project;

  /*
   * The whole card navigates to the project page, but the repo links have to
   * stay separately clickable. Nesting one anchor inside another is invalid,
   * so the card link is a single overlay stretched over the card, and the repo
   * links sit above it on a higher stacking layer.
   */
  return (
    <article
      data-accent
      style={
        {
          "--accent-dark": accent.dark,
          "--accent-light": accent.light,
        } as React.CSSProperties
      }
      className="group relative rounded-2xl border border-border bg-surface/60 transition-colors duration-300 hover:border-border-strong hover:bg-surface"
    >
      <div className="grid gap-0 md:grid-cols-[1.15fr_1fr]">
          {/* ── Text ── */}
          <div className="flex flex-col justify-between p-7 sm:p-9">
            <div>
              <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="font-mono text-xs tabular-nums text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {/* The rule carries the project's colour, so the index reads
                    as an identity rather than five identical blue numbers. */}
                <span className="h-px w-6 bg-accent/70" aria-hidden="true" />
                <span className="font-mono text-xs text-muted">{year}</span>
                {status ? (
                  <span className="rounded-full border border-accent/35 bg-accent-soft px-2 py-0.5 font-mono text-[0.65rem] uppercase tracking-wider text-accent">
                    {status}
                  </span>
                ) : null}
              </div>

              <h3 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-3xl">
                <Link
                  href={`/projects/${slug}`}
                  className="rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                >
                  {/* Stretches the title's link over the whole card. Needs an
                      explicit layer: the media column is position:relative and
                      comes later in the DOM, so without this it paints on top
                      and the image half of the card stops being clickable. */}
                  <span className="absolute inset-0 z-[1] rounded-2xl" aria-hidden="true" />
                  {title}
                </Link>
              </h3>
              <p className="mt-2 text-[0.95rem] leading-snug text-accent">{tagline}</p>
              <p className="mt-4 max-w-prose text-sm leading-relaxed text-muted-strong">
                {summary}
              </p>
            </div>

            <div className="mt-7">
              {metrics && metrics.length > 0 ? (
                <dl className="mb-6 flex flex-wrap gap-x-8 gap-y-4 border-t border-border pt-5">
                  {metrics.map((m) => (
                    <div key={m.label}>
                      <dt className="sr-only">{m.label}</dt>
                      <dd className="font-mono text-xl font-medium tabular-nums text-foreground">
                        {m.value}
                      </dd>
                      <p className="mt-1 text-xs leading-snug text-muted">{m.label}</p>
                    </div>
                  ))}
                </dl>
              ) : null}

              <div className="flex flex-wrap items-center gap-1.5">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-surface-2 px-2 py-1 font-mono text-[0.7rem] text-muted"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
                <p className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
                  See the full project
                  <span
                    aria-hidden="true"
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  >
                    →
                  </span>
                </p>

                {/* A build you can run is worth more than a repo you can
                    read, so it sits ahead of the repo links and points at the
                    embed rather than at the top of the project page. Above the
                    card overlay for the same reason the repo links are. */}
                {playHref ? (
                  <Link
                    href={`/projects/${slug}#play`}
                    className="relative z-10 -my-3 inline-flex min-h-11 items-center gap-1.5 py-3 text-sm font-medium text-accent transition-opacity hover:opacity-80"
                  >
                    <span aria-hidden="true">▶</span>
                    Play it
                  </Link>
                ) : null}

                {/* Same rank as "Play it": something a visitor can open and
                    use beats something they have to read about. */}
                {demo ? (
                  <a
                    href={demo.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="relative z-10 -my-3 inline-flex min-h-11 items-center gap-1.5 py-3 text-sm font-medium text-accent transition-opacity hover:opacity-80"
                  >
                    <span aria-hidden="true">↗</span>
                    {demo.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : null}

                {links?.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    // Above the card overlay, so this click opens the repo
                    // rather than navigating to the project page.
                    //
                    // The padding/negative-margin pair grows the tap target to
                    // 44px without moving anything visually. At its natural
                    // size this link was 20px tall, which is a miss-tap.
                    className="relative z-10 -my-3 inline-flex min-h-11 items-center gap-1.5 py-3 text-sm text-muted transition-colors hover:text-foreground"
                  >
                    {link.kind === "site" ? (
                      <span aria-hidden="true" className="font-mono text-[0.7rem]">
                        ↗
                      </span>
                    ) : (
                      <GitHubMark className="h-3.5 w-3.5" />
                    )}
                    {link.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* ── Media ── */}
          {cover ? (
            <div className="order-first flex items-center p-7 pb-0 sm:p-9 sm:pb-0 md:order-last md:pb-9 md:pl-0">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-border bg-surface-2">
                <ProjectMedia
                  media={cover}
                  fill={cover.kind !== "video"}
                  preload={index === 0}
                  sizes="(max-width: 768px) 92vw, 34vw"
                  className={
                    cover.kind === "video"
                      ? "absolute inset-0 h-full w-full object-cover"
                      : cover.fit === "contain"
                        ? "object-contain p-7"
                        : "object-cover object-top transition-transform duration-700 group-hover:scale-[1.04]"
                  }
                />
              </div>
            </div>
          ) : (
            /* No media yet. A labelled placeholder beats a lopsided card. */
            <div className="order-first flex items-center p-7 pb-0 sm:p-9 sm:pb-0 md:order-last md:pb-9 md:pl-0">
              <div className="flex aspect-[4/3] w-full items-center justify-center rounded-xl border border-dashed border-border bg-surface-2/40">
                <p className="px-6 text-center font-mono text-xs leading-relaxed text-muted">
                  Annotated stills
                  <br />
                  coming soon
                </p>
              </div>
            </div>
          )}
      </div>
    </article>
  );
}
