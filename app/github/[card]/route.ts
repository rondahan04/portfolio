import { site } from "@/content/site";

/**
 * Same-origin proxy for the GitHub stat card SVGs.
 *
 * The cards come from a self-hosted github-readme-stats instance that takes
 * ~2s to respond and can sleep. Serving them through this route means the
 * browser hits our own origin: the upstream fetch is cached for 24h (ISR) and
 * the response carries CDN cache headers, so visitors get an instant copy and
 * the stats refresh once a day in the background without a redeploy.
 *
 * Four cards are exposed: {stats,langs} × {dark,light}. Colours are baked into
 * the SVG at request time (the toggle can't recolour it), so each theme is a
 * distinct upstream URL.
 */

const HOST = "https://github-readme-stats-five-rho-53.vercel.app";
const SHARED = "hide_border=true&bg_color=00000000";

const PALETTE = {
  dark: { title: "7c9aff", text: "b6bbc7" },
  light: { title: "3355e0", text: "3b4050" },
} as const;

type Theme = keyof typeof PALETTE;

function upstreamUrl(kind: "stats" | "langs", theme: Theme): string {
  const { title, text } = PALETTE[theme];
  if (kind === "stats") {
    return `${HOST}/api?username=${site.githubHandle}&count_private=true&include_all_commits=true&show_icons=true&${SHARED}&title_color=${title}&text_color=${text}&icon_color=${title}`;
  }
  return `${HOST}/api/top-langs/?username=${site.githubHandle}&layout=compact&${SHARED}&title_color=${title}&text_color=${text}`;
}

// Refresh the upstream fetch once a day.
const REVALIDATE_SECONDS = 86400;

export const revalidate = 86400;

function parseCard(
  card: string,
): { kind: "stats" | "langs"; theme: Theme } | null {
  const match = /^(stats|langs)-(dark|light)$/.exec(card);
  if (!match) return null;
  return { kind: match[1] as "stats" | "langs", theme: match[2] as Theme };
}

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ card: string }> },
) {
  const { card } = await ctx.params;
  const parsed = parseCard(card);
  if (!parsed) return new Response("Not found", { status: 404 });

  const res = await fetch(upstreamUrl(parsed.kind, parsed.theme), {
    next: { revalidate: REVALIDATE_SECONDS },
  });

  // Upstream down / errored: signal failure so the client hides the block
  // rather than painting a broken image.
  if (!res.ok) return new Response("Upstream error", { status: 502 });

  const svg = await res.text();
  return new Response(svg, {
    headers: {
      "content-type": "image/svg+xml; charset=utf-8",
      "cache-control": `public, s-maxage=${REVALIDATE_SECONDS}, stale-while-revalidate=${REVALIDATE_SECONDS}`,
    },
  });
}
