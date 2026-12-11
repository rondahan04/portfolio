@AGENTS.md
@docs/progress.md

# Portfolio Site — Design & Working Notes

## Working rules

- **Commit every change; push once per day.** Make a commit per logical change
  as work lands (small, focused commits). Do NOT push mid-session — batch all
  pushes into one daily push.
- **Maintain docs each session** (all three are gitignored, local-only):
  - `docs/progress.md` — chronological session notes (newest at top). Loaded
    at session start via the `@docs/progress.md` import above.
  - `docs/log.md` — fine-grained running activity log.
  - `docs/design-decisions.md` — important choices + rationale.


Personal portfolio built with Next.js (App Router). Showcases projects with
per-project accents, flow diagrams, and media. One playable build (Icy Tower)
is embedded directly so visitors can try the work, not just read about it.

## Stack

- **Framework:** Next.js (App Router). See `AGENTS.md` — this Next.js has
  breaking changes; read `node_modules/next/dist/docs/` before writing code.
- **Language:** TypeScript
- **Styling:** Tailwind + `app/globals.css`
- **Content:** data-driven from `content/projects.ts` and `content/site.ts`
- **Deploy:** Vercel

## Layout

| Path | Role |
|------|------|
| `app/page.tsx` | Home / project index |
| `app/projects/[slug]/page.tsx` | Per-project page (renders `playHref`, links, media, diagram) |
| `content/projects.ts` | Source of truth for all projects (slug, title, tagline, accent, steps, media, diagram) |
| `content/site.ts` | Site-level copy/config |
| `components/` | `project-card`, `project-media`, `flow-diagram`, `phone-frame`, `screen-showcase`, `screen-tour`, header/footer, etc. |
| `public/games/icy-tower/` | Playable build: `index.html`, `game.js`, `style.css`, `assets/` |
| `public/projects/plantai/` | App screens, `<name>-light.webp` + `<name>-dark.webp` |

## Projects

| Slug | Title |
|------|-------|
| `icy-tower` | Icy Tower — Game & AI |
| `scrapegoat` | ScrapeGoat |
| `table-tennis-analyzer` | Table Tennis Analyzer |
| `plantai` | PlantAI |
| `automations` | Workflow Automations |

## Design principles

- Five projects read as five identities inside one system — per-project
  `accent` (dark/light, both ≥4.5:1 contrast) on tagline + card index rule
  only; rest of page keeps the site accent.
- Playable build link is first and filled in — it shows the work rather than
  describing it.
- Media: transparent logos skip the Next image optimizer (webp already
  hand-optimized) to keep alpha; videos autoplay muted via IntersectionObserver.
- App screens ship as a light/dark pair and follow the site's own toggle
  (`dark:` → `:root[data-theme="dark"]`), so the phone never glows white on a
  dark page. Both files are fetched when a screen is in view — a hidden image
  is still loaded — which is why they are 620px wide and lazy.

---

# TODO

## ✅ 1. Icy Tower — per-client high-score charts — DONE (2026-08-06)
No code change needed. `localStorage` (`icyTowerScores`) is already
per-browser/per-client; canvas re-reads via `getLeaderboard()` every frame, so
a new score saved on game over shows next frame. Both requirements already met.
Left as-is per user (localStorage caveat: scores wiped on cache clear).

## ✅ 2. Icy Tower — resize embedded game to fit its block — DONE (2026-08-06)
New `components/game-embed.tsx` (click-to-load iframe, `ResizeObserver` scale
`min(1, w/400)`, aspect kept). Wired into `app/projects/[slug]/page.tsx`
(`playHref` anchor → `<GameEmbed>`, own block above links). Game code untouched.
Verified: desktop 400×600 exact, 360px→scale 0.795 no overflow, Close unmounts.
Spec: `docs/superpowers/specs/2026-08-06-icy-tower-embed-design.md`.

---

## ✅ 3. GitHub stats cards — same-origin ISR proxy — DONE (2026-08-06)
Was: `components/github-stats.tsx` loaded 4 SVGs directly from the self-hosted
github-readme-stats instance (~2.3s slow paint; free instance can sleep → block
vanishes).
Now: new route `app/github/[card]/route.ts` proxies the 4 variants
({stats,langs}×{dark,light}) from our own origin. Upstream fetch cached 24h
(`revalidate=86400`) + CDN `s-maxage`/`stale-while-revalidate`. Component points
at `/github/stats-dark` etc. — no external host in the browser DOM.
- Result: instant paint after warm (~4-8ms cached vs 2.9s cold), stats
  auto-refresh daily with no redeploy, upstream down → 502 → block hides
  (existing graceful logic). Bad card → 404.
- Verified: route 200 SVG + cache, home cards render, no external ref, tsc/lint/
  build clean.

## ✅ 4. Add resume / CV — DONE (2026-08-06)
CV copied to `public/ron-dahan-cv.pdf`; `content/site.ts` `cvHref` set to
`/ron-dahan-cv.pdf`. The About block's existing control (`app/page.tsx` L65)
now renders "Download CV ↓" instead of the "TBA" chip. **CV is not final** —
replace `public/ron-dahan-cv.pdf` in place when the final version is ready
(no code change needed). Source: `~/Desktop/Ron_Dahan_Software_Engineer_CV.pdf`
(+ .docx).

## ✅ 5. Images missing `alt` — NOT A BUG (2026-08-06)
False positive. The 2 alt-less imgs are the light-theme stats variants, which
are intentionally `alt=""` + `aria-hidden="true"` (decorative theme dupes; the
dark variant carries real alt). A11y is correct. No action.

## ✅ 6. Standalone game page dead-end — DONE (2026-08-10, session 9)
Fixed **without touching the game's markup**, as the reopened note required.
The earlier in-game `#back-to-portfolio` link stays deleted.

Root of it: `/games/icy-tower/index.html` is an iframe payload, not a page, and
the site was routing people to it — `next.config.ts` had
`/projects/icy-tower/play` → the bare frame.

- Both aliases (`/projects/icy-tower/play`, `/games/icy-tower`) now redirect to
  `/projects/icy-tower#play` — the embed, which has site chrome and a Close
  button. **307 on both.** The `/play` one used to be a 308 pointing at the dead
  end, so anyone who cached it is stuck; same reasoning as TODO 10.
- No rule is needed for `/games/icy-tower/` — Next normalises the trailing
  slash to the bare path (308) which then matches. An explicit rule there is
  dead config; it was added, proven never to fire, and removed.
- `app/robots.ts` disallows `/games/` so crawlers stop treating the frame as a
  landing page. Crawler-only — the embed still loads it fine (and the iframe is
  click-to-load anyway, so a rendering crawler never fetches it).
- `/games/icy-tower/index.html` deliberately still serves 200. Redirecting it
  would break the embed.

## ✅ 11. Game fork re-merged with upstream — DONE (2026-08-10, session 9)
Drift is **zero**. `index.html`, `style.css` and every asset were already
identical; only `game.js` differed, in two hunks.

Upstreamed as `rondahan04/icy_tower@3b005e1` rather than kept as a fork:

- **Scroll keys** — `preventDefault()` on `{32,37,38,39,40}` went up
  unconditionally. It is not embed-specific; arrow keys scrolling the page
  mid-jump is wrong on the standalone page too.
- **Muted audio** — this one *is* context-specific, so it became conditional
  instead of a build flag: `const EMBEDDED = window.self !== window.top`, and
  `soundMuted`/`musicMuted` default to it. Framed → muted; opened directly →
  the original defaults. Self-detecting, so there is nothing to configure and
  nothing to keep in sync.
- That repo's README gained an **Embedding** section and dropped the two Known
  gaps that described the drift.

`public/games/icy-tower/` is now byte-identical to upstream, so pulling it is
safe. **Keep it that way** — the next change to the game belongs upstream
first, then copied down.

Verified in-browser: standalone `{EMBEDDED:false, soundMuted:false}`, embed
`{EMBEDDED:true, soundMuted:true, musicMuted:true}`; synthetic keydowns
prevented for all five scroll keys and *not* for Enter; host `scrollY` 600→600
with focus in the frame, 600→616 with focus outside (negative control).

## ✅ 7. Smoke tests — DONE (2026-08-06)
`tests/content.test.mts` (Node built-in runner, zero deps): asserts each project
has slug/title/tagline/accent, and that every referenced public asset
(playHref, cover, media src/poster, `site.cvHref`) exists on disk — the gap the
Next build doesn't catch. Run: `npm test`. Node 26 strips TS types; tsconfig
gains `allowImportingTsExtensions` so `tsc` accepts the runtime-required `.ts`
import extensions.

## ✅ 8. SEO basics — DONE (2026-08-06)
Added `app/robots.ts` (allow all + host + sitemap) and `app/sitemap.ts` (home +
5 project pages, canonical `site.url`). Served at `/robots.txt` + `/sitemap.xml`.

## ✅ 9. Pixel-exact embed scale — DONE (2026-08-06)
Wrapper is border-box, so `width: min(400px,100%)` + `aspect-ratio 400/600`
included the 1px border → 398px content box → `ResizeObserver` scaled to 0.995.
`components/game-embed.tsx` now adds `BORDER` back to both width and aspect
ratio (`402px`, `402/602`), so the content box is exactly 400×600.
Verified in browser: desktop `matrix(1,0,0,1,0,0)`, content box 400×600;
360px viewport → scale 0.795, content 318×477, no horizontal overflow.

## ✅ 10. Deep-linkable About/Contact — DONE (2026-08-06)
`next.config.ts` redirects `/about` → `/#about` and `/contact` → `/#contact`.
Chose redirects over real pages: no content duplication, home stays the single
source of truth. **`permanent: false` (307) on purpose** — a 308 is cached by
browsers indefinitely and would keep firing if these ever become real pages.
Canonical URL stays `/`; sitemap unchanged.
Verified: `/about` lands with the section at exactly 64px (matches
`scroll-mt-16` under the sticky header); `/contact` clamps to max scroll because
it is the last section and shorter than the viewport, and is fully visible.

---

# CEO review findings (2026-08-06, session 7) — CLOSED 2026-08-09

`/plan-ceo-review` on the live site. Approach **B** chosen and shipped in
session 8 (`6042db0`). Full write-up in `docs/progress.md`.

**Thesis:** the site's technical health is good (870ms load, 64ms TTFB, zero
console errors, reduced-motion respected, OG images + sitemap live). The defect
is conversion, not quality: the pitch lands after the screening window closes.

**Measured live at rondahan.com:**

| | Home | One project page |
|---|---|---|
| Height | 11,679px | 5,090px |
| Text | 5,074 chars | 4,353 chars |
| Density | 2.30 px/char | 1.17 px/char |

`#work` — the first clickable project — starts at **6,897px of 11,679 (59%)**.
That space is a pinned 6-slide scroll sequence delivering ~400 characters:
7.7 desktop viewports, 4.9 mobile swipes. None of its 4 project slides is a
link, and `#work` then presents the same 5 projects again as real cards. The
projects are introduced twice; the non-clickable version gets 2.4x the space.

Recruiter screening is 7-15s, extending to 60-90s only once interested; the
first ~7s go to name, title, and one sentence answering "what do you do?".
First screen currently reads "Open to SDE roles / Ron Dahan / Keep scrolling."
The tagline that answers the question sits on slide 6 at ~6,800px.

## ✅ 12. Page inverted (approach B) — DONE (2026-08-09)
`components/scroll-hero.tsx` (256 lines) and its 188 lines of CSS deleted.
New `components/hero.tsx`: static, server-rendered, no client JS — chip, name,
`site.tagline`, a `SDE · Israel · 5 projects` line, and three CTAs
(See the work / Play Icy Tower / CV). Work grid follows immediately.

Measured at 1280×800, local production build:

| | Before | After |
|---|---|---|
| Page height | 11,679px | 5,395px |
| `#work` starts | 6,897px (59%) | 614px (11%) |
| Density | 2.30 px/char | 1.21 px/char |

Mobile 390×844: `#work` at 548px, hero + CTAs + "Selected work" all inside the
first screen, no horizontal overflow. Hero padding is deliberately tighter than
the sections below (`py-16 sm:py-24`) so the work heading peeks above the fold —
the page shows it continues instead of saying "Keep scrolling."
The work section also dropped its `glow-top`; the hero now owns the only one.

## ✅ 13. Icy Tower home-page image — NOT A BUG (2026-08-09)
False positive from the review. `content/projects.ts` L246 already sets a
`cover` (`icytower-training.mp4` + `-poster.webp`) and `ProjectMedia` renders it
as an autoplaying `<video>`. Verified in-browser: the card's first media element
is a `<video>` with both src and poster set. The review agent counted `<img>`
only. No action.

## ✅ 14. Live-demo link on the home page — DONE (2026-08-09)
Two entry points, both landing on the embed rather than the top of the project
page: a "Play Icy Tower" CTA in the hero, and a "Play it" link on the card
itself (`project-card.tsx`, rendered for any project with a `playHref`, placed
ahead of the repo links). Both point at `/projects/icy-tower#play`; the embed
block on the project page gained `id="play"` + `scroll-mt-16`.
Verified: client-side nav from the hero CTA lands with the embed at exactly
64px under the 57px sticky header.

---

# CEO review #2 (2026-08-09/10, session 8) — findings 16-20

Second `/plan-ceo-review`, run against the inverted page on localhost. Approach
**B** chosen (credibility + evidence). Technical health still good: 197ms load,
49ms TTFB, zero console errors, valid heading order, zero alt-less images, all
7 repo links 200, phone still absent from the SSR HTML.

**Thesis:** the site proved it could build things and said nothing about who
built them. The site and the CV described two different people.

## ✅ 16. No LinkedIn anywhere — DONE (2026-08-09)
29 links on the home page: GitHub ×4, email ×2, WhatsApp ×1, LinkedIn ×0 —
while the CV has listed it all along. Added to `site.ts` (`linkedin`,
`linkedinHandle`), rendered in the contact row beside GitHub and in the footer.
Note: `linkedin.com/in/rondahan04` returns **999** to an unauthenticated
request. That is LinkedIn's anti-bot code, not a dead link — **user confirmed
the slug is correct on 2026-08-10.** Do not re-flag it; any future automated
link check will keep returning 999 and it is a false positive.

## ✅ 17. No education, experience, or availability — DONE (2026-08-09)
`grep` for Reichman, Code4Good, IDF, student, graduation across `content/` and
`app/` returned nothing. Hiring managers screen on "what experience, how much."
`site.ts` gained `education` + `experience`; About renders them in a two-column
block. Dates mirror the CV exactly — **if one changes, change both.**

## ✅ 18. Site and CV contradicted each other — DONE (2026-08-09)
Site read "I'm a software engineer / Open to SDE roles"; CV reads "Computer
Science student… seeking a student software engineering position", graduating
08/2027. Recruiters sourcing student roles could not tell the site qualified;
those sourcing full-time found out at the PDF that it didn't. New
`site.availability` drives the hero chip and the contact copy from one field;
the hero meta line now carries school + graduation date.

## ✅ 19. ScrapeGoat showed no evidence it ran — DONE (2026-08-10)
Deepest technical writing on the site (4,412 chars) and its only image was its
own logo. Captured two screenshots from a **real** local run: reconstructed the
missing `web/package.json` in a scratch copy, installed Playwright, drove the
real UI against the live retailers.

**No results table on purpose.** Stages 3-4 need OpenAI + Firecrawl keys. With
the LLM verification pass disabled, a run matched a **1TB** drive to a **2TB**
query at $725.97 — exactly the failure that pass exists to prevent. A
screenshot of the system with its safety net off would misrepresent it.

Two things found while doing this, both in `rondahan04/shopping_websites_scraper`.
**Both fixed since — see TODO 23 items 1 and 2 for what actually happened**
(the font could not be licensed, so the `@font-face` was removed rather than
satisfied; the manifest is committed upstream):
- **`web/` has no `package.json` anywhere**, including the local copy. The web
  UI cannot be installed or run as published. Same shape as TODO 11's drift.
- **`web/app/globals.css` declares `@font-face` for Diastema** at
  `/fonts/Diastema-Regular.woff2`, but `web/public/` has no `fonts/` directory.
  The font 404s on every load and the app silently falls back to Georgia/serif.
  The shipped screenshots therefore show the fallback, not the intended design.
  *(Later disproved — it fell back to Fraunces, not Georgia. The captures show
  the intended typography.)*

## ✅ 20. PlantAI POC recording — DONE (2026-08-10)
Reframed by the user: PlantAI **should not** claim proof it runs, because it is
genuinely WIP. So this shipped as a *labelled POC*, not as evidence of a
product.

Source `~/Documents/FromIdeaToAppUsingAI/PlantAI POC.mov` — 2560×1080, 162s,
75fps, 144MB. Device bounds found by scanning for the desktop wallpaper colour
(a Python/PIL scan walking outward from inside the device, because a naive
top-down scan stops at the simulator title bar, which is dark rather than
blue): **`crop=350:738:2033:164`**.

Trimmed **41s-147s**: the head is 40s of a motionless landing screen, the tail
leaves the app into an in-app browser. What's left is the flow — tap, ~8s of
real analysis latency, diagnosis, treatment plan, nurseries. 30fps, audio
stripped, 2.8MB. Poster is the diagnosis screen (17s in).

Caption states what a smooth video would otherwise oversell: **confidence on
this run is 48%**, and the nursery screens are the static `nurseries.json`, not
the live scraping pipeline (matches `honestly`).

**New `Media.portrait` flag.** The media block was built for landscape stills
and forces `w-full`, which rendered a 350×738 phone clip at **702×1524** — a
wall of video. Portrait items are centred, `max-h-[70vh]`, and clipped with
`rounded-[2.75rem]` so the recorded desktop doesn't show at the handset's
rounded corners. Renders 302×630 desktop, 280×591 at 390px.

Originally filed as "needs screenshots proving it runs." That framing was
wrong and the user corrected it: a WIP project should not be dressed as a
shipped one. Recorded POC, clearly labelled, is the honest version.

**Superseded 2026-09-22 (session 14) — see TODO 28.** The app caught up with
the framing: the August clip and its caption were describing software that no
longer exists. Screens, a new clip and a rewritten entry replaced it, and the
`Work in progress` badge came off **on the user's call**. The honesty rule did
not change, only the facts under it — `honestly` still says proof of concept,
no users but me, on neither store.

## ⬜ 23. ScrapeGoat imagery — revisit later (deferred 2026-08-10)
The two screenshots shipped in `3bd20ed` are real and honest, but both are
compromised in ways worth fixing when there's appetite. **User deferred this;
do not re-open unprompted.**

**Status 2026-08-10 (session 8d):** items 1 and 2 are now closed — see the
struck-through notes below. Only item 3 (the results table) is still open, and
it is blocked on OpenAI credits.

**Status 2026-08-11 (session 10):** still blocked, but the blocker narrowed to
one thing. **Firecrawl is live and working; only OpenAI credits are missing**
(`credit_balance_exhausted` — verified directly with a 5-token request before
spending setup time on it). A fresh run scored **3/4 stores, exit 0** — Amazon
$79.99, Walmart $79.99, Newegg $89.99 — which also retires the session 8b claim
that only Amazon can be cracked.

Three things to fix, in dependency order:

1. ~~**The font.**~~ **CLOSED — the font cannot be added.** Diastema is a
   commercial typeface by Issam Type, free for personal use only. It exists
   nowhere on disk, was never in git history, and could not legally be
   committed to a public repo even with a purchased webfont licence — that is
   redistribution. So the dangling `@font-face` was **removed**, not satisfied
   (`a803b27`), with a comment recording what it was.
   **Correction to the note below: the demo never rendered in the Georgia
   fallback.** It renders in **Fraunces**, which loads fine from Google Fonts.
   The 404 was a failing request, not a visual defect, and the shipped captures
   show the intended typography. Live demo now has zero failed requests and
   zero console errors. Original text: `web/app/globals.css` in `rondahan04/shopping_websites_scraper`
   declares `@font-face` for Diastema at `/fonts/Diastema-Regular.woff2`, but
   `web/public/` has no `fonts/` directory. It 404s on every load, so both
   shipped captures render in the Georgia/serif fallback rather than the
   intended display face. Fix the repo first, then recapture.
2. ~~**The missing manifest.**~~ **CLOSED.** `web/package.json` is now committed
   upstream (`next`, `react`, `react-dom` — nothing else), and `.gitignore`
   gained `!web/package.json` / `!web/package-lock.json` negations to survive
   the blanket `package.json` exclusion on line 100. The UI installs as
   published; the demo build on Vercel is built from it. Original text: `web/`
   had no `package.json` in the repo or the local copy, so the UI could not be
   installed as published, and the reconstruction used for the captures was a
   throwaway scratchpad trick.
3. **A results table.** Deliberately absent today. **Blocked on OpenAI credits
   only** — Firecrawl works (session 10). Without the model, the fuzzy matcher
   alone returned a **1TB** drive for a **2TB** query at $725.97 — the exact
   failure the LLM verification pass prevents. Do not ship a results screenshot
   until stages 3-4 are live; a capture with the safety net off argues against
   the project.
   **The demo the site links to no longer hides this** (session 10, `415c450`):
   the shipped fixture was captured during a no-credit run where every check
   failed open, and the page presented it as clean. It now names all six
   degraded components and stops heading the panel "AI Review Trust Analysis"
   when the labels came from the heuristic. **Nothing scraped was altered** —
   prices, titles, ratings, counts and URLs are byte-for-byte as captured; the
   cause strings were lifted verbatim from that run's own timeline log.
   So the demo is honest as it stands. A results table is an upgrade, not a
   fix, and stays deferred until credits exist.

Recipe for standing the whole thing up again is in `docs/log.md` under
session 8b.

**Correction from session 10 — Best Buy is not being blocked.** Session 8b
logged all three non-Amazon stores as anti-bot blocks. Actually: Best Buy
returns `ERR_HTTP2_PROTOCOL_ERROR` on every Playwright nav, and Firecrawl
returns **500** on Best Buy URLs while succeeding on the other three. Transport
fault plus an upstream fault, not anti-bot. Do not describe it as blocking on
the site or in any README.

## ⬜ 21. Only 3 of 5 projects are clickable (was 1 of 5)
Icy Tower plays inline via the embed, and ScrapeGoat's UI now has a live demo
build on Vercel. Remaining: **Table Tennis**, **PlantAI**, **Automations**.
PlantAI cannot be clickable — it is a phone app, not a page. As of session 14
it carries the next best thing: eleven real screens, a 73-second cut of a live
run, a link to the full walkthrough and one to its published API docs, which is
itself a live URL. Automations has no UI by nature. So Table Tennis is the only
one left that could become clickable.

Original note follows.

Icy Tower is the only live demo. The landscape check is consistent that a
runnable demo outperforms another paragraph for student and new-grad
portfolios. Table Tennis's React recap page is the nearest candidate — it reads
a CSV that already exists, so it is a deploy problem rather than a build one —
but its repo is missing the trained ball detector, so anything shipped must be
labelled as output from a prior run. This was approach C in D1 and was **not**
chosen; logged so the option is not lost.

## ✅ 25. Coverflow rack — OBSOLETE (2026-12-11)
The coverflow was removed in the emerald redesign (TODO 29); projects are a
plain card grid now, so there is no swipe to verify. Original note follows.

### Coverflow rack — verify trackpad swipe on real hardware (open since session 12f)
The project rack (`components/ui/coverflow-carousel.tsx`) now handles horizontal
trackpad flicks via a native `{ passive: false }` wheel listener with velocity
carry on settle. Simulated bursts pass in Playwright, but the user reported the
first swipe working and later ones feeling stuck — fixed in code, **not yet
confirmed on their machine.**

Check on a real trackpad (not just arrow buttons or synthetic wheel events):

- Several swipes in a row, both directions, feel continuous — not one-and-done
- Second and third flicks are not swallowed by browser back/forward or scroll chaining
- A slow partial swipe still commits forward/back (velocity carry), not snap-back
- Vertical page scroll past the rack is unaffected

Also spot-check: centre card click navigates, drag advances without navigating,
arrow buttons one card per click.

---

## ✅ 26. Agent readiness (Is Agentic audit, 73/100) — DONE (2026-09-01, session 13)

Five of six findings closed in code; the sixth is off-site.

- **Markdown content negotiation** — `proxy.ts` rewrites `Accept: text/markdown`
  to `/md/<path>`, rendered by `app/md/[[...path]]/route.ts` from `content/`.
  `text/markdown; charset=utf-8` + `Vary: Accept, Accept-Encoding`. **`*/*`
  deliberately still gets HTML** — curl, uptime checks and link unfurlers all
  send it, and Markdown would strip the OG tags they came for. `406` only when
  the header rules out every representation.
- **`Vary: Accept` on prerendered HTML is the one loose end.** Set in
  `next.config.ts`; survives on route handlers and on the negotiated Markdown
  response (the one the audit measures), but `next start` replays a prerendered
  page's stored headers over it. Expected to hold on Vercel, where config
  headers apply at the edge. **Re-verify after deploy:**
  `npm run verify:agents -- https://www.rondahan.com`.
- **404** — `app/not-found.tsx` lists every real page, links /llms.txt,
  /sitemap.xml and /md, and the Markdown variant returns the same list as a
  Markdown body at a real 404.
- **`/llms.txt`** — llmstxt.org shape, with the "When to use this site" section
  the audit wanted. Generated from `content/`, so a new project needs no edit.
- **JSON-LD** — `components/json-ld.tsx`: `Person` + `WebSite` + `ProfilePage`
  on the home page, `SoftwareSourceCode` per project. Fixed alongside it: every
  project page was inheriting the layout's `canonical: "/"`.
- **`/privacy`** — a real page (2,242 chars of prose), copy in
  `lib/agent-content.ts` so page and Markdown cannot drift. In the footer and
  the sitemap. About/Contact already passed as anchor redirects.

Verify: `npm test` (15) and `npm run verify:agents` against a production build
(71 checks). Do not weaken the negotiation to answer `*/*` with Markdown.

## ✅ 28. PlantAI page rebuilt around the app's screens — DONE (2026-09-22, session 14)

User asked for screenshots and "beautiful and classic". Three decisions were
theirs: drop the `Work in progress` badge, replace the August clip and link the
full walkthrough, and use a triptych-plus-strip layout rather than feature rows.

- **New content model.** `Screen` (a light/dark pair + label, note, alt) with
  `showcase` and `tour` on `Project`. `components/phone-frame.tsx`,
  `screen-showcase.tsx`, `screen-tour.tsx` — all server components, no client
  JS. Spec: `docs/superpowers/specs/2026-09-22-plantai-screens-design.md`.
- **Eleven screens**, captured on the iPhone 17 Pro simulator (`B72BC265…`,
  iOS 26.1) against the live API, 9:41 status bar, real account data, in both
  app themes. The app follows the device appearance, so `xcrun simctl ui <udid>
  appearance light|dark` gives the pair at one scroll position. **No screen
  showing an email address was used** — the profile screen is off limits.
- **73-second clip** cut from `~/Desktop/PlantAI - Video.mov` (2560×1080,
  566s). The simulator moves mid-recording, so two crops:
  `crop=382:832:1254:168` for 315-350s and `crop=382:832:1430:152` for
  468-488s and 514-532s. Real speed, no speed-up.
- **Every number was verified** before it went on the page: 1,279 tests, 60
  merged PRs, five providers. Two claims from the user's own pitch PDF were
  **left off** because the code contradicts them — the growth journal is
  device-only (`growthStore.ts`), and the Android build embeds a Maps key
  (`app.config.js`), so the page narrows the key claim to the AI and scraping
  keys. Do not "restore" either claim from the PDF.
- Old `plantai-poc.mp4` / poster deleted; nothing referenced them.

**Re-verify after the next deploy:** the page is image-heavy for the first
time (22 screens + a 1.9MB clip), so check the live page paints and that the
theme toggle swaps the screenshots, then `npm run verify:agents --
https://www.rondahan.com`.

## ✅ 29. Emerald redesign, reference layout — DONE (2026-12-11)
User supplied a generic dev-portfolio reference (two-column hero with a code
card, stat tiles, skill section, numbered project cards, contact band) and
asked for its layout in other colours. Choices were theirs: palette **A
Emerald terminal** (`#34d399` → `#22d3ee` on `#070d0c`; light mode
`#047857` / `#0e7490`), **code card instead of a photo**, **all 5 projects
in a grid**, and a skills list taken from GitHub + the CV plus REST APIs,
Docker, Kubernetes, microservices and CI/CD on their word.

- Section order follows the reference: hero, about, skills, projects,
  contact. That puts `#work` lower than the session-8 inversion wanted
  (~5.4k px on a phone); the hero's "View my work" CTA jumps straight to it.
- **Honesty rules held.** The reference's "30+ clients / 100% satisfaction"
  tiles became real numbers read from `content/` (projects count, PlantAI test
  count, GPA, Code4Good start). Its testimonial became a "Currently" card.
  Skill bars without invented percentages. Express was left out of skills -
  PlantAI's server is plain `node:http`.
- Removed: split-flap board, coverflow, `project-card`, and the `motion` dep.
  Added `simple-icons` (CC0) for brand marks in `components/tech-icon.tsx`;
  marks render in currentColor, not brand colours.
- Favicon, OG images and the GitHub stats proxy colours moved to the new
  palette too.

## ⬜ 27. Brand-name search does not surface the domain (open since 2026-09-01)
A search for "Ron Dahan" returns 9 results and rondahan.com is not among them.
Everything on-site that helps is done (TODO 26: `Person` JSON-LD with `sameAs`
to GitHub and LinkedIn, per-page canonicals, consistent naming). What is left
needs the user's accounts and is not a code change:

- Verify the domain in **Google Search Console** and submit `/sitemap.xml`
  (needs a verification token — a `<meta name="google-site-verification">` can
  be added to `app/layout.tsx` metadata once there is one).
- Link **back** to www.rondahan.com from the GitHub profile README and the
  LinkedIn profile's Website field. `sameAs` claims the association from this
  side only; the reciprocal link is what search engines weigh.
- Keep the name spelled identically everywhere (site, CV, GitHub, LinkedIn).

"Ron Dahan" is a common name, so expect this to take indexing time even once
the above is done.

## ⬜ 24. Rotate the API keys pasted into chat (open since session 8b)
Four live API keys were pasted into Claude transcripts across sessions 8b-10
while standing ScrapeGoat up. **They have never been rotated.**

**The exposure is the transcript, not git.** Verified 2026-08-11: no `.env` or
credential file was ever added in `rondahan04/shopping_websites_scraper`'s
history (`git log --all --diff-filter=A`), and the repo references exactly two
key names, `OPENAI_API_KEY` and `FIRECRAWL_API_KEY`. Every key used locally
lived in scratchpad at `chmod 600`, outside every git tree, and was deleted
after use. So nothing needs scrubbing from a repo — the keys just need
replacing at the provider.

**The Firecrawl key is the one that matters.** It is live, working, and
currently billable. The OpenAI keys are on an account with
`credit_balance_exhausted`, so an attacker gets nothing from them today — but
that stops being true the moment credits are topped up, which is exactly what
TODO 23 item 3 is waiting for. **Rotate before adding credits, not after.**

## ✅ 22. Usage claims — CLOSED THE OTHER WAY (2026-08-10)
The review proposed adding a real-users signal, on the reading that
Automations' "running unattended for months" implied production usage worth
surfacing. **Premise was wrong — user confirmed the n8n bots are learning
projects with no users besides himself.**

So the fix was the inverse: remove the implication rather than amplify it.
Three strings in `content/projects.ts` implied production traffic and now say
plainly what these are:

| Field | Was | Now |
|---|---|---|
| `tagline` | "Two bots that have been quietly running on n8n Cloud" | "…built to learn workflow automation, running on my own n8n Cloud account" |
| `what` | "have been running unattended on n8n Cloud" | "built…as a way to learn the tooling…no users besides me" |
| `honestly` | "the two things here that have run unattended for months" | "learning projects, not products…never had a user other than me" |

**Do not re-open this as "add social proof."** There is no usage to claim on
any of the five projects, and inventing one would be the single most damaging
thing that could be put on this site. If a project ever does get real users,
that is a new TODO with real numbers behind it.

---

## ✅ 15. "Skip to content" — DONE (2026-08-09)
`app/layout.tsx` skip link now targets `#work`, not `#main`. Project pages have
no `#work`, so the browser falls back to the document top — also correct there,
since those pages open on their own content.
