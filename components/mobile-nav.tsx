"use client";

import Link from "next/link";
import { useRef } from "react";
import { Menu, X } from "lucide-react";

/**
 * The section links below md, as a <details> disclosure: works before
 * hydration, keyboard and screen-reader friendly with no state of its own.
 * The one thing it cannot do natively is close after a same-page hash jump,
 * so a link click closes it.
 */
export function MobileNav({
  items,
}: {
  items: { label: string; href: string }[];
}) {
  const ref = useRef<HTMLDetailsElement>(null);

  return (
    <details ref={ref} className="group relative md:hidden">
      <summary
        aria-label="Menu"
        className="-ml-2 flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-lg text-muted transition-colors hover:text-foreground [&::-webkit-details-marker]:hidden"
      >
        <Menu className="h-5 w-5 group-open:hidden" aria-hidden="true" />
        <X className="hidden h-5 w-5 group-open:block" aria-hidden="true" />
      </summary>
      <nav
        aria-label="Primary"
        className="absolute left-0 top-12 w-48 rounded-xl border border-border bg-surface p-1.5 shadow-xl shadow-black/20"
      >
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => ref.current?.removeAttribute("open")}
            className="flex min-h-11 items-center rounded-lg px-3 text-sm text-muted-strong transition-colors hover:bg-surface-2 hover:text-foreground"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </details>
  );
}
