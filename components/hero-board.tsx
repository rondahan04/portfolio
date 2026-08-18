"use client";

import { useSyncExternalStore } from "react";
import { TextFlippingBoard } from "@/components/ui/text-flipping-board";

/** The board is 22 columns wide, so each line has to fit inside that. */
const BOARD_TEXT = "RON DAHAN\nSOFTWARE DEVELOPER";

/* Two reasons to skip the board, both read from the same store because the
   answer either way is "render the words as plain text".

   Motion: the site's reduced-motion rule only flattens CSS transitions, and
   every flap here is JS-driven, so this has to opt out itself.

   Width: cell size is viewport width ÷ 22, which puts the headline at ~8px on
   a 390px phone — smaller than the availability chip above it. The first
   screen has to answer "who is this" at a glance, so narrow viewports get the
   name at full size instead of a board they have to squint at. */
const FALLBACK = "(prefers-reduced-motion: reduce), (max-width: 639px)";

function subscribeToFallback(onChange: () => void) {
  const query = window.matchMedia(FALLBACK);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

const needsFallback = () => window.matchMedia(FALLBACK).matches;

/* No matchMedia on the server, and no viewport width either. Rendering the
   plain headline is the safe server answer: it is the readable one, and
   useSyncExternalStore swaps in the board right after hydration for the
   clients that qualify. */
const needsFallbackOnServer = () => true;

/**
 * The hero headline, as a split-flap departure board.
 *
 * The board is decorative: it paints one character per cell across 44 divs,
 * which is meaningless to a screen reader and unreadable to a crawler. The
 * real heading is a visually-hidden <h1> the caller renders, so the document
 * still carries "Ron Dahan — Software Developer" as text either way.
 */
export function HeroBoard() {
  const fallback = useSyncExternalStore(
    subscribeToFallback,
    needsFallback,
    needsFallbackOnServer,
  );

  if (fallback) {
    return (
      <p
        aria-hidden="true"
        className="text-[clamp(2.75rem,10vw,7rem)] font-semibold leading-[0.94] tracking-[-0.04em]"
      >
        Ron Dahan
        <span className="mt-3 block text-[clamp(1.15rem,2.6vw,1.6rem)] font-medium tracking-[-0.01em] text-muted">
          Software Developer
        </span>
      </p>
    );
  }

  return (
    <div aria-hidden="true">
      {/* The board centres itself and caps at 3xl by default. It runs the
          full width of the hero column here instead, left-aligned on the same
          gutter as everything below it. Two rows rather than the stock six is
          what pays for the extra width: at 22 columns the cells stay large
          without the four blank rows pushing the work grid off the screen. */}
      <TextFlippingBoard
        text={BOARD_TEXT}
        rowCount={2}
        className="mx-0 max-w-none"
      />
    </div>
  );
}
