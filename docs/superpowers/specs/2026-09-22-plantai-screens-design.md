# PlantAI — screen gallery and a rewritten project page

Date: 2026-09-22
Status: approved

## Problem

`content/projects.ts` describes the PlantAI of 2026-08-10: "the nursery pipeline
runs standalone but is not wired into the app yet", a static `nurseries.json`,
no accounts, no Hebrew, one POC video whose caption says the nursery screens are
placeholder data. None of that is true any more. The repo is at 240 commits, 60
merged PRs, a gated Node API deployed on Render, Supabase accounts, a genuinely
RTL Hebrew build, and 1,279 automated tests running in CI on every push.

The page also has no screenshots. It is a phone app, and the only evidence that
it exists is a 106-second clip of an older build.

User's ask (2026-09-22): update the section, add screenshots, "make it beautiful
and classic."

## Decisions

Three answered by the user, the rest follow from the site's existing rules.

- **Drop the `Work in progress` badge.** The course project was delivered
  2026-09-22; the API is live and CI is green. Limits stay stated in
  `honestly` — the honest note is the site's mechanism for this, not a badge.
  This supersedes TODO 20/21's "PlantAI must not look shipped" framing, which
  was correct for the August app.
- **Video: replace, and link the full walkthrough.** A fresh 60-90s cut from
  the 2026-09-22 recording (photo → diagnosis → live nursery search), plus a
  `demo` link to the 9-minute walkthrough on Google Drive.
- **Layout: triptych + strip.** Three framed phones directly under the page
  header, then an App Store-style horizontal strip further down.
- **Screenshots ship in both app themes and follow the site's theme toggle.**
  The app follows the OS appearance, so each screen was captured twice. The
  site already maps Tailwind's `dark:` to `:root[data-theme="dark"]`
  (session 12b), so this is two `<Image>`s and a `dark:hidden` pair — no JS.
- **Every claim is checked before it goes on the page.** Two claims in the
  user's own pitch PDF did not survive: the growth journal is device-only
  (`growthStore.ts`), not synced, and the Android build does embed a Google
  Maps key (`app.config.js`), so "no provider key ships" is narrowed to the AI
  and scraping keys, which is what the code supports.

## Design

### Content model (`content/projects.ts`)

```ts
/** One app screen, captured in both app themes. */
export type Screen = {
  light: string;   // /projects/plantai/<name>-light.webp
  dark: string;    // same screen, app in dark mode
  label: string;   // 1-3 words under the phone
  note: string;    // one line: what this screen is
  alt: string;     // shared by both variants
};
```

On `Project`: `showcase?: Screen[]` (max 3, under the header) and
`tour?: Screen[]` (the rest). Two fields rather than one array sliced by the
renderer, so the content file says which screens carry the page.

`status` becomes optional-and-absent for PlantAI. No type change: the field is
already `status?: "Work in progress"`.

### Components

- `components/phone-frame.tsx` — one screen in a CSS device frame: rounded
  `~2.75rem` bezel, 1px ring, soft shadow, `aspect-[1206/2622]`. Renders both
  variants; `dark:hidden` / `hidden dark:block` picks one. Lazy by default, so
  the hidden variant costs nothing until it is shown. Server component.
- `components/screen-showcase.tsx` — the triptych. Three phones, the middle one
  raised and slightly larger; on mobile it collapses to the same scroll strip
  as the tour so nothing is ever 90px wide.
- `components/screen-tour.tsx` — `overflow-x-auto` + `snap-x`, one card per
  screen with label and note, edge fade, focusable region with an
  `aria-label`. CSS only — no wheel handlers, no velocity carry. The home
  coverflow already owns the interactive rack; a tour of stills does not need
  one.

Both are rendered from `app/projects/[slug]/page.tsx`: showcase right after the
header block (before "What it does"), tour in place of the media section's
first item, above the video.

### Assets

`public/projects/plantai/*.webp`, 620px wide (2x the largest rendered size),
quality 80. Captured at 1206×2622 on the iPhone 17 Pro simulator with a 9:41
status bar, real account data, no screen showing an email address.

### Agent surfaces

`lib/agent-content.ts` renders Markdown from the same content, so screens need
a line each there (label + note) — a Markdown reader should learn the app has
these screens even though it cannot see them. `tests/content.test.mts` asserts
every referenced asset exists on disk; extend it to cover both variants of
every screen.

## Verification

- `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` clean.
- Page driven in the browser at 1280×800 and 390×844, both themes: correct
  variant visible, no horizontal overflow, strip scrolls and snaps, images
  lazy-load.
- Every fact in the new copy traced to a file, a command output or a live URL.
