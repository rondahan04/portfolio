import { site } from "@/content/site";

export function SiteFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p className="font-mono text-xs text-muted">
          © {new Date().getFullYear()} {site.name}
        </p>
        <div className="flex items-center gap-5">
          <a
            href={`mailto:${site.email}`}
            className="font-mono text-xs text-muted transition-colors hover:text-foreground"
          >
            {site.email}
          </a>
          <a
            href={site.github}
            target="_blank"
            rel="noreferrer noopener"
            className="font-mono text-xs text-muted transition-colors hover:text-foreground"
          >
            github/{site.githubHandle}
          </a>
        </div>
      </div>
    </footer>
  );
}
