import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Play } from "lucide-react";
import type { Project } from "@/content/projects";

/**
 * The work section body: every project as a card in a three-column grid
 * (3 + 2 at five projects), all visible at a glance with no carousel to page
 * through.
 *
 * Each card is one big link via the stretched-title pattern, so the Play link
 * on a playable project can sit inside it without nesting <a> in <a>.
 */
export function Work({ projects }: { projects: Project[] }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((project, i) => (
        <li key={project.slug}>
          <ProjectTile project={project} index={i} />
        </li>
      ))}
    </ul>
  );
}

function ProjectTile({ project, index }: { project: Project; index: number }) {
  // coverArt is decorative card art; otherwise the cover, and for a video
  // cover its poster frame - a still is what a card wants.
  const media =
    project.coverArt ??
    (project.cover?.kind === "video"
      ? { src: project.cover.poster ?? "", alt: project.cover.alt, fit: undefined, transparent: undefined }
      : project.cover);
  const contain = media?.fit === "contain";

  return (
    <article
      data-accent
      style={
        {
          "--accent-dark": project.accent.dark,
          "--accent-light": project.accent.light,
        } as React.CSSProperties
      }
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-[border-color,transform,box-shadow] duration-300 hover:-translate-y-1 hover:border-accent/50 hover:shadow-xl hover:shadow-black/20"
    >
      {/* Square, because every card's art is square: a wide box cropped
          the titles off the top and bottom of each one. */}
      <div className="relative aspect-square overflow-hidden border-b border-border bg-surface-2">
        {media?.src ? (
          <Image
            src={media.src}
            alt=""
            fill
            sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 92vw"
            // Card art is hand-made 24-55KB webp. Served as-is: the optimizer
            // only made it smaller and blurrier, and on a cold cache the
            // cards sat empty while it resized each one.
            unoptimized
            className={
              contain
                ? "object-contain p-8 transition-transform duration-500 group-hover:scale-[1.03]"
                : "object-cover transition-transform duration-500 group-hover:scale-[1.04]"
            }
          />
        ) : null}
        <span className="absolute left-3 top-3 rounded-md bg-background/85 px-2 py-1 font-mono text-xs font-medium tabular-nums text-foreground backdrop-blur">
          {String(index + 1).padStart(2, "0")}
        </span>
        {project.status ? (
          <span className="absolute right-3 top-3 rounded-md bg-background/85 px-2 py-1 font-mono text-[0.65rem] uppercase tracking-wider text-accent backdrop-blur">
            {project.status}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-[1.05rem] font-semibold tracking-[-0.01em] text-foreground">
          <Link
            href={`/projects/${project.slug}`}
            className="after:absolute after:inset-0 after:content-['']"
          >
            {project.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
          {project.tagline}
        </p>
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {project.tags.slice(0, 3).map((tag) => (
            <li
              key={tag}
              className="rounded-md bg-surface-2 px-2 py-0.5 font-mono text-[0.68rem] text-muted-strong"
            >
              {tag}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          {project.playHref ? (
            <Link
              href={`/projects/${project.slug}#play`}
              className="relative z-10 inline-flex min-h-9 items-center gap-1.5 rounded-md px-1 text-xs font-medium text-muted-strong transition-colors hover:text-accent"
            >
              <Play className="h-3 w-3" aria-hidden="true" />
              Play it
            </Link>
          ) : (
            <span />
          )}
          <span className="inline-flex items-center gap-1 text-xs font-medium text-accent">
            View project
            <ArrowUpRight
              className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </div>
      </div>
    </article>
  );
}
