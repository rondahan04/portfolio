"use client";

import { useRouter } from "next/navigation";
import {
  CoverflowCarousel,
  type CoverflowSlide,
} from "@/components/ui/coverflow-carousel";
import type { Project } from "@/content/projects";

/**
 * The five projects as a coverflow rack — each one an album cover you click
 * through to its page.
 *
 * The vertical stack of cards this replaces is still the fallback on narrow
 * screens and under reduced motion; see `components/work.tsx`.
 */
export function ProjectCoverflow({ projects }: { projects: Project[] }) {
  const router = useRouter();

  const slides: CoverflowSlide[] = projects.map((project) => ({
    // Every project has a cover; the one video cover has a poster frame, and
    // a still is what a card wants anyway.
    src:
      project.cover?.kind === "video"
        ? (project.cover.poster ?? "")
        : (project.cover?.src ?? ""),
    alt: project.cover?.alt ?? project.title,
    title: project.title,
    subtitle: project.tagline,
    href: `/projects/${project.slug}`,
    // Two covers are logos or diagrams that must not be cropped square.
    fit: project.cover?.fit === "contain" ? "contain" : "cover",
    meta: [
      { label: "Year", value: project.year },
      { label: "Stack", value: project.tags.slice(0, 2).join(", ") },
      ...(project.status ? [{ label: "Status", value: project.status }] : []),
    ],
  }));

  return (
    <CoverflowCarousel
      slides={slides}
      label="Selected work"
      showCaption
      showPagination
      showNavigation
      cardWidth="clamp(190px, 26vw, 320px)"
      /* Client-side navigation, so the project page keeps the prefetched
         route and the theme boot script is not re-run. */
      onActivate={(slide) => {
        if (slide.href) router.push(slide.href);
      }}
    />
  );
}
