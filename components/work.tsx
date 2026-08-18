"use client";

import { useSyncExternalStore } from "react";
import { ProjectCoverflow } from "@/components/project-coverflow";
import { ProjectCard } from "@/components/project-card";
import { Reveal } from "@/components/reveal";
import type { Project } from "@/content/projects";

const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribeToMotionPreference(onChange: () => void) {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

const prefersReducedMotion = () => window.matchMedia(REDUCED).matches;

/* The coverflow is the default, so it is what the server renders: its cards
   are real links, and swapping layouts after hydration would flash. */
const prefersReducedMotionOnServer = () => false;

/**
 * The work section body.
 *
 * Projects are a coverflow rack — one cover per project, dragged or arrowed
 * through, clicked to open. Reduced motion gets the previous vertical stack of
 * detail cards instead: a rack whose whole affordance is a 3D rake and a
 * momentum throw has no honest still version.
 */
export function Work({ projects }: { projects: Project[] }) {
  const reducedMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    prefersReducedMotion,
    prefersReducedMotionOnServer,
  );

  if (reducedMotion) {
    return (
      <div className="flex flex-col gap-6">
        {projects.map((project, i) => (
          <Reveal key={project.slug} delay={i === 0 ? 0 : 60}>
            <ProjectCard project={project} index={i} />
          </Reveal>
        ))}
      </div>
    );
  }

  return <ProjectCoverflow projects={projects} />;
}
