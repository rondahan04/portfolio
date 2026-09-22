export type Link = {
  label: string;
  href: string;
  /**
   * Which mark to render beside it. Defaults to the GitHub one, because every
   * link here was a repo until PlantAI gained a published docs site.
   */
  kind?: "repo" | "site";
};

const GH = "https://github.com/rondahan04";

/** One beat of an ordered explanation. Title carries the point, text the detail. */
export type Step = {
  title: string;
  text: string;
  /** Splits a flow that spans two systems, e.g. two separate bots. */
  group?: string;
};

export type Media = {
  kind?: "image" | "video";
  src: string;
  /** Video only: still frame shown before playback and under reduced-motion. */
  poster?: string;
  alt: string;
  caption?: string;
  /** Logos and diagrams must not be cropped. Defaults to "cover". */
  fit?: "contain" | "cover";
  /**
   * Set when the image relies on its alpha channel. The Next image optimizer
   * will happily re-encode to JPEG depending on the client's Accept header,
   * and JPEG has no alpha, so a transparent logo comes back with a white box
   * baked in. These files are already hand-optimized webp, so skipping the
   * optimizer costs nothing and keeps the transparency.
   */
  transparent?: boolean;
  /**
   * Tall phone-shaped media. The media block is built for landscape stills, so
   * it stretches everything to the column width - which turns a 350x760 screen
   * recording into a 1,524px-tall wall. Set this and the item is centred and
   * capped by height instead.
   */
  portrait?: boolean;
};

/**
 * One screen of a phone app, captured in both of the app's own themes.
 *
 * Two files rather than one because the app follows the device appearance,
 * and the page shows whichever matches the site's theme toggle - a light
 * screenshot on a dark page reads as a hole punched in it.
 */
export type Screen = {
  /** Screenshot with the app in its light theme. */
  light: string;
  /** The same screen, app in dark. */
  dark: string;
  /** One to three words, shown under the phone. */
  label: string;
  /** One line: what this screen is. */
  note: string;
  /** Shared by both files - they are the same screen. */
  alt: string;
};

/**
 * Per-project accent. Both values are verified above 4.5:1 against their own
 * theme background, so the tagline stays readable rather than becoming
 * decorative colour. Applied to the tagline and the card's index rule only:
 * the rest of the page keeps the site accent, so five projects read as five
 * identities inside one system rather than five different designs.
 */
export type Accent = { dark: string; light: string };

/**
 * A pipeline as rows flowing top to bottom.
 *
 * A row holds one node, or several when work happens in parallel. The
 * connector above a row can be labelled, which is what carries the shape the
 * numbered prose cannot: "if empty" marks a fallback cascade, "in parallel"
 * marks a fan-out. `dim` marks a node that only runs when the one beside it
 * failed.
 */
export type Diagram = {
  caption: string;
  rows: {
    /** Label on the connector entering this row. */
    edge?: string;
    nodes: { label: string; note?: string; dim?: boolean }[];
  }[];
};

/**
 * Optional decorative cover art for the home-page coverflow rack only.
 * Stylized, not a screenshot of the running app - used because `cover`
 * carries real evidence (a screenshot, logo or footage) and must stay
 * that way on the project page. Never rendered anywhere but the rack.
 */
export type CoverArt = Media;

export type Project = {
  slug: string;
  title: string;
  accent: Accent;
  /** Shown under the title everywhere. One line, concrete. */
  tagline: string;
  /** 1-2 sentences for the card and for page metadata. */
  summary: string;
  year: string;
  status?: "Work in progress";
  /** Short labels on the card. Keep to 4. */
  tags: string[];
  /** 2-3 sentences opening the detail page. Plain description, no story. */
  what: string;
  /** Ordered walk through the system, start to finish. */
  architecture: Step[];
  /** The same system as a shape. Shows branching the prose list cannot. */
  diagram?: Diagram;
  /** The decisions worth defending: why this tool, why this approach. */
  techNotes: Step[];
  stack: { label: string; items: string[] }[];
  /** Headline numbers for the card + detail page. Max 3. */
  metrics?: { value: string; label: string }[];
  /**
   * How the repo is laid out. Ordered so a reader follows the system:
   * entry point, then core logic, then supporting pieces, then frontend.
   * `note` stays under ~9 words so the list scans.
   */
  structure?: { path: string; note: string; group?: string }[];
  cover?: Media;
  /** See `CoverArt` - decorative, home-page rack only. */
  coverArt?: CoverArt;
  /**
   * Up to three screens, framed as handsets directly under the page header.
   * For an app, this answers "what is it" before the first paragraph does.
   */
  showcase?: Screen[];
  /** The rest of the screens, in a scrolling strip further down the page. */
  tour?: Screen[];
  media?: Media[];
  links?: Link[];
  /**
   * Internal route to a playable build. Separate from `links`, which are
   * external repo links rendered with a GitHub mark and a new-tab target.
   */
  playHref?: string;
  /**
   * Externally hosted demo. Separate from `playHref` (which is embedded in the
   * page) and from `links` (which render with a GitHub mark). `note` is shown
   * beside it, because a demo that is not the live system has to say so at the
   * point of the click rather than only after it.
   */
  demo?: { href: string; label: string; note?: string };
  /** Said plainly. A portfolio that admits limits reads as more credible. */
  honestly: string;
};

export const projects: Project[] = [
  // ──────────────────────────────────────────────────────────────
  {
    slug: "icy-tower",
    title: "Icy Tower - Game & AI",
    accent: { dark: "#b39aff", light: "#6132c9" },
    tagline: "A game written from scratch, then a network evolved to play it",
    summary:
      "A browser platformer built with no game engine, plus a neural network taught to climb it by a genetic algorithm, reaching floor 179 after 2,000 generations.",
    year: "2025 - 2026",
    tags: ["Vanilla JS", "Canvas", "MediaPipe", "Genetic Algorithms"],

    what: "A browser remake of Icy Tower built without a game engine, and a neural network taught to play it. The game has hand-written physics, a webcam hand-tracking control mode, ghost replays of previous runs and a coin economy with unlockable characters. The AI side is a neural network evolved by a genetic algorithm, which reached floor 179 after 2,000 generations.",

    architecture: [
      {
        group: "Game",
        title: "The clock runs at a fixed rate",
        text: "The game always takes the same size step, whatever the frame rate, so a fast machine and a slow one play the same. If the tab goes to the background the step is capped, otherwise coming back would replay ten seconds at once.",
      },
      {
        group: "Game",
        title: "Movement written by hand",
        text: "Gravity, friction, and how the player lands on a platform are all written directly. The rule that matters: the faster you are running, the higher you jump. Everything else in the game is built on that one line.",
      },
      {
        group: "Game",
        title: "Platforms get reused",
        text: "A platform that scrolls off the bottom is moved back to the top instead of being thrown away, so the tower can go on forever without the memory growing.",
      },
      {
        group: "Game",
        title: "Three ways to play",
        text: "Keyboard, touch, or webcam. In webcam mode your hand steers, and a quick flick up or a pinch makes you jump. The hand position is smoothed first, or every tremor would read as a move.",
      },
      {
        group: "AI",
        title: "The game again, with nothing to look at",
        text: "Training needs to play thousands of games a minute, which no browser will do. So the game was rebuilt in Python and run headless: no window, no drawing, just the numbers.",
      },
      {
        group: "AI",
        title: "Evolve, do not train",
        text: "Population of 200, top 10% carried forward untouched, layer-wise crossover that swaps whole kernel and bias pairs, and a mutation sigma that doubles after five generations without improvement.",
      },
      {
        group: "AI",
        title: "One bridge file",
        text: "Evolved weights serialise to JSON that both runtimes read, so the network trained in Python is the same one that plays in the browser.",
      },
    ],

    diagram: {
      caption:
        "The two repos are one system. The Python port exists so training can run without a browser, and best_weights.json is the only thing that crosses between them.",
      rows: [
        { nodes: [{ label: "game.js", note: "the brain of the game" }] },
        {
          edge: "ported to",
          nodes: [{ label: "icy_tower.py", note: "same brain, but headless" }],
        },
        {
          edge: "2,000 generations",
          nodes: [
            { label: "genetic_algorithm.py", note: "200 pop, 10% elites" },
            { label: "neural_net.py", note: "the player's decision-maker" },
          ],
        },
        { edge: "writes", nodes: [{ label: "best_weights.json", note: "the bridge" }] },
        {
          edge: "read back by",
          nodes: [{ label: "Browser AI mode", note: "same weights, live" }],
        },
      ],
    },

    techNotes: [
      {
        title: "No engine, deliberately",
        text: "Phaser or Matter.js would have abstracted away exactly the part that was interesting: the momentum-to-jump-height coupling and the collision handling.",
      },
      {
        title: "Neuroevolution rather than reinforcement learning",
        text: "No gradients and no RL library. The genetic algorithm is written by hand, which made every design choice something I had to configure.",
      },
      {
        title: "Taught one skill at a time",
        text: "Training all of it at once went nowhere, so it was split into stages. Roughly the first 500 generations only rewarded jumping. The next 500 added moving left and right, which is what makes a jump go anywhere. Only then did the score start counting floors climbed. Each stage starts from the winners of the last one, so nothing is relearned from scratch.",
      },
      {
        title: "Fitness shaped to give early signal",
        text: "Height times 0.5 plus floor times 1000. Generation zero contains nobody who can land on a platform, so a floor-only score gives every agent zero and evolution has nothing to select on.",
      },
      {
        title: "One seed per generation",
        text: "Every agent in a generation plays an identical tower. Otherwise the fittest agent is just the one that got easy platforms, and the run selects for luck.",
      },
      {
        title: "Layer-wise crossover",
        text: "Children inherit whole layers from each parent instead of a random mix of individual weights. Splicing mid-layer destroys whatever that layer had learned.",
      },
    ],

    metrics: [
      { value: "179", label: "floors reached by the AI" },
      { value: "2,000", label: "generations trained" },
      { value: "0", label: "game engines or ML libraries used" },
    ],

    structure: [
      {
        group: "Game",
        path: "index.html",
        note: "Canvas page; loads the game and hand tracking",
      },
      { group: "Game", path: "game.js", note: "Physics, sprites, combos, coins, ghost replays" },
      {
        group: "AI",
        path: "icy_tower.py",
        note: "Python port of the game, headless for training",
      },
      { group: "AI", path: "neural_net.py", note: "The 14-16-8-3 network and weight serialising" },
      {
        group: "AI",
        path: "genetic_algorithm.py",
        note: "Elites, layer-wise crossover, adaptive mutation",
      },
      { group: "AI", path: "train_headless.py", note: "The 2,000-generation curriculum run" },
      {
        group: "AI",
        path: "best_weights.json",
        note: "The bridge: Python writes it, the browser reads it",
      },
    ],

    // Two repos: the game came first, the AI is built on top of a copy of it.
    links: [
      { label: "Game repo", href: `${GH}/icy_tower` },
      { label: "AI repo", href: `${GH}/icy_neural_network` },
    ],

    playHref: "/games/icy-tower/index.html",

    cover: {
      kind: "video",
      src: "/video/icytower-training.mp4",
      poster: "/video/icytower-training-poster.webp",
      alt: "Training run: fitness and best-floor curves climbing on the left, the AI playing the game on the right",
    },

    coverArt: {
      src: "/projects/icytower-cover-art.webp",
      alt: "Stylized cover art: a pixel-art ICYTOWER title over an in-game scoreboard and the climbing character",
    },

    media: [
      {
        kind: "video",
        src: "/video/icytower-training.mp4",
        poster: "/video/icytower-training-poster.webp",
        alt: "Split screen showing generation-by-generation training curves alongside the agent playing",
        caption:
          "One run, both halves of the project: fitness and best-floor per generation on the left, the evolved agent playing the browser game on the right. Floor 8 at generation 500, floor 130 by 2,000.",
      },
    ],

    stack: [
      { label: "Game", items: ["Vanilla JavaScript (ES6+)", "HTML5 Canvas", "Web Audio API"] },
      { label: "Input", items: ["MediaPipe Hands", "Keyboard", "Touch"] },
      { label: "AI", items: ["Python", "Keras 3 on JAX", "NumPy", "pygame"] },
      { label: "Training UI", items: ["FastAPI", "Server-Sent Events", "Gradio"] },
    ],

    honestly:
      "The whole game lives in a single 4,400-line game.js file. Splitting it into modules is the top item on its own roadmap and I have not done it.",
  },
  // ──────────────────────────────────────────────────────────────
  {
    slug: "scrapegoat",
    title: "ScrapeGoat",
    accent: { dark: "#f0b45e", light: "#8a5300" },
    tagline: "Live price comparison across four retailers that actively block scrapers",
    summary:
      "Type a product name and get the price, rating, and review count from Amazon, Best Buy, Walmart, and Newegg side by side, pulled live rather than from a stale database.",
    year: "2026",
    tags: ["Python", "FastAPI", "Playwright", "Next.js"],

    what: "Type a product name and ScrapeGoat searches Amazon, Best Buy, Walmart and Newegg at the same time, then shows the price, rating and review count from each one side by side. Everything is fetched live at the moment you ask, not read out of a cached database. Every result also carries the method that produced it and a trust score, so a solid number is distinguishable from a shaky one.",

    architecture: [
      {
        title: "Submit a job, do not block",
        text: "A full run takes 30 to 90 seconds, longer than a browser will hold a request open. The FastAPI layer creates a job, returns an ID straight away, and the frontend polls it.",
      },
      {
        title: "Fan out across retailers",
        text: "The orchestrator runs all four sites in parallel threads rather than in sequence, so total time is the slowest site instead of the sum of all four.",
      },
      {
        title: "Extract with a four-stage fallback",
        text: "Per site, strategies fire cheapest first and each only runs if the previous returned nothing: httpx + BeautifulSoup, then Playwright, then LLM text extraction, then Firecrawl.",
      },
      {
        title: "Match the right product",
        text: "rapidfuzz shortlists candidates by title similarity, then a second LLM pass checks the candidate really is the same product and rejects cases, cables and bundles.",
      },
      {
        title: "Score every result",
        text: "Each price records which stage produced it plus a trust score, so a wrong number can be traced to a stage from the payload instead of from logs.",
      },
      {
        title: "Stream progress back",
        text: "The Next.js UI polls the job and renders a live timeline of what each site is doing, so a 60 second wait reads as working rather than broken.",
      },
    ],

    diagram: {
      caption:
        "Each extraction stage only runs if the one above it came back empty, so a cheap fetch handles most pages and the expensive stages stay rare. Every result records which stage produced it.",
      rows: [
        { nodes: [{ label: "Search query", note: "CLI or web UI" }] },
        {
          edge: "in parallel",
          nodes: [
            { label: "Amazon" },
            { label: "Best Buy" },
            { label: "Walmart" },
            { label: "Newegg" },
          ],
        },
        {
          edge: "per site, cheapest first",
          nodes: [{ label: "httpx + BeautifulSoup", note: "static HTML" }],
        },
        { edge: "if empty", nodes: [{ label: "Playwright", note: "real browser", dim: true }] },
        {
          edge: "if empty",
          nodes: [{ label: "LLM extraction", note: "from visible text", dim: true }],
        },
        { edge: "if empty", nodes: [{ label: "Firecrawl", note: "managed API", dim: true }] },
        {
          edge: "then",
          nodes: [
            { label: "rapidfuzz", note: "shortlist by title" },
            { label: "LLM verify", note: "reject wrong product" },
          ],
        },
        { nodes: [{ label: "Price + method + trust score" }] },
      ],
    },

    techNotes: [
      {
        title: "Playwright, because HTTP is not enough",
        text: "Plenty of retail pages return 200 with no price in the HTML, because the price is injected by JavaScript a moment later. A real browser sees what a user sees.",
      },
      {
        title: "The LLM is a fallback, not the default",
        text: "Model calls are the slowest and most expensive stage, so they only fire when parsing has already failed. Most requests never reach them.",
      },
      {
        title: "Anti-bot handling",
        text: "Rotating browser profiles, simulated mouse movement and scroll with human timing, and page-settle heuristics that wait for the DOM to stop changing instead of for a fixed timeout. Scrapling covers fetcher-level fingerprinting.",
      },
      {
        title: "Fuzzy matching alone was not safe",
        text: "Title similarity confidently returned the wrong product often enough that it could not ship on its own, which is why the verification pass exists.",
      },
    ],

    metrics: [
      { value: "4", label: "fallback extraction stages" },
      { value: "4", label: "retailers supported" },
      { value: "90s", label: "slowest scrape, run as a background job" },
    ],

    structure: [
      { path: "main.py", note: "CLI entry: takes a query, prints the comparison" },
      { path: "orchestrator.py", note: "Runs all four retailers in parallel" },
      { path: "site_runner.py", note: "Per site: search, pick best match, extract" },
      { path: "sites/", note: "One HTML adapter per retailer" },
      { path: "extraction/", note: "The four-stage fallback and trust scoring" },
      { path: "matching/", note: "Fuzzy title scoring; rejects bundles and accessories" },
      { path: "api/", note: "FastAPI job server with live progress polling" },
      { path: "web/", note: "Next.js UI: results, timeline, trust badges" },
    ],

    links: [{ label: "Repo", href: `${GH}/shopping_websites_scraper` }],

    /* Frontend only. The real backend needs a headless browser, 30-90s jobs
       and live API keys, so it cannot sit on a public endpoint - the demo
       replays one recorded run instead. The note says so before the click,
       not after it. */
    demo: {
      href: "https://scrapegoat-demo.vercel.app",
      label: "Try the interface",
      note: "recorded run, not a live scrape",
    },

    cover: {
      src: "/projects/scrapegoat-logo.webp",
      alt: "ScrapeGoat logo",
      fit: "contain",
      transparent: true,
    },

    coverArt: {
      src: "/projects/scrapegoat-cover-art.webp",
      alt: "Stylized cover art: a sci-fi 'SCRAPER' UI mockup with Amazon, Best Buy and cart icons over a scraped results table",
    },

    /* Captured from a real local run against the live retailers, not mocked.
       Deliberately no results table: reproducing one needs the OpenAI and
       Firecrawl keys that stages 3 and 4 depend on, and a run with those
       stages disabled matched a 1TB drive to a 2TB query - exactly the
       failure the LLM verification pass exists to prevent. A screenshot of
       the system with its safety net off would misrepresent it. */
    media: [
      {
        src: "/projects/scrapegoat-search.webp",
        alt: "ScrapeGoat's search screen: a terminal-styled prompt reading 'what are you comparing?' above a query field and a scan button",
        caption:
          "The entry point. One query fans out to Amazon, Best Buy, Walmart and Newegg at once, so the wait is the slowest retailer rather than the sum of all four.",
        fit: "contain",
      },
      {
        src: "/projects/scrapegoat-run.webp",
        alt: "A run in progress at 62%: a status line reading 'Finished with Best Buy - no price found this time', a progress bar, a list of completed stores, and a small dodge game filling the wait",
        caption:
          "A live run. Because a full scrape takes 30 to 90 seconds, the API returns a job ID immediately and the UI polls it: the bar, the per-store line and the result cards all update as each retailer finishes. The dodge game fills the wait, which is the difference between a page that looks busy and one that looks broken.",
        fit: "contain",
      },
    ],

    stack: [
      {
        label: "Backend",
        items: ["Python", "FastAPI", "Playwright", "Scrapling", "httpx", "BeautifulSoup", "pydantic"],
      },
      { label: "Frontend", items: ["Next.js", "TypeScript", "React"] },
      { label: "Services", items: ["OpenAI API", "Firecrawl"] },
      { label: "Matching", items: ["rapidfuzz", "LLM verification pass"] },
    ],

    honestly:
      "No automated test suite. The parts most worth testing are the ones that talk to live websites, and I had not found a mocking strategy I trusted. Running it end to end needs OpenAI and Firecrawl API keys.",
  },
  // ──────────────────────────────────────────────────────────────
  {
    slug: "plantai",
    title: "PlantAI",
    accent: { dark: "#74d68a", light: "#12703a" },
    tagline: "Photograph a sick houseplant, get a species ID, a diagnosis, and what to do about it",
    summary:
      "A React Native app that chains two vision models, one to identify the plant and one to diagnose it, then returns a treatment plan.",
    year: "2026",
    status: "Work in progress",
    tags: ["React Native", "Expo", "TypeScript", "LLM pipelines"],

    what: "Photograph a sick houseplant and PlantAI identifies the species, works out what is wrong with it, and writes a treatment plan. A second pipeline finds nearby nurseries and what they actually stock, so the diagnosis leads somewhere. It is a React Native app on Expo; the nursery pipeline runs standalone but is not wired into the app yet.",

    architecture: [
      {
        title: "Get the photo off the device",
        text: "React Native's WinterCG FormData rejects the blob shapes most upload examples assume. Images stream as expo-file-system File blobs instead.",
      },
      {
        title: "Identify the species",
        text: "PlantNet handles identification, since a purpose-built model beats a general one here. A 404 means the photo is not a plant, which is caught explicitly and surfaced as that rather than as a generic failure.",
      },
      {
        title: "Diagnose from the species",
        text: "The identified species becomes context for a second call to Claude or GPT, which writes the diagnosis and the treatment steps. Splitting the chain means the diagnosis model knows what it is looking at.",
      },
      {
        title: "Find nearby nurseries",
        text: "Google Places text search produces candidate businesses near the user.",
      },
      {
        title: "Fingerprint each site",
        text: "Each nursery site is classified as Shopify, WooCommerce, Wix or unknown, because each needs different handling. Results cache to disk so a site is only fingerprinted once.",
      },
      {
        title: "Scrape, extract, then verify",
        text: "Firecrawl first with Tavily as a fallback, narrowed to a price-focused excerpt, then a model pulls structured JSON and a second critic pass checks it before it is trusted.",
      },
      {
        title: "One core, four consumers",
        text: "A dependency-injection seam lets the mobile app, an offline dataset builder, a dashboard and a small HTTP server all sit on the same core.",
      },
    ],

    diagram: {
      caption:
        "Two chains. The diagnosis chain is fast enough to sit in front of a user; the nursery chain takes 30 to 60 seconds, which is why it is not wired into the app yet.",
      rows: [
        { nodes: [{ label: "Photo", note: "expo-file-system blob" }] },
        { edge: "identify", nodes: [{ label: "PlantNet", note: "404 = not a plant" }] },
        {
          edge: "species as context",
          nodes: [{ label: "Claude / GPT", note: "diagnosis + treatment" }],
        },
        {
          edge: "separately, to act on it",
          nodes: [{ label: "Google Places", note: "nurseries nearby" }],
        },
        {
          edge: "classify each site",
          nodes: [{ label: "Platform fingerprint", note: "shopify / woo / wix, cached" }],
        },
        {
          edge: "scrape",
          nodes: [
            { label: "Firecrawl" },
            { label: "Tavily", note: "only if Firecrawl fails", dim: true },
          ],
        },
        {
          edge: "extract, then check",
          nodes: [
            { label: "GPT to JSON" },
            { label: "Critic pass", note: "catches invented prices" },
          ],
        },
      ],
    },

    techNotes: [
      {
        title: "Two specialised models beat one general one",
        text: "Asking a single model to identify the species and diagnose the disease at once made both answers worse. Chaining them gives the second model a fact to work from.",
      },
      {
        title: "The critic pass exists because extraction hallucinated",
        text: "Single-pass JSON extraction invented prices often enough that a verification step was not optional.",
      },
      {
        title: "The DI seam is what makes it testable",
        text: "Because the core takes its dependencies rather than importing them, it can be exercised without network access. This is the one project here with a real unit test suite.",
      },
      {
        title: "Failure paths matter more than expected",
        text: "Users photograph the wrong thing constantly, so the not-a-plant case is a designed path rather than an error state.",
      },
    ],

    metrics: [
      { value: "2", label: "chained vision models" },
      { value: "5", label: "external APIs orchestrated" },
      { value: "4", label: "surfaces sharing one core" },
    ],

    structure: [
      { path: "App.tsx", note: "Expo entry: navigation stack, fonts, theme" },
      { path: "src/", note: "Screens, camera diagnosis, nursery service clients" },
      { path: "scraper/", note: "Places discovery, then scrape and extract stock" },
      { path: "server/", note: "Node API serving the nearby nursery search" },
      { path: "dashboard/", note: "Local dashboard for testing scraper queries" },
      { path: "scripts/", note: "Offline job rebuilding the nursery dataset" },
      { path: "design-system/", note: "Tokens and layout rules for every screen" },
    ],

    links: [{ label: "Repo", href: `${GH}/PlantAI` }],

    cover: {
      src: "/projects/plantai-sick-plant.webp",
      alt: "A monstera with damaged, yellowing leaves, the kind of photo the app diagnoses",
    },

    coverArt: {
      src: "/projects/plantai-logo.webp",
      alt: "PlantAI app icon: a white monstera leaf on a teal rounded-square background",
      fit: "contain",
      transparent: true,
    },

    /* A recorded proof of concept, not a shipped product - PlantAI is the one
       project here still marked Work in progress, and the caption says so
       rather than letting a smooth video imply otherwise. Cropped from a
       screen recording of the simulator; the nursery screens at the end are
       reading the static nurseries.json described in `honestly`, not the live
       pipeline. */
    media: [
      {
        kind: "video",
        src: "/video/plantai-poc.mp4",
        poster: "/video/plantai-poc-poster.webp",
        portrait: true,
        alt: "Screen recording of the PlantAI app: a photo of a damaged monstera is analysed, then a diagnosis screen names the species, lists the symptoms it found, and gives a treatment plan, followed by a list of nearby nurseries",
        caption:
          "The proof of concept, end to end and in real time: photo in, roughly eight seconds of analysis, then a species ID, the symptoms it found, and a treatment plan. Two things worth reading honestly - the confidence score on this run is 48%, and the nursery screens at the end are the static nurseries.json, not the live scraping pipeline. This is a recorded POC of work in progress, not a shipped app.",
      },
    ],

    stack: [
      {
        label: "Mobile",
        items: [
          "React Native 0.85",
          "Expo SDK 56",
          "React Navigation",
          "Reanimated",
          "react-native-maps",
        ],
      },
      { label: "Backend", items: ["Node.js", "TypeScript"] },
      {
        label: "AI & data",
        items: ["PlantNet", "Anthropic Claude", "OpenAI", "Firecrawl", "Tavily", "Google Places"],
      },
    ],

    honestly:
      "The app currently ships a static nurseries.json, so the distances and photos you see in it are placeholder data. The live pipeline works standalone but takes 30 to 60 seconds, which is too slow to sit in front of a user without a rethink. Wiring it in properly is the next piece of work.",
  },
  // ──────────────────────────────────────────────────────────────
  {
    slug: "table-tennis-analyzer",
    title: "Table Tennis Analyzer",
    accent: { dark: "#5fd4d0", light: "#0a6b67" },
    tagline: "Turns broadcast match footage into player tracking, score charts, and heatmaps",
    summary:
      "Give it a table tennis video and it returns an annotated replay, a score chart read straight off the scoreboard, and a position heatmap, with no manual tagging.",
    year: "2026",
    tags: ["Computer Vision", "YOLOv8", "OCR", "React"],

    what: "Feed it a table tennis video and it produces match analytics without anyone tagging events by hand. It tracks both players and the ball, reads the scoreboard directly off the screen, and returns an annotated replay, a score progression chart and a position heatmap. A small React page pulls those outputs together into a match recap.",

    architecture: [
      {
        title: "Track the players",
        text: "YOLOv8-pose gives full skeletons rather than boxes. The table splits the frame, so the leftmost and rightmost centroids identify the two players without needing a tracker with identity memory.",
      },
      {
        title: "Detect the ball with a custom model",
        text: "Frames are extracted from source video, labelled in Roboflow, and used to train a dedicated YOLO detector. This is the part that decides whether the whole pipeline works.",
      },
      {
        title: "Read the scoreboard",
        text: "EasyOCR runs on a cropped scoreboard region, sampled every N frames rather than every frame, and reconstructs the score over time.",
      },
      {
        title: "Throw out the frames that lie",
        text: "A validity check drops replays, crowd shots and graphics before they inject nonsense readings, and a frozen-frame detector ends the pass early instead of grinding through a static end card.",
      },
      {
        title: "Collapse to one series",
        text: "Readings become a single monotonic number, games won times ten plus points, which makes the chart trivial to plot and makes a bad OCR read obvious as a spike.",
      },
      {
        title: "Render the outputs",
        text: "Ball trails are coloured blue to yellow to red by inferred speed. A second pass goes back over the segment and cuts a 15 second clip around the fastest shot.",
      },
    ],

    diagram: {
      caption:
        "Three passes run over the same footage and answer different questions. The validity filter sits between detection and output so replays and crowd shots never reach the score series.",
      rows: [
        { nodes: [{ label: "Match video" }] },
        {
          edge: "three passes",
          nodes: [
            { label: "YOLOv8-pose", note: "both players" },
            { label: "Custom YOLO", note: "the ball" },
            { label: "EasyOCR", note: "scoreboard, every N frames" },
          ],
        },
        {
          edge: "discard non-gameplay",
          nodes: [{ label: "Validity filter", note: "replays, crowd, graphics" }],
        },
        {
          edge: "collapse to one series",
          nodes: [{ label: "(games x 10) + points", note: "monotonic, spikes = bad reads" }],
        },
        {
          nodes: [
            { label: "Annotated video", note: "skeletons, speed-coloured trail" },
            { label: "Score chart" },
            { label: "Position heatmap" },
          ],
        },
      ],
    },

    techNotes: [
      {
        title: "The ball needed a custom detector",
        text: "A table tennis ball is a handful of pixels moving fast enough to motion-blur. No off-the-shelf model finds it reliably, so building a dataset was unavoidable.",
      },
      {
        title: "OCR instead of rally detection",
        text: "The score is already rendered on screen every frame. Reading it is a far smaller problem than inferring points from play.",
      },
      {
        title: "Sampling every N frames",
        text: "A score changes a few dozen times in a match. Running OCR on all of them is almost entirely wasted compute.",
      },
      {
        title: "Two passes for the fastest shot",
        text: "You cannot know the maximum speed until the whole segment has been scanned, so the clip is cut on a second pass.",
      },
    ],

    metrics: [
      { value: "2", label: "models (1 custom-trained)" },
      { value: "3", label: "outputs per match: video, chart, heatmap" },
      { value: "0", label: "manual tagging required" },
    ],

    structure: [
      {
        path: "table_tennis_analyzer.py",
        note: "Main pipeline: pose, ball trail, scoreboard OCR",
      },
      { path: "generate_ball_csv.py", note: "Per-frame ball track, despiked and gap-filled" },
      { path: "ball_track_helpers.py", note: "Shared ball inference, device pick, smoothing" },
      { path: "generate_heatmap.py", note: "Renders player density over a gameplay frame" },
      { path: "train_ball_model.py", note: "Trains the custom YOLO ball detector" },
      { path: "extract_frames.py", note: "Pulls evenly spaced frames for labelling" },
      { path: "web/", note: "React recap site, charts the score CSV" },
    ],

    links: [{ label: "Repo", href: `${GH}/TableTennisAnalyzer` }],

    cover: {
      src: "/projects/tt-annotated-97.webp",
      alt: "Annotated match footage: pose skeletons on both players, and a speed-coloured ball trail across the table",
    },

    coverArt: {
      src: "/projects/tabletennis-cover-art.webp",
      alt: "Stylized cover art: a 'TABLE TENNIS ANALYZER' UI mockup with tracking and stats panels over a court diagram",
    },

    media: [
      {
        src: "/projects/tt-annotated-97.webp",
        alt: "Annotated output with pose skeletons, per-player confidence and a ball trail",
        caption:
          "The annotated pass. Both players tracked with YOLOv8-pose, boxed with a confidence score, and the ball trail coloured by inferred speed. The umpire is detected too, which is why players are assigned by leftmost and rightmost rather than by any-person.",
      },
      {
        src: "/projects/tt-annotated-100.webp",
        alt: "A later frame of the annotated output during a rally",
        caption:
          "Three seconds later. The trail redraws every frame from the custom ball detector, which is the part no off-the-shelf model could do.",
      },
      {
        src: "/projects/tt-heatmap.webp",
        alt: "Position heatmap showing where each player stood over the whole match",
        caption:
          "Every tracked position for the match, aggregated. Two clear hot zones: each player has a home spot they keep returning to.",
      },
      {
        src: "/projects/tt-recap.webp",
        alt: "The match recap web app showing a games-over-time chart",
        caption:
          "The React recap page reading the exported CSV. The games-over-time line comes from the scoreboard OCR; the per-rally chart below it is reconstructed from published set scores, not read off the video.",
      },
    ],

    stack: [
      { label: "Vision", items: ["Ultralytics YOLOv8", "OpenCV", "EasyOCR"] },
      { label: "Data", items: ["NumPy", "SciPy", "Matplotlib", "Roboflow"] },
      { label: "Frontend", items: ["Vite", "React", "TypeScript", "Chart.js"] },
    ],

    honestly:
      "I no longer have the trained ball detector. It was not committed and the local copy is gone, so the pipeline cannot be re-run end to end without training a new one from the labelled dataset. Everything shown here is output it produced while it existed. No automated tests either: the pipeline was validated by watching the annotated video, which catches real errors but is not a substitute for a test suite.",
  },
  // ──────────────────────────────────────────────────────────────
  {
    slug: "automations",
    title: "Workflow Automations",
    accent: { dark: "#ff92ab", light: "#ab2547" },
    tagline: "Two bots built to learn workflow automation, running on my own n8n Cloud account",
    summary:
      "A bilingual Telegram grocery-list bot backed by Postgres, and a flight price monitor that watches a Google Sheet wishlist and alerts when fares move. Both were built to learn the tooling and run for my own use - no other users.",
    year: "2025",
    tags: ["n8n", "Telegram", "Supabase", "Amadeus API"],

    what: "Two workflow bots built on n8n Cloud as a way to learn the tooling. They run on my own account, for my own use, with no users besides me. One is a Telegram bot for a shared grocery list that takes commands in English and Hebrew and keeps state in Postgres. The other watches a Google Sheet of flight routes and alerts when Amadeus fares move.",

    architecture: [
      {
        group: "Grocery Bot",
        title: "Parse the command",
        text: "A Telegram trigger feeds a switch on add and remove, in English and Hebrew. Text is normalised for case and stray whitespace so the same item does not end up stored twice.",
      },
      {
        group: "Grocery Bot",
        title: "Persist to Postgres",
        text: "Supabase holds the list with an identity primary key, UTC timestamps and a status column, so removed items are marked rather than deleted and the history stays intact.",
      },
      {
        group: "Flight Monitor",
        title: "Read the wishlist",
        text: "Routes and target dates come from a Google Sheet, which makes the whole thing editable by someone who will never open n8n.",
      },
      {
        group: "Flight Monitor",
        title: "Fan out around each date",
        text: "Each row expands into up to seven Amadeus searches covering plus or minus three days, since flying a day either side is often much cheaper. Past dates are dropped and the original date is flagged.",
      },
      {
        group: "Flight Monitor",
        title: "Diff against the last run",
        text: "A parallel branch pulls the previous results, renames fields to avoid collisions, merges the two sets, then routes through conditionals to either fire an alert or quietly upsert the row.",
      },
    ],

    diagram: {
      caption:
        "The flight monitor, which is the one with real shape. The branch that reads the previous run is what turns a scheduled search into an alert, instead of the same fare every morning.",
      rows: [
        { nodes: [{ label: "Schedule trigger" }] },
        { edge: "read wishlist", nodes: [{ label: "Google Sheet", note: "routes and dates" }] },
        {
          edge: "one row becomes seven",
          nodes: [{ label: "Amadeus search", note: "plus or minus three days" }],
        },
        {
          edge: "compare",
          nodes: [
            { label: "This run" },
            { label: "Previous run", note: "read from the sheet", dim: true },
          ],
        },
        {
          edge: "route on the difference",
          nodes: [
            { label: "Alert", note: "price moved" },
            { label: "Upsert quietly", note: "nothing changed" },
          ],
        },
      ],
    },

    techNotes: [
      {
        title: "The diff is the whole point",
        text: "Without comparing against the previous run, a price monitor is just a thing that emails you the same fare every morning.",
      },
      {
        title: "A spreadsheet as the interface",
        text: "Using Sheets for input means the config is editable by anyone, with no deploy and no UI to build.",
      },
      {
        title: "Soft deletes",
        text: "The status column keeps removed items queryable, which costs nothing and makes the data worth keeping.",
      },
    ],

    structure: [
      {
        group: "Grocery Bot",
        path: "workflow.json",
        note: "The exported graph: Telegram trigger to Postgres",
      },
      { group: "Grocery Bot", path: "schema.sql", note: "Groceries table: item, status, timestamps" },
      {
        group: "Flight Monitor",
        path: "TakeResult.js",
        note: "Expands one sheet row into seven date searches",
      },
      {
        group: "Flight Monitor",
        path: "Parser.js",
        note: "Unwraps the Amadeus response, adds airline names",
      },
    ],

    links: [
      { label: "Grocery Bot repo", href: `${GH}/Grocery-Bot` },
      { label: "Flight Monitor repo", href: `${GH}/n8n_Flight_Agent` },
    ],

    cover: {
      src: "/projects/n8n-flight-workflow.webp",
      alt: "The n8n workflow graph for the flight price monitor",
      fit: "contain",
    },

    media: [
      {
        src: "/projects/n8n-grocery-workflow.webp",
        alt: "Grocery bot workflow graph in n8n",
        caption: "Grocery Bot: Telegram trigger through command parsing to Postgres.",
        fit: "contain",
      },
      {
        src: "/projects/n8n-flight-workflow.webp",
        alt: "Flight price monitor workflow graph in n8n",
        caption: "Flight monitor: sheet read, date fan-out, Amadeus search, diff against last run.",
        fit: "contain",
      },
    ],

    stack: [
      { label: "Platform", items: ["n8n Cloud", "JavaScript code nodes"] },
      { label: "Grocery Bot", items: ["Telegram Bot API", "Supabase", "PostgreSQL"] },
      { label: "Flight Monitor", items: ["Amadeus API", "Google Sheets"] },
    ],

    honestly:
      "These are learning projects, not products. They were built to understand workflow tooling, they run on my own n8n account for my own use, and they have never had a user other than me - so nothing here should be read as production traffic. They are also low-code: most of the logic lives in the n8n graph rather than in code I wrote, and the hand-written JavaScript is under a hundred lines across both. I include them for the shape of the problem, particularly the diff against the previous run that turns a scheduled search into an alert, not as a demonstration of engineering depth.",
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
