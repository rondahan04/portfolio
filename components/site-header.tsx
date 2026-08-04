import Link from "next/link";
import { site } from "@/content/site";
import { ThemeToggle } from "@/components/theme-toggle";

const nav = [
  { label: "Work", href: "/#work" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/75 backdrop-blur-md">
      {/* Tighter gutter on the narrowest phones: at 320px the logo, three nav
          links and the 44px toggle need every pixel. */}
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-3 sm:px-5 md:px-8">
        <Link
          href="/"
          className="flex min-h-11 items-center font-mono text-sm font-medium tracking-tight text-foreground transition-colors hover:text-accent lg:min-h-0"
        >
          {site.name.toLowerCase().replace(" ", "")}
          <span className="text-accent">.</span>
        </Link>

        <nav className="flex items-center gap-0.5 sm:gap-1 lg:gap-2">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              // 44px tall on touch so the tap target clears the minimum. The
              // header bar stays 56px, so this changes hit area, not layout.
              className="flex min-h-11 items-center rounded-md px-2 text-sm sm:px-2.5 lg:px-3 text-muted transition-colors hover:text-foreground lg:min-h-0 lg:py-1.5"
            >
              {item.label}
            </Link>
          ))}
          <a
            href={site.github}
            target="_blank"
            rel="noreferrer noopener"
            // Hidden on the narrowest screens so the nav plus the theme toggle
            // still fit. Still reachable from the footer.
            className="ml-1 hidden min-h-11 rounded-md border border-border px-2.5 text-sm text-muted transition-colors hover:border-border-strong hover:text-foreground sm:inline-flex sm:items-center sm:px-3 lg:min-h-0 lg:py-1.5"
          >
            GitHub
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
