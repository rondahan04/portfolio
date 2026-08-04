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
 * rAF loop. React never re-renders during the scroll - the only thing that
 * changes per frame is a handful of custom properties, so the whole sequence
 * stays on the compositor.
 *
 * Under prefers-reduced-motion the track collapses to a single screen and
 * every beat renders at rest. No pinning, no transforms, nothing moves.
 */

/* Order mirrors the project list, so the hero introduces them in the same
   sequence the work section shows them. */
const BEATS = [
  {
    tag: "01 / icy tower",
    line: "A platformer, and an AI that plays it.",
    detail:
      "A browser game built without an engine, then a neural network evolved to climb it. Also playable with your hands over a webcam.",
  },
  {
    tag: "02 / scrapegoat",
    line: "Live price comparison.",
    detail:
      "Searches Amazon, Best Buy, Walmart and Newegg at once and returns the price, rating and review count from each.",
  },
  {
    tag: "03 / table tennis analyzer",
    line: "Match analytics from video.",
    detail:
      "Tracks both players and the ball through broadcast footage, reads the scoreboard, and returns a score chart and a position heatmap.",
  },
  {
    tag: "04 / plantai",
    line: "Plant diagnosis from a photo.",
    detail:
      "Identifies the species, works out what is wrong with it, and writes a treatment plan. React Native, still in progress.",
  },
];

/** Ramp from 0 to 1 across [a, b], clamped outside. */
function ramp(p: number, a: number, b: number) {
  if (p <= a) return 0;
  if (p >= b) return 1;
  return (p - a) / (b - a);
}

/* Beat timing, as fractions of total scroll through the track.
   Every handoff is butt-jointed - one window's fall ends exactly where the
   next one's rise begins - so the stage is never blank mid-sequence.
   Derive downstream values from these; do not hand-write the boundaries. */
const FIRST = 0.14; // where beat 0 begins
const SPAN = 0.19; // slice per beat, fade-in through fade-out
const FADE = 0.022; // rise / fall duration

/* The fall must finish exactly as the next slice starts. Deriving HOLD from
   SPAN and FADE makes that structural: change either and the joint holds.
   With these numbers each beat sits at full opacity for ~78% of its slice. */
const HOLD = SPAN - FADE;

/** Scroll fraction at which the last beat has finished fading out. */
const LAST_BEAT_END = FIRST + (BEATS.length - 1) * SPAN + HOLD + FADE;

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
      // Fades are deliberately short relative to the holds - most of a beat's
      // slice is spent fully legible, not mid-transition.
      //
      // Handoffs are butt-jointed: each fall ends exactly where the next rise
      // begins, so there is never a frame of empty hero between beats.
      //
      //   name   ███░░                                      out at .14
      //   beat0       ░█████░                               .14 - .33
      //   beat1             ░█████░                         .33 - .52
      //   beat2                   ░█████░                   .52 - .71
      //   beat3                         ░█████░             .71 - .90
      //   resolve                              ░██████      .90 -
      // The name is clear of the stage exactly when the first beat starts.
      stage.style.setProperty(
        "--name-out",
        ramp(p, FIRST - FADE * 3, FIRST).toFixed(4),
      );

      BEATS.forEach((_, i) => {
        const a = FIRST + i * SPAN;

        // Opacity is triangular: up, hold, down.
        const rise = ramp(p, a, a + FADE);
        const fall = ramp(p, a + HOLD, a + HOLD + FADE);
        stage.style.setProperty(`--b${i}`, (rise - fall).toFixed(4));

        // Zoom is linear across the whole slice, so the beat keeps pushing
        // toward the viewer the entire time it's on screen. Driving scale off
        // the opacity instead would make it grow on entry and then shrink
        // back out, which reads as a bounce rather than a camera move.
        stage.style.setProperty(`--z${i}`, ramp(p, a, a + SPAN).toFixed(4));
      });

      // Final resolve: role, tagline, CTA. Picks up where the last beat
      // finishes and holds for the rest of the track, so the CTAs are settled
      // well before the work section arrives.
      const resolve = ramp(p, LAST_BEAT_END, LAST_BEAT_END + 0.08);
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
        <div className="glow-top" aria-hidden="true" />

        <div className="hero-layers relative mx-auto w-full max-w-5xl px-5 sm:px-8">
          {/* Beat 0 - the name */}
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

          {/* Beats 1..3 - the problems */}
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

          {/* Beat 4 - resolve */}
          <div className="hero-resolve">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent">
              and one more, plus the person who built them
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
                className="inline-flex min-h-11 items-center rounded-lg bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
              >
                See the work
              </a>
              <a
                href={`mailto:${site.email}`}
                className="inline-flex min-h-11 items-center rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface"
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
