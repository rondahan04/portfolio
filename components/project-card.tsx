import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/content/projects";

export function ProjectCard({ project, index }: { project: Project; index: number }) {
  const { slug, title, tagline, summary, tags, metrics, cover, status, year } = project;

  return (
    <article className="group relative overflow-hidden rounded-xl border border-border bg-surface transition-colors hover:border-border-strong">
      <Link href={`/projects/${slug}`} className="block focus-visible:outline-none">
        <span className="absolute inset-0 z-10" aria-hidden="true" />

        <div className="grid gap-0 md:grid-cols-[1fr_minmax(0,20rem)]">
          {/* Text side */}
          <div className="flex flex-col justify-between p-6 sm:p-7">
            <div>
              <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="font-mono text-xs text-muted">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="font-mono text-xs text-muted">{year}</span>
                {status ? (
                  <span className="rounded-full border border-accent/40 bg-accent-soft px-2 py-0.5 font-mono text-[0.65rem] uppercase tracking-wider text-accent">
                    {status}
                  </span>
                ) : null}
              </div>

              <h3 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                {title}
              </h3>
              <p className="mt-1.5 text-sm text-accent">{tagline}</p>
              <p className="mt-3 text-sm leading-relaxed text-muted-strong">{summary}</p>
            </div>

            <div className="mt-5">
              {metrics && metrics.length > 0 ? (
                <dl className="mb-5 flex flex-wrap gap-x-6 gap-y-3">
                  {metrics.map((m) => (
                    <div key={m.label}>
                      <dt className="sr-only">{m.label}</dt>
                      <dd className="font-mono text-lg font-medium text-foreground">
                        {m.value}
                      </dd>
                      <p className="mt-0.5 text-xs text-muted">{m.label}</p>
                    </div>
                  ))}
                </dl>
              ) : null}

              <div className="flex flex-wrap items-center gap-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-border bg-surface-2 px-2 py-1 font-mono text-xs text-muted"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <p className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
                Read the case study
                <span
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                >
                  →
                </span>
              </p>
            </div>
          </div>

          {/* Image side — fixed aspect box, vertically centred, so a tall card
              doesn't stretch a chart into a slab of empty white. */}
          {cover ? (
            <div className="order-first flex items-center p-6 md:order-last md:border-l md:border-border md:pl-0">
              <div
                className={`relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-border ${
                  cover.light ? "bg-white" : "bg-surface-2"
                }`}
              >
                <Image
                  src={cover.src}
                  alt={cover.alt}
                  fill
                  preload={index === 0}
                  sizes="(max-width: 768px) 100vw, 20rem"
                  className={
                    cover.fit === "contain"
                      ? "object-contain p-4"
                      : "object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                  }
                />
              </div>
            </div>
          ) : null}
        </div>
      </Link>
    </article>
  );
}
