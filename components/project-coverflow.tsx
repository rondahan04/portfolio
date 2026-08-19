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

  const slides: CoverflowSlide[] = projects.map((project) => {
    // coverArt is decorative rack-only art; the project page keeps `cover`
    // (real evidence) either way. Every project has one or the other, and
    // the one video cover has a poster frame - a still is what a card wants.
    const rackMedia =
      project.coverArt ??
      (project.cover?.kind === "video"
        ? { src: project.cover.poster ?? "", alt: project.cover.alt }
        : project.cover);

    return {
      src: rackMedia?.src ?? "",
      alt: rackMedia?.alt ?? project.title,
      title: project.title,
      subtitle: project.tagline,
      href: `/projects/${project.slug}`,
      // Two covers are logos or diagrams that must not be cropped square.
      fit: rackMedia?.fit === "contain" ? "contain" : "cover",
      meta: [
        { label: "Year", value: project.year },
        { label: "Stack", value: project.tags.slice(0, 2).join(", ") },
        ...(project.status
          ? [{ label: "Status", value: project.status }]
          : []),
      ],
    };
  });

  return (
    <CoverflowCarousel
      slides={slides}
      label="Selected work"
      showCaption
      showPagination
      showNavigation
      cardWidth="clamp(220px, 34vw, 460px)"
      /* Client-side navigation, so the project page keeps the prefetched
         route and the theme boot script is not re-run. */
      onActivate={(slide) => {
        if (slide.href) router.push(slide.href);
      }}
    />
  );
}
