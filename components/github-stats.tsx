"use client";

import { Fragment, useState } from "react";
import { site } from "@/content/site";

/**
 * GitHub stat cards, rendered by a self-hosted github-readme-stats instance.
 *
 * Three things worth knowing about how this is wired:
 *
 * 1. The cards are requested with a transparent background and colours pulled
 *    from the site palette, so they sit on the page instead of looking like
 *    pasted-in screenshots. The stock themes clash badly with this design.
 * 2. The SVG has its colours baked in at request time, so it cannot follow the
 *    theme toggle. Both variants are in the DOM and CSS shows one, matching how
 *    the toggle icons work.
 * 3. It is a third-party origin that can go down. If either image fails the
 *    whole block removes itself, because a portfolio showing two broken-image
 *    icons is worse than one showing nothing.
 */

const HOST = "https://github-readme-stats-five-rho-53.vercel.app";

const SHARED = "hide_border=true&bg_color=00000000";

const PALETTE = {
  dark: { title: "7c9aff", text: "b6bbc7" },
  light: { title: "3355e0", text: "3b4050" },
} as const;

function statsUrl(theme: "dark" | "light") {
  const { title, text } = PALETTE[theme];
  return `${HOST}/api?username=${site.githubHandle}&count_private=true&include_all_commits=true&show_icons=true&${SHARED}&title_color=${title}&text_color=${text}&icon_color=${title}`;
}

function langsUrl(theme: "dark" | "light") {
  const { title, text } = PALETTE[theme];
  return `${HOST}/api/top-langs/?username=${site.githubHandle}&layout=compact&${SHARED}&title_color=${title}&text_color=${text}`;
}

export function GitHubStats() {
  const [failed, setFailed] = useState(false);

  if (failed) return null;

  const cards = [
    {
      key: "stats",
      alt: `GitHub statistics for ${site.githubHandle}`,
      width: 450,
      height: 195,
      dark: statsUrl("dark"),
      light: statsUrl("light"),
    },
    {
      key: "langs",
      alt: `Most-used languages across ${site.githubHandle}'s repositories`,
      width: 300,
      height: 165,
      dark: langsUrl("dark"),
      light: langsUrl("light"),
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
        className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-4 rounded-xl border border-border bg-surface/60 p-5 transition-colors hover:border-border-strong hover:bg-surface"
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
              loading="lazy"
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
              loading="lazy"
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
