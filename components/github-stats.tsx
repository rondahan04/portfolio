"use client";

import { Fragment, useCallback, useState } from "react";
import { site } from "@/content/site";

/**
 * GitHub stat cards, served through the same-origin `/github/[card]` route.
 *
 * Three things worth knowing about how this is wired:
 *
 * 1. The cards are requested with a transparent background and colours pulled
 *    from the site palette, so they sit on the page instead of looking like
 *    pasted-in screenshots. The stock themes clash badly with this design.
 * 2. The SVG has its colours baked in at request time, so it cannot follow the
 *    theme toggle. Both variants are in the DOM and CSS shows one, matching how
 *    the toggle icons work.
 * 3. The upstream self-hosted github-readme-stats instance is slow (~2s) and
 *    can sleep, so the route proxies it: cached for 24h and served from our own
 *    origin for an instant paint. If a card still fails to load the whole block
 *    removes itself — a portfolio showing broken-image icons is worse than one
 *    showing nothing.
 */

// Local proxy route (see app/github/[card]/route.ts). card = {stats,langs}-{dark,light}.
function cardUrl(kind: "stats" | "langs", theme: "dark" | "light") {
  return `/github/${kind}-${theme}`;
}

export function GitHubStats() {
  const [failed, setFailed] = useState(false);
  /*
   * The cards come from a third party that takes a couple of seconds to
   * respond. Painting the bordered panel before they arrive shows a large
   * empty box, which reads as broken. The space is still reserved, so nothing
   * shifts when they land: only the chrome waits.
   */
  const [loaded, setLoaded] = useState(false);

  /*
   * onLoad alone is not enough. A cached image can finish decoding before
   * React attaches the handler, in which case the event never fires and the
   * panel stays invisible for good. This ref catches that case by asking the
   * node whether it is already done. naturalWidth guards against the
   * display:none variant, which reports complete without ever having loaded.
   */
  const markLoadedIfAlreadyComplete = useCallback((node: HTMLImageElement | null) => {
    if (node?.complete && node.naturalWidth > 0) setLoaded(true);
  }, []);

  if (failed) return null;

  const cards = [
    {
      key: "stats",
      alt: `GitHub statistics for ${site.githubHandle}`,
      width: 450,
      height: 195,
      dark: cardUrl("stats", "dark"),
      light: cardUrl("stats", "light"),
    },
    {
      key: "langs",
      alt: `Most-used languages across ${site.githubHandle}'s repositories`,
      width: 300,
      height: 165,
      dark: cardUrl("langs", "dark"),
      light: cardUrl("langs", "light"),
    },
  ];

  return (
    <div className="mt-14 border-t border-border pt-10">
      <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-muted">
        GitHub
      </h3>

      <a
        href={site.github}
        target="_blank"
        rel="noreferrer noopener"
        className={`mt-5 flex flex-wrap items-center gap-x-8 gap-y-4 rounded-xl border p-5 transition-all duration-500 ${
          loaded
            ? "border-border bg-surface/60 opacity-100 hover:border-border-strong hover:bg-surface"
            : "pointer-events-none border-transparent opacity-0"
        }`}
      >
        {cards.map((card) => (
          <Fragment key={card.key}>
            {/* eslint-disable-next-line @next/next/no-img-element --
                Remote SVG that regenerates on every request. Running it through
                next/image would need dangerouslyAllowSVG and would cache a
                snapshot of numbers that are supposed to be current. */}
            <img
              src={card.dark}
              alt={card.alt}
              width={card.width}
              height={card.height}
              ref={markLoadedIfAlreadyComplete}
              loading="lazy"
              onLoad={() => setLoaded(true)}
              onError={() => setFailed(true)}
              className="gh-card-dark h-auto max-w-full"
            />
            {/* eslint-disable-next-line @next/next/no-img-element -- see above */}
            <img
              src={card.light}
              alt=""
              aria-hidden="true"
              width={card.width}
              height={card.height}
              ref={markLoadedIfAlreadyComplete}
              loading="lazy"
              onLoad={() => setLoaded(true)}
              onError={() => setFailed(true)}
              className="gh-card-light h-auto max-w-full"
            />
          </Fragment>
        ))}
        <span className="sr-only">
          View {site.githubHandle} on GitHub (opens in a new tab)
        </span>
      </a>
    </div>
  );
}
