import { llmsTxt } from "@/lib/agent-content";

/**
 * https://llmstxt.org — the index an agent reads first: who this is, when to
 * reach for this domain, and where every page lives. Built from `content/`,
 * so a new project appears here without a second edit.
 *
 * Served as text/markdown because that is what it is; `charset` is explicit so
 * a client does not have to guess.
 */
export const dynamic = "force-static";

export function GET(): Response {
  return new Response(llmsTxt(), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
