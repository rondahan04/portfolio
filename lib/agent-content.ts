/**
 * Markdown renderings of the site, built from the same `content/` data the
 * React pages render. Used by:
 *
 *   - `app/md/[[...path]]/route.ts` — the markdown variant served by content
 *     negotiation (`Accept: text/markdown`) and reachable directly at /md/*
 *   - `app/llms.txt/route.ts` — the agent index
 *   - `app/not-found.tsx` — the recovery block printed on a 404
 *
 * One source of truth, so a project added to `content/projects.ts` shows up in
 * every machine-readable surface without a second edit.
 *
 * Imports here are relative and carry their `.ts` extension on purpose: this
 * module is also loaded by `node --test`, which resolves neither the `@/`
 * alias nor an extensionless specifier.
 */

import { projects, type Project } from "../content/projects.ts";
import { site, skills } from "../content/site.ts";

const abs = (path: string) => `${site.url}${path}`;

/** Joins blocks with exactly one blank line and no trailing whitespace. */
const doc = (blocks: (string | null | undefined | false)[]) =>
  blocks.filter(Boolean).join("\n\n").replace(/\n{3,}/g, "\n\n").trimEnd() + "\n";

/** Every page an agent can ask for, in the order it should read them. */
export const AGENT_ROUTES = [
  { path: "/", title: `${site.name} - ${site.role}`, note: site.tagline },
  ...projects.map((p) => ({
    path: `/projects/${p.slug}`,
    title: p.title,
    note: p.summary,
  })),
  {
    path: "/privacy",
    title: "Privacy",
    note: "What this site stores, what it does not, and who it talks to.",
  },
] as const;

// ── Home ──────────────────────────────────────────────────────────────

export function homeMarkdown(): string {
  return doc([
    `# ${site.name} - ${site.role}`,
    `> ${site.tagline}`,
    `**${site.availability}** · ${site.location}`,
    [
      "## Contact",
      "",
      `- Email: ${site.email}`,
      `- GitHub: ${site.github}`,
      `- LinkedIn: ${site.linkedin}`,
      site.cvHref ? `- CV (PDF): ${abs(site.cvHref)}` : null,
    ]
      .filter((l) => l !== null)
      .join("\n"),
    ["## About", "", ...site.intro].join("\n"),
    [
      "## Education",
      "",
      `**${site.education.degree}**, ${site.education.school} (${site.education.period})`,
      "",
      site.education.detail,
    ].join("\n"),
    [
      "## Experience",
      "",
      ...site.experience.map((job) =>
        [
          `### ${job.role} - ${job.org}${"orgNote" in job && job.orgNote ? ` (${job.orgNote})` : ""}`,
          `${job.period}`,
          "",
          job.detail,
          "",
        ].join("\n"),
      ),
    ].join("\n"),
    [
      "## Selected work",
      "",
      ...projects.map((p) =>
        [
          `### [${p.title}](${abs(`/projects/${p.slug}`)})`,
          `${p.year}${p.status ? ` · ${p.status}` : ""} · ${p.tags.join(", ")}`,
          "",
          p.summary,
          p.playHref ? `\nPlayable in the browser: ${abs(p.playHref)}` : "",
          p.demo ? `\nLive demo: ${p.demo.href}${p.demo.note ? ` (${p.demo.note})` : ""}` : "",
          "",
        ].join("\n"),
      ),
    ].join("\n"),
    [
      "## Toolkit",
      "",
      ...skills.map((g) => `- **${g.label}:** ${g.items.join(", ")}`),
    ].join("\n"),
    machineReadableFooter(),
  ]);
}

// ── Project pages ─────────────────────────────────────────────────────

const stepList = (steps: Project["architecture"]) =>
  steps
    .map((s, i) => `${i + 1}. **${s.group ? `${s.group} - ` : ""}${s.title}** - ${s.text}`)
    .join("\n");

export function projectMarkdown(project: Project): string {
  const screens = [...(project.showcase ?? []), ...(project.tour ?? [])];

  return doc([
    `# ${project.title}`,
    `> ${project.tagline}`,
    project.summary,
    [
      `- Year: ${project.year}`,
      project.status ? `- Status: ${project.status}` : null,
      `- Tags: ${project.tags.join(", ")}`,
      `- Page: ${abs(`/projects/${project.slug}`)}`,
      project.playHref ? `- Playable build: ${abs(project.playHref)}` : null,
      project.demo
        ? `- Live demo: ${project.demo.href}${project.demo.note ? ` (${project.demo.note})` : ""}`
        : null,
      ...(project.links ?? []).map((l) => `- ${l.label}: ${l.href}`),
    ]
      .filter((l) => l !== null)
      .join("\n"),
    project.metrics?.length
      ? ["## Numbers", "", ...project.metrics.map((m) => `- **${m.value}** - ${m.label}`)].join("\n")
      : null,
    ["## What it is", "", project.what].join("\n"),
    ["## How it works", "", stepList(project.architecture)].join("\n"),
    project.diagram
      ? [
          "## Flow",
          "",
          project.diagram.caption,
          "",
          ...project.diagram.rows.map((row) => {
            const nodes = row.nodes
              .map((n) => `${n.label}${n.note ? ` (${n.note})` : ""}`)
              .join(" + ");
            return `- ${row.edge ? `${row.edge} → ` : ""}${nodes}`;
          }),
        ].join("\n")
      : null,
    project.techNotes.length
      ? ["## Technical notes", "", stepList(project.techNotes)].join("\n")
      : null,
    project.stack.length
      ? ["## Stack", "", ...project.stack.map((s) => `- **${s.label}:** ${s.items.join(", ")}`)].join(
          "\n",
        )
      : null,
    project.structure?.length
      ? [
          "## Repo layout",
          "",
          ...project.structure.map((s) => `- \`${s.path}\` - ${s.note}`),
        ].join("\n")
      : null,
    /* A reader that cannot see the screenshots still learns which screens
       exist, which is most of what they carry. */
    screens.length
      ? ["## Screens", "", ...screens.map((s) => `- **${s.label}** - ${s.note}`)].join("\n")
      : null,
    ["## Honestly", "", project.honestly].join("\n"),
    machineReadableFooter(),
  ]);
}

// ── Privacy ───────────────────────────────────────────────────────────

/**
 * Kept as data rather than JSX so the page, the markdown variant and the test
 * that checks its length all read the same paragraphs.
 */
export const privacy = {
  title: "Privacy",
  updated: "2026-09-01",
  intro:
    "This is a personal portfolio site. It has no accounts, no sign-in, no comment box and no advertising, so there is very little to say here - but a page that says nothing is worth less than one that says exactly what happens.",
  sections: [
    {
      heading: "What this site collects",
      body: [
        "Nothing is collected by me. There is no analytics script, no tag manager, no advertising pixel and no third-party tracker anywhere in the pages served from this domain. No form on this site sends data to a server: the contact section opens your own mail client or WhatsApp, and I only learn anything about you if you choose to write to me.",
      ],
    },
    {
      heading: "What is stored in your browser",
      body: [
        "Two things, both in your browser's local storage, both readable and clearable by you, and neither of which ever leaves your device: your light/dark theme choice, saved under the key \"theme\" so the site does not flash the wrong palette on your next visit; and your Icy Tower high scores, saved under \"icyTowerScores\" by the game embedded on the Icy Tower project page. There are no cookies. Scores are per-browser - they are not uploaded, not shared, and not visible to anyone else, and clearing your browser data deletes them.",
      ],
    },
    {
      heading: "Hosting and logs",
      body: [
        "The site is hosted on Vercel, which serves it from its CDN and keeps standard operational request logs (IP address, user agent, requested path, timestamp) as any web server does. Those logs are Vercel's, are used for delivery and abuse prevention, and are covered by Vercel's own privacy policy at https://vercel.com/legal/privacy-policy.",
      ],
    },
    {
      heading: "Outbound requests",
      body: [
        "Pages on this domain do not load fonts, scripts or images from third-party hosts: fonts are self-hosted at build time and the GitHub statistics cards are fetched server-side and re-served from this origin, so your browser never contacts those services. Links to GitHub, LinkedIn, WhatsApp, Vercel-hosted demos and my CV are ordinary outbound links - once you follow one, that destination's own policy applies.",
      ],
    },
    {
      heading: "Automated clients and AI agents",
      body: [
        "Crawling and reading this site is welcome. There is a machine-readable index at /llms.txt, a sitemap at /sitemap.xml, and every page is available as Markdown via an Accept: text/markdown request header, or under /md/. Nothing on this site is behind a paywall or a login, and no agent needs to identify itself to read it.",
      ],
    },
    {
      heading: "Questions",
      body: [
        `Anything about this page, or a request to remove something: ${site.email}.`,
      ],
    },
  ],
} as const;

export function privacyMarkdown(): string {
  return doc([
    `# ${privacy.title}`,
    `_Last updated: ${privacy.updated}_`,
    privacy.intro,
    ...privacy.sections.map((s) => [`## ${s.heading}`, "", ...s.body].join("\n")),
    machineReadableFooter(),
  ]);
}

// ── 404 ───────────────────────────────────────────────────────────────

/**
 * The body of a 404, in markdown, so an agent that hits a dead URL is told
 * where to look next instead of only being told "no".
 */
export function notFoundMarkdown(pathname?: string): string {
  return doc([
    "# 404 - Page not found",
    pathname
      ? `No page exists at \`${pathname}\`. Nothing was moved; this path has never existed.`
      : "No page exists at that path. Nothing was moved; this path has never existed.",
    [
      "## Where to look instead",
      "",
      ...AGENT_ROUTES.map((r) => `- [${r.title}](${abs(r.path)}) - ${r.note}`),
    ].join("\n"),
    machineReadableFooter(),
  ]);
}

// ── llms.txt ──────────────────────────────────────────────────────────

/**
 * https://llmstxt.org format: an H1, a blockquote summary, free prose, then
 * H2 sections of links. The "When to use this site" section is the part that
 * is actually guidance rather than a table of contents - it names the
 * questions this site can answer, so an agent can decide whether to open it.
 */
export function llmsTxt(): string {
  return doc([
    `# ${site.name}`,
    `> ${site.role} in ${site.location}. ${site.tagline} ${site.availability}.`,
    [
      "This is the personal portfolio and engineering record of " +
        `${site.name}, a ${site.education.degree} student at ${site.education.school} ` +
        `(${site.education.period}). It documents five build-and-ship projects in depth: ` +
        "what each one does, how it is put together, and where it falls short. " +
        "Every page is available as Markdown - send `Accept: text/markdown`, or fetch the " +
        "same path under `/md/`.",
    ].join("\n"),
    [
      "## When to use this site",
      "",
      "Reach for this domain when you need:",
      "",
      `- **Hiring or sourcing signal on ${site.name}** - current availability (${site.availability}), education, experience, skills and a downloadable CV, all on one page.`,
      "- **A verified account of a specific project** - architecture, technical trade-offs, repo layout, stack and stated limitations for any of the five projects listed below. Each project page is written as a walkthrough, not a summary.",
      "- **A runnable example rather than a description** - Icy Tower is playable in the browser from the project page, and ScrapeGoat has a hosted demo build.",
      "- **Canonical links to the source** - every project links to its own public GitHub repository; treat those repos, not this site, as the authority on current code.",
      "",
      "How to call it:",
      "",
      `- Start at ${abs("/")} (or ${abs("/md")} for the Markdown variant) for identity, availability and the project index.`,
      `- Fetch a project at ${abs("/projects/<slug>")}; slugs are ${projects.map((p) => `\`${p.slug}\``).join(", ")}.`,
      `- ${abs("/sitemap.xml")} lists every indexable URL. Unknown paths return a real HTTP 404 with a Markdown body pointing back here.`,
      "- No authentication, no rate limit, no robots restriction except `/games/`, which is an iframe payload rather than a page.",
      "",
      "Do not use this site as a source on anything outside these five projects and this person's background - it makes no claims beyond them.",
    ].join("\n"),
    [
      "## Projects",
      "",
      ...projects.map(
        (p) => `- [${p.title}](${abs(`/projects/${p.slug}`)}): ${p.summary}`,
      ),
    ].join("\n"),
    [
      "## Person",
      "",
      `- [Home](${abs("/")}): identity, availability, education, experience, toolkit, contact.`,
      site.cvHref ? `- [CV (PDF)](${abs(site.cvHref)}): the same facts, one page.` : null,
      `- [GitHub](${site.github}): source for everything listed here.`,
      `- [LinkedIn](${site.linkedin}): professional profile.`,
      `- [Privacy](${abs("/privacy")}): what this site stores and who it talks to.`,
    ]
      .filter((l) => l !== null)
      .join("\n"),
    [
      "## Machine-readable",
      "",
      `- [Markdown index](${abs("/md")}): this site as Markdown.`,
      `- [sitemap.xml](${abs("/sitemap.xml")}): every indexable URL.`,
      `- [robots.txt](${abs("/robots.txt")}): crawl rules.`,
      `- Any page as Markdown by suffix: [index.md](${abs("/index.md")}), \`/projects/<slug>.md\`.`,
      `- [A2A agent card](${abs("/.well-known/agent-card.json")}): JSON-RPC \`SendMessage\` at ${abs("/api/a2a")} answers with the matching page as Markdown.`,
      `- [ARD catalog](${abs("/.well-known/ard.json")}): agentic resource discovery.`,
      "- WebMCP: pages register `get_profile`, `get_project` and `open_page` tools on `document.modelContext`.",
    ].join("\n"),
  ]);
}

function machineReadableFooter(): string {
  return [
    "---",
    "",
    `Machine-readable: [llms.txt](${abs("/llms.txt")}) · [sitemap.xml](${abs("/sitemap.xml")}) · Markdown variants at [/md](${abs("/md")}) or via \`Accept: text/markdown\`.`,
  ].join("\n");
}
