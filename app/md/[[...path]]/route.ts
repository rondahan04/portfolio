import { getProject } from "@/content/projects";
import {
  developersMarkdown,
  homeMarkdown,
  notFoundMarkdown,
  privacyMarkdown,
  projectMarkdown,
} from "@/lib/agent-content";
import { MARKDOWN_TYPE } from "@/lib/content-negotiation";

/**
 * The Markdown representation of every page.
 *
 * Two ways in, one implementation:
 *   - content negotiation — `proxy.ts` rewrites a request carrying
 *     `Accept: text/markdown` here, so the agent's URL never changes and the
 *     response is the negotiated variant of the page it asked for;
 *   - directly, at /md/<same path>, for clients that would rather ask for the
 *     Markdown by URL than by header.
 *
 * `Vary: Accept` is set on both, because the same URL can answer with HTML.
 */

const headers = (extra?: Record<string, string>) => ({
  "Content-Type": MARKDOWN_TYPE,
  // Without this a CDN can hand the cached HTML to an agent that asked for
  // Markdown, or the reverse, depending on which variant landed in cache first.
  Vary: "Accept, Accept-Encoding",
  ...extra,
});

export async function GET(
  _request: Request,
  ctx: { params: Promise<{ path?: string[] }> },
): Promise<Response> {
  const { path } = await ctx.params;
  const segments = (path ?? []).filter(Boolean);
  const pathname = `/${segments.join("/")}`;

  const body = render(segments);
  if (body === null) {
    return new Response(notFoundMarkdown(pathname), {
      status: 404,
      headers: headers(),
    });
  }

  return new Response(body, { status: 200, headers: headers() });
}

function render(segments: string[]): string | null {
  if (segments.length === 0) return homeMarkdown();

  // /about and /contact are sections of the home page, and redirect to its
  // anchors in HTML. There is no anchor to jump to in Markdown, so both hand
  // back the whole document rather than 404ing on a URL that does resolve.
  if (segments.length === 1 && ["about", "contact"].includes(segments[0])) {
    return homeMarkdown();
  }

  if (segments.length === 1 && segments[0] === "privacy") return privacyMarkdown();
  if (segments.length === 1 && segments[0] === "developers") return developersMarkdown();

  if (segments.length === 2 && segments[0] === "projects") {
    const project = getProject(segments[1]);
    return project ? projectMarkdown(project) : null;
  }

  return null;
}
