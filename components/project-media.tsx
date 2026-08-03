"use client";

import Image from "next/image";
import { useEffect, useRef, useSyncExternalStore } from "react";
import type { Media } from "@/content/projects";

const MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/* Module-level so the identities stay stable across renders and React
   doesn't resubscribe on every pass. */
function subscribeToMotionPref(onChange: () => void) {
  const query = window.matchMedia(MOTION_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

const getMotionPref = () => window.matchMedia(MOTION_QUERY).matches;

/* On the server there is no user preference to read. Assuming "no
   reduction" matches the markup the client produces before hydration. */
const getServerMotionPref = () => false;

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeToMotionPref,
    getMotionPref,
    getServerMotionPref,
  );
}

/**
 * Renders a Media entry as either an image or a looping video.
 *
 * Videos autoplay muted and only while on screen - an IntersectionObserver
 * pauses anything scrolled out of view so a page with several clips doesn't
 * decode all of them at once. Under prefers-reduced-motion the video never
 * plays; the poster frame stands in, and native controls let the user start
 * it deliberately.
 */
export function ProjectMedia({
  media,
  className = "",
  sizes,
  fill = false,
  controls = false,
  preload = false,
}: {
  media: Media;
  className?: string;
  sizes?: string;
  fill?: boolean;
  controls?: boolean;
  preload?: boolean;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (media.kind !== "video") return;

    const el = videoRef.current;
    if (!el) return;

    if (reduced) {
      el.pause();
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // Autoplay can reject (power saving, backgrounded tab). The poster
          // stays up in that case, so there is nothing to recover from.
          void el.play().catch(() => {});
        } else {
          el.pause();
        }
      },
      { threshold: 0.15 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [media.kind, reduced]);

  if (media.kind === "video") {
    return (
      <video
        ref={videoRef}
        className={className}
        poster={media.poster}
        muted
        loop
        playsInline
        preload={preload ? "metadata" : "none"}
        controls={controls || reduced}
        aria-label={media.alt}
      >
        <source src={media.src} type="video/mp4" />
      </video>
    );
  }

  if (fill) {
    return (
      <Image
        src={media.src}
        alt={media.alt}
        fill
        sizes={sizes}
        preload={preload}
        unoptimized={media.transparent}
        className={className}
      />
    );
  }

  return (
    <Image
      src={media.src}
      alt={media.alt}
      width={1400}
      height={900}
      sizes={sizes}
      unoptimized={media.transparent}
      className={className}
    />
  );
}
