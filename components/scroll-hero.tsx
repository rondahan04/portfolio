"use client";

import { useEffect, useRef } from "react";
import { site } from "@/content/site";

/**
 * Scroll-driven opening.
 *
 * A tall track holds a sticky viewport. Scroll position through the track
 * becomes a 0..1 progress value, which drives four beats: the name, two
 * problem statements, and the resolve.
 *
 * Progress is written to CSS custom properties on the sticky node inside a
 * rAF loop. React never re-renders during the scroll — the only thing that
 * changes per frame is a handful of custom properties, so the whole sequence
 * stays on the compositor.
 *
 * Under prefers-reduced-motion the track collapses to a single screen and
 * every beat renders at rest. No pinning, no transforms, nothing moves.
 */

const BEATS = [
  {
    tag: "01 / scraping",
    line: "Sites that fight back.",
    detail:
      "Four retailers, four different defences. A scraper with one strategy works on one of them.",
  },
  {
    tag: "02 / vision",
    line: "Video nobody labelled.",
    detail:
      "A ball a few pixels wide, moving fast enough to blur. No off-the-shelf model finds it.",
  },
  {
    tag: "03 / systems",
    line: "Jobs longer than a timeout.",
    detail:
      "Ninety seconds of work behind a connection that gives up at thirty.",
  },
];

/** Ramp from 0 to 1 across [a, b], clamped outside. */
function ramp(p: number, a: number, b: number) {
  if (p <= a) return 0;
  if (p >= b) return 1;
  return (p - a) / (b - a);
}

export function ScrollHero() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;

    let frame = 0;
    let last = -1;

    const update = () => {
      frame = 0;
      const rect = track.getBoundingClientRect();
      const distance = rect.height - window.innerHeight;
      const raw = distance > 0 ? -rect.top / distance : 0;
      const p = Math.min(1, Math.max(0, raw));

      // Skip the write when nothing moved enough to be visible.
      if (Math.abs(p - last) < 0.0005) return;
      last = p;

      stage.style.setProperty("--p", p.toFixed(4));

      // Every layer shares one optical slot, so two layers visible at once
      // reads as garbage. Each window closes before the next one opens.
      //
      //   name   ████░░                                     out by .19
      //   beat0        ░████░                               .22 – .385
      //   beat1               ░████░                        .40 – .565
      //   beat2                      ░████░                 .58 – .745
      //   resolve                            ░█████         .78 –
      stage.style.setProperty("--name-out", ramp(p, 0.1, 0.19).toFixed(4));

      const SPAN = 0.18;
      const FIRST = 0.22;
      const FADE = 0.035;
      const HOLD = 0.13;
      BEATS.forEach((_, i) => {
        const a = FIRST + i * SPAN;
        const rise = ramp(p, a, a + FADE);
        const fall = ramp(p, a + HOLD, a + HOLD + FADE);
        stage.style.setProperty(`--b${i}`, (rise - fall).toFixed(4));
      });

      // Final resolve: role, tagline, CTA.
      const resolve = ramp(p, 0.78, 0.88);
      stage.style.setProperty("--resolve", resolve.toFixed(4));

      // Gate hit-testing on readability so invisible layers never eat a click.
      const live = resolve > 0.5 ? "true" : "false";
      if (stage.dataset.live !== live) stage.dataset.live = live;
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section
      ref={trackRef}
      aria-label="Introduction"
      className="scroll-hero relative"
    >
      <div
        ref={stageRef}
        className="scroll-hero-stage sticky top-0 flex h-svh items-center overflow-hidden"
      >
        <div className="hero-backdrop" aria-hidden="true" />

        <div className="hero-layers relative mx-auto w-full max-w-5xl px-5 sm:px-8">
          {/* Beat 0 — the name */}
          <div className="hero-name">
            <p className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-border bg-surface/80 px-3.5 py-1.5 font-mono text-xs text-muted backdrop-blur">
              <span
                className="h-1.5 w-1.5 rounded-full bg-accent"
                aria-hidden="true"
              />
              Open to full-stack roles
            </p>

            <h1 className="text-[clamp(2.75rem,11vw,8.5rem)] font-semibold leading-[0.92] tracking-[-0.04em]">
              {site.name}
            </h1>

            <p className="hero-scroll-cue mt-5 max-w-md font-mono text-sm text-muted sm:text-base">
              Keep scrolling.
            </p>
          </div>

          {/* Beats 1..3 — the problems */}
          <div className="hero-beats" aria-hidden="true">
            {BEATS.map((beat, i) => (
              <div
                key={beat.tag}
                className="hero-beat"
                style={{ ["--i" as string]: String(i) }}
              >
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
                  {beat.tag}
                </p>
                <p className="mt-4 max-w-3xl text-[clamp(1.9rem,6.5vw,4.25rem)] font-semibold leading-[1.05] tracking-[-0.03em]">
                  {beat.line}
                </p>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-strong sm:text-lg">
                  {beat.detail}
                </p>
              </div>
            ))}
          </div>

          {/* Beat 4 — resolve */}
          <div className="hero-resolve">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
              04 / so
            </p>
            <p className="mt-4 max-w-3xl text-[clamp(1.9rem,6.5vw,4.25rem)] font-semibold leading-[1.05] tracking-[-0.03em]">
              {site.role}.
            </p>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-strong sm:text-lg">
              {site.tagline}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#work"
                className="rounded-lg bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
              >
                See the work
              </a>
              <a
                href={`mailto:${site.email}`}
                className="rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface"
              >
                Get in touch
              </a>
            </div>
          </div>
        </div>

        {/* Progress rail */}
        <div
          className="hero-rail pointer-events-none absolute bottom-0 left-0 h-px w-full bg-border"
          aria-hidden="true"
        >
          <div className="hero-rail-fill h-full bg-accent" />
        </div>
      </div>
    </section>
  );
}
