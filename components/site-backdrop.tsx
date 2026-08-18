"use client";

import { useSyncExternalStore } from "react";
import KineticGrid from "@/components/ui/kinetic-grid";

const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribeToMotionPreference(onChange: () => void) {
  const query = window.matchMedia(REDUCED);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

const prefersReducedMotion = () => window.matchMedia(REDUCED).matches;

/* Server-side there is no matchMedia, and the static grid is the safe answer:
   it is what the page painted before this component existed. */
const prefersReducedMotionOnServer = () => true;

/**
 * The page background.
 *
 * Replaces the static CSS grid (`.page-backdrop`) with a canvas grid that
 * warps toward the cursor and ripples on click. Two things make it safe to run
 * behind every page rather than only on a landing screen:
 *
 * - Colours come from the theme's own CSS variables (`globalColor="site"`), so
 *   it follows the light/dark toggle. The stock palettes are fixed dark.
 * - Anyone who asked for reduced motion keeps the static grid. This is a
 *   full-screen canvas repainting every frame; it is the one thing on the site
 *   that a reduced-motion request most obviously covers.
 */
export function SiteBackdrop() {
  const reducedMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    prefersReducedMotion,
    prefersReducedMotionOnServer,
  );

  if (reducedMotion) {
    return <div className="page-backdrop" aria-hidden="true" />;
  }

  return (
    <div aria-hidden="true">
      {/* The component ships as a full-screen wrapper you put content inside.
          Here it is a sibling layer instead, so `min-h-screen` and the flow
          height it implies are overridden — only the fixed canvas is wanted. */}
      <KineticGrid
        globalColor="site"
        className="pointer-events-none fixed inset-0 z-0 min-h-0"
      />
    </div>
  );
}
