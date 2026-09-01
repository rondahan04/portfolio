import Link from "next/link";
import { AGENT_ROUTES, notFoundMarkdown } from "@/lib/agent-content";

/**
 * Next serves this with a real HTTP 404, which is the half that matters to a
 * crawler. The other half is recovery: a dead end that only says "not found"
 * makes a person press back and an agent give up, so this lists every page
 * that does exist and prints the same list as Markdown for a client that
 * arrived without an `Accept: text/markdown` header to negotiate with.
 */

export default function NotFound() {
  const markdown = notFoundMarkdown();

  return (
    <div className="mx-auto flex max-w-3xl flex-col items-start px-5 py-28 sm:px-8 sm:py-36">
      <p className="font-mono text-sm text-accent">404</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-4 leading-relaxed text-muted-strong">
        That link doesn&apos;t point anywhere. Everything on this site is one of
        these:
      </p>

      <ul className="mt-8 w-full space-y-3 border-t border-border pt-8">
        {AGENT_ROUTES.map((route) => (
          <li key={route.path}>
            <Link
              href={route.path}
              className="font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
            >
              {route.title}
            </Link>
            <span className="block text-sm leading-relaxed text-muted">
              {route.note}
            </span>
          </li>
        ))}
      </ul>

      <p className="mt-8 text-sm text-muted">
        Machine-readable:{" "}
        <a href="/llms.txt" className="underline underline-offset-4 hover:text-foreground">
          /llms.txt
        </a>{" "}
        ·{" "}
        <a href="/sitemap.xml" className="underline underline-offset-4 hover:text-foreground">
          /sitemap.xml
        </a>{" "}
        · Markdown at{" "}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages --
            /md is a route handler serving text/markdown, not a page. A
            next/link client transition would try to render it as one. */}
        <a href="/md" className="underline underline-offset-4 hover:text-foreground">
          /md
        </a>
      </p>

      {/* The same body as Markdown. Not shown to readers - it exists so a
          client that fetched this URL with a browser-shaped Accept header
          still gets a parseable recovery route out of the response. */}
      <pre hidden data-agent-markdown>
        {markdown}
      </pre>

      <Link
        href="/"
        className="mt-10 rounded-lg bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
      >
        Back home
      </Link>
    </div>
  );
}
