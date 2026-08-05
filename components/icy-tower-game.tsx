"use client";

import { useCallback, useEffect, useState } from "react";

const GAME_BASE = "/games/icy-tower/";

// Tall enough to play, short enough that the controls stay on screen under it.
// The floor matters: on a short landscape phone 68svh is barely 200px, and the
// game is unplayable long before the box is that small.
const STAGE_H = "max(20rem, min(62svh, 32rem))";

// MediaPipe powers the webcam control mode. game.js checks for these globals and
// falls back to keyboard silently if they never arrive, so a blocked CDN costs
// one feature rather than the whole page. Nothing here asks for the camera - the
// permission prompt only happens if the player picks that mode from the menu.
const MEDIAPIPE = [
  "https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js",
  "https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js",
];

declare global {
  interface Window {
    __updraftAssetBase?: string;
    __updraftStop?: () => void;
  }
}

type Status = "idle" | "loading" | "playing" | "error";

/**
 * Cache-buster for the game module, module scope rather than a ref on purpose.
 * The browser keeps modules keyed by URL, so re-requesting a URL it has already
 * evaluated returns the cached record without running anything. A per-component
 * counter resets when the component remounts, asks for ?r=1 a second time, and
 * the game silently never starts on a second visit to the page.
 */
let loadCount = 0;

function loadScript(src: string, type?: "module"): Promise<void> {
  return new Promise((resolve, reject) => {
    const el = document.createElement("script");
    el.src = src;
    if (type) el.type = type;
    el.addEventListener("load", () => resolve());
    el.addEventListener("error", () => reject(new Error(`failed to load ${src}`)));
    document.body.appendChild(el);
  });
}

/**
 * Runs the standalone game inside the site.
 *
 * Three things make this awkward and drive the shape of the component:
 *
 * game.js grabs #gameCanvas on its very first line, so the markup has to be in
 * the document before the script runs. That is why starting is a state flip and
 * the loading happens in an effect, rather than in the click handler.
 *
 * It is also a 4,400-line script full of top-level `const`, which a second run
 * would redeclare. Loading it as a module gives it its own scope, and a
 * cache-busting query makes a remount execute a fresh instance instead of
 * silently reusing the first one.
 *
 * And the effect is keyed on `started`, which only ever goes false to true,
 * rather than on the status. Keyed on status, reporting success would change
 * the dependency, React would run the cleanup, and the game would be torn down
 * a frame after it started.
 */
export function IcyTowerGame() {
  const [started, setStarted] = useState(false);
  const [status, setStatus] = useState<Status>("idle");

  const start = useCallback(() => {
    setStatus("loading");
    setStarted(true);
  }, []);

  useEffect(() => {
    if (!started) return;

    let cancelled = false;
    const run = ++loadCount;

    window.__updraftAssetBase = GAME_BASE;

    // MediaPipe is optional, so its failure must not stop the game loading.
    MEDIAPIPE.forEach((src) => {
      void loadScript(src).catch(() => {});
    });

    loadScript(`${GAME_BASE}game.js?r=${run}`, "module")
      .then(() => {
        // A script requested before the cleanup ran still finishes loading
        // afterwards, so an instance can arrive with nothing left to draw on.
        // Stopping it here is what keeps React's double-invoke from leaving a
        // stray loop behind; game.js itself handles the reverse order.
        if (cancelled) window.__updraftStop?.();
        else setStatus("playing");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });

    return () => {
      cancelled = true;
      // Without this the instance keeps its animation frame and its window key
      // handlers after the canvas is gone, and every jump would fire twice on
      // the next mount.
      window.__updraftStop?.();
    };
  }, [started]);

  return (
    <div className="relative">
      <div
        id="game-wrapper"
        /*
         * Height first, width derived from it. The game is 2:3, and driving the
         * box from the width instead puts a 480px-wide game at 720px tall,
         * which eats the whole viewport and pushes the controls off screen.
         * Capping the height and deriving the width keeps the ratio exact, so
         * the canvas fills the box rather than letterboxing inside it.
         */
        style={{
          height: STAGE_H,
          width: `min(100%, calc(${STAGE_H} * 2 / 3))`,
        }}
        className="relative mx-auto flex items-center justify-center overflow-hidden rounded-xl border border-border bg-black"
      >
        {started ? (
          <div id="canvas-frame">
            <canvas id="gameCanvas" width={400} height={600}>
              An interactive game. It needs a canvas-capable browser to run.
            </canvas>
            {/* Virtual gamepad. game.js shows it on touch devices and leaves it
                hidden everywhere else. */}
            <div id="mobile-controls" style={{ display: "none" }} aria-hidden="true">
              <div id="dpad">
                <span className="dpad-arrow">&#9664;</span>
                <span className="dpad-arrow">&#9654;</span>
              </div>
              <div id="jump-btn">JUMP</div>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={start}
            className="group flex h-full w-full flex-col items-center justify-center gap-4 p-8 text-center transition-colors hover:bg-surface/30"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full border border-accent/50 bg-accent-soft text-2xl text-accent transition-transform duration-300 group-hover:scale-110">
              <span aria-hidden="true">▶</span>
            </span>
            <span className="text-lg font-medium text-foreground">Play it</span>
            <span className="max-w-xs text-sm leading-relaxed text-muted">
              Loads about 1.3&nbsp;MB of game and assets. Nothing is fetched until you
              press this.
            </span>
          </button>
        )}

        {status === "loading" ? (
          <p className="pointer-events-none absolute inset-0 flex items-center justify-center font-mono text-sm text-muted">
            Loading...
          </p>
        ) : null}

        {status === "error" ? (
          <p className="pointer-events-none absolute inset-0 flex items-center justify-center px-8 text-center text-sm text-muted">
            The game failed to load. A reload usually fixes it.
          </p>
        ) : null}
      </div>

      {/* The webcam mode needs this element to exist before it is selected. */}
      {started ? (
        <video id="camFeed" style={{ display: "none" }} playsInline autoPlay muted />
      ) : null}
    </div>
  );
}
