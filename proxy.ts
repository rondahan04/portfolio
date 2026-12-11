import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  isUnacceptable,
  MARKDOWN_TYPE,
  prefersMarkdown,
  SUPPORTED_TYPES,
} from "@/lib/content-negotiation";

/**
 * Content negotiation for agents (https://acceptmarkdown.com).
 *
 * A request that asks for `text/markdown` is rewritten onto /md/<same path>,
 * which renders the page from `content/` as Markdown. The URL the client sees
 * does not change - it is the same resource in a different representation.
 * Everything else falls through to the normal HTML render.
 *
 * `Vary: Accept` is what keeps a CDN from handing one variant to a client that
 * asked for the other. It is set in `next.config.ts` rather than here: the
 * framework overwrites the Vary on a rendered page, so anything set on the
 * pass-through response is lost by the time it reaches the wire.
 */

export const config = {
  matcher: [
    // Page routes only. Excludes framework assets, the SVG proxy, the raw game
    // frame, and anything with a file extension - /sitemap.xml, /robots.txt,
    // /llms.txt and /ron-dahan-cv.pdf already serve a single correct type and
    // have nothing to negotiate.
    // `md(?:/|$)`: /md itself is already the Markdown home, and without the
    // `$` arm a bare /md asking for Markdown was rewritten to /md/md (404).
    "/((?!_next/|api/|github/|games/|md(?:/|$)|.*\\.).*)",
  ],
};

export function proxy(request: NextRequest): NextResponse | undefined {
  const accept = request.headers.get("accept");

  // RSC payload requests are Next's own client-side navigation. They carry
  // their own Accept and must never be answered with Markdown.
  const isRsc = request.headers.has("rsc") || request.headers.has("next-router-prefetch");

  if (!isRsc && isUnacceptable(accept)) {
    return new NextResponse(
      `# 406 Not Acceptable\n\nThis URL can be served as ${SUPPORTED_TYPES.join(", ")}.\nNone of those satisfy the request's Accept header.\n`,
      {
        status: 406,
        headers: {
          "Content-Type": MARKDOWN_TYPE,
          Vary: "Accept, Accept-Encoding",
        },
      },
    );
  }

  if (!isRsc && prefersMarkdown(accept)) {
    const { pathname, search } = request.nextUrl;
    const url = request.nextUrl.clone();
    url.pathname = pathname === "/" ? "/md" : `/md${pathname.replace(/\/$/, "")}`;
    url.search = search;
    return NextResponse.rewrite(url);
  }

  // Deliberately returns nothing rather than NextResponse.next(): building a
  // response here replaces the one the framework already assembled.
  return undefined;
}
