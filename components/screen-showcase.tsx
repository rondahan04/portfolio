import { PhoneFrame, ScreenCaption } from "@/components/phone-frame";
import type { Screen } from "@/content/projects";

/**
 * The three screens that carry the project, framed as handsets under the page
 * header. For a phone app this is the fastest possible answer to "what is it" -
 * it comes before the first paragraph on purpose.
 *
 * One DOM for both layouts: a snapping scroll strip on a phone, where three
 * side-by-side would render at ~110px and be unreadable, and a row on anything
 * wider. The middle phone sits slightly higher there, which is the arrangement
 * an app page has used since the first App Store screenshots.
 */
export function ScreenShowcase({ screens }: { screens: Screen[] }) {
  return (
    <ul
      className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-5 sm:overflow-visible sm:px-0"
      /* The strip only scrolls where it is a strip. */
      style={{ scrollbarWidth: "none" }}
    >
      {screens.map((screen, i) => (
        <li key={screen.light} className="w-[58%] shrink-0 snap-start sm:w-auto">
          <figure>
            {/* The middle phone is raised, the way an app page has arranged
                three screenshots since the first App Store listing. Padding,
                not margin, puts the caption back on the shared baseline - a
                bottom margin here collapses with the caption's own top margin
                and gives back only the difference. */}
            <div className={i === 1 ? "sm:-mt-6 sm:pb-6" : ""}>
              <PhoneFrame screen={screen} sizes="(max-width: 639px) 58vw, 240px" />
            </div>
            <ScreenCaption screen={screen} />
          </figure>
        </li>
      ))}
    </ul>
  );
}
