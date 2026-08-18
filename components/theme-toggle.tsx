"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

/* The attribute on <html> is the single source of truth for the theme: the
   boot script writes it, the toggle writes it, and CSS reads it. Subscribing
   to it directly means the label can never drift out of sync with the palette,
   even if something else changes the theme. */
function subscribeToTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

const getTheme = (): "light" | "dark" =>
  document.documentElement.dataset.theme === "light" ? "light" : "dark";

/* No DOM on the server. Dark matches the bare :root default, so the markup
   React renders there lines up with what an unstyled boot would produce. */
const getServerTheme = (): "light" | "dark" => "dark";

/**
 * Light/dark switch.
 *
 * Both icons are always in the DOM and CSS decides which one shows (a blur +
 * scale cross-fade in a shared grid cell), keyed off the `data-theme`
 * attribute the boot script already set. That avoids the usual
 * two failure modes: a hydration mismatch from rendering the icon out of React
 * state the server can't know, and a flash of the wrong icon while waiting for
 * a mount effect.
 *
 * The only thing React state is used for here is the accessible label, which
 * starts neutral and sharpens once we can actually read the DOM.
 */
export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeToTheme, getTheme, getServerTheme);
  const next = theme === "light" ? "dark" : "light";

  /* The boot script sets data-theme after the icons already have a computed
     style, so a transition that is live on first paint plays the swap as a
     page-load animation. Arming it one commit after hydration means the
     cross-fade only ever runs on a real click. */
  const icons = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    icons.current?.setAttribute("data-animated", "");
  }, []);

  const toggle = () => {
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Private mode or storage disabled. The theme still applies for this
      // page view, it just will not be remembered.
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      // 44px square on touch, tighter on desktop where a cursor is precise.
      className="flex h-11 w-11 items-center justify-center rounded-md border border-border text-muted transition-colors hover:border-border-strong hover:text-foreground lg:h-8 lg:w-8"
    >
      {/* Both icons live in one grid cell so they cross-fade in place. */}
      <span ref={icons} className="theme-icon-swap">
        {/* Sun: shown in dark mode, because it's the thing you'd switch to. */}
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="theme-icon-sun h-4 w-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>

        {/* Moon: shown in light mode. */}
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="theme-icon-moon h-4 w-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" />
        </svg>
      </span>
    </button>
  );
}
