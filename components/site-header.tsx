import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { site } from "@/content/site";
import { ThemeToggle } from "@/components/theme-toggle";
import { MobileNav } from "@/components/mobile-nav";

export const nav = [
  { label: "Home", href: "/#top" },
  { label: "About", href: "/#about" },
  { label: "Skills", href: "/#skills" },
  { label: "Projects", href: "/#work" },
  { label: "Contact", href: "/#contact" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-1">
          {/* Menu button sits left of the logo on narrow screens. */}
          <MobileNav items={nav} />
          <Link
            href="/"
            className="flex min-h-11 items-center gap-2 text-[1.05rem] font-semibold tracking-tight text-foreground lg:min-h-0"
          >
            <span className="font-mono text-accent" aria-hidden="true">
              &lt;/&gt;
            </span>
            {site.name.toLowerCase().replace(" ", "")}
          </Link>
        </div>

        {/* Five links fit from md up. Below that they move into MobileNav;
            every section is also one scroll away. */}
        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-1.5 text-sm text-muted transition-colors hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <a
            href={`mailto:${site.email}`}
            className="bg-accent-gradient inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3.5 text-sm font-medium text-on-accent transition-opacity hover:opacity-90 sm:px-4"
          >
            Hire me
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
