import Link from "next/link";
import type { Project } from "@/content/projects";
import { ProjectMedia } from "@/components/project-media";

export function ProjectCard({ project, index }: { project: Project; index: number }) {
  const { slug, title, tagline, summary, tags, metrics, cover, status, year } = project;

  return (
    <article className="group relative">
      <Link
        href={`/projects/${slug}`}
        className="block rounded-2xl border border-border bg-surface/60 transition-colors duration-300 hover:border-border-strong hover:bg-surface focus-visible:outline-none"
      >
        <div className="grid gap-0 md:grid-cols-[1.15fr_1fr]">
          {/* ── Text ── */}
          <div className="flex flex-col justify-between p-7 sm:p-9">
            <div>
              <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="font-mono text-xs tabular-nums text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="h-px w-6 bg-border-strong" aria-hidden="true" />
                <span className="font-mono text-xs text-muted">{year}</span>
                {status ? (
                  <span className="rounded-full border border-accent/35 bg-accent-soft px-2 py-0.5 font-mono text-[0.65rem] uppercase tracking-wider text-accent">
                    {status}
                  </span>
                ) : null}
              </div>

              <h3 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-3xl">
                {title}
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

              <p className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
                See the full project
                <span
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-1"
                >
                  →
                </span>
              </p>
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
      </Link>
    </article>
  );
}
