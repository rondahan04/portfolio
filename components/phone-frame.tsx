import Image from "next/image";
import type { Screen } from "@/content/projects";

/* Captured on an iPhone 17 Pro simulator (1206x2622) and stored at 620px
   wide, which is 2x the largest size the page ever renders them at. */
const WIDTH = 620;
const HEIGHT = 1348;

/**
 * One app screen inside a handset-shaped frame.
 *
 * Both app themes ship, and the visible one follows the site's own toggle:
 * `dark:` is mapped to `:root[data-theme="dark"]` in `globals.css`, so this is
 * two images and a class rather than any client JS - which is what keeps the
 * right one painted on the first frame instead of swapping after hydration.
 *
 * The cost is real and measured: a `display: none` image is still fetched
 * (Chrome only defers it for being out of the viewport, not for being hidden),
 * so a screen in view costs both files - about 90KB the pair at this size.
 * Lazy loading still bounds it to the screens a reader actually reaches.
 *
 * The dark copy is the same screen, so it carries no alt text of its own -
 * same reasoning as the light/dark GitHub stats cards.
 */
export function PhoneFrame({ screen, sizes }: { screen: Screen; sizes: string }) {
  return (
    <div className="rounded-[1.9rem] border border-border-strong bg-surface-2 p-[3px] shadow-[0_18px_40px_-24px_rgba(0,0,0,0.55)] sm:rounded-[2.2rem]">
      <div className="overflow-hidden rounded-[1.65rem] bg-surface sm:rounded-[1.95rem]">
        <Image
          src={screen.light}
          alt={screen.alt}
          width={WIDTH}
          height={HEIGHT}
          sizes={sizes}
          className="block h-auto w-full dark:hidden"
        />
        <Image
          src={screen.dark}
          alt=""
          aria-hidden="true"
          width={WIDTH}
          height={HEIGHT}
          sizes={sizes}
          className="hidden h-auto w-full dark:block"
        />
      </div>
    </div>
  );
}

/** Label + one line, used under a phone in both the showcase and the tour. */
export function ScreenCaption({ screen }: { screen: Screen }) {
  return (
    <figcaption className="mt-3 sm:mt-4">
      <p className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-accent">
        {screen.label}
      </p>
      <p className="mt-1 text-[0.8rem] leading-snug text-muted sm:text-sm">{screen.note}</p>
    </figcaption>
  );
}
