import { PhoneFrame, ScreenCaption } from "@/components/phone-frame";
import type { Screen } from "@/content/projects";

/**
 * The rest of the app, as a horizontal strip of framed screens.
 *
 * Deliberately CSS-only - `overflow-x-auto` plus scroll snapping. The home
 * page already owns the one interactive rack on this site (coverflow, with
 * pointer capture, velocity carry and a wheel listener); a tour of stills does
 * not need any of that, and native scrolling is what a trackpad, a touchscreen
 * and a screen reader all already understand.
 *
 * The region is focusable and labelled so a keyboard can reach it and scroll
 * it with the arrow keys, which a plain overflow container does not allow.
 */
export function ScreenTour({ screens }: { screens: Screen[] }) {
  return (
    <div className="relative">
      <div
        role="region"
        aria-label="More screens from the app"
        tabIndex={0}
        className="-mx-5 overflow-x-auto px-5 pb-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:-mx-2 sm:px-2"
      >
        <ul className="flex snap-x snap-mandatory gap-4 sm:gap-5">
          {screens.map((screen) => (
            <li key={screen.light} className="w-[56%] shrink-0 snap-start sm:w-[13.5rem]">
              <figure>
                <PhoneFrame screen={screen} sizes="(max-width: 639px) 56vw, 216px" />
                <ScreenCaption screen={screen} />
              </figure>
            </li>
          ))}
        </ul>
      </div>
      {/* Tells the eye the row continues past the edge. Purely decorative, and
          it sits outside the scroller so it does not move with the content. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-background to-transparent"
      />
    </div>
  );
}
