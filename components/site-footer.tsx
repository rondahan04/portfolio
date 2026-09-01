import Link from "next/link";
import { site } from "@/content/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p className="font-mono text-xs text-muted">
          © {new Date().getFullYear()} {site.name}
        </p>
        {/* Must wrap: three links (email, github, linkedin) do not fit one
            390px row, and without this the footer pushed the whole document
            to 470px and gave the page a horizontal scrollbar. */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          {/* Padding + negative margin grows the tap target to 44px without
              changing the footer's visual spacing. These were 16px tall. */}
          <a
            href={`mailto:${site.email}`}
            className="-my-3 flex min-h-11 items-center py-3 font-mono text-xs text-muted transition-colors hover:text-foreground"
          >
            {site.email}
          </a>
          <a
            href={site.github}
            target="_blank"
            rel="noreferrer noopener"
            className="-my-3 flex min-h-11 items-center py-3 font-mono text-xs text-muted transition-colors hover:text-foreground"
          >
            github/{site.githubHandle}
          </a>
          <a
            href={site.linkedin}
            target="_blank"
            rel="noreferrer noopener"
            className="-my-3 flex min-h-11 items-center py-3 font-mono text-xs text-muted transition-colors hover:text-foreground"
          >
            linkedin/{site.linkedinHandle}
          </a>
          {/* A privacy page nobody links to is a page nobody - person or
              crawler - finds. This is the one place on every page it can sit
              without competing with the work. */}
          <Link
            href="/privacy"
            className="-my-3 flex min-h-11 items-center py-3 font-mono text-xs text-muted transition-colors hover:text-foreground"
          >
            privacy
          </Link>
        </div>
      </div>
    </footer>
  );
}
