/**
 * Discovery documents for agents that look for a machine endpoint rather than
 * a page: the A2A agent card, the ARD catalog that points at it, and the
 * answer the A2A endpoint gives.
 *
 *   - `app/.well-known/agent-card.json/route.ts` - A2A v1.0 agent card
 *   - `app/.well-known/ard.json/route.ts` - Agentic Resource Discovery catalog
 *   - `app/api/a2a/route.ts` - the JSON-RPC endpoint the card advertises
 *
 * The "agent" is deliberately plain: it hands back the Markdown page that
 * best matches the question. No model, no state, nothing it can be talked
 * into - it only ever returns content that is already public on the site.
 *
 * Relative `.ts` imports for the same reason as agent-content.ts: the unit
 * tests load this module under `node --test`.
 */

import { projects } from "../content/projects.ts";
import { site } from "../content/site.ts";
import { homeMarkdown, projectMarkdown } from "./agent-content.ts";

const abs = (path: string) => `${site.url}${path}`;
const host = new URL(site.url).hostname.replace(/^www\./, "");

export const A2A_PATH = "/api/a2a";
export const AGENT_CARD_PATH = "/.well-known/agent-card.json";

export function agentCard() {
  return {
    name: `${site.name} portfolio guide`,
    description: `Answers questions about ${site.name} (${site.role}) and the projects on ${host} by returning the matching page as Markdown.`,
    supportedInterfaces: [
      { url: abs(A2A_PATH), protocolBinding: "JSONRPC", protocolVersion: "1.0" },
    ],
    provider: { organization: site.name, url: site.url },
    version: "1.0.0",
    documentationUrl: abs("/llms.txt"),
    capabilities: { streaming: false, pushNotifications: false },
    defaultInputModes: ["text/plain"],
    defaultOutputModes: ["text/markdown"],
    skills: [
      {
        id: "profile",
        name: "Profile",
        description: `Who ${site.name} is: availability, education, experience, toolkit and contact links.`,
        tags: ["portfolio", "resume", "hiring", "contact"],
        examples: [`Who is ${site.name}?`, `Is ${site.name} available for work?`],
      },
      {
        id: "project",
        name: "Project walkthrough",
        description:
          "Architecture, stack, trade-offs and limitations of one project. Name the project in the message.",
        tags: ["projects", "architecture", ...projects.map((p) => p.slug)],
        examples: projects.slice(0, 2).map((p) => `How does ${p.title} work?`),
      },
    ],
  };
}

export function ardCatalog() {
  return {
    entries: [
      {
        identifier: `urn:air:${host}:portfolio-guide`,
        displayName: `${site.name} portfolio guide`,
        type: "application/a2a-agent-card+json",
        url: abs(AGENT_CARD_PATH),
        description: agentCard().description,
        tags: ["portfolio", "software-engineer", "projects"],
        representativeQueries: [
          `Is ${site.name} available for work?`,
          `How does ${projects[0].title} work?`,
          `What has ${site.name} built with Python?`,
        ],
      },
    ],
  };
}

const words = (s: string) => s.toLowerCase().match(/[a-z0-9]+/g) ?? [];

/**
 * The project the question names, or null. Matches on slug, title and tag
 * words; the best overlap wins so "icy tower genetic algorithm" picks Icy
 * Tower even though other projects share a tag.
 */
export function matchProject(question: string) {
  const asked = new Set(words(question));
  let best: { score: number; project: (typeof projects)[number] } | null = null;
  for (const project of projects) {
    const terms = new Set([
      ...words(project.slug),
      ...words(project.title),
      ...project.tags.flatMap(words),
    ]);
    let score = 0;
    for (const t of terms) if (t.length > 2 && asked.has(t)) score++;
    if (score > 0 && (!best || score > best.score)) best = { score, project };
  }
  return best?.project ?? null;
}

/** The Markdown an A2A message gets back. */
export function a2aAnswer(question: string): string {
  const project = matchProject(question);
  return project ? projectMarkdown(project) : homeMarkdown();
}
