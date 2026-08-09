import { site } from "@/content/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p className="font-mono text-xs text-muted">
          © {new Date().getFullYear()} {site.name}
        </p>
        <div className="flex items-center gap-5">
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
        </div>
      </div>
    </footer>
  );
}
