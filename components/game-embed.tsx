"use client";

import { useEffect, useRef, useState } from "react";

const GAME_W = 400;
const GAME_H = 600;
/** Wrapper border width, in px. Must match the `border` utility below. */
const BORDER = 1;

/**
 * Bounded, click-to-load embed for a playable build (Icy Tower).
 *
 * The game canvas is a fixed 400×600 and its page pulls in heavy deps
 * (MediaPipe, audio), so the "Play it" button stays until the visitor opts in,
 * then swaps in an iframe. This keeps the game inside the project block instead
 * of taking the whole window. Closing unmounts the iframe to free those deps.
 */
export function GameEmbed({ src }: { src: string }) {
  const [playing, setPlaying] = useState(false);

  if (!playing) {
    return (
      <button
        type="button"
        onClick={() => setPlaying(true)}
        className="inline-flex items-center gap-2 rounded-lg border border-accent/50 bg-accent-soft px-4 py-2 text-sm font-medium text-accent transition-colors hover:border-accent"
      >
        <span aria-hidden="true">▶</span>
        Play it
      </button>
    );
  }

  return <GameFrame src={src} onClose={() => setPlaying(false)} />;
}

/**
 * The mounted iframe. A ResizeObserver scales the whole 400×600 frame down to
 * fit blocks narrower than 400px (transform-origin top-left), preserving aspect
 * ratio rather than cropping. The wrapper's aspect-ratio reserves the scaled
 * height so layout doesn't jump as the scale settles.
 */
function GameFrame({ src, onClose }: { src: string; onClose: () => void }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    const observer = new ResizeObserver(([entry]) => {
      setScale(Math.min(1, entry.contentRect.width / GAME_W));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Arrow keys / space should drive the game, not scroll the page.
  useEffect(() => {
    iframeRef.current?.focus();
  }, []);

  return (
    <div className="w-full">
      <div
        ref={wrapperRef}
        // Tailwind's preflight makes this border-box, so the wrapper's own
        // width and aspect-ratio include the border while `contentRect` (what
        // the iframe actually gets) excludes it. Add the border back to both,
        // or the content box lands 2px short and the game scales to 0.995.
        style={{
          width: `min(${GAME_W + BORDER * 2}px, 100%)`,
          aspectRatio: `${GAME_W + BORDER * 2} / ${GAME_H + BORDER * 2}`,
        }}
        className="relative mx-auto overflow-hidden rounded-lg border border-border"
      >
        <iframe
          ref={iframeRef}
          src={src}
          title="Icy Tower — playable build"
          width={GAME_W}
          height={GAME_H}
          style={{ transform: `scale(${scale})`, transformOrigin: "top left" }}
          className="block border-0"
        />
      </div>
      {/* Centred under the frame, which is itself centred, so the two line up
          instead of the button hanging off the left edge of the block. */}
      <div className="mt-3 flex justify-center">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface-2"
        >
          Close
        </button>
      </div>
    </div>
  );
}
