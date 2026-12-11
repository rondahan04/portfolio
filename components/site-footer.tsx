import Link from "next/link";
import { site } from "@/content/site";

export function SiteFooter() {
  return (
    <footer className="relative z-[1] border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p className="text-xs text-muted">
          © {new Date().getFullYear()} {site.name}. All rights reserved.
        </p>
        {/* Must wrap: at 390px the links do not fit one row. Padding plus a
            negative margin keeps each tap target 44px tall. */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <a
            href={site.github}
            target="_blank"
            rel="noreferrer noopener"
            className="-my-3 flex min-h-11 items-center py-3 text-xs text-muted transition-colors hover:text-accent"
          >
            github/{site.githubHandle}
          </a>
          <a
            href={site.linkedin}
            target="_blank"
            rel="noreferrer noopener"
            className="-my-3 flex min-h-11 items-center py-3 text-xs text-muted transition-colors hover:text-accent"
          >
            linkedin/{site.linkedinHandle}
          </a>
          <Link
            href="/developers"
            className="-my-3 flex min-h-11 items-center py-3 text-xs text-muted transition-colors hover:text-accent"
          >
            Developers
          </Link>
          {/* A privacy page nobody links to is a page nobody finds. */}
          <Link
            href="/privacy"
            className="-my-3 flex min-h-11 items-center py-3 text-xs text-muted transition-colors hover:text-accent"
          >
            Privacy
          </Link>
          <p className="text-xs text-muted">
            Built with Next.js by <span className="text-accent">Ron</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
