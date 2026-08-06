# Icy Tower — bounded in-page game embed

Date: 2026-08-06
Status: approved

## Problem

The playable Icy Tower build is reached via a plain "Play it" anchor on the
project page (`app/projects/[slug]/page.tsx` L96-104). Clicking navigates away
to `/games/icy-tower/index.html`, a full-viewport page: black body fills the
window, canvas (fixed 400×600) centered. Goal: play the game inside the project
block, bounded and scaled to fit, instead of taking the whole window.

## Constraints

- Game canvas is a fixed `400×600` px canvas (`public/games/icy-tower/index.html`
  L22). Not responsive — cannot reflow to a smaller box on its own.
- Game page loads heavy deps: MediaPipe hands + camera_utils (CDN), audio,
  localStorage leaderboard. Do not load until the user opts in.
- Game code stays untouched: `game.js`, game `index.html`, `style.css` — zero
  changes. All work is on the portfolio side.

## Decisions

- **Embed method: click-to-load iframe.** "Play it" button stays; clicking swaps
  it in-place for a bounded iframe. Heavy deps load only on click. Isolation via
  iframe means game code is untouched and its own black body becomes the frame
  backdrop.
- **Mobile: scale down proportionally.** On screens narrower than 400px the whole
  400×600 game shrinks via CSS transform, aspect ratio kept — no crop.

## Design

New client component `components/game-embed.tsx` (`"use client"`), matching the
existing client-component idiom (`components/project-media.tsx`): named export,
`useRef`/`useEffect`, Tailwind classes.

Props: `{ src: string }` (the `playHref`).

State: `playing: boolean`.

- **Not playing** → render the "Play it" button. Same markup/classes as the
  current anchor (L97-103) but a `<button>` that sets `playing = true` on click.
- **Playing** → render:
  - Outer wrapper: `width: min(400px, 100%)`, `aspect-ratio: 400 / 600`,
    centered in the block (`mx-auto`). This is what bounds the embed.
  - Inner box: fixed `400×600`, `transform: scale(s)`,
    `transform-origin: top left`.
  - `<iframe src={src} title="Icy Tower — playable build" width=400 height=600>`
    — no `sandbox` (game needs same-origin localStorage / audio / camera; served
    from `/public`, so same-origin already).
  - A small "Close" button that sets `playing = false`, unmounting the iframe →
    frees MediaPipe/audio, returns to the button.

**Scaling.** `ResizeObserver` on the outer wrapper computes
`s = min(1, wrapperWidth / 400)` and writes it to state (or a CSS custom prop on
the inner box). Desktop (wrapper ≥ 400) → `s = 1`, exact fit. Phone 320px →
`s = 0.8`, whole game shrinks. The wrapper's `aspect-ratio` reserves the correct
scaled height so layout doesn't jump.

**Focus.** On mount (playing), call `iframe.focus()` so arrow keys / space reach
the game instead of scrolling the page.

## Wire-in

`app/projects/[slug]/page.tsx` L96-104: replace the inline `project.playHref`
anchor with `<GameEmbed src={project.playHref} />` (still guarded by
`project.playHref ?`). Other links (L106 map) unchanged. The page stays a server
component; `GameEmbed` is the only client island.

## Testing

No test infra in the project. Manual verification:

1. Desktop: click Play → iframe appears at exact 400×600 inside the block, not
   full-window. Game runs, arrow keys move the player.
2. Narrow viewport (< 400px): whole game scales down, aspect kept, no crop, no
   horizontal scroll.
3. Close → iframe gone, button back; reopening reloads cleanly.
4. Other projects (no `playHref`) render unchanged.

## Out of scope

- Task 1 (per-client leaderboard) — investigated, already correct, no change.
- Any change to game internals or the standalone `/games/icy-tower/` page (it
  keeps working as a direct URL).
