"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";

const useIsoLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

export interface CoverflowSlide {
  src: string;
  alt: string;
  title?: string;
  subtitle?: string;
  meta?: { label: string; value: string }[];
  /** Makes the card a link. Local additon — see the note on `onActivate`. */
  href?: string;
  /** Cards crop to a square by default; `contain` suits logos and diagrams. */
  fit?: "cover" | "contain";
}

export interface CoverflowCarouselProps {
  slides: CoverflowSlide[];
  /** Degrees the first neighbour tilts. */
  rotate?: number;
  /** How far the first neighbour recedes, as a fraction of card width. */
  depth?: number;
  /** Viewer distance as a multiple of card width — smaller is a wider lens. */
  perspective?: number;
  /** Exponent on distance. Below 1 the rake eases off as cards travel out. */
  falloff?: number;
  /** Opacity lost per step from the centre. */
  fade?: number;
  /** Any CSS length. Everything else is derived from it, so the rake scales. */
  cardWidth?: string;
  /** Space between cards, as a fraction of card width. */
  gap?: number;
  loop?: boolean;
  showCaption?: boolean;
  showPagination?: boolean;
  showNavigation?: boolean;
  /** Names the carousel for assistive tech. */
  label?: string;
  className?: string;
  cardClassName?: string;
  /**
   * Local addition. Called when a card is clicked or activated by keyboard.
   *
   * A click that follows a drag is swallowed: the frame is a drag surface, so
   * every throw ends in a click event the browser would otherwise deliver to
   * whichever card happened to be under the cursor.
   */
  onActivate?: (slide: CoverflowSlide, index: number) => void;
}

/** Pixels of pointer travel after which a press stops counting as a click. */
const DRAG_SLOP = 6;

/** Quiet gap after the last wheel delta before snapping — long enough that a
    trackpad flick reads as one gesture, short enough the next one isn't delayed. */
const WHEEL_IDLE_MS = 160;

export function CoverflowCarousel({
  slides,
  rotate = 44,
  depth = 0.6,
  perspective = 3,
  falloff = 0.56,
  fade = 0.1,
  cardWidth = "clamp(148px, 22vw, 260px)",
  gap = 0.05,
  loop = true,
  showCaption = false,
  showPagination = false,
  showNavigation = false,
  label = "Cover carousel",
  className,
  cardClassName,
  onActivate,
}: CoverflowCarouselProps) {
  const count = slides.length;

  const frameRef = React.useRef<HTMLDivElement>(null);
  const cardRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  /** Fractional card index at the centre. The single source of truth. */
  const posRef = React.useRef(0);
  /** Where the current settle is headed. Stepping off `pos` instead would
      swallow a keypress that lands mid-flight, before the round-off moves. */
  const targetRef = React.useRef(0);
  const widthRef = React.useRef(0);
  const rafRef = React.useRef<number | null>(null);
  const dragRef = React.useRef<{
    id: number;
    x: number;
    pos: number;
    v: number;
    t: number;
  } | null>(null);
  /** Set once a press travels past the slop, cleared on the next press. */
  const draggedRef = React.useRef(false);

  const [selected, setSelected] = React.useState(0);

  /** Nearest whole card, folded back into 0..count-1. */
  const indexAt = React.useCallback(
    (pos: number) => ((Math.round(pos) % count) + count) % count,
    [count],
  );

  // Paint straight to the DOM. Sixty state updates a second would re-render
  // every card for numbers React never needs to see.
  const paint = React.useCallback(() => {
    const width = widthRef.current;
    if (!width) return;
    const pitch = width * (1 + gap);
    const pos = posRef.current;

    cardRefs.current.forEach((card, index) => {
      if (!card) return;

      // Fold the distance into the shorter way round the ring. This is the
      // whole looping mechanism — no cloned nodes, no shuffling the DOM.
      let offset = index - pos;
      if (loop) {
        offset = ((offset % count) + count) % count;
        if (offset > count / 2) offset -= count;
      }

      const distance = Math.abs(offset);
      // Both the tilt and the recession ease off as cards travel out —
      // doubling the distance adds only about half again as much of each.
      // A linear ramp folds the second card shut; this keeps it readable.
      const ramp = Math.pow(distance, falloff);
      // Capped short of edge-on so a far card never turns its back.
      const tilt = Math.min(rotate * ramp, 82) * Math.sign(offset);

      card.style.transform =
        `translateX(calc(-50% + ${offset * pitch}px)) ` +
        `translateZ(${-depth * width * ramp}px) rotateY(${-tilt}deg)`;

      // A card is teleported across the ring at exactly half a turn out, so it
      // has to be gone by then or the jump is visible.
      const edge = loop ? Math.min(1, Math.max(0, count / 2 - distance)) : 1;
      card.style.opacity = String(Math.max(0, 1 - fade * distance) * edge);
      card.style.zIndex = String(100 - Math.round(distance));
    });
  }, [count, depth, fade, falloff, gap, loop, rotate]);

  const settle = React.useCallback(
    (target: number) => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      targetRef.current = target;
      setSelected(indexAt(target));

      const step = () => {
        const remaining = target - posRef.current;
        if (Math.abs(remaining) < 0.0004) {
          posRef.current = target;
          paint();
          rafRef.current = null;
          return;
        }
        // ponytail: exponential ease-out, not a spring. Swap in a spring only
        // if the settle needs overshoot.
        posRef.current += remaining * 0.16;
        paint();
        rafRef.current = requestAnimationFrame(step);
      };
      rafRef.current = requestAnimationFrame(step);
    },
    [indexAt, paint],
  );

  const clamp = React.useCallback(
    (pos: number) => (loop ? pos : Math.max(0, Math.min(count - 1, pos))),
    [count, loop],
  );

  const goTo = React.useCallback(
    (index: number) => {
      // Take the shorter way round rather than unwinding the whole ring.
      const target = loop
        ? index + Math.round((targetRef.current - index) / count) * count
        : index;
      settle(clamp(target));
    },
    [clamp, count, loop, settle],
  );

  const nudge = React.useCallback(
    (by: number) => settle(clamp(Math.round(targetRef.current) + by)),
    [clamp, settle],
  );

  const settleRef = React.useRef(settle);
  const clampRef = React.useRef(clamp);
  const indexAtRef = React.useRef(indexAt);
  const paintRef = React.useRef(paint);
  const selectedRef = React.useRef(selected);

  React.useEffect(() => {
    settleRef.current = settle;
    clampRef.current = clamp;
    indexAtRef.current = indexAt;
    paintRef.current = paint;
    selectedRef.current = selected;
  });

  /* Local addition: trackpad and horizontal-wheel swipe.

     A two-finger sideways swipe is the gesture people reach for on a laptop,
     and without this it did nothing — the rack only answered to a click-drag,
     which is a mouse gesture. Wheel deltas drive `pos` directly, same as a
     drag, and the snap at the end uses the same velocity carry as a throw. */
  const wheelRef = React.useRef({
    idleTimer: null as number | null,
    v: 0,
    t: 0,
    lastPos: 0,
  });

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    /* No setPointerCapture here, deliberately. Capturing on pointerdown
       retargets the click that follows pointerup to the capturing element, so
       the card's own link never sees it and a plain click does nothing.
       Capture is taken in onPointerMove instead, once the press has travelled
       far enough to be a drag rather than a click. */
    targetRef.current = posRef.current;
    draggedRef.current = false;
    dragRef.current = {
      id: event.pointerId,
      x: event.clientX,
      pos: posRef.current,
      v: 0,
      t: performance.now(),
    };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;

    const pitch = widthRef.current * (1 + gap);
    if (!pitch) return;

    if (!draggedRef.current && Math.abs(event.clientX - drag.x) > DRAG_SLOP) {
      draggedRef.current = true;
      // Now that this is a drag, keep receiving moves even if the pointer
      // leaves the frame. Capture throws if the pointer is no longer active
      // (it can be released out from under us, and synthetic events have no
      // active pointer at all); losing capture only costs a drag that runs off
      // the edge, so it must not take the rest of the move handler with it.
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Not capturable — the drag still tracks while the pointer is inside.
      }
    }

    const now = performance.now();
    const previous = posRef.current;
    posRef.current = clamp(drag.pos - (event.clientX - drag.x) / pitch);
    // Cards per second, for the throw.
    drag.v = ((posRef.current - previous) / Math.max(now - drag.t, 1)) * 1000;
    drag.t = now;

    const index = indexAt(posRef.current);
    if (index !== selected) setSelected(index);
    paint();
  };

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    dragRef.current = null;

    /* A press that never moved is a click, and where it landed decides what it
       means: on the centre card it opens that card (the card's own link
       handles it), anywhere out to the side it brings that side forward.

       This is decided from the pointer position rather than from what was
       clicked because an off-centre card is not reliably hit-testable — it is
       raked in 3D, so the pointer can sit inside its bounding box while the
       topmost element at that point is the container behind it. */
    if (!draggedRef.current) {
      const rect = event.currentTarget.getBoundingClientRect();
      const fromCentre = event.clientX - (rect.left + rect.width / 2);
      if (Math.abs(fromCentre) > widthRef.current * 0.5) {
        nudge(fromCentre > 0 ? 1 : -1);
        return;
      }
    }
    // Let a flick carry, but never more than two cards.
    const carried = Math.max(-2, Math.min(2, drag.v * 0.18));
    settle(clamp(Math.round(posRef.current + carried)));
  };

  /** A card press either opens it or, if it is off-centre, brings it forward. */
  const activate = (slide: CoverflowSlide, index: number) => {
    if (draggedRef.current) return;
    if (index !== selected) {
      goTo(index);
      return;
    }
    onActivate?.(slide, index);
  };

  // Card width drives pitch, depth and perspective, so it is the only thing
  // worth measuring — and only when the box actually changes.
  useIsoLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    const measure = () => {
      const card = cardRefs.current[0];
      if (!card) return;
      widthRef.current = card.offsetWidth;
      paintRef.current();
    };

    const onWheel = (event: WheelEvent) => {
      // Vertical intent belongs to the page. Only a clearly sideways gesture is
      // ours, so scrolling past the rack never snags on it.
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;

      const pitch = widthRef.current * (1 + gap);
      if (!pitch) return;

      // Without this the browser keeps the second horizontal flick for history
      // navigation or scroll chaining, which reads as "stuck after the first swipe".
      event.preventDefault();

      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }

      const wheel = wheelRef.current;
      const now = performance.now();

      // A quiet gap means a new gesture — don't let the previous flick's
      // velocity carry into this one.
      if (wheel.idleTimer === null && wheel.t > 0 && now - wheel.t > WHEEL_IDLE_MS) {
        wheel.v = 0;
      }

      const previous = posRef.current;

      // Same sign as pointer drag: swipe left advances, swipe right rewinds.
      posRef.current = clampRef.current(posRef.current - event.deltaX / pitch);
      targetRef.current = posRef.current;

      wheel.v =
        ((posRef.current - previous) / Math.max(now - wheel.t, 1)) * 1000;
      wheel.t = now;
      wheel.lastPos = posRef.current;

      const index = indexAtRef.current(posRef.current);
      if (index !== selectedRef.current) setSelected(index);
      paintRef.current();

      if (wheel.idleTimer !== null) {
        window.clearTimeout(wheel.idleTimer);
      }
      wheel.idleTimer = window.setTimeout(() => {
        wheel.idleTimer = null;
        // Same throw carry as pointer release — a slow swipe that only nudges
        // partway still commits forward/back instead of snapping to where it started.
        const carried = Math.max(-2, Math.min(2, wheel.v * 0.18));
        settleRef.current(
          clampRef.current(Math.round(posRef.current + carried)),
        );
      }, WHEEL_IDLE_MS);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    frame.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      observer.disconnect();
      frame.removeEventListener("wheel", onWheel);
      if (wheelRef.current.idleTimer !== null) {
        window.clearTimeout(wheelRef.current.idleTimer);
      }
    };
  }, [gap]);

  React.useEffect(
    () => () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (wheelRef.current.idleTimer !== null) {
        window.clearTimeout(wheelRef.current.idleTimer);
      }
    },
    [],
  );

  const active = slides[selected];

  return (
    <div
      className={cn("w-full", className)}
      style={{ ["--cf-card" as string]: cardWidth }}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
    >
      <div className="relative">
        <div
          ref={frameRef}
          tabIndex={0}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") {
              event.preventDefault();
              nudge(-1);
            } else if (event.key === "ArrowRight") {
              event.preventDefault();
              nudge(1);
            }
          }}
          // Vertical padding keeps the drop shadows clear of the overflow clip.
          className="cursor-grab overflow-hidden py-10 outline-none ring-ring focus-visible:ring-2 active:cursor-grabbing"
          style={{
            perspective: `calc(var(--cf-card) * ${perspective})`,
            // Horizontal drag is ours; the page keeps vertical scrolling.
            touchAction: "pan-y",
          }}
        >
          <div
            className="relative select-none"
            style={{
              height: "var(--cf-card)",
              transformStyle: "preserve-3d",
            }}
          >
            {slides.map((slide, index) => (
              <div
                key={index}
                ref={(node) => {
                  cardRefs.current[index] = node;
                }}
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${count}`}
                className={cn(
                  "absolute left-1/2 top-0 aspect-square overflow-hidden rounded-2xl bg-muted shadow-xl will-change-transform",
                  cardClassName,
                )}
                style={{ width: "var(--cf-card)" }}
              >
                {/* Local addition: the card is a real link when the slide
                    carries an href, so a project opens on click, on Enter, and
                    on middle-click or ⌘-click into a new tab. Without it the
                    only way in is whatever the caller wires to onActivate,
                    which no crawler and no keyboard user can see. */}
                {slide.href ? (
                  <a
                    href={slide.href}
                    draggable={false}
                    onClick={(event) => {
                      if (draggedRef.current) {
                        event.preventDefault();
                        return;
                      }
                      // Off-centre cards rotate in rather than navigate, so a
                      // half-hidden, steeply-raked card is never a click
                      // target for a page the visitor cannot see yet. The
                      // rotation itself is the frame's pointerup handler; this
                      // only has to stop the navigation.
                      if (index !== selected) {
                        event.preventDefault();
                        return;
                      }
                      if (onActivate) {
                        event.preventDefault();
                        onActivate(slide, index);
                      }
                    }}
                    className="block h-full w-full"
                  >
                    <SlideImage slide={slide} />
                  </a>
                ) : onActivate ? (
                  <button
                    type="button"
                    onClick={() => activate(slide, index)}
                    className="block h-full w-full"
                  >
                    <SlideImage slide={slide} />
                  </button>
                ) : (
                  <SlideImage slide={slide} />
                )}
              </div>
            ))}
          </div>
        </div>

        {showNavigation && (
          <>
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() => nudge(-1)}
              className="absolute left-3 top-1/2 z-[200] -translate-y-1/2 rounded-full bg-background/70 p-2 text-foreground backdrop-blur transition hover:bg-background"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => nudge(1)}
              className="absolute right-3 top-1/2 z-[200] -translate-y-1/2 rounded-full bg-background/70 p-2 text-foreground backdrop-blur transition hover:bg-background"
            >
              <ChevronRight className="size-5" />
            </button>
          </>
        )}
      </div>

      {showCaption && active?.title && (
        <div
          key={selected}
          className="mt-2 flex flex-col items-center px-6 duration-300 animate-in fade-in"
        >
          <p className="text-[15px] font-semibold tracking-tight text-foreground">
            {active.title}
          </p>
          {active.subtitle && (
            <p className="mt-1 text-[13px] text-muted-foreground">
              {active.subtitle}
            </p>
          )}
          {active.meta && active.meta.length > 0 && (
            <dl className="mt-10 w-full max-w-[230px] text-[12px]">
              {active.meta.map((row) => (
                <div key={row.label} className="flex justify-between py-[5px]">
                  <dt className="text-muted-foreground">{row.label}</dt>
                  <dd className="font-medium text-foreground">{row.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      )}

      {showPagination && (
        <div className="mt-6 flex items-center justify-center gap-2">
          {slides.map((_, index) => (
            <button
              key={index}
              type="button"
              aria-label={`Go to slide ${index + 1}`}
              aria-current={index === selected}
              onClick={() => goTo(index)}
              className={cn(
                "size-2 rounded-full bg-foreground transition-opacity",
                index === selected ? "opacity-100" : "opacity-30",
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function SlideImage({ slide }: { slide: CoverflowSlide }) {
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={slide.src}
      alt={slide.alt}
      draggable={false}
      className={cn(
        "h-full w-full select-none",
        slide.fit === "contain" ? "bg-surface object-contain p-6" : "object-cover",
      )}
    />
  );
}
